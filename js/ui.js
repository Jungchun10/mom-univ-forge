/**
 * 《엄마의 대학교 강화 3D》 ForgeTax 스타일 1인칭 FPS 워크숍 UI 컨트롤러
 * - ?nosave=1 지원 (테스트 시 localStorage 오염 방지)
 * - 네이티브 confirm 팝업 완전 제거 -> 커스텀 확인 모달(#modal-confirm)
 * - 망치 연속 타격 방지 쿨타임 (일반 1.1s / 피버 0.42s) + 원형 레티클 게이지 + 버튼 바
 * - 실시간 레이더 미니맵 + [1~5] 빠른 이동 + [E] 상호작용 + [Space/클릭] 모루 강화
 */
(function () {
  const { GameEngine, Audio, Emblems, Scene3D, BALANCE, REGIONS, UNIVERSITIES, getUniversityTrademark } = window.UnivForge;
  const WORLD_UNIVERSITIES = window.UnivForge.WORLD_UNIVERSITIES || [];
  const params = new URLSearchParams(window.location.search);
  const noSave = params.get('nosave') === '1';
  const engine = new GameEngine({ persist: !noSave });

  let scene3d = null;
  let previewingUniv = null;
  let codexSearchQuery = '';
  let activeCodexRegion = null;
  let selectedKeys = new Set();

  let motherMood = 'normal';
  let motherCustomLine = null;
  let toastTimer = null;
  let feverInterval = null;
  let lastItemKey = '';
  let lastVaultKey = '';
  let lastQuotaKey = '';
  let lastNearbyStation = 'anvil';
  let hasShownFirstRoulette = false;
  let lastNobelUnlocked = false;
  let modeModalOpenedByEnhance = false;
  let vignetteTimer = null;

  // 쿨타임 상태
  let enhanceCooldownUntil = 0;
  let enhanceCooldownTotal = 1100;
  let cooldownRaf = null;
  let cooldownWasActive = false;

  const RETICLE_CIRC = 2 * Math.PI * 24;
  const $ = (id) => document.getElementById(id);

  function fmt(n) {
    return Math.round(n || 0).toLocaleString('ko-KR');
  }

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // ==================== 커스텀 확인 모달 (네이티브 confirm 대체) ====================
  function openConfirmModal(opts) {
    $('confirm-title').textContent = opts.title || '확인';
    $('confirm-message').textContent = opts.message || '';
    const okBtn = $('btn-confirm-ok');
    const extraBtn = $('btn-confirm-extra');
    const cancelBtn = $('btn-confirm-cancel');

    okBtn.textContent = opts.okText || '확인';
    if (opts.extraText) {
      extraBtn.classList.remove('hidden');
      extraBtn.textContent = opts.extraText;
    } else {
      extraBtn.classList.add('hidden');
    }

    const cleanup = () => {
      closeModal('modal-confirm');
      okBtn.onclick = null;
      extraBtn.onclick = null;
      cancelBtn.onclick = null;
    };
    okBtn.onclick = () => { cleanup(); if (opts.onOk) opts.onOk(); };
    extraBtn.onclick = () => { cleanup(); if (opts.onExtra) opts.onExtra(); };
    cancelBtn.onclick = cleanup;
    openModal('modal-confirm');
  }

  // ==================== 모달 유틸 & 입력 잠금 ====================
  function isAnyModalOpen() {
    return Array.from(document.querySelectorAll('.modal-backdrop')).some((m) => !m.classList.contains('hidden'));
  }

  function syncInputLock() {
    if (scene3d && scene3d.enabled) {
      scene3d.setInputLocked(isAnyModalOpen());
    }
  }

  function openModal(id) {
    $(id).classList.remove('hidden');
    if (document.pointerLockElement && document.exitPointerLock) {
      try { document.exitPointerLock(); } catch (e) {}
    }
    syncInputLock();
  }

  function closeModal(id) {
    $(id).classList.add('hidden');
    syncInputLock();
  }

  // ==================== 화면 임팩트 비네트 ====================
  function flashVignette(cls, ms = 480) {
    const el = $('screen-vignette');
    if (!el) return;
    el.classList.remove('flash-gold', 'flash-purple', 'flash-red');
    void el.offsetWidth;
    el.classList.add(cls);
    clearTimeout(vignetteTimer);
    vignetteTimer = setTimeout(() => {
      el.classList.remove('flash-gold', 'flash-purple', 'flash-red');
    }, ms);
  }

  // ==================== 강화 모드 선택 모달 (랜덤 지역 vs 전국 통합) ====================
  function openModeSelectModal(fromEnhance = false) {
    modeModalOpenedByEnhance = !!fromEnhance;
    const btnRand = $('btn-mode-random');
    const btnAll = $('btn-mode-all');
    if (btnRand) btnRand.classList.toggle('active-mode', engine.state.regionMode === 'random');
    if (btnAll) btnAll.classList.toggle('active-mode', engine.state.regionMode === 'all');
    openModal('modal-region-select');
  }

  // ==================== 토스트 ====================
  function showToast(text, kind = 'success', duration = 1700) {
    const el = $('result-toast');
    if (!el) return;
    el.textContent = text;
    el.className = `result-toast ${kind}`;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), duration);
  }

  // ==================== 선택 상태 ====================
  function pruneSelection() {
    const valid = new Set();
    if (engine.state.activeItem && engine.state.activeItem.tier > 0 && selectedKeys.has('active')) {
      valid.add('active');
    }
    const invIds = new Set(engine.state.inventory.map((it) => it.uid));
    selectedKeys.forEach((k) => {
      if (k !== 'active' && invIds.has(k)) valid.add(k);
    });
    selectedKeys = valid;
  }

  function getSelectedTotal() {
    pruneSelection();
    let total = 0;
    if (selectedKeys.has('active') && engine.state.activeItem && engine.state.activeItem.tier > 0) {
      total += engine.getItemValue(engine.state.activeItem);
    }
    engine.state.inventory.forEach((it) => {
      if (selectedKeys.has(it.uid)) total += engine.getItemValue(it);
    });
    return total;
  }

  // ==================== 쿨타임 엔진 ====================
  function isOnCooldown(now = Date.now()) {
    return now < enhanceCooldownUntil;
  }

  function startEnhanceCooldown(isFever) {
    const cfg = BALANCE.FORGE || { NORMAL_COOLDOWN_MS: 1100, FEVER_COOLDOWN_MS: 420 };
    enhanceCooldownTotal = isFever ? cfg.FEVER_COOLDOWN_MS : cfg.NORMAL_COOLDOWN_MS;
    enhanceCooldownUntil = Date.now() + enhanceCooldownTotal;
    cooldownWasActive = true;
    tickCooldownVisual();
    return enhanceCooldownTotal;
  }

  function tickCooldownVisual() {
    const now = Date.now();
    const rem = Math.max(0, enhanceCooldownUntil - now);
    const ratio = enhanceCooldownTotal > 0 ? rem / enhanceCooldownTotal : 0;

    const arc = $('reticle-cooldown-arc');
    if (arc) {
      arc.style.strokeDashoffset = `${RETICLE_CIRC * (1 - ratio)}`;
    }

    const fill = $('enhance-cd-fill');
    const btn = $('btn-enhance');
    const label = $('enhance-label');
    const isFever = engine.isFeverActive();
    const st = engine.state;

    if (rem > 0) {
      if (fill) fill.style.width = `${Math.round(ratio * 100)}%`;
      if (btn) btn.disabled = true;
      if (label) label.textContent = `⏳ 망치 준비 중 (${(rem / 1000).toFixed(1)}s)`;
      cooldownRaf = requestAnimationFrame(tickCooldownVisual);
    } else {
      if (fill) fill.style.width = '0%';
      if (arc) arc.style.strokeDashoffset = `${RETICLE_CIRC}`;
      const canForge = engine.canEnhanceActiveItem();
      if (btn) btn.disabled = st.gameOver || !canForge;
      if (label) {
        label.textContent = isFever ? '🔥 열공 피버 강화!' : (!canForge ? '오늘 로고 소진 (제출/상점)' : '강화하기');
      }
      if (cooldownWasActive) {
        cooldownWasActive = false;
        Audio.playCooldownReady();
      }
      cooldownRaf = null;
    }
  }

  // ==================== 3D 씬 동기화 ====================
  function syncScene3D(forceRebuild = false, animateDrop = false) {
    if (!scene3d || !scene3d.enabled) return;
    const item = engine.state.activeItem;
    const region = item && item.university ? engine.getRegion(item.university.regionId) : engine.getLockedRegion();
    const phase = engine.getMotherPhase();
    const demand = engine.getDailyDemand();
    const ownedTotal = engine.getTotalCollectionValue();
    const mood = motherCustomLine ? motherMood : (getSelectedTotal() >= demand ? 'ready' : (ownedTotal < demand ? 'short' : 'normal'));

    scene3d.setBossState(phase.id, mood);
    scene3d.setFever(engine.isFeverActive());
    scene3d.setGoldenHammer(engine.hasRelic('golden_hammer'));
    if (typeof scene3d.setInsuranceArmed === 'function') {
      scene3d.setInsuranceArmed(engine.isInsuranceArmed(item ? item.level : 0));
    }

    const qKey = `${engine.state.day}:${demand}`;
    if (forceRebuild || qKey !== lastQuotaKey) {
      lastQuotaKey = qKey;
      scene3d.setQuotaDisplay(engine.state.day, demand);
    }

    const vig = $('screen-vignette');
    if (vig) vig.classList.toggle('fever-loop', engine.isFeverActive());

    const vaultKey = engine.state.inventory.map((x) => `${x.uid}:${x.univId}:${x.level}`).join('|');
    if (forceRebuild || vaultKey !== lastVaultKey) {
      lastVaultKey = vaultKey;
      scene3d.setVaultItems(engine.state.inventory, region);
    }

    const nobelUnlocked = engine.isNobelDoorUnlocked();
    const vaultVal = engine.getVaultTotalValue();
    const nobelTarget = engine.getNobelTargetValue();
    if (typeof scene3d.setNobelDoorUnlocked === 'function') {
      scene3d.setNobelDoorUnlocked(nobelUnlocked, vaultVal, nobelTarget);
    }
    const exitBtn = document.querySelector('.qnav-exit');
    if (exitBtn) exitBtn.classList.toggle('door-unlocked', nobelUnlocked);
    if (nobelUnlocked && !lastNobelUnlocked && !forceRebuild) {
      if (typeof Audio.playNobelEnding === 'function') Audio.playNobelEnding();
      showToast('🏆 진열장 100만 달성! [6] 뒤편 황금 문이 열렸습니다!', 'great', 3200);
    }
    lastNobelUnlocked = nobelUnlocked;

    if (previewingUniv) return;

    const itemKey = item
      ? `${item.uid}|${item.tier}|${item.level}|${item.univId || ''}|${item.promotionLevel || 0}|${region ? region.id : ''}`
      : 'empty';
    if (forceRebuild || itemKey !== lastItemKey) {
      lastItemKey = itemKey;
      scene3d.setItem(item, region, animateDrop);
    }
  }

  // ==================== 미니맵 렌더링 ====================
  function renderMinimap(ps) {
    const c = $('minimap-canvas');
    if (!c || !scene3d) return;
    const ctx = c.getContext('2d');
    const w = c.width, h = c.height;
    ctx.clearRect(0, 0, w, h);

    const b = ps.bounds || { minX: -5.65, maxX: 5.65, minZ: -3.95, maxZ: 5.45 };
    const pad = 16;
    const mapX = (x) => pad + ((x - b.minX) / (b.maxX - b.minX)) * (w - pad * 2);
    const mapY = (z) => pad + ((z - b.minZ) / (b.maxZ - b.minZ)) * (h - pad * 2);

    // 방 외곽선
    ctx.strokeStyle = 'rgba(148,163,184,0.35)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(pad - 6, pad - 6, w - (pad - 6) * 2, h - (pad - 6) * 2);

    // 화로 표시 (북쪽) + 모루 중앙 원형 인장 + 어머니 카운터 크림슨 카펫
    ctx.fillStyle = 'rgba(249,115,22,0.78)';
    ctx.fillRect(w / 2 - 24, 4, 48, 7);
    ctx.strokeStyle = 'rgba(212,175,55,0.48)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(mapX(0), mapY(-0.9), 15, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(190,24,60,0.65)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(mapX(0.9), mapY(-1.0));
    ctx.lineTo(mapX(3.8), mapY(-1.6));
    ctx.stroke();

    // 스테이션 점
    scene3d.getStations().forEach((s) => {
      const sx = mapX(s.x), sy = mapY(s.z);
      const isNear = ps.nearbyStation === s.id;
      ctx.beginPath();
      ctx.arc(sx, sy, isNear ? 7.5 : 5.5, 0, Math.PI * 2);
      ctx.fillStyle = s.color;
      ctx.fill();
      if (isNear) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '700 9.5px "Pretendard",sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(s.short, sx, sy - 10);
    });

    // 플레이어 위치 + 시선 방향 삼각형
    const px = mapX(ps.x), py = mapY(ps.z);
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(-ps.yaw);
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(5.5, 6);
    ctx.lineTo(-5.5, 6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function updateStationHUD(ps) {
    const near = ps.nearbyStation;
    const prompt = $('interaction-prompt');
    const cDock = $('context-dock');
    const sDock = $('station-dock');
    const sTitle = $('station-dock-title');

    document.querySelectorAll('.qnav-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-tp') === near);
    });

    if (near === 'anvil') {
      prompt.textContent = isOnCooldown() ? '⏳ 망치 쿨타임 중...' : '[SPACE / 클릭] 모루 강화';
      cDock.classList.remove('hidden');
      sDock.classList.add('hidden');
    } else if (near === 'mother') {
      prompt.textContent = '[E / 클릭] 🔔 어머니 납부 카운터 열기';
      cDock.classList.add('hidden');
      sDock.classList.remove('hidden');
      sTitle.textContent = '👹 어머니 납부 카운터';
    } else if (near === 'shop') {
      prompt.textContent = '[E / 클릭] 🎰 유물 & 보험 상점 열기';
      cDock.classList.add('hidden');
      sDock.classList.remove('hidden');
      sTitle.textContent = '🎰 유물 & 보험 자판기';
    } else if (near === 'vault') {
      prompt.textContent = '[E / 클릭] 📦 대학 보관 진열대 열기';
      cDock.classList.add('hidden');
      sDock.classList.remove('hidden');
      sTitle.textContent = '📦 대학 보관 진열대';
    } else if (near === 'codex') {
      prompt.textContent = '[E / 클릭] 📘 334 대학 도감 · 기록 열기';
      cDock.classList.add('hidden');
      sDock.classList.remove('hidden');
      sTitle.textContent = '📘 334 대학 도감 · 기록 서재';
    } else if (near === 'exit') {
      const unlocked = engine.isNobelDoorUnlocked();
      const vv = engine.getVaultTotalValue();
      const vt = engine.getNobelTargetValue();
      prompt.textContent = unlocked
        ? '[E / 클릭] 🏆 뒤편 문으로 나가 노벨상 수상!'
        : `[E / 클릭] 🔒 뒤편 문 (진열장 ${fmt(vv)} / ${fmt(vt)})`;
      cDock.classList.add('hidden');
      sDock.classList.remove('hidden');
      sTitle.textContent = unlocked
        ? '🏆 스톡홀름 노벨상 시상식장 문 (개방됨!)'
        : '🚪 뒤편 출입문 (진열장 100만 코인 필요)';
    } else {
      prompt.textContent = 'WASD로 시설 근처로 이동하세요';
      cDock.classList.add('hidden');
      sDock.classList.add('hidden');
    }
    lastNearbyStation = near;
  }

  // ==================== 전체 HUD 렌더 ====================
  function renderAll(opts = {}) {
    pruneSelection();
    renderHUD();
    renderForgeDock();
    renderLogs();
    syncFeverTimerLoop();
    syncScene3D(!!opts.force3d, !!opts.drop3d);
  }

  function renderHUD() {
    const st = engine.state;
    const locked = engine.getLockedRegion();
    $('hud-day').textContent = `DAY ${st.day}`;
    $('hud-coins').textContent = fmt(st.coins);
    $('hud-demand').textContent = `${fmt(engine.getDailyDemand())}`;
    const totalSlots = Math.max(BALANCE.MOTHER.MAX_PATIENCE, st.patience);
    const hearts = '♥'.repeat(Math.max(0, st.patience)) + '♡'.repeat(Math.max(0, totalSlots - st.patience));
    $('hud-patience').textContent = hearts;
    const remLogos = engine.getDailyLogosRemaining();
    const maxLogos = engine.getMaxDailyLogos();
    $('hud-daily-logos').textContent = `${remLogos} / ${maxLogos}`;
    $('hud-daily-logos-bar').style.width = `${Math.min(100, Math.round((remLogos / Math.max(1, maxLogos)) * 100))}%`;

    const rPill = $('hud-region-pill');
    const canSwitch = engine.canSwitchRegionMode();
    if (st.regionMode === 'all') {
      $('hud-region').textContent = '🇰🇷 전국 통합';
      rPill.classList.add('locked');
    } else if (locked) {
      $('hud-region').textContent = `🎲 ${locked.name}`;
      rPill.classList.add('locked');
    } else {
      $('hud-region').textContent = '🎲 랜덤 대기';
      rPill.classList.remove('locked');
    }
    rPill.classList.toggle('can-switch', canSwitch);
    rPill.classList.toggle('mode-locked', !canSwitch);
    const swHint = $('hud-region-switch-hint');
    if (swHint) swHint.classList.toggle('hidden', !canSwitch);

    $('btn-toggle-mute').textContent = Audio.muted ? '🔇' : '🔊';
    $('relic-count').textContent = `유물 ${st.relics.length}/${BALANCE.RELICS.length}`;
  }

  function renderForgeDock() {
    const st = engine.state;
    const item = st.activeItem;
    const region = engine.getLockedRegion();
    const tierInfo = BALANCE.TIERS[item.tier] || BALANCE.TIERS[0];
    const value = engine.getItemValue(item);
    const isFever = engine.isFeverActive();

    const tierBadge = $('item-tier-badge');
    tierBadge.textContent = tierInfo.name;
    tierBadge.style.color = tierInfo.color;
    tierBadge.style.borderColor = tierInfo.border;
    tierBadge.style.background = tierInfo.bg;

    const regBadge = $('item-region-badge');
    const isAllMode = st.regionMode === 'all';
    const itemRegion = item && item.university ? engine.getRegion(item.university.regionId) : region;
    if (item && item.regionId === 'WORLD') {
      regBadge.textContent = '🌍 세계 초월 명문';
      regBadge.style.color = '#7dd3fc';
      regBadge.style.borderColor = '#fde047';
    } else if (isAllMode) {
      regBadge.textContent = item && item.university ? `📍 ${itemRegion.name} (전국)` : '🇰🇷 전국 통합 (334)';
      regBadge.style.color = '#fbbf24';
      regBadge.style.borderColor = 'rgba(251,191,36,0.5)';
    } else if (itemRegion) {
      regBadge.textContent = `🎲 ${itemRegion.name}`;
      regBadge.style.color = itemRegion.accent;
      regBadge.style.borderColor = itemRegion.color;
    } else {
      regBadge.textContent = '다음 강화 시 랜덤';
      regBadge.style.color = '#e2e8f0';
      regBadge.style.borderColor = 'rgba(148,163,184,0.35)';
    }

    const tmBadge = $('item-trademark-badge');
    if (tmBadge) {
      if (item.tier > 0 && item.university && typeof getUniversityTrademark === 'function') {
        const tm = getUniversityTrademark(item.university);
        tmBadge.textContent = `✨ ${tm.icon} ${tm.label}`;
        tmBadge.classList.remove('hidden');
      } else {
        tmBadge.classList.add('hidden');
      }
    }

    const promoBadge = $('item-promo-badge');
    if (item.promotionLevel > 0) {
      promoBadge.classList.remove('hidden');
      promoBadge.textContent = engine.getPromotionLabel(item.promotionLevel);
    } else {
      promoBadge.classList.add('hidden');
    }

    $('item-name').textContent = item.level > 0 ? `+${item.level} ${item.name}` : item.name;
    $('item-value').textContent = fmt(value);

    const hint = $('next-evolution-hint');
    if (isAllMode) {
      const mapped = engine.getUniversityForLevel('ALL', Math.max(1, item.level), item.univId);
      if (item.level === 0) {
        hint.textContent = `다음(+1 전국): 17개 지역 ${mapped.currentBracket.universities.length}개 대학 중 랜덤 진화!`;
      } else if (mapped.nextBracket) {
        const gap = mapped.nextBracket.minLevel - item.level;
        const isWorldNext = mapped.nextBracket.minLevel >= 12;
        hint.textContent = isWorldNext
          ? `다음(+${mapped.nextBracket.minLevel} 🌍세계 명문): ${mapped.nextBracket.universities.map((x) => x.shortName).join(' · ')}`
          : `다음(+${mapped.nextBracket.minLevel}, ${gap}단계): 전국 ${mapped.nextBracket.universities.length}개 대학 풀`;
      } else {
        hint.textContent = '🌌 세계 최정상 MIT 도달! 이후 초월 진급';
      }
    } else if (region) {
      const mapped = engine.getUniversityForLevel(region.id, Math.max(1, item.level), item.univId);
      if (item.level === 0) {
        hint.textContent = `다음(+1): ${mapped.currentBracket.universities.map((x) => x.shortName).join(' · ')}`;
      } else if (mapped.nextBracket) {
        const gap = mapped.nextBracket.minLevel - item.level;
        hint.textContent = mapped.nextBracket.minLevel >= 12
          ? `다음(+${mapped.nextBracket.minLevel} 🌍세계 명문): ${mapped.nextBracket.universities.map((x) => x.shortName).join(' · ')}`
          : `다음(+${mapped.nextBracket.minLevel}, ${gap}단계): ${mapped.nextBracket.universities.map((x) => x.shortName).join(' · ')}`;
      } else {
        hint.textContent = region.id === 'seoul' ? '🌌 세계 최정상 MIT 도달! 이후 초월 진급' : `🏆 ${region.name} 최상위 도달! 이후 특별 진급`;
      }
    } else {
      hint.textContent = '강화를 치면 17개 지역 중 1곳이 랜덤 선정됩니다! (파손 시 재추첨)';
    }

    const req = BALANCE.FEVER.REQUIRED_STREAK;
    $('streak-text').textContent = isFever ? '🔥 피버!' : `열공 ${st.streak}/${req}`;
    $('streak-dots').innerHTML = Array.from({ length: req }, (_, i) => `<span class="streak-dot ${isFever || i < st.streak ? 'filled' : ''}"></span>`).join('');

    // 확률 바
    const { effective, insuranceArmed } = engine.getEffectiveProbabilities(item.level);
    const defs = [
      { key: 'greatSuccess', label: '대성공', seg: 'seg-great', color: '#facc15' },
      { key: 'success', label: '성공', seg: 'seg-success', color: '#4ade80' },
      { key: 'keep', label: '유지', seg: 'seg-keep', color: '#94a3b8' },
      { key: 'fail', label: '실패', seg: 'seg-fail', color: '#fb923c' },
      { key: 'break', label: '파손', seg: 'seg-break', color: '#ef4444' }
    ];
    $('prob-stacked-bar').innerHTML = defs.map((d) => effective[d.key] > 0 ? `<div class="prob-seg ${d.seg}" style="width:${effective[d.key]}%"></div>` : '').join('');
    $('prob-inline-text').innerHTML = defs.map((d) => {
      if (d.key === 'break' && insuranceArmed) {
        return `<span style="color:#38bdf8">🛡️ 파손 0% (보험)</span>`;
      }
      return `<span style="color:${d.color}">${d.label} ${effective[d.key]}%</span>`;
    }).join('');

    if (!isOnCooldown()) {
      const enhBtn = $('btn-enhance');
      const canForge = engine.canEnhanceActiveItem();
      enhBtn.disabled = st.gameOver || !canForge;
      $('enhance-label').textContent = isFever ? '🔥 열공 피버 강화!' : (!canForge ? '오늘 로고 소진 (제출/상점)' : '강화하기');
    }

    const insBtn = $('btn-insurance');
    insBtn.classList.toggle('active-on', insuranceArmed);
    insBtn.title = '다음 1회 강화만 파손 0% (파손이 안 나와도 1장 소모)';
    insBtn.innerHTML = insuranceArmed
      ? `🛡️ 1회 파손 0% ON <span id="ins-count">(${st.consumables.insurance})</span>`
      : `🛡️ 1회 보험 [G] <span id="ins-count">(${st.consumables.insurance})</span>`;

    $('btn-bank').disabled = st.gameOver || item.tier === 0 || st.inventory.length >= engine.getMaxInventorySlots();
    $('btn-sell-active').disabled = st.gameOver || item.tier === 0;
    $('btn-sell-active').textContent = item.tier > 0 ? `💵 환전 (+${fmt(engine.getSellValue(item))})` : '💵 환전 [V]';

    const recBtn = $('btn-recover');
    if (st.lastBrokenItem) {
      recBtn.classList.remove('hidden');
      recBtn.textContent = `🩹 복구 (${st.lastBrokenItem.shortName})`;
    } else {
      recBtn.classList.add('hidden');
    }

    const cwBtn = $('btn-clockwork');
    if (cwBtn) {
      const cwCnt = (st.consumables && st.consumables.clockwork) || 0;
      const canRewind = !st.gameOver && cwCnt > 0 && !!st.lastBrokenItem;
      cwBtn.disabled = st.gameOver || !canRewind;
      cwBtn.classList.toggle('ready-rewind', canRewind);
      cwBtn.innerHTML = st.lastBrokenItem
        ? `🕰️ 태엽 복원 [T] <span id="clockwork-count">(${cwCnt})</span>`
        : `🕰️ 시계 태엽 [T] <span id="clockwork-count">(${cwCnt})</span>`;
      cwBtn.title = st.lastBrokenItem
        ? `파손 전 [+${st.lastBrokenItem.level} ${st.lastBrokenItem.shortName}] 상태를 100% 그대로 되돌립니다!`
        : '파손 후 사용하면 파손 전 대학교와 강화 단계를 100% 그대로 복원합니다 (상점 50,000 코인)';
    }
  }

  function renderLogs() {
    $('forge-log').innerHTML = (engine.state.logs || []).slice(0, 10).map((entry) => `<li class="log-${esc(entry.kind)}">[D${entry.day}] ${esc(entry.text)}</li>`).join('');
  }

  function syncFeverTimerLoop() {
    const active = engine.isFeverActive();
    const banner = $('fever-banner');
    if (!active) {
      banner.classList.add('hidden');
      if (feverInterval) { clearInterval(feverInterval); feverInterval = null; }
      return;
    }
    banner.classList.remove('hidden');
    if (feverInterval) return;
    const totalDur = engine.getFeverDurationMs();
    feverInterval = setInterval(() => {
      const rem = engine.getFeverRemainingMs();
      if (rem <= 0) { clearInterval(feverInterval); feverInterval = null; renderAll(); return; }
      $('fever-timer-text').textContent = `${(rem / 1000).toFixed(1)}s`;
      $('fever-timer-bar').style.width = `${Math.min(100, (rem / totalDur) * 100)}%`;
    }, 60);
  }

  // ==================== 지역 배정 룰렛 ====================
  function showRegionRoulette(targetRegion, onDone) {
    openModal('modal-roulette');
    const nameEl = $('roulette-name');
    const tagEl = $('roulette-tagline');
    const resArea = $('roulette-result-area');
    const okBtn = $('btn-roulette-confirm');
    resArea.classList.add('hidden');

    let step = 0;
    const total = 18;
    const tick = () => {
      step += 1;
      if (step < total) {
        const r = REGIONS[step % REGIONS.length];
        nameEl.textContent = r.name;
        nameEl.style.color = r.accent;
        tagEl.textContent = r.tagline;
        Audio.playRouletteTick();
        setTimeout(tick, 42 + Math.pow(step / total, 2.2) * 165);
      } else {
        nameEl.textContent = targetRegion.name;
        nameEl.style.color = targetRegion.accent;
        tagEl.textContent = targetRegion.tagline;
        resArea.classList.remove('hidden');
        Audio.playRegionLock();
        okBtn.onclick = () => {
          closeModal('modal-roulette');
          if (onDone) onDone();
        };
      }
    };
    tick();
  }

  // ==================== 강화 실행 (첫 강화 지역 선택 + 엄격 쿨타임!) ====================
  function executeEnhance(forcedRegionId = null) {
    const isFever = engine.isFeverActive();
    const result = engine.enhance(null, Date.now(), forcedRegionId);
    if (!result.ok) {
      showToast(result.message, 'fail', 1800);
      return;
    }

    const cdMs = startEnhanceCooldown(isFever);

    const applyVisuals = () => {
      motherCustomLine = null;
      motherMood = 'normal';
      Audio.playSwingWhoosh();

      const onImpact = () => {
        Audio.playHammer();
        if (result.justLockedRegion && hasShownFirstRoulette) {
          Audio.playRegionLock();
        }
        const insSpentSuffix = (result.insuranceConsumed && !result.insuranceSavedBreak) ? ' · 보험 소모' : '';
        if (result.outcome === 'greatSuccess') {
          Audio.playGreatSuccess();
          flashVignette('flash-gold', 560);
          showToast(`✨ 대성공! +${result.prevLevel} → +${result.newLevel}${insSpentSuffix}`, 'great', 1650);
        } else if (result.outcome === 'success') {
          Audio.playSuccess();
          showToast((result.justLockedRegion ? `🎲 새 지역: ${result.justLockedRegion.shortName} · +${result.newLevel}!` : `🔨 강화 성공! +${result.newLevel}`) + insSpentSuffix, 'success', 1500);
        } else if (result.outcome === 'keep') {
          if (result.insuranceSavedBreak) {
            Audio.playInsuranceBlock();
            showToast('🛡️ 1회 보험 발동! 파손 방어 (1장 소모)', 'keep', 1650);
          } else {
            Audio.playKeep();
            showToast((result.failGuarded ? '🔩 모루 발동! 하락 방어' : '➖ 강화 유지') + insSpentSuffix, 'keep', 1400);
          }
        } else if (result.outcome === 'fail') {
          Audio.playFail();
          flashVignette('flash-red', 320);
          showToast(`📉 강화 실패… +${result.newLevel}${insSpentSuffix}`, 'fail', 1500);
        } else if (result.outcome === 'break') {
          Audio.playBreak();
          flashVignette('flash-red', 720);
          motherMood = 'angry';
          motherCustomLine = '아이구! 대학 로고가 깨졌구나… 다음엔 새 지역에서 다시 두드려!';
          showToast(engine.state.regionMode === 'random' ? `💥 파손! ${result.brokenItem.shortName} 소멸 · 다음 지역 랜덤!` : `💥 파손! ${result.brokenItem.shortName} 소멸`, 'break', 2000);
        }
        if (result.evolved && result.outcome !== 'break') {
          Audio.playEvolution();
          flashVignette('flash-purple', 620);
          showToast(result.justLockedRegion ? `🎲 [${result.justLockedRegion.shortName}] ${result.item.name}!` : `🎓 진화! ${result.item.name}`, 'evolution', 1900);
        }
        if (result.feverStarted) Audio.playFeverStart();
        if (result.regionCompletedNow) showToast('🏆 지역 도감 100% 완성! 가치 +15% 영구 적용!', 'great', 2400);

        if (result.outcome !== 'break' && engine.getItemValue(result.item) >= engine.getDailyDemand() && selectedKeys.size === 0) {
          selectedKeys.add('active');
        }
        renderAll();
      };

      if (scene3d && scene3d.enabled) {
        scene3d.playStrike(result, cdMs, onImpact);
      } else {
        onImpact();
      }
    };

    if (result.justLockedRegion && !hasShownFirstRoulette) {
      hasShownFirstRoulette = true;
      showRegionRoulette(result.justLockedRegion, applyVisuals);
      renderHUD();
      return;
    }
    applyVisuals();
  }

  function handleEnhance() {
    Audio.unlock();
    if (isAnyModalOpen()) return;
    if (previewingUniv) exitPreview();
    if (engine.state.gameOver) return;

    if (isOnCooldown()) {
      const rem = ((enhanceCooldownUntil - Date.now()) / 1000).toFixed(1);
      showToast(`⏳ 망치 준비 중… ${rem}초 후 가능`, 'keep', 700);
      return;
    }

    // 최초 시작 시 아직 모드(랜덤 지역 / 번외 전국 통합) 미선택이면 선택 모달 표시!
    if (engine.state.regionMode === null) {
      openModeSelectModal(true);
      return;
    }

    executeEnhance(null);
  }

  // ==================== 스테이션 상호작용 ====================
  function interactWithStation(stationId) {
    Audio.unlock();
    if (isAnyModalOpen()) return;
    if (stationId === 'anvil') {
      handleEnhance();
    } else if (stationId === 'mother') {
      Audio.playBell();
      if (scene3d) scene3d.ringBell();
      renderMotherModal();
      openModal('modal-mother');
    } else if (stationId === 'shop') {
      renderShopModal();
      openModal('modal-shop');
    } else if (stationId === 'vault') {
      renderVaultModal();
      openModal('modal-vault');
    } else if (stationId === 'codex') {
      activeCodexRegion = engine.state.lockedRegion || REGIONS[0].id;
      renderCodexModal();
      openModal('modal-codex');
    } else if (stationId === 'exit') {
      if (!engine.isNobelDoorUnlocked()) {
        const vv = engine.getVaultTotalValue();
        const vt = engine.getNobelTargetValue();
        showToast(`🔒 진열장 가치 ${fmt(vt - vv)} 코인 부족! (${fmt(vv)} / ${fmt(vt)})`, 'keep', 1900);
        return;
      }
      const res = engine.triggerNobelEnding();
      if (res.ok) {
        if (typeof Audio.playNobelEnding === 'function') Audio.playNobelEnding();
        flashVignette('flash-gold', 900);
        showNobelEndingModal(res);
        renderAll();
      }
    }
  }

  // ==================== 모달 렌더러 ====================
  function renderMotherModal() {
    const st = engine.state;
    const phase = engine.getMotherPhase();
    const demand = engine.getDailyDemand();
    const selVal = getSelectedTotal();
    const ready = selVal >= demand;

    $('mother-modal-title').textContent = `👹 ${phase.title}`;
    $('mother-threat').textContent = phase.threatLabel;
    const totalSlots = Math.max(BALANCE.MOTHER.MAX_PATIENCE, st.patience);
    $('mother-patience').textContent = '♥'.repeat(Math.max(0, st.patience)) + '♡'.repeat(Math.max(0, totalSlots - st.patience));
    const portraitEl = $('mother-modal-portrait');
    if (portraitEl && Emblems.renderMotherPortraitSVG) {
      portraitEl.innerHTML = Emblems.renderMotherPortraitSVG(phase, motherCustomLine ? motherMood : (ready ? 'ready' : 'normal'));
    }
    $('mother-speech').textContent = motherCustomLine || engine.getMotherDialogue(ready ? 'ready' : 'normal');
    $('demand-target').textContent = `${fmt(demand)} 코인`;
    $('demand-selected').textContent = `${fmt(selVal)} 코인`;
    const bar = $('demand-progress-bar');
    bar.style.width = `${Math.min(100, Math.round((selVal / Math.max(1, demand)) * 100))}%`;
    bar.classList.toggle('ready', ready);
    const statusEl = $('demand-status');
    statusEl.className = `demand-status ${ready ? 'ready' : ''}`;
    statusEl.textContent = ready
      ? `충족 완료! (초과 환급 +${fmt(Math.round((selVal - demand) * engine.getSurplusRefundRate()))} 코인)`
      : `부족: ${fmt(demand - selVal)} 코인`;
    $('btn-submit-mother').disabled = st.gameOver || !ready;

    const candidates = [];
    if (st.activeItem && st.activeItem.tier > 0) candidates.push({ key: 'active', label: `[강화대] +${st.activeItem.level} ${st.activeItem.name}`, item: st.activeItem });
    st.inventory.forEach((it) => candidates.push({ key: it.uid, label: `[보관함] +${it.level} ${it.name}`, item: it }));

    const listEl = $('mother-submit-list');
    if (!candidates.length) {
      listEl.innerHTML = '<div class="empty-hint">제출할 대학교가 없습니다. 먼저 모루에서 군대 휘장을 강화하세요!</div>';
      return;
    }
    listEl.innerHTML = candidates.map((c) => {
      const checked = selectedKeys.has(c.key);
      return `
        <div class="inv-item ${checked ? 'selected' : ''}">
          <div class="inv-item-top">
            <input type="checkbox" class="inv-checkbox" data-select-key="${esc(c.key)}" ${checked ? 'checked' : ''}>
            <div class="inv-info">
              <div class="inv-name">${esc(c.label)}</div>
              <div class="inv-val">${fmt(engine.getItemValue(c.item))} 코인</div>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  function renderVaultModal() {
    const st = engine.state;
    $('inv-count').textContent = `${st.inventory.length} / ${engine.getMaxInventorySlots()}`;
    const vv = engine.getVaultTotalValue();
    const vt = engine.getNobelTargetValue();
    const pct = Math.min(100, Math.round((vv / Math.max(1, vt)) * 100));
    const unlocked = vv >= vt;
    if ($('vault-total-val')) $('vault-total-val').textContent = `${fmt(vv)} / ${fmt(vt)} 코인 (${pct}%)`;
    if ($('vault-nobel-bar')) {
      $('vault-nobel-bar').style.width = `${pct}%`;
      $('vault-nobel-bar').classList.toggle('ready', unlocked);
    }
    if ($('vault-nobel-status')) {
      $('vault-nobel-status').className = `demand-status ${unlocked ? 'ready' : ''}`;
      $('vault-nobel-status').textContent = unlocked
        ? '🏆 조건 달성! [6] 뒤편 황금 문으로 나가 노벨상을 수상하세요!'
        : `노벨상 문 개방까지 ${fmt(vt - vv)} 코인 부족`;
    }
    const listEl = $('vault-list');
    if (!st.inventory.length) {
      listEl.innerHTML = '<div class="empty-hint">보관된 대학이 없습니다. 모루에서 [F] 또는 [보관] 버튼을 눌러 전시해 보세요!</div>';
      return;
    }
    listEl.innerHTML = st.inventory.map((it) => `
      <div class="inv-item">
        <div class="inv-item-top">
          <div class="inv-info">
            <div class="inv-name">+${it.level} ${esc(it.name)}</div>
            <div class="inv-val">${fmt(engine.getItemValue(it))} 코인</div>
          </div>
        </div>
        <div class="inv-btns">
          <button type="button" data-swap="${esc(it.uid)}">모루로 올리기</button>
          <button type="button" data-sell-inv="${esc(it.uid)}">환전 (+${fmt(engine.getSellValue(it))})</button>
        </div>
      </div>
    `).join('');
  }

  function renderShopModal() {
    const st = engine.state;
    $('shop-coins').textContent = fmt(st.coins);
    $('shop-consumables').innerHTML = BALANCE.CONSUMABLES.map((c) => {
      let extra = '', disabled = st.coins < c.price;
      if (c.id === 'insurance') extra = ` (보유: ${st.consumables.insurance}장)`;
      else if (c.id === 'drink') {
        const left = (BALANCE.ECONOMY.MAX_DAILY_EXTRA_LOGOS || 1) - st.consumables.drinksBoughtToday;
        extra = ` (오늘 잔여: ${left}회)`;
        if (left <= 0) disabled = true;
      } else if (c.id === 'recovery') {
        if (st.lastBrokenItem) extra = ` (대상: +${st.lastBrokenItem.level} ${esc(st.lastBrokenItem.shortName)})`;
        else { extra = ' (파손 기록 없음)'; disabled = true; }
      } else if (c.id === 'clockwork') {
        extra = ` (보유: ${(st.consumables && st.consumables.clockwork) || 0}개)`;
      } else if (c.id === 'patience') {
        const maxCap = BALANCE.MOTHER.MAX_PATIENCE_CAP || 5;
        extra = ` (현재: ${st.patience}/${maxCap})`;
        if (st.patience >= maxCap) disabled = true;
      }
      return `<div class="shop-card"><div><div class="shop-card-top"><span class="shop-icon">${c.icon}</span><span class="shop-name">${esc(c.name)}${extra}</span></div><p class="shop-desc">${esc(c.desc)}</p></div><button class="btn btn-primary shop-buy-btn" type="button" data-buy-consumable="${c.id}" ${disabled ? 'disabled' : ''}>구매 (${fmt(c.price)} 코인)</button></div>`;
    }).join('');

    $('shop-relics').innerHTML = BALANCE.RELICS.map((r) => {
      const owned = engine.hasRelic(r.id);
      return `<div class="shop-card ${owned ? 'owned' : ''}"><div><div class="shop-card-top"><span class="shop-icon">${r.icon}</span><span class="shop-name">${esc(r.name)}</span></div><p class="shop-desc">${esc(r.desc)}</p></div><button class="btn ${owned ? 'btn-sec' : 'btn-primary'} shop-buy-btn" type="button" data-buy-relic="${r.id}" ${owned || st.coins < r.price ? 'disabled' : ''}>${owned ? '✅ 보유 중' : `구매 (${fmt(r.price)} 코인)`}</button></div>`;
    }).join('');
  }

  function renderCodexModal() {
    const overall = engine.getRegionCodexStats();
    $('codex-total-progress').textContent = `${overall.discovered} / ${overall.total} (${overall.pct}%)`;
    if (!activeCodexRegion) activeCodexRegion = engine.state.lockedRegion || REGIONS[0].id;

    $('codex-region-tabs').innerHTML = REGIONS.map((r) => {
      const stat = engine.getRegionCodexStats(r.id);
      const isLocked = engine.state.lockedRegion === r.id;
      return `<button type="button" class="region-tab ${activeCodexRegion === r.id ? 'active' : ''} ${isLocked ? 'locked-region' : ''}" data-codex-region="${r.id}">${isLocked ? '🔒 ' : ''}${r.shortName} (${stat.discovered}/${stat.total})</button>`;
    }).join('') + (() => {
      const wStat = engine.getRegionCodexStats('WORLD');
      return `<button type="button" class="region-tab world-tab ${activeCodexRegion === 'WORLD' ? 'active' : ''}" data-codex-region="WORLD">🌍 세계 명문 (${wStat.discovered}/${wStat.total})</button>`;
    })();

    const q = (codexSearchQuery || '').trim().toLowerCase();
    let list;
    if (q) {
      const allPool = UNIVERSITIES.concat(WORLD_UNIVERSITIES);
      list = allPool.filter((u) => {
        const reg = engine.getRegion(u.regionId);
        return `${u.name} ${u.shortName} ${u.city} ${u.type} ${reg ? reg.name + ' ' + reg.shortName : ''}`.toLowerCase().includes(q);
      });
      $('codex-region-summary').innerHTML = `<div><strong>검색 결과:</strong> "${esc(codexSearchQuery.trim())}"</div><div><strong>${list.length}개</strong> 캠퍼스</div>`;
    } else {
      const region = engine.getRegion(activeCodexRegion);
      const stat = engine.getRegionCodexStats(activeCodexRegion);
      list = engine.getRegionUniversities(activeCodexRegion);
      $('codex-region-summary').innerHTML = `<div><strong>${esc(region.name)}</strong> — ${esc(region.tagline)}</div><div>수집: <strong>${stat.discovered} / ${stat.total} (${stat.pct}%)</strong></div>`;
    }

    $('codex-grid').innerHTML = list.map((u) => {
      const uReg = engine.getRegion(u.regionId);
      const discovered = engine.meta.discoveredIds.includes(u.id);
      const fake = { uid: 'cdx_' + u.id, level: u.minLevel, tier: u.tier, university: u, promotionLevel: 0 };
      const em = discovered
        ? Emblems.renderItemEmblemSVG(fake, uReg, { small: true })
        : `<svg viewBox="0 0 220 220" class="emblem-svg"><path d="M110 20 L180 48 L174 134 C168 172 140 194 110 206 C80 194 52 172 46 134 L40 48 Z" fill="#1e293b" stroke="#475569" stroke-width="6"/><text x="110" y="122" text-anchor="middle" fill="#64748b" font-size="60" font-weight="900">?</text></svg>`;
      const prevBtn = (discovered && scene3d && scene3d.enabled) ? `<button type="button" class="codex-preview-btn" data-preview-univ="${esc(u.id)}">🔍 3D로 보기</button>` : '';
      const tm = typeof getUniversityTrademark === 'function' ? getUniversityTrademark(u) : { icon: '🛡️', label: '' };
      const tmLine = discovered ? `<div class="codex-trademark">${esc(tm.icon)} ${esc(tm.label)}</div>` : '';
      return `<div class="codex-card ${discovered ? '' : 'undiscovered'}"><div class="codex-emblem">${em}</div><div class="codex-name">${discovered ? esc(u.name) : '???'}</div><div class="codex-meta">${discovered ? `${esc(uReg.shortName)} ${esc(u.city)} · +${u.minLevel}` : `${esc(uReg.shortName)} · +${u.minLevel}`}</div>${tmLine}<div class="codex-val">${discovered ? `${fmt(u.baseValue)} 코인 (가상)` : '미발견'}</div>${prevBtn}</div>`;
    }).join('');
  }

  function renderRecordsModal() {
    const m = engine.meta, st = engine.state, codex = engine.getRegionCodexStats();
    const bestReg = m.bestRegionId ? engine.getRegion(m.bestRegionId) : null;
    $('records-summary').innerHTML = `
      <div class="stat-tile"><span>최고 가치 대학</span><strong>${esc(m.bestUnivName)}</strong></div>
      <div class="stat-tile"><span>최고 가치</span><strong>${fmt(m.bestValue)} 코인</strong></div>
      <div class="stat-tile"><span>최고 단계</span><strong>+${m.bestLevel}</strong></div>
      <div class="stat-tile"><span>최장 생존</span><strong>${m.bestStreakDays}일</strong></div>
      <div class="stat-tile"><span>최고 지역</span><strong>${bestReg ? esc(bestReg.name) : '-'}</strong></div>
      <div class="stat-tile"><span>도감 수집률</span><strong>${codex.discovered}/${codex.total} (${codex.pct}%)</strong></div>
      <div class="stat-tile"><span>총 강화</span><strong>${fmt(m.totalEnhances)}회</strong></div>
      <div class="stat-tile"><span>총 파손</span><strong>${fmt(m.totalBreaks)}회</strong></div>
    `;
    const endBox = $('records-endings');
    if (endBox) {
      const unlocked = Array.isArray(m.endingsUnlocked) ? m.endingsUnlocked : [];
      const hasMil = unlocked.includes('military_career');
      const hasNobel = unlocked.includes('nobel_prize');
      endBox.innerHTML = `
        <div class="ending-card ${hasMil ? 'unlocked-bad' : ''}">
          <div class="ending-card-title">${hasMil ? '🎖️ 직업군인 말뚝 엔딩 (달성!)' : '🔒 배드 엔딩 (미달성)'}</div>
          <div class="ending-card-desc">${hasMil ? '어머니 인내심이 모두 소진되어 군대에 말뚝을 박았습니다.' : '조건: 어머니의 인내심이 0이 될 때'}</div>
        </div>
        <div class="ending-card ${hasNobel ? 'unlocked' : ''}">
          <div class="ending-card-title">${hasNobel ? '🏆 노벨상 수상 진 엔딩 (달성!)' : '🔒 진 엔딩 (미달성)'}</div>
          <div class="ending-card-desc">${hasNobel ? '진열장 100만 코인을 모아 뒤편 황금문으로 나가 노벨상을 수상했습니다!' : '조건: 진열장 총 가치 1,000,000 코인 달성 후 뒤편 문 개방'}</div>
        </div>
      `;
    }

    const body = $('records-history-body');
    body.innerHTML = st.dayHistory.length
      ? st.dayHistory.map((h) => `<tr><td>DAY ${h.day}</td><td>${fmt(h.demand)}</td><td>${fmt(h.submittedValue)}</td><td>${esc(h.submittedItems)}</td><td class="${h.passed ? 'badge-pass' : 'badge-fail'}">${h.passed ? '통과' : '미달'}</td><td>${h.reward > 0 ? '+' + fmt(h.reward) : '-'}</td></tr>`).join('')
      : '<tr><td colspan="6" style="text-align:center;color:#94a3b8;">아직 기록된 날짜가 없습니다.</td></tr>';
  }

  function showGameOverModal() {
    const st = engine.state, reg = engine.getLockedRegion();
    if ($('ending-military-art') && Emblems.renderEndingMilitarySVG) {
      $('ending-military-art').innerHTML = Emblems.renderEndingMilitarySVG();
    }
    $('gameover-stats').innerHTML = `
      <div class="stat-tile"><span>복무 전환일</span><strong>DAY ${st.day}</strong></div>
      <div class="stat-tile"><span>도전 지역</span><strong>${reg ? esc(reg.name) : '미배정'}</strong></div>
      <div class="stat-tile"><span>최고 대학</span><strong>${esc(st.runBestUnivName)}</strong></div>
      <div class="stat-tile"><span>최고 가치</span><strong>${fmt(st.runBestValue)} 코인</strong></div>
    `;
    openModal('modal-gameover');
  }

  function showNobelEndingModal(res) {
    const st = engine.state;
    if ($('ending-nobel-art') && Emblems.renderEndingNobelSVG) {
      $('ending-nobel-art').innerHTML = Emblems.renderEndingNobelSVG();
    }
    $('ending-nobel-stats').innerHTML = `
      <div class="stat-tile"><span>수상 달성일</span><strong>DAY ${st.day}</strong></div>
      <div class="stat-tile"><span>진열장 총 가치</span><strong>${fmt(res.vaultValue)} 코인</strong></div>
      <div class="stat-tile"><span>최고 대학</span><strong>${esc(st.runBestUnivName)}</strong></div>
      <div class="stat-tile"><span>보관 대학 수</span><strong>${st.inventory.length}개</strong></div>
    `;
    const listEl = $('ending-nobel-vault-list');
    if (listEl) {
      listEl.innerHTML = st.inventory.map((it) => `<span class="ending-vault-chip">+${it.level} ${esc(it.shortName)} (${fmt(engine.getItemValue(it))})</span>`).join('');
    }
    openModal('modal-ending-nobel');
  }

  function enterPreview(univId) {
    const u = UNIVERSITIES.concat(WORLD_UNIVERSITIES).find((x) => x.id === univId);
    if (!u || !scene3d) return;
    const reg = engine.getRegion(u.regionId);
    previewingUniv = u;
    scene3d.setPreviewItem({ uid: 'prev_' + u.id, regionId: u.regionId, level: u.minLevel, tier: u.tier, univId: u.id, university: u, promotionLevel: 0, name: u.name, shortName: u.shortName }, reg);
    $('preview-banner').classList.remove('hidden');
    $('preview-banner-text').textContent = `🔍 3D 감상 중: [${reg.shortName}] ${u.name}`;
    closeModal('modal-codex');
  }

  function exitPreview() {
    if (!previewingUniv) return;
    previewingUniv = null;
    $('preview-banner').classList.add('hidden');
    if (scene3d) scene3d.clearPreview(engine.state.activeItem, engine.getLockedRegion());
    syncScene3D(true, false);
  }

  function resetRun(keepMeta = true) {
    selectedKeys.clear();
    motherMood = 'normal';
    motherCustomLine = null;
    previewingUniv = null;
    hasShownFirstRoulette = false;
    enhanceCooldownUntil = 0;
    cooldownWasActive = false;
    $('preview-banner').classList.add('hidden');
    engine.startNewRun(keepMeta);
    activeCodexRegion = null;
    closeModal('modal-gameover');
    closeModal('modal-mother');
    if (scene3d) scene3d.teleportToStation('anvil');
    renderAll({ force3d: true, drop3d: true });
    showToast(keepMeta ? '새 게임 시작! 지역이 초기화되었습니다.' : '완전 초기화 완료!', 'keep', 1600);
  }

  // ==================== 이벤트 바인딩 ====================
  function bindEvents() {
    $('btn-enhance').addEventListener('click', handleEnhance);
    $('hud-region-pill').addEventListener('click', () => {
      Audio.unlock();
      if (!engine.canSwitchRegionMode()) {
        showToast('🔒 현재 로고 강화 중입니다. 새 로고(+0) 시작 때 지역 모드를 바꿀 수 있습니다.', 'keep', 1800);
        return;
      }
      Audio.playSelect();
      openModeSelectModal(false);
    });
    $('btn-mode-random').addEventListener('click', () => {
      Audio.unlock();
      const res = engine.switchRegionMode('random');
      if (!res.ok) { showToast(res.message, 'keep', 1700); closeModal('modal-region-select'); return; }
      Audio.playSelect();
      closeModal('modal-region-select');
      renderAll();
      if (modeModalOpenedByEnhance) executeEnhance(null);
      else showToast('🎲 랜덤 지역 도전 모드로 전환되었습니다! (다음 타격 시 추첨)', 'success', 1600);
    });
    $('btn-mode-all').addEventListener('click', () => {
      Audio.unlock();
      const res = engine.switchRegionMode('all');
      if (!res.ok) { showToast(res.message, 'keep', 1700); closeModal('modal-region-select'); return; }
      Audio.playForgeConfirm();
      closeModal('modal-region-select');
      renderAll();
      if (modeModalOpenedByEnhance) executeEnhance('ALL');
      else showToast('🇰🇷 번외: 전국 통합 모드로 전환되었습니다! (한국 310 + 세계 24)', 'great', 1600);
    });
    $('btn-exit-preview').addEventListener('click', exitPreview);
    $('btn-station-interact').addEventListener('click', () => {
      if (lastNearbyStation) interactWithStation(lastNearbyStation);
    });
    $('btn-pointer-lock').addEventListener('click', () => {
      if (scene3d) scene3d.togglePointerLock();
    });
    if ($('btn-share-game')) {
      $('btn-share-game').addEventListener('click', () => {
        const shareUrl = `${window.location.origin}${window.location.pathname}`;
        const copyFallback = () => {
          try {
            const ta = document.createElement('textarea');
            ta.value = shareUrl;
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            document.body.removeChild(ta);
          } catch (e) {}
          showToast('🔗 게임 링크가 복사되었습니다! 친구에게 공유해 보세요!', 'success', 2000);
        };
        if (navigator.share) {
          navigator.share({
            title: '엄마의 대학교 강화 3D',
            text: '한국 실존 310개 대학 + 세계 명문 24개교 강화 3D 로그라이크! 지금 플레이해 보세요.',
            url: shareUrl
          }).catch(() => {});
          return;
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(shareUrl)
            .then(() => showToast('🔗 게임 링크가 복사되었습니다! 친구에게 공유해 보세요!', 'success', 2000))
            .catch(copyFallback);
        } else {
          copyFallback();
        }
      });
    }

    document.querySelectorAll('[data-tp]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (scene3d) scene3d.teleportToStation(btn.getAttribute('data-tp'));
      });
    });

    $('btn-insurance').addEventListener('click', () => {
      Audio.unlock();
      const res = engine.toggleInsurance();
      if (!res.ok) return showToast(res.message, 'fail', 1700);
      if (res.enabled) {
        if (typeof Audio.playInsuranceArm === 'function') Audio.playInsuranceArm();
        showToast('🛡️ 1회 보험 장전! 다음 강화 파손 0% (파손 없어도 소모)', 'keep', 1600);
      } else {
        showToast('🛡️ 1회 보험 해제 (보험권 미소모)', 'keep', 1200);
      }
      renderAll();
    });
    $('btn-bank').addEventListener('click', () => {
      const res = engine.bankActiveItem();
      if (!res.ok) return showToast(res.message, 'fail', 1600);
      selectedKeys.delete('active');
      showToast(`📦 ${res.bankedItem.shortName} 진열대 보관 완료!`, 'success', 1300);
      renderAll({ drop3d: true });
    });
    $('btn-sell-active').addEventListener('click', () => {
      const res = engine.sellItem('active');
      if (!res.ok) return showToast(res.message, 'fail', 1500);
      selectedKeys.delete('active');
      Audio.playCoin();
      showToast(`💵 +${fmt(res.gained)} 코인 환전!`, 'great', 1400);
      renderAll({ drop3d: true });
    });
    $('btn-recover').addEventListener('click', () => {
      const res = engine.buyConsumable('recovery');
      if (!res.ok) return showToast(res.message, 'fail', 1600);
      Audio.playEvolution();
      showToast(`🩹 ${res.restored.shortName} 복구 완료!`, 'evolution', 1600);
      renderAll({ drop3d: true });
    });
    if ($('btn-clockwork')) {
      $('btn-clockwork').addEventListener('click', () => {
        Audio.unlock();
        const res = engine.useClockwork();
        if (!res.ok) return showToast(res.message, 'fail', 1700);
        if (typeof Audio.playClockworkRewind === 'function') Audio.playClockworkRewind();
        if (scene3d && typeof scene3d.playClockworkFX === 'function') scene3d.playClockworkFX();
        flashVignette('flash-gold', 620);
        showToast(`🕰️ 시간 역행! +${res.restored.level} ${res.restored.shortName} 100% 복원!`, 'great', 2000);
        renderAll({ force3d: true, drop3d: true });
      });
    }
    if ($('btn-nobel-continue')) {
      $('btn-nobel-continue').addEventListener('click', () => closeModal('modal-ending-nobel'));
    }
    if ($('btn-nobel-new-run')) {
      $('btn-nobel-new-run').addEventListener('click', () => {
        closeModal('modal-ending-nobel');
        resetRun(true);
      });
    }

    $('btn-submit-mother').addEventListener('click', () => {
      const res = engine.submitToMother(Array.from(selectedKeys));
      if (!res.ok) return showToast(res.message, 'fail', 1600);
      selectedKeys.clear();
      Audio.playBell();
      Audio.playDayClear();
      motherMood = 'happy';
      motherCustomLine = engine.getMotherDialogue('clear');
      closeModal('modal-mother');
      showToast(`🎉 DAY ${res.clearedDay} 통과! +${fmt(res.totalReward)} 코인`, 'great', 2200);
      renderAll({ drop3d: true });
    });

    $('btn-end-day').addEventListener('click', () => {
      openConfirmModal({
        title: '하루를 마감할까요?',
        message: '오늘 요구량을 채우지 못하고 마감하면 어머니의 인내심이 1 감소합니다.',
        okText: '하루 마감 (-1)',
        onOk: () => {
          const res = engine.endDayShortfall();
          motherMood = 'furious';
          motherCustomLine = engine.getMotherDialogue('fail');
          closeModal('modal-mother');
          if (res.gameOver) {
            if (typeof Audio.playMilitaryEnding === 'function') Audio.playMilitaryEnding();
            else Audio.playGameOver();
            renderAll();
            showGameOverModal();
          } else {
            Audio.playMotherAngry();
            showToast(`😠 인내심 -1 (남은 인내심: ${res.patience})`, 'break', 1800);
            renderAll();
          }
        }
      });
    });

    $('btn-open-codex').addEventListener('click', () => {
      activeCodexRegion = engine.state.lockedRegion || REGIONS[0].id;
      renderCodexModal();
      openModal('modal-codex');
    });
    $('btn-open-records').addEventListener('click', () => {
      renderRecordsModal();
      openModal('modal-records');
    });
    $('btn-toggle-mute').addEventListener('click', () => {
      Audio.toggleMute();
      renderHUD();
    });

    $('btn-new-run').addEventListener('click', () => {
      openConfirmModal({
        title: '새 게임을 시작할까요?',
        message: '현재 진행 중인 고정 지역과 강화 상태를 초기화하고 군대 휘장(+0)부터 새로 시작합니다. 첫 강화 시 17개 지역 중 무작위로 다시 추첨됩니다.',
        okText: '새 게임 (도감 유지)',
        extraText: '완전 초기화 (도감 삭제)',
        onOk: () => resetRun(true),
        onExtra: () => resetRun(false)
      });
    });
    $('btn-retry-run').addEventListener('click', () => resetRun(true));

    const searchEl = $('codex-search');
    if (searchEl) searchEl.addEventListener('input', (e) => { codexSearchQuery = e.target.value || ''; renderCodexModal(); });

    document.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => closeModal(b.getAttribute('data-close'))));

    document.addEventListener('change', (e) => {
      const cb = e.target.closest('.inv-checkbox');
      if (!cb) return;
      const k = cb.getAttribute('data-select-key');
      if (cb.checked) selectedKeys.add(k); else selectedKeys.delete(k);
      renderMotherModal();
      syncScene3D();
    });

    document.addEventListener('click', (e) => {
      const swap = e.target.closest('[data-swap]');
      if (swap) {
        const res = engine.swapFromInventory(swap.getAttribute('data-swap'));
        if (res.ok) { selectedKeys.delete(swap.getAttribute('data-swap')); renderVaultModal(); renderAll({ drop3d: true }); }
        return;
      }
      const sell = e.target.closest('[data-sell-inv]');
      if (sell) {
        const uid = sell.getAttribute('data-sell-inv');
        const res = engine.sellItem('inventory', uid);
        if (res.ok) { selectedKeys.delete(uid); Audio.playCoin(); showToast(`💵 +${fmt(res.gained)} 코인`, 'great', 1300); renderVaultModal(); renderAll(); }
        return;
      }
      const buyR = e.target.closest('[data-buy-relic]');
      if (buyR) {
        const res = engine.buyRelic(buyR.getAttribute('data-buy-relic'));
        if (res.ok) { Audio.playCoin(); showToast(`${res.relic.icon} ${res.relic.name} 획득!`, 'great', 1500); renderShopModal(); renderAll({ force3d: res.relic.id === 'golden_hammer' }); }
        else showToast(res.message, 'fail', 1400);
        return;
      }
      const buyC = e.target.closest('[data-buy-consumable]');
      if (buyC) {
        const cid = buyC.getAttribute('data-buy-consumable');
        const res = engine.buyConsumable(cid);
        if (res.ok) {
          if (cid === 'patience') {
            motherMood = 'happy';
            Audio.playDayClear();
            showToast(`💝 어머니 인내심 +1! (${res.patience}/${BALANCE.MOTHER.MAX_PATIENCE_CAP || 5})`, 'great', 1600);
          } else {
            Audio.playCoin();
            showToast(`${res.item.icon} ${res.item.name} 구매!`, 'success', 1400);
          }
          renderShopModal();
          renderAll({ drop3d: cid === 'recovery' });
        }
        else showToast(res.message, 'fail', 1400);
        return;
      }
      const tab = e.target.closest('[data-codex-region]');
      if (tab) { codexSearchQuery = ''; if ($('codex-search')) $('codex-search').value = ''; activeCodexRegion = tab.getAttribute('data-codex-region'); renderCodexModal(); return; }
      const pickCard = e.target.closest('[data-pick-region]');
      if (pickCard) {
        Audio.unlock();
        Audio.playSelect();
        pendingPickRegionId = pickCard.getAttribute('data-pick-region');
        renderRegionSelectModal();
        return;
      }
      const pv = e.target.closest('[data-preview-univ]');
      if (pv) { enterPreview(pv.getAttribute('data-preview-univ')); }
    });

    // 일반 모달 배경 클릭 시 닫기
    document.querySelectorAll('.modal-backdrop').forEach((bd) => {
      bd.addEventListener('click', (e) => {
        if (e.target !== bd) return;
        if (bd.id === 'modal-roulette' || bd.id === 'modal-gameover') return;
        closeModal(bd.id);
      });
    });

    // 키보드 단축키 (e.repeat 연속 타격 완전 차단!)
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Escape' && isAnyModalOpen()) {
        document.querySelectorAll('.modal-backdrop').forEach((m) => m.classList.add('hidden'));
        syncInputLock();
        return;
      }
      if (isAnyModalOpen()) return;
      const tag = (document.activeElement && document.activeElement.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.code === 'Space' || e.code === 'Enter') {
        if (e.repeat) return; // 길게 눌러 연속 타격 방지
        e.preventDefault();
        if (lastNearbyStation === 'anvil') handleEnhance();
        else if (lastNearbyStation) interactWithStation(lastNearbyStation);
      } else if (e.code === 'KeyE' && !e.repeat) {
        if (lastNearbyStation && lastNearbyStation !== 'anvil') interactWithStation(lastNearbyStation);
      } else if (e.code === 'KeyF' && !e.repeat && lastNearbyStation === 'anvil') {
        $('btn-bank').click();
      } else if (e.code === 'KeyV' && !e.repeat && lastNearbyStation === 'anvil') {
        $('btn-sell-active').click();
      } else if (e.code === 'KeyG' && !e.repeat) {
        $('btn-insurance').click();
      } else if (e.code === 'KeyR' && !e.repeat && engine.state.lastBrokenItem) {
        $('btn-recover').click();
      } else if (e.code === 'KeyT' && !e.repeat && $('btn-clockwork')) {
        $('btn-clockwork').click();
      } else if (e.code === 'Digit1' && scene3d) scene3d.teleportToStation('anvil');
      else if (e.code === 'Digit2' && scene3d) scene3d.teleportToStation('mother');
      else if (e.code === 'Digit3' && scene3d) scene3d.teleportToStation('shop');
      else if (e.code === 'Digit4' && scene3d) scene3d.teleportToStation('vault');
      else if (e.code === 'Digit5' && scene3d) scene3d.teleportToStation('codex');
      else if (e.code === 'Digit6' && scene3d) scene3d.teleportToStation('exit');
    });
  }

  // ==================== 자동 검증 (?selftest=1&nosave=1) ====================
  function runSelfTest() {
    const failures = [];
    const assert = (cond, msg) => { if (!cond) failures.push(msg); };
    try {
      assert(REGIONS.length === 17, `지역 수 != 17: ${REGIONS.length}`);
      assert(UNIVERSITIES.length === 310, `대학 수 != 310: ${UNIVERSITIES.length}`);

      // 2,000회 런 랜덤 지역 균등성 + 파손 전 지역 유지 검증
      const counts = {};
      let totalEnhances = 0;
      for (let run = 0; run < 2000; run++) {
        const te = new GameEngine({ persist: false });
        te.startNewRun(false);
        te.setRegionMode('random');
        assert(te.state.lockedRegion === null, '시작 시 지역 미정 아님');
        const r0 = te.enhance();
        assert(r0.ok, '첫 강화 실패');
        let curLocked = te.state.lockedRegion;
        counts[curLocked] = (counts[curLocked] || 0) + 1;
        for (let s = 0; s < 18; s++) {
          te.state.dailyEnhancedUids = [];
          const res = te.enhance();
          totalEnhances += 1;
          assert(res.ok, `강화 실패 run=${run}`);
          if (res.outcome === 'break') {
            assert(te.state.lockedRegion === null, `파손 후 지역 미초기화 run=${run}`);
            curLocked = null;
          } else {
            if (curLocked === null) curLocked = te.state.lockedRegion;
            assert(te.state.lockedRegion === curLocked, `파손 전 지역 변경됨 run=${run}`);
            const itemRid = te.state.activeItem.regionId;
            const validSeoulWorld = (curLocked === 'seoul' && itemRid === 'WORLD' && te.state.activeItem.level >= 12);
            assert(itemRid === curLocked || validSeoulWorld, `타지역 대학 혼입`);
          }
        }
      }
      assert(Object.keys(counts).length === 17, '17개 지역 모두 추첨되지 않음');
      // 균등성 체크 (기대 ~117.6회, 40~220 범위면 정상 균등)
      Object.entries(counts).forEach(([rid, c]) => {
        assert(c >= 40 && c <= 220, `지역 분포 편향 의심: ${rid}=${c}`);
      });

      // 쿨타임·피버 지속시간·피버 중 쿨타임 동일 여부 검증
      assert(BALANCE.FORGE && BALANCE.FORGE.NORMAL_COOLDOWN_MS >= 1000, '일반 쿨타임 < 1000ms');
      assert(BALANCE.FEVER.DURATION_MS === 5000, `피버 지속시간 != 5000ms: ${BALANCE.FEVER.DURATION_MS}`);
      assert(BALANCE.FORGE.FEVER_COOLDOWN_MS === BALANCE.FORGE.NORMAL_COOLDOWN_MS, `피버 쿨타임이 일반과 다름: ${BALANCE.FORGE.FEVER_COOLDOWN_MS} != ${BALANCE.FORGE.NORMAL_COOLDOWN_MS}`);

      // 334개 전 대학(한국 310 + 세계 24) 트레이드마크 유효성 검증
      assert(typeof getUniversityTrademark === 'function', 'getUniversityTrademark 누락');
      UNIVERSITIES.concat(WORLD_UNIVERSITIES).forEach((u) => {
        const tm = getUniversityTrademark(u);
        assert(tm && tm.icon && tm.label && tm.model, `트레이드마크 누락: ${u.id}`);
      });

      // 경제 리밸런싱 & 가파른 어머니 요구량 검증
      const econEng = new GameEngine({ persist: false });
      econEng.startNewRun(false);
      assert(econEng.getRawValueForLevel('seoul', 1) <= 1300, '서울 L1 완만한 가치 상한 초과');
      assert(econEng.getRawValueForLevel('seoul', 11) === 70000, '서울대(L11) 리밸런싱 가치 불일치');
      assert(econEng.getDailyDemand(1) === 4500, 'Day 1 요구량 != 4500');
      assert(econEng.getDailyDemand(5) === 40025, 'Day 5 요구량 != 40025');
      assert(econEng.getDailyDemand(7) === 118048, 'Day 7 요구량 != 118048');

      // 3D 어머니 보스 5단계 변신 검증
      if (scene3d && scene3d.enabled) {
        const prevPhase = scene3d.bossPhase;
        for (let p = 1; p <= 5; p++) scene3d.setBossState(p, 'normal');
        scene3d.setBossState(prevPhase, 'normal');
      }

      // 하향 조정된 극적 강화 확률 & 사운드 API 호출 가능 여부 검증
      assert(BALANCE.ENHANCE_RATES[3].greatSuccess + BALANCE.ENHANCE_RATES[3].success <= 50, 'L3 성공 확률이 충분히 낮지 않음');
      assert(BALANCE.ENHANCE_RATES[5].break >= 25, 'L5 파손 확률이 충분히 높지 않음');
      assert(typeof Audio.playHammer === 'function' && typeof Audio.playBreak === 'function', '오디오 함수 누락');

      // 행동력 제거 · 일일 로고 3개 제한 · 열공 10(실패 시 상승, 파손 시 0 초기화) 검증
      assert(BALANCE.FEVER.REQUIRED_STREAK === 10, `열공 목표 != 10: ${BALANCE.FEVER.REQUIRED_STREAK}`);
      assert(BALANCE.ECONOMY.BASE_DAILY_LOGOS === 3, `일일 로고 제한 != 3: ${BALANCE.ECONOMY.BASE_DAILY_LOGOS}`);
      const fe = new GameEngine({ persist: false });
      fe.startNewRun(false);
      fe.enhance(() => 0.5, 1000, 'seoul'); // L0->L1 success (streak 1, used 1/3)
      assert(fe.getDailyLogosUsed() === 1 && fe.state.streak === 1, '첫 강화 열공/로고 수 오류');
      fe.state.activeItem.level = 3;
      const failRes = fe.enhance(() => 0.72, 1001); // L3 fail (range 63..85) -> streak must STILL increment!
      assert(failRes.ok && failRes.outcome === 'fail' && fe.state.streak === 2, `실패 시 열공 미상승: outcome=${failRes.outcome}, streak=${fe.state.streak}`);
      assert(fe.getDailyLogosUsed() === 1, '같은 로고 강화가 로고 슬롯을 중복 소모함');
      fe.state.streak = 8;
      fe.state.activeItem.level = 5;
      const brkRes = fe.enhance(() => 0.99, 1002); // force break -> streak must reset to 0!
      assert(brkRes.ok && brkRes.outcome === 'break' && fe.state.streak === 0, `파손 시 열공 0 초기화 실패: ${fe.state.streak}`);
      fe.state.streak = 9;
      const fivRes = fe.enhance(() => 0.5, 1003); // 2nd logo, streak 9->10 -> Fever!
      assert(fivRes.ok && fivRes.feverStarted && fe.isFeverActive(1003) && fe.state.streak === 0, '열공 10 피버 발동 실패');
      fe.state.feverEndsAt = 0;
      fe.bankActiveItem();
      fe.enhance(() => 0.5, 1004); // 3rd logo
      fe.bankActiveItem();
      const limRes = fe.enhance(() => 0.5, 1005); // 4th logo -> blocked!
      assert(!limRes.ok && limRes.reason === 'daily_logo_limit', '하루 3개 로고 제한 미작동');
      fe.endDayShortfall();
      assert(fe.getDailyLogosRemaining() === 3, '다음 날 로고 제한 초기화 실패');

      // 번외 전국 통합 모드 검증
      const ae = new GameEngine({ persist: false });
      ae.startNewRun(false);
      ae.setRegionMode('all');
      assert(ae.state.regionMode === 'all' && ae.state.lockedRegion === 'ALL', '전국 통합 모드 설정 실패');
      assert(ae.getRawValueForLevel('ALL', 11) === 70000, '전국 통합 L11 가치 불일치');
      const ar = ae.enhance(() => 0.5, 2000, 'ALL');
      assert(ar.ok && ar.item.tier > 0 && !!ar.item.regionId && ar.item.regionId !== 'ALL', '전국 통합 모드 실제 지역 ID 미저장');

      // 파손 시 지역 해제 -> 다음 타격 새 지역 재선정 검증
      const re = new GameEngine({ persist: false });
      re.startNewRun(false);
      re.setRegionMode('random');
      re.enhance(() => 0.5, 3000);
      assert(re.state.lockedRegion !== null, '랜덤 지역 미선정');
      re.state.activeItem.level = 5;
      const rBrk = re.enhance(() => 0.99, 3001);
      assert(rBrk.outcome === 'break' && re.state.lockedRegion === null, '파손 시 지역 해제 실패');
      const rNext = re.enhance(() => 0.2, 3002);
      assert(rNext.ok && !!rNext.justLockedRegion && re.state.lockedRegion === rNext.justLockedRegion.id, '파손 후 새 지역 재추첨 실패');

      // 로고별(+0) 상단 지역 모드 전환 가능 / +1+ 강화 중 전환 차단 검증
      const se = new GameEngine({ persist: false });
      se.startNewRun(false);
      assert(se.canSwitchRegionMode() === true, '시작(+0) 시 모드 전환 불가');
      assert(se.switchRegionMode('all').ok && se.state.regionMode === 'all', '+0 전국 통합 전환 실패');
      assert(se.switchRegionMode('random').ok && se.state.regionMode === 'random', '+0 랜덤 모드 전환 실패');
      se.enhance(() => 0.5, 4000, 'seoul');
      assert(se.canSwitchRegionMode() === false, '+1 강화 중 모드 전환이 열려 있음');
      assert(!se.switchRegionMode('all').ok, '+1 강화 중 전국 통합 전환이 차단되지 않음');
      se.bankActiveItem();
      assert(se.canSwitchRegionMode() === true, '보관 후 새 로고(+0)에서 모드 전환 불가');

      // 1회용 사전 소모형 보험 검증 (구매 비자동장전 · +0 거부 · 파손 미발생 시 소모 · 파손 대역 방어 소모)
      const ie = new GameEngine({ persist: false });
      ie.startNewRun(false);
      ie.state.coins = 5000;
      const buy1 = ie.buyConsumable('insurance');
      const buy2 = ie.buyConsumable('insurance');
      assert(buy1.ok && buy2.ok && ie.state.consumables.insurance === 2 && ie.state.insuranceEnabled === false, '보험 구매 시 자동 ON 금지 위반');
      const armL0 = ie.toggleInsurance();
      assert(!armL0.ok, '+0 군대 휘장(파손 0%)에서 보험 장전이 거부되지 않음');
      ie.enhance(() => 0.5, 5000, 'seoul'); // +1
      ie.state.activeItem.level = 5;
      const armOn1 = ie.toggleInsurance();
      assert(armOn1.ok && ie.isInsuranceArmed(5) === true && ie.getEffectiveProbabilities(5).effective.break === 0, '보험 ON 시 파손 확률 0% 미적용');
      const insSafeRes = ie.enhance(() => 0.10, 5001); // 성공 -> 파손 안 나와도 1장 소모 + 자동 OFF!
      assert(insSafeRes.ok && insSafeRes.outcome !== 'break' && insSafeRes.insuranceConsumed === true && insSafeRes.insuranceSavedBreak === false, '비파손 시 보험 소모 플래그 오류');
      assert(ie.state.consumables.insurance === 1 && ie.state.insuranceEnabled === false, '비파손 시 보험권 1장 차감/자동 OFF 실패');
      ie.state.activeItem.level = 5;
      const armOn2 = ie.toggleInsurance();
      assert(armOn2.ok && ie.getEffectiveProbabilities(5).effective.break === 0, '두 번째 보험 장전 실패');
      const insSaveRes = ie.enhance(() => 0.99, 5002); // 강제 파손 대역 -> 유지 방어 + 1장 소모 + 자동 OFF!
      assert(insSaveRes.ok && insSaveRes.outcome === 'keep' && insSaveRes.insuranceSavedBreak === true && insSaveRes.insuranceConsumed === true, '파손 대역 보험 방어 실패');
      assert(ie.state.consumables.insurance === 0 && ie.state.insuranceEnabled === false, '파손 방어 후 보험권 차감/자동 OFF 실패');

      // 세계 명문대 24개교 · 10만 인내심 · 5만 시계 태엽 · 2종 엔딩 검증
      assert(WORLD_UNIVERSITIES.length === 24, `세계 명문 수 != 24: ${WORLD_UNIVERSITIES.length}`);
      const we = new GameEngine({ persist: false });
      we.startNewRun(false);
      we.lockRegion('seoul');
      const snuVal = we.getRawValueForLevel('seoul', 11, 'seoul_snu');
      const w12Val = we.getRawValueForLevel('seoul', 12);
      const w16Val = we.getRawValueForLevel('seoul', 16, 'world_mit');
      assert(w12Val > snuVal && w16Val > w12Val, `서울->세계명문 단조증가 오류: ${snuVal} -> ${w12Val} -> ${w16Val}`);
      const wMapped = we.getUniversityForLevel('seoul', 12, 'seoul_snu');
      assert(wMapped.university.regionId === 'WORLD', '서울대 +12에서 세계 명문으로 진화하지 않음');
      const busanCheck = we.getUniversityForLevel('busan', 14);
      assert(busanCheck.university.regionId === 'busan', '부산 지역에서 외국/타지역 대학이 혼입됨');

      // 인내심 구매 (100,000 코인, 최대 5)
      we.state.coins = 500000;
      const pBefore = we.state.patience;
      assert(we.buyConsumable('patience').ok && we.state.patience === pBefore + 1 && we.state.coins === 400000, '인내심 10만 코인 구매 실패');
      we.state.patience = 5;
      assert(!we.buyConsumable('patience').ok, '인내심 최대 5 초과 차단 실패');

      // 시계 태엽 (50,000 코인) 파손 전 100% 원복 검증
      we.state.coins = 100000;
      assert(we.buyConsumable('clockwork').ok && we.state.consumables.clockwork === 1 && we.state.coins === 50000, '시계 태엽 5만 코인 구매 실패');
      we.state.activeItem = { uid: 'cw_test', regionId: 'WORLD', level: 16, tier: 7, univId: 'world_mit', university: WORLD_UNIVERSITIES.find((x) => x.id === 'world_mit'), promotionLevel: 0, name: '매사추세츠 공과대학교', shortName: 'MIT', baseValue: 620000 };
      we.state.streak = 7;
      we.enhance(() => 0.99, 6000); // 강제 파손
      assert(we.state.activeItem.level === 0 && !!we.state.lastBrokenItem, '시계 태엽 테스트용 파손 실패');
      const cwRes = we.useClockwork();
      assert(cwRes.ok && cwRes.restored.univId === 'world_mit' && cwRes.restored.level === 16 && we.state.streak === 7 && we.state.consumables.clockwork === 0, '시계 태엽 100% 복원 실패');

      // 진열장 100만 코인 -> 노벨상 진 엔딩 검증
      const mitU = WORLD_UNIVERSITIES.find((x) => x.id === 'world_mit');
      const harvardU = WORLD_UNIVERSITIES.find((x) => x.id === 'world_harvard');
      we.state.inventory = [
        { uid: 'nv1', regionId: 'WORLD', level: 16, tier: 7, univId: 'world_mit', university: mitU, promotionLevel: 0, name: '매사추세츠 공과대학교', shortName: 'MIT', baseValue: 620000 },
        { uid: 'nv2', regionId: 'WORLD', level: 15, tier: 7, univId: 'world_harvard', university: harvardU, promotionLevel: 0, name: '하버드 대학교', shortName: '하버드대', baseValue: 440000 }
      ];
      assert(we.isNobelDoorUnlocked() === true, '진열장 100만 달성 시 노벨상 문 개방 실패');
      const nRes = we.triggerNobelEnding();
      assert(nRes.ok && nRes.endingId === 'nobel_prize' && we.meta.endingsUnlocked.includes('nobel_prize'), '노벨상 진 엔딩 해금 실패');

      // 인내심 0 -> 직업군인 말뚝 배드 엔딩 검증
      const me = new GameEngine({ persist: false });
      me.startNewRun(false);
      me.state.patience = 1;
      const mRes = me.endDayShortfall();
      assert(mRes.ok && mRes.gameOver && mRes.endingId === 'military_career' && me.meta.endingsUnlocked.includes('military_career'), '직업군인 말뚝 엔딩 해금 실패');

      // 확률 100% + 단조증가 검증
      REGIONS.forEach((r) => {
        const te = new GameEngine({ persist: false });
        te.startNewRun(false);
        te.lockRegion(r.id);
        let prev = te.getRawValueForLevel(r.id, 0);
        for (let lvl = 1; lvl <= 16; lvl++) {
          const cur = te.getRawValueForLevel(r.id, lvl);
          assert(cur > prev, `${r.id} +${lvl} 단조증가 위반`);
          prev = cur;
        }
      });

      // 파손 전 지역 유지 & 파손 후 재추첨 검증이 위에서 수행됨; 직접 ID 주입은 파손 전까지 무시 확인
      REGIONS.forEach((r) => {
        const pe = new GameEngine({ persist: false });
        pe.startNewRun(false);
        pe.setRegionMode('random');
        const rFirst = pe.enhance(null, Date.now(), r.id);
        assert(rFirst.ok && pe.state.lockedRegion === r.id, `초기 지역 배정 실패: ${r.id}`);
        const otherId = r.id === 'seoul' ? 'busan' : 'seoul';
        pe.state.dailyEnhancedUids = [];
        const rSecond = pe.enhance(() => 0.5, Date.now(), otherId);
        assert(rSecond.ok && (rSecond.outcome === 'break' || pe.state.lockedRegion === r.id), `파손 전 forcedRegionId로 변경됨`);
      });

      const s3 = window.__FORGE_3D_STATUS__ || { enabled: false };
      assert(s3.enabled, '3D 워크숍 WebGL 비활성');

      const result = {
        passed: failures.length === 0,
        runsTested: 2000,
        enhancesTested: totalEnhances,
        regionsCovered: Object.keys(counts).length,
        universityCount: UNIVERSITIES.length,
        cooldownMs: BALANCE.FORGE.NORMAL_COOLDOWN_MS,
        renderer3D: s3.renderer || 'unknown',
        failures
      };
      window.__SELF_TEST_RESULT__ = result;

      const banner = $('selftest-banner');
      banner.classList.remove('hidden');
      if (result.passed) {
        banner.classList.remove('fail');
        banner.textContent = `✅ SELF-TEST PASS (${result.renderer3D}) — 2,000런/${fmt(result.enhancesTested)}강화/17개 지역 균등 고정/한국 ${result.universityCount}+세계 ${WORLD_UNIVERSITIES.length}대학/쿨타임 ${result.cooldownMs}ms`;
      } else {
        banner.classList.add('fail');
        banner.textContent = `❌ SELF-TEST FAIL (${failures.length}): ${failures.slice(0, 3).join(' | ')}`;
      }
    } catch (err) {
      const banner = $('selftest-banner');
      banner.classList.remove('hidden');
      banner.classList.add('fail');
      banner.textContent = `❌ SELF-TEST EXCEPTION: ${err.message}`;
    }
  }

  // ==================== 초기화 ====================
  function init() {
    if (Scene3D) {
      scene3d = new Scene3D($('forge-3d-canvas'), {
        onInteract: (stationId) => interactWithStation(stationId),
        onFootstep: () => Audio.playFootstep(),
        onMoveState: (ps) => {
          renderMinimap(ps);
          updateStationHUD(ps);
        }
      });
    }
    bindEvents();
    renderAll({ force3d: true });
    if (engine.state.gameOver) showGameOverModal();
    if (params.get('selftest') === '1') runSelfTest();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
