/**
 * 《엄마의 대학교 강화》 핵심 게임 엔진 (DOM 비의존 순수 로직)
 *
 * 최우선 불변 규칙:
 * 1. 게임은 군대 휘장에서 시작한다.
 * 2. 최초 강화 시 17개 광역자치단체 중 1개가 영구 고정된다.
 * 3. 한 번 고정된 지역은 플레이 종료까지 절대 변경되지 않는다.
 * 4. 해당 지역에 실제 소재한 대학교만 등장한다 (교차 지역 오염 절대 방지).
 * 5. 확률 합계는 항상 정확히 100%이며, 같은 지역 내 강화 단계별 가치는 단조 증가한다.
 */
window.UnivForge = window.UnivForge || {};

(function () {
  const RUN_KEY = 'univforge_run_v2';
  const META_KEY = 'univforge_meta_v2';
  const ALL_REGION_META = {
    id: 'ALL',
    name: '전국 통합 (17개 지역)',
    shortName: '전국',
    color: '#d97706',
    accent: '#fbbf24',
    tagline: '대한민국 17개 광역자치단체 310개 대학 + 세계 명문 24개교 통합 도전!'
  };

  function cryptoRandom() {
    try {
      if (window.crypto && window.crypto.getRandomValues) {
        const arr = new Uint32Array(1);
        window.crypto.getRandomValues(arr);
        return arr[0] / 4294967296;
      }
    } catch (e) {}
    return Math.random();
  }

  const memoryStorage = {};
  const safeStorage = {
    getItem(key) {
      try {
        return window.localStorage.getItem(key);
      } catch (e) {
        return Object.prototype.hasOwnProperty.call(memoryStorage, key) ? memoryStorage[key] : null;
      }
    },
    setItem(key, val) {
      try {
        window.localStorage.setItem(key, val);
      } catch (e) {
        memoryStorage[key] = String(val);
      }
    },
    removeItem(key) {
      try {
        window.localStorage.removeItem(key);
      } catch (e) {
        delete memoryStorage[key];
      }
    }
  };

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function pickRandom(arr, rng) {
    return arr[Math.floor(rng() * arr.length)];
  }

  class GameEngine {
    constructor(options = {}) {
      this.regions = options.regions || window.UnivForge.REGIONS;
      this.universities = options.universities || window.UnivForge.UNIVERSITIES;
      this.worldUniversities = options.worldUniversities || window.UnivForge.WORLD_UNIVERSITIES || [];
      this.worldRegionMeta = window.UnivForge.WORLD_REGION_META || {
        id: 'WORLD',
        name: '세계 초월 명문 (글로벌)',
        shortName: '세계 명문',
        color: '#0ea5e9',
        accent: '#fde047',
        tagline: '서울대를 넘어 인류 지성의 정점에 선 전 세계 최상위 명문 대학'
      };
      this.balance = options.balance || window.UnivForge.BALANCE;
      this.persist = options.persist !== false;

      this.regionMap = {};
      this.regions.forEach((r) => {
        this.regionMap[r.id] = r;
      });

      this.univById = {};
      this.univByRegion = {};
      this.regions.forEach((r) => {
        this.univByRegion[r.id] = [];
      });
      this.universities.forEach((u) => {
        this.univById[u.id] = u;
        if (!this.univByRegion[u.regionId]) {
          this.univByRegion[u.regionId] = [];
        }
        this.univByRegion[u.regionId].push(u);
      });
      this.worldUniversities.forEach((u) => {
        this.univById[u.id] = u;
      });
      Object.keys(this.univByRegion).forEach((rid) => {
        this.univByRegion[rid].sort((a, b) => a.minLevel - b.minLevel);
      });

      this.meta = this._createDefaultMeta();
      this.state = this._createDefaultRun();

      if (this.persist) {
        this.load();
      } else {
        this.state.activeItem = this.createMilitaryItem();
      }
    }

    _createDefaultMeta() {
      return {
        discoveredIds: [],
        bestValue: 500,
        bestUnivId: null,
        bestUnivName: this.balance.MILITARY_START.name,
        bestRegionId: null,
        bestLevel: 0,
        bestStreakDays: 0,
        bestPromotion: 0,
        totalEnhances: 0,
        totalBreaks: 0,
        totalRuns: 0,
        completedRegions: [],
        endingsUnlocked: []
      };
    }

    _createDefaultRun() {
      const econ = this.balance.ECONOMY;
      return {
        runId: 'run_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6),
        uidCounter: 1,
        day: 1,
        coins: econ.START_COINS,
        patience: this.balance.MOTHER.MAX_PATIENCE,
        dailyEnhancedUids: [],
        extraDailyLogosToday: 0,
        regionMode: null,
        lockedRegion: null,
        activeItem: null,
        inventory: [],
        relics: [],
        consumables: {
          insurance: 0,
          clockwork: 0,
          drinksBoughtToday: 0
        },
        insuranceEnabled: false,
        lastBrokenItem: null,
        streak: 0,
        feverEndsAt: 0,
        gameOver: false,
        gameOverReason: null,
        nobelCleared: false,
        clearStreak: 0,
        runBestValue: 500,
        runBestLevel: 0,
        runBestUnivName: this.balance.MILITARY_START.name,
        dayHistory: [],
        logs: []
      };
    }

    _nextUid() {
      const id = 'item_' + this.state.uidCounter;
      this.state.uidCounter += 1;
      return id;
    }

    createMilitaryItem() {
      const ms = this.balance.MILITARY_START;
      return {
        uid: this._nextUid(),
        regionId: null,
        level: 0,
        tier: 0,
        univId: null,
        university: null,
        promotionLevel: 0,
        name: ms.name,
        shortName: ms.shortName,
        baseValue: ms.baseValue,
        desc: ms.desc
      };
    }

    startNewRun(keepMeta = true) {
      if (!keepMeta) {
        this.meta = this._createDefaultMeta();
      }
      this.state = this._createDefaultRun();
      this.state.activeItem = this.createMilitaryItem();
      this.meta.totalRuns = (this.meta.totalRuns || 0) + 1;
      this._addLog('system', '전역 직후 군대 휘장을 들고 《엄마의 대학교 강화》에 도전합니다!');
      this.save();
      return this.state;
    }

    load() {
      const rawMeta = safeStorage.getItem(META_KEY);
      if (rawMeta) {
        try {
          const parsedMeta = JSON.parse(rawMeta);
          this.meta = Object.assign(this._createDefaultMeta(), parsedMeta);
          if (!Array.isArray(this.meta.endingsUnlocked)) this.meta.endingsUnlocked = [];
        } catch (e) {
          this.meta = this._createDefaultMeta();
        }
      }

      const rawRun = safeStorage.getItem(RUN_KEY);
      if (rawRun) {
        try {
          const parsed = JSON.parse(rawRun);
          const merged = Object.assign(this._createDefaultRun(), parsed);
          if (merged.activeItem) {
            merged.activeItem = this._hydrateItem(merged.activeItem);
          } else {
            merged.activeItem = this.createMilitaryItem();
          }
          merged.inventory = Array.isArray(merged.inventory)
            ? merged.inventory.map((it) => this._hydrateItem(it)).filter(Boolean)
            : [];
          if (merged.lastBrokenItem) {
            merged.lastBrokenItem = this._hydrateItem(merged.lastBrokenItem);
          }
          if (!Array.isArray(merged.dailyEnhancedUids)) merged.dailyEnhancedUids = [];
          if (typeof merged.extraDailyLogosToday !== 'number') merged.extraDailyLogosToday = 0;
          if (!merged.consumables) merged.consumables = { insurance: 0, clockwork: 0, drinksBoughtToday: 0 };
          if (typeof merged.consumables.clockwork !== 'number') merged.consumables.clockwork = 0;
          if (merged.regionMode === undefined) merged.regionMode = merged.lockedRegion === 'ALL' ? 'all' : (merged.lockedRegion ? 'random' : null);
          this.state = merged;
          return true;
        } catch (e) {
          // fallback to new run
        }
      }
      this.startNewRun(true);
      return false;
    }

    _hydrateItem(raw) {
      if (!raw) return null;
      if (!raw.univId || raw.tier === 0 || raw.level === 0) {
        const ms = this.balance.MILITARY_START;
        return Object.assign({}, raw, {
          tier: 0,
          univId: null,
          university: null,
          promotionLevel: 0,
          name: ms.name,
          shortName: ms.shortName,
          baseValue: ms.baseValue,
          desc: ms.desc
        });
      }
      const u = this.univById[raw.univId];
      if (!u) return null;
      return Object.assign({}, raw, {
        regionId: u.regionId,
        tier: u.tier,
        university: u,
        name: u.name,
        shortName: u.shortName,
        desc: u.desc
      });
    }

    save() {
      if (!this.persist) return;
      try {
        const serialRun = Object.assign({}, this.state, {
          activeItem: this._stripItem(this.state.activeItem),
          inventory: this.state.inventory.map((it) => this._stripItem(it)),
          lastBrokenItem: this.state.lastBrokenItem ? this._stripItem(this.state.lastBrokenItem) : null,
          logs: (this.state.logs || []).slice(0, 60)
        });
        safeStorage.setItem(RUN_KEY, JSON.stringify(serialRun));
        safeStorage.setItem(META_KEY, JSON.stringify(this.meta));
      } catch (e) {
        // ignore quota errors
      }
    }

    _stripItem(it) {
      if (!it) return null;
      const copy = Object.assign({}, it);
      delete copy.university;
      return copy;
    }

    _addLog(kind, text) {
      if (!this.state.logs) this.state.logs = [];
      this.state.logs.unshift({
        id: Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        day: this.state.day,
        kind,
        text
      });
      if (this.state.logs.length > 60) {
        this.state.logs.length = 60;
      }
    }

    // ==================== 지역 고정 불변 API ====================

    getRegion(regionId) {
      if (regionId === 'ALL') return ALL_REGION_META;
      if (regionId === 'WORLD') return this.worldRegionMeta;
      return regionId ? this.regionMap[regionId] || null : null;
    }

    getLockedRegion() {
      if (this.state.regionMode === 'all') return ALL_REGION_META;
      return this.state.lockedRegion ? this.regionMap[this.state.lockedRegion] : null;
    }

    setRegionMode(mode) {
      if (mode === 'all') {
        this.state.regionMode = 'all';
        this.state.lockedRegion = 'ALL';
        this._addLog('region', '🇰🇷 번외 모드 선택: [전국 통합 모드] — 한국 310개 + 세계 명문 24개(총 334개) 대학교가 등장합니다!');
      } else {
        this.state.regionMode = 'random';
        if (this.state.lockedRegion === 'ALL') this.state.lockedRegion = null;
      }
      this.save();
      return this.state.regionMode;
    }

    canSwitchRegionMode() {
      const item = this.state.activeItem;
      return !!(item && item.tier === 0 && item.level === 0);
    }

    switchRegionMode(mode) {
      if (!this.canSwitchRegionMode()) {
        return { ok: false, message: '현재 로고 강화 중에는 모드를 바꿀 수 없습니다! 새 로고(+0) 시작 때 변경하세요.' };
      }
      if (mode === 'all') {
        this.state.regionMode = 'all';
        this.state.lockedRegion = 'ALL';
        this._addLog('region', '🇰🇷 지역 모드 변경: [전국 통합 모드] — 다음 로고부터 한국 310개 + 세계 명문 24개 대학이 등장합니다.');
      } else {
        this.state.regionMode = 'random';
        this.state.lockedRegion = null;
        this._addLog('region', '🎲 지역 모드 변경: [랜덤 지역 도전] — 다음 타격 시 17개 지역 중 1곳이 무작위 선정됩니다.');
      }
      this.save();
      return { ok: true, mode: this.state.regionMode };
    }

    /**
     * 랜덤 모드에서 최초 타격 또는 파손 직후 다음 타격 시 호출되어 지역을 랜덤 선정한다.
     * 이미 lockedRegion이 지정된 경우(파손 전) 절대 변경하지 않는다.
     */
    lockRegion(forcedRegionId, rng = null) {
      if (this.state.regionMode === 'all') {
        this.state.lockedRegion = 'ALL';
        return ALL_REGION_META;
      }
      if (this.state.lockedRegion !== null) {
        return this.getLockedRegion();
      }
      let chosenId = null;
      if (forcedRegionId && this.regionMap[forcedRegionId]) {
        chosenId = forcedRegionId;
      } else {
        const randFn = typeof rng === 'function' ? rng : cryptoRandom;
        const picked = pickRandom(this.regions, randFn);
        chosenId = picked.id;
      }
      this.state.lockedRegion = chosenId;
      this._addLog('region', `🎲 랜덤 지역 선정: [${this.regionMap[chosenId].name}] — 파손 시 다음 강화에서 새로운 지역이 다시 추첨됩니다!`);
      return this.regionMap[chosenId];
    }

    getRegionUniversities(regionId) {
      if (!regionId) return [];
      if (regionId === 'WORLD') {
        return this.worldUniversities.slice().sort((a, b) => a.minLevel - b.minLevel);
      }
      if (regionId === 'ALL') {
        return this.universities.concat(this.worldUniversities).sort((a, b) => a.minLevel - b.minLevel);
      }
      return (this.univByRegion[regionId] || []).slice();
    }

    getEvolutionUniversities(regionId) {
      if (!regionId) return [];
      if (regionId === 'WORLD') {
        return this.worldUniversities.slice().sort((a, b) => a.minLevel - b.minLevel);
      }
      if (regionId === 'ALL') {
        return this.universities.concat(this.worldUniversities).sort((a, b) => a.minLevel - b.minLevel);
      }
      if (regionId === 'seoul') {
        return (this.univByRegion['seoul'] || []).concat(this.worldUniversities).sort((a, b) => a.minLevel - b.minLevel);
      }
      return (this.univByRegion[regionId] || []).slice();
    }

    /**
     * 지역 내 대학을 minLevel 브래킷 단위로 그룹화하여 반환한다.
     * 반환: [{ minLevel, universities, minBaseValue, maxBaseValue }, ...]
     */
    getRegionBrackets(regionId) {
      const list = this.getEvolutionUniversities(regionId);
      const map = new Map();
      for (const u of list) {
        if (!map.has(u.minLevel)) {
          map.set(u.minLevel, []);
        }
        map.get(u.minLevel).push(u);
      }
      return Array.from(map.entries())
        .sort((a, b) => a[0] - b[0])
        .map(([minLevel, universities]) => {
          universities.sort((a, b) => a.baseValue - b.baseValue);
          return {
            minLevel,
            universities,
            minBaseValue: universities[0].baseValue,
            maxBaseValue: universities[universities.length - 1].baseValue
          };
        });
    }

    /**
     * 지정 지역과 강화 단계에 해당하는 대학과 특별 진급 단계를 반환.
     * 멀티-분기 진화 풀:
     * - currentUnivId가 해당 브래킷에 이미 속하면 현재 대학 유지
     * - 새 브래킷 진입 시 미발견 대학이 있으면 80% 확률로 미발견 대학 우선 추첨
     * - 반드시 u.regionId === regionId 인 대학만 반환한다.
     */
    getUniversityForLevel(regionId, level, currentUnivId = null, rng = Math.random) {
      const brackets = this.getRegionBrackets(regionId);
      if (!brackets.length) {
        throw new Error(`No universities registered for region: ${regionId}`);
      }
      let bIdx = 0;
      for (let i = 0; i < brackets.length; i++) {
        if (brackets[i].minLevel <= level) {
          bIdx = i;
        } else {
          break;
        }
      }
      const curBracket = brackets[bIdx];
      const nextBracket = bIdx + 1 < brackets.length ? brackets[bIdx + 1] : null;
      const pool = curBracket.universities;

      let chosen = null;
      if (currentUnivId) {
        chosen = pool.find((u) => u.id === currentUnivId) || null;
      }
      if (!chosen) {
        if (pool.length === 1) {
          chosen = pool[0];
        } else {
          const undiscovered = pool.filter((u) => !this.meta.discoveredIds.includes(u.id));
          if (undiscovered.length > 0 && rng() < 0.8) {
            chosen = pickRandom(undiscovered, rng);
          } else {
            chosen = pickRandom(pool, rng);
          }
        }
      }

      const allowedCrossWorld = (regionId === 'seoul' && chosen.regionId === 'WORLD' && level >= 12);
      if (regionId !== 'ALL' && regionId !== 'WORLD' && chosen.regionId !== regionId && !allowedCrossWorld) {
        throw new Error(`Region integrity violation: expected ${regionId}, got ${chosen.regionId}`);
      }
      const isMaxUniv = nextBracket === null;
      const promotionLevel = isMaxUniv && level > curBracket.minLevel ? level - curBracket.minLevel : 0;
      return {
        university: chosen,
        nextUniversity: nextBracket ? nextBracket.universities[0] : null,
        nextBracket,
        currentBracket: curBracket,
        promotionLevel,
        isMaxUniv
      };
    }

    getPromotionLabel(promoLevel) {
      if (!promoLevel || promoLevel <= 0) return '';
      const map = this.balance.SPECIAL_PROMOTIONS;
      if (map[promoLevel]) return map[promoLevel];
      return `♛ 초월 명문 +${promoLevel}`;
    }

    // ==================== 가치 계산 ====================

    getRawValueForLevel(regionId, level, univId = null) {
      if (level <= 0 || !regionId) {
        return this.balance.MILITARY_START.baseValue;
      }
      const brackets = this.getRegionBrackets(regionId);
      let bIdx = 0;
      for (let i = 0; i < brackets.length; i++) {
        if (brackets[i].minLevel <= level) {
          bIdx = i;
        } else {
          break;
        }
      }
      const curB = brackets[bIdx];
      const nextB = bIdx + 1 < brackets.length ? brackets[bIdx + 1] : null;
      const u = (univId && curB.universities.find((x) => x.id === univId)) || curB.universities[0];

      if (level === curB.minLevel) {
        return u.baseValue;
      }

      if (nextB) {
        const steps = nextB.minLevel - curB.minLevel;
        const delta = level - curB.minLevel;
        const baseRef = u.baseValue;
        const raw = Math.round(baseRef * Math.pow(this.balance.SUBSTEP_MULTIPLIER, delta));
        const softCap = Math.floor(nextB.minBaseValue * 0.94);
        if (raw <= softCap) {
          return raw;
        }
        const ratio = delta / steps;
        const interp = Math.round(baseRef + (softCap - baseRef) * ratio);
        return Math.min(nextB.minBaseValue - 1, Math.max(baseRef + delta * 100, interp));
      }

      // 지역 최상위 브래킷 도달 후 특별 진급 배수 적용
      const promoSteps = level - curB.minLevel;
      return Math.round(u.baseValue * Math.pow(this.balance.PROMOTION_MULTIPLIER, promoSteps));
    }

    hasRelic(relicId) {
      return this.state.relics.includes(relicId);
    }

    getValueMultiplier(regionId) {
      let mult = 1;
      if (this.hasRelic('scholarship_cert')) {
        const r = this.balance.RELICS.find((x) => x.id === 'scholarship_cert');
        if (r) mult += r.value;
      }
      if (regionId && this.isRegionCodexComplete(regionId)) {
        mult += this.balance.REGION_CODEX_COMPLETE_BONUS;
      }
      return mult;
    }

    getItemValue(item) {
      if (!item) return 0;
      if (item.level <= 0 || item.tier === 0 || !item.regionId) {
        return this.balance.MILITARY_START.baseValue;
      }
      const poolId = item.regionId === 'WORLD' ? 'WORLD' : (this.state.regionMode === 'all' ? 'ALL' : item.regionId);
      const raw = this.getRawValueForLevel(poolId, item.level, item.univId);
      const mult = this.getValueMultiplier(item.regionId);
      return Math.round(raw * mult);
    }

    getSellValue(item) {
      return Math.round(this.getItemValue(item) * this.balance.ECONOMY.SELL_RATE);
    }

    getMaxInventorySlots() {
      let slots = this.balance.ECONOMY.BASE_INVENTORY_SLOTS;
      if (this.hasRelic('univ_bag')) {
        const r = this.balance.RELICS.find((x) => x.id === 'univ_bag');
        if (r) slots += r.value;
      }
      return slots;
    }

    getSurplusRefundRate() {
      let rate = this.balance.ECONOMY.BASE_SURPLUS_REFUND_RATE;
      if (this.hasRelic('savings_bank')) {
        const r = this.balance.RELICS.find((x) => x.id === 'savings_bank');
        if (r) rate += r.value;
      }
      return Math.min(0.95, rate);
    }

    getFeverDurationMs() {
      let dur = this.balance.FEVER.DURATION_MS;
      if (this.hasRelic('stopwatch')) {
        const r = this.balance.RELICS.find((x) => x.id === 'stopwatch');
        if (r) dur += r.value;
      }
      return dur;
    }

    getFailGuardChance() {
      if (!this.hasRelic('steel_anvil')) return 0;
      const r = this.balance.RELICS.find((x) => x.id === 'steel_anvil');
      return r ? r.value : 0;
    }

    // ==================== 열공 피버 & 확률 계산 ====================

    isFeverActive(now = Date.now()) {
      return (this.state.feverEndsAt || 0) > now;
    }

    getFeverRemainingMs(now = Date.now()) {
      return Math.max(0, (this.state.feverEndsAt || 0) - now);
    }

    getBaseRates(level) {
      const table = this.balance.ENHANCE_RATES;
      const key = Math.min(16, Math.max(0, level));
      return deepClone(table[key] || table[16]);
    }

    /**
     * 기본 확률 + 유물 보정 + 피버 모드 보정 적용 후 합계가 정확히 100인 객체 반환
     */
    getEffectiveProbabilities(level = this.state.activeItem ? this.state.activeItem.level : 0, now = Date.now()) {
      const base = this.getBaseRates(level);
      const eff = deepClone(base);
      const isFever = this.isFeverActive(now);

      // 1) 파손 감소 유물 (충격 흡수 방석 + 황금 입시 망치): 파손 -> 유지
      let breakReduce = 0;
      if (this.hasRelic('shock_cushion')) breakReduce += 5;
      if (this.hasRelic('golden_hammer')) breakReduce += 4;
      if (breakReduce > 0 && eff.break > 0) {
        const moved = Math.min(eff.break, breakReduce);
        eff.break -= moved;
        eff.keep += moved;
      }

      // 2) 대성공 증가 유물 (수능 찹쌀떡 + 황금 입시 망치): 유지/실패에서 차감
      let greatBonus = 0;
      if (this.hasRelic('sticky_rice')) greatBonus += 3;
      if (this.hasRelic('golden_hammer')) greatBonus += 3;
      this._shiftProbability(eff, 'greatSuccess', greatBonus, ['keep', 'fail', 'success']);

      // 3) 성공 증가 유물 (빨간 펜): 유지/실패에서 차감
      let successBonus = 0;
      if (this.hasRelic('red_pen')) successBonus += 5;
      this._shiftProbability(eff, 'success', successBonus, ['keep', 'fail']);

      // 4) 열공 피버 모드: 파손·실패 0%, 해당 확률을 성공/대성공으로 재분배
      if (isFever) {
        const freed = eff.break + eff.fail;
        eff.break = 0;
        eff.fail = 0;
        const toGreat = Math.round(freed * 0.45);
        const toSuccess = freed - toGreat;
        eff.greatSuccess += toGreat;
        eff.success += toSuccess;
      }

      // 5) 1회용 사전 소모형 보험: 켜져 있으면 다음 1회 강화의 파손 확률을 0%(유지로 전환)
      const preInsuranceBreak = eff.break;
      const insuranceArmed = !!(
        this.state.insuranceEnabled &&
        this.state.consumables.insurance > 0 &&
        !isFever &&
        preInsuranceBreak > 0
      );
      if (insuranceArmed) {
        eff.keep += preInsuranceBreak;
        eff.break = 0;
      }

      // 합계 정확히 100 안전 보정
      const sum = eff.greatSuccess + eff.success + eff.keep + eff.fail + eff.break;
      if (sum !== 100) {
        eff.success = Math.max(0, eff.success + (100 - sum));
      }

      return {
        base,
        effective: eff,
        isFever,
        insuranceArmed,
        preventedBreakChance: insuranceArmed ? preInsuranceBreak : 0,
        preInsuranceBreak
      };
    }

    isInsuranceArmed(level = this.state.activeItem ? this.state.activeItem.level : 0, now = Date.now()) {
      return this.getEffectiveProbabilities(level, now).insuranceArmed;
    }

    _shiftProbability(eff, targetKey, amount, donorKeys) {
      let remain = amount;
      for (const dk of donorKeys) {
        if (remain <= 0) break;
        const take = Math.min(eff[dk], remain);
        if (take > 0) {
          eff[dk] -= take;
          eff[targetKey] += take;
          remain -= take;
        }
      }
    }

    // ==================== 강화 실행 ====================

    getRegionSummary(regionId) {
      const region = this.getRegion(regionId);
      if (!region) return null;
      const list = this.getRegionUniversities(regionId);
      const discovered = list.filter((u) => this.meta.discoveredIds.includes(u.id)).length;
      const top = list.length ? list[list.length - 1] : null;
      return {
        region,
        count: list.length,
        discovered,
        topUnivName: top ? top.name : '-',
        topTier: top ? top.tier : 1
      };
    }

    getMaxDailyLogos() {
      let max = this.balance.ECONOMY.BASE_DAILY_LOGOS || 3;
      if (this.hasRelic('energy_drink')) {
        const r = this.balance.RELICS.find((x) => x.id === 'energy_drink');
        if (r) max += r.value;
      }
      return max + (this.state.extraDailyLogosToday || 0);
    }

    getDailyLogosUsed() {
      return Array.isArray(this.state.dailyEnhancedUids) ? this.state.dailyEnhancedUids.length : 0;
    }

    getDailyLogosRemaining() {
      return Math.max(0, this.getMaxDailyLogos() - this.getDailyLogosUsed());
    }

    canEnhanceActiveItem() {
      const item = this.state.activeItem;
      if (!item) return false;
      const used = Array.isArray(this.state.dailyEnhancedUids) ? this.state.dailyEnhancedUids : [];
      return used.includes(item.uid) || used.length < this.getMaxDailyLogos();
    }

    enhance(rng = null, now = Date.now(), forcedRegionId = null) {
      const randFn = typeof rng === 'function' ? rng : cryptoRandom;
      if (this.state.gameOver) {
        return { ok: false, reason: 'game_over', message: '게임이 종료되었습니다. 새 게임을 시작하세요.' };
      }

      const isFever = this.isFeverActive(now);
      if (!this.canEnhanceActiveItem()) {
        return {
          ok: false,
          reason: 'daily_logo_limit',
          message: `오늘 강화 가능한 로고 ${this.getMaxDailyLogos()}개를 모두 사용했습니다! 어머니께 제출하거나 상점에서 추가 허가권을 구매하세요.`
        };
      }

      // 모드 미선택 시 기본은 랜덤 (forcedRegionId === 'ALL'이면 전국 통합 모드)
      if (this.state.regionMode === null) {
        if (forcedRegionId === 'ALL') this.setRegionMode('all');
        else this.state.regionMode = 'random';
      }

      // 랜덤 모드에서 지역 미정(첫 강화 또는 파손 직후)이면 17개 지역 중 무작위 선정!
      let justLockedRegion = null;
      if (this.state.regionMode === 'random' && this.state.lockedRegion === null) {
        const forceId = forcedRegionId && forcedRegionId !== 'ALL' ? forcedRegionId : null;
        justLockedRegion = this.lockRegion(forceId, randFn);
      }

      const poolRegionId = this.state.regionMode === 'all' ? 'ALL' : this.state.lockedRegion;
      const item = this.state.activeItem;
      if (!Array.isArray(this.state.dailyEnhancedUids)) this.state.dailyEnhancedUids = [];
      if (!this.state.dailyEnhancedUids.includes(item.uid)) {
        this.state.dailyEnhancedUids.push(item.uid);
      }
      const prevLevel = item.level;
      const prevUnivId = item.univId;
      const prevPromo = item.promotionLevel || 0;
      const prevValue = this.getItemValue(item);

      const { effective, insuranceArmed, preventedBreakChance } = this.getEffectiveProbabilities(prevLevel, now);
      const origKeep = Math.max(0, effective.keep - preventedBreakChance);

      // 결과 판정 (0 ~ 100)
      const roll = randFn() * 100;
      let outcome = 'success';
      let insuranceSavedBreak = false;
      let acc = effective.greatSuccess;
      if (roll < acc) {
        outcome = 'greatSuccess';
      } else if (roll < (acc += effective.success)) {
        outcome = 'success';
      } else if (roll < (acc += origKeep)) {
        outcome = 'keep';
      } else if (roll < (acc += effective.fail)) {
        outcome = 'fail';
      } else if (insuranceArmed) {
        outcome = 'keep';
        insuranceSavedBreak = true;
      } else {
        outcome = 'break';
      }

      let insuranceConsumed = false;
      let insuranceUsed = false;
      if (insuranceArmed) {
        this.state.consumables.insurance = Math.max(0, this.state.consumables.insurance - 1);
        this.state.insuranceEnabled = false;
        insuranceConsumed = true;
        if (insuranceSavedBreak) insuranceUsed = true;
      }

      let failGuarded = false;
      let newLevel = prevLevel;
      let brokenItemSnapshot = null;
      let feverStarted = false;
      let evolved = false;
      let promoted = false;
      let newlyDiscovered = false;
      let regionCompletedNow = false;

      if (outcome === 'greatSuccess') {
        newLevel = prevLevel + 2;
        if (!isFever) this.state.streak += 1;
      } else if (outcome === 'success') {
        newLevel = prevLevel + 1;
        if (!isFever) this.state.streak += 1;
      } else if (outcome === 'keep') {
        newLevel = prevLevel;
        if (!isFever) this.state.streak += 1;
      } else if (outcome === 'fail') {
        if (prevLevel > 1 && this.getFailGuardChance() > 0 && randFn() < this.getFailGuardChance()) {
          failGuarded = true;
          newLevel = prevLevel;
        } else {
          newLevel = Math.max(1, prevLevel - 1);
        }
        if (!isFever) this.state.streak += 1;
      } else if (outcome === 'break') {
        const prevStreak = this.state.streak;
        this.state.streak = 0;
        this.meta.totalBreaks = (this.meta.totalBreaks || 0) + 1;
        brokenItemSnapshot = this._stripItem(item);
        brokenItemSnapshot.valueAtBreak = prevValue;
        brokenItemSnapshot.promotionLevel = item.promotionLevel || 0;
        brokenItemSnapshot.baseValue = item.baseValue;
        brokenItemSnapshot.streakAtBreak = prevStreak;
        brokenItemSnapshot.lockedRegionAtBreak = this.state.lockedRegion;
        this.state.lastBrokenItem = this._hydrateItem(brokenItemSnapshot);
        this.state.activeItem = this.createMilitaryItem();
        this.state.insuranceEnabled = false;
        // 랜덤 모드에서는 파손 시 고정 지역 해제 -> 다음 강화에서 새로운 지역 랜덤 선정!
        if (this.state.regionMode === 'random') {
          this.state.lockedRegion = null;
        }
      }

      // 피버 발동 체크 (파손되지 않고 열공 10 달성 시 5초 피버 발동)
      if (
        !isFever &&
        outcome !== 'break' &&
        this.state.streak >= this.balance.FEVER.REQUIRED_STREAK
      ) {
        this.state.feverEndsAt = now + this.getFeverDurationMs();
        this.state.streak = 0;
        this.state.insuranceEnabled = false;
        feverStarted = true;
      }

      this.meta.totalEnhances = (this.meta.totalEnhances || 0) + 1;

      let resultItem = this.state.activeItem;
      if (outcome !== 'break') {
        const mapped = this.getUniversityForLevel(poolRegionId, newLevel, prevUnivId, randFn);
        const u = mapped.university;
        resultItem.regionId = u.regionId;
        resultItem.level = newLevel;
        resultItem.tier = u.tier;
        resultItem.univId = u.id;
        resultItem.university = u;
        resultItem.promotionLevel = mapped.promotionLevel;
        resultItem.name = u.name;
        resultItem.shortName = u.shortName;
        resultItem.desc = u.desc;
        resultItem.baseValue = this.getRawValueForLevel(poolRegionId, newLevel, u.id);

        if (u.id !== prevUnivId) {
          evolved = true;
        }
        if (mapped.promotionLevel > prevPromo) {
          promoted = true;
        }

        // 도감 등록
        if (!this.meta.discoveredIds.includes(u.id)) {
          this.meta.discoveredIds.push(u.id);
          newlyDiscovered = true;
          if (this.isRegionCodexComplete(u.regionId) && !this.meta.completedRegions.includes(u.regionId)) {
            this.meta.completedRegions.push(u.regionId);
            regionCompletedNow = true;
          }
        }

        // 최고 기록 갱신
        const newVal = this.getItemValue(resultItem);
        if (newVal > this.state.runBestValue) {
          this.state.runBestValue = newVal;
          this.state.runBestUnivName = resultItem.name;
        }
        if (newLevel > this.state.runBestLevel) {
          this.state.runBestLevel = newLevel;
        }
        if (newVal > this.meta.bestValue) {
          this.meta.bestValue = newVal;
          this.meta.bestUnivId = u.id;
          this.meta.bestUnivName = u.name;
          this.meta.bestRegionId = u.regionId;
        }
        if (newLevel > this.meta.bestLevel) {
          this.meta.bestLevel = newLevel;
        }
        if (mapped.promotionLevel > (this.meta.bestPromotion || 0)) {
          this.meta.bestPromotion = mapped.promotionLevel;
        }
      }

      const newValue = this.getItemValue(this.state.activeItem);

      // 로그 작성
      const insSuffix = (insuranceConsumed && !insuranceSavedBreak) ? ' · 🛡️ 보험 1장 소모' : '';
      if (outcome === 'greatSuccess') {
        this._addLog('great', `✨ 대성공! +${prevLevel} → +${newLevel} ${this.state.activeItem.name} (${newValue.toLocaleString()} 코인)${insSuffix}`);
      } else if (outcome === 'success') {
        this._addLog('success', `🔨 강화 성공! +${prevLevel} → +${newLevel} ${this.state.activeItem.name} (${newValue.toLocaleString()} 코인)${insSuffix}`);
      } else if (outcome === 'keep') {
        if (insuranceSavedBreak) {
          this._addLog('insurance', `🛡️ 1회 보험 발동! 파손 위기에서 +${prevLevel} ${this.state.activeItem.name}을(를) 지켜냈습니다. (보험권 1장 소모)`);
        } else if (failGuarded) {
          this._addLog('insurance', `🔩 강철 모루 발동! +${prevLevel} 하락을 방어했습니다.${insSuffix}`);
        } else {
          this._addLog('keep', `➖ 강화 유지 (+${prevLevel} ${this.state.activeItem.name})${insSuffix}`);
        }
      } else if (outcome === 'fail') {
        this._addLog('fail', `📉 강화 실패… +${prevLevel} → +${newLevel} ${this.state.activeItem.name}${insSuffix}`);
      } else if (outcome === 'break') {
        if (this.state.regionMode === 'random') {
          this._addLog('break', `💥 파손! +${prevLevel} ${brokenItemSnapshot.name} 깨짐… 다음 강화 시 새로운 지역이 다시 랜덤 선정됩니다!`);
        } else {
          this._addLog('break', `💥 파손! +${prevLevel} ${brokenItemSnapshot.name} 로고 아이템이 깨졌습니다… 새 군대 휘장을 지급합니다.`);
        }
      }

      if (evolved && outcome !== 'break') {
        this._addLog('evolution', `🎓 진화! [${this.state.activeItem.name}] 등장!`);
      }
      if (promoted && outcome !== 'break') {
        this._addLog('great', `♛ 특별 진급! ${this.getPromotionLabel(this.state.activeItem.promotionLevel)}`);
      }
      if (regionCompletedNow && outcome !== 'break') {
        const doneReg = this.getRegion(this.state.activeItem.regionId);
        this._addLog('evolution', `🏆 [${doneReg ? doneReg.name : this.state.activeItem.regionId}] 도감 100% 완성! 영구 가치 +${Math.round(this.balance.REGION_CODEX_COMPLETE_BONUS * 100)}% 보너스 적용!`);
      }
      if (feverStarted) {
        this._addLog('fever', `🔥 열공 피버 모드 발동! ${Math.round(this.getFeverDurationMs() / 1000)}초간 파손·실패 0%!`);
      }

      this.save();

      return {
        ok: true,
        outcome,
        isFever,
        feverStarted,
        justLockedRegion,
        insuranceUsed,
        insuranceConsumed,
        insuranceSavedBreak,
        failGuarded,
        evolved,
        promoted,
        newlyDiscovered,
        regionCompletedNow,
        prevLevel,
        newLevel: this.state.activeItem.level,
        prevValue,
        newValue,
        item: this.state.activeItem,
        brokenItem: brokenItemSnapshot,
        probabilities: effective
      };
    }

    // ==================== 보관함 & 판매 ====================

    bankActiveItem() {
      const item = this.state.activeItem;
      if (!item || item.tier === 0 || item.level === 0) {
        return { ok: false, message: '군대 휘장은 보관할 수 없습니다. 먼저 강화하세요.' };
      }
      if (this.state.inventory.length >= this.getMaxInventorySlots()) {
        return { ok: false, message: '보관함이 가득 찼습니다. 판매하거나 어머니께 제출하세요.' };
      }
      this.state.inventory.push(item);
      this.state.activeItem = this.createMilitaryItem();
      this.state.streak = 0;
      this.state.insuranceEnabled = false;
      this._addLog('system', `📦 +${item.level} ${item.name}을(를) 보관함에 안전하게 저장했습니다.`);
      this.save();
      return { ok: true, bankedItem: item };
    }

    swapFromInventory(uid) {
      const idx = this.state.inventory.findIndex((it) => it.uid === uid);
      if (idx === -1) {
        return { ok: false, message: '선택한 대학을 보관함에서 찾을 수 없습니다.' };
      }
      const selected = this.state.inventory.splice(idx, 1)[0];
      const current = this.state.activeItem;
      if (current && current.tier > 0 && current.level > 0) {
        this.state.inventory.splice(idx, 0, current);
      }
      this.state.activeItem = selected;
      this._addLog('system', `🔄 +${selected.level} ${selected.name}을(를) 강화대로 올렸습니다.`);
      this.save();
      return { ok: true, item: selected };
    }

    sellItem(source, uid) {
      let item = null;
      if (source === 'active') {
        item = this.state.activeItem;
        if (!item || item.tier === 0 || item.level === 0) {
          return { ok: false, message: '군대 휘장은 환전할 수 없습니다.' };
        }
        const value = this.getSellValue(item);
        this.state.coins += value;
        this.state.activeItem = this.createMilitaryItem();
        this.state.streak = 0;
        this.state.insuranceEnabled = false;
        this._addLog('coin', `💵 +${item.level} ${item.name} 환전 완료 (+${value.toLocaleString()} 코인)`);
        this.save();
        return { ok: true, gained: value, item };
      }
      const idx = this.state.inventory.findIndex((it) => it.uid === uid);
      if (idx === -1) {
        return { ok: false, message: '아이템을 찾을 수 없습니다.' };
      }
      item = this.state.inventory.splice(idx, 1)[0];
      const value = this.getSellValue(item);
      this.state.coins += value;
      this._addLog('coin', `💵 +${item.level} ${item.name} 환전 완료 (+${value.toLocaleString()} 코인)`);
      this.save();
      return { ok: true, gained: value, item };
    }

    // ==================== 어머니 보스 & 일일 제출 ====================

    getDailyDemand(day = this.state.day) {
      return this.balance.MOTHER.getDailyDemand(day);
    }

    getMotherPhase(day = this.state.day) {
      const phases = this.balance.MOTHER.PHASES;
      for (const p of phases) {
        if (day >= p.minDay && day <= p.maxDay) return p;
      }
      return phases[phases.length - 1];
    }

    getMotherDialogue(mood = 'normal', seedIndex) {
      const phase = this.getMotherPhase();
      const lines = (phase.lines && phase.lines[mood]) || phase.lines.normal;
      if (!lines || !lines.length) return '';
      const idx = seedIndex !== undefined ? Math.abs(seedIndex) % lines.length : (this.state.day + this.state.patience) % lines.length;
      return lines[idx];
    }

    /**
     * selectedKeys: ['active', 'item_2', ...]
     */
    submitToMother(selectedKeys) {
      if (this.state.gameOver) {
        return { ok: false, message: '게임이 종료되었습니다.' };
      }
      const keys = Array.isArray(selectedKeys) ? Array.from(new Set(selectedKeys)) : [];
      if (!keys.length) {
        return { ok: false, message: '제출할 대학교를 선택해 주세요.' };
      }

      const items = [];
      let totalValue = 0;

      for (const k of keys) {
        if (k === 'active') {
          if (this.state.activeItem && this.state.activeItem.tier > 0 && this.state.activeItem.level > 0) {
            items.push({ key: 'active', item: this.state.activeItem });
            totalValue += this.getItemValue(this.state.activeItem);
          }
        } else {
          const found = this.state.inventory.find((it) => it.uid === k);
          if (found) {
            items.push({ key: k, item: found });
            totalValue += this.getItemValue(found);
          }
        }
      }

      if (!items.length) {
        return { ok: false, message: '제출 가능한 대학교 아이템이 없습니다. (군대 휘장 제출 불가)' };
      }

      const demand = this.getDailyDemand();
      if (totalValue < demand) {
        return {
          ok: false,
          shortfall: demand - totalValue,
          totalValue,
          demand,
          message: `가치가 ${(demand - totalValue).toLocaleString()} 코인 부족합니다!`
        };
      }

      // 제출 아이템 소모
      let usedActive = false;
      const submittedNames = [];
      for (const entry of items) {
        submittedNames.push(`+${entry.item.level} ${entry.item.shortName}`);
        if (entry.key === 'active') {
          usedActive = true;
        } else {
          this.state.inventory = this.state.inventory.filter((it) => it.uid !== entry.key);
        }
      }
      if (usedActive) {
        this.state.activeItem = this.createMilitaryItem();
        this.state.streak = 0;
        this.state.insuranceEnabled = false;
      }

      // 보상 계산 (기본 일차 통과 보너스 + 초과 가치 환급)
      const surplus = totalValue - demand;
      const refundRate = this.getSurplusRefundRate();
      const surplusRefund = Math.round(surplus * refundRate);
      const econ = this.balance.ECONOMY;
      const clearBonus = econ.CLEAR_BONUS_BASE + (this.state.day - 1) * econ.CLEAR_BONUS_PER_DAY;
      const totalReward = clearBonus + surplusRefund;

      this.state.coins += totalReward;
      this.state.clearStreak += 1;
      if (this.state.clearStreak > (this.meta.bestStreakDays || 0)) {
        this.meta.bestStreakDays = this.state.clearStreak;
      }

      const clearedDay = this.state.day;
      this.state.dayHistory.unshift({
        day: clearedDay,
        demand,
        submittedValue: totalValue,
        submittedItems: submittedNames.join(' + '),
        passed: true,
        reward: totalReward
      });

      // 다음 날 진행
      this.state.day += 1;
      this.state.dailyEnhancedUids = [];
      this.state.extraDailyLogosToday = 0;
      this.state.consumables.drinksBoughtToday = 0;

      this._addLog('clear', `🎉 ${clearedDay}일 차 통과! (${totalValue.toLocaleString()} / ${demand.toLocaleString()} 코인) · 보상 +${totalReward.toLocaleString()} 코인`);
      this.save();

      return {
        ok: true,
        clearedDay,
        demand,
        submittedValue: totalValue,
        surplus,
        surplusRefund,
        clearBonus,
        totalReward,
        submittedNames
      };
    }

    endDayShortfall() {
      if (this.state.gameOver) {
        return { ok: false, message: '이미 게임이 종료되었습니다.' };
      }
      const failedDay = this.state.day;
      const demand = this.getDailyDemand(failedDay);
      this.state.patience = Math.max(0, this.state.patience - 1);
      this.state.clearStreak = 0;

      this.state.dayHistory.unshift({
        day: failedDay,
        demand,
        submittedValue: 0,
        submittedItems: '미제출 (요구량 미달)',
        passed: false,
        reward: 0
      });

      if (this.state.patience <= 0) {
        this.state.gameOver = true;
        this.state.gameOverReason = 'military_career';
        if (!Array.isArray(this.meta.endingsUnlocked)) this.meta.endingsUnlocked = [];
        if (!this.meta.endingsUnlocked.includes('military_career')) {
          this.meta.endingsUnlocked.push('military_career');
        }
        this._addLog('break', `🎖️ ${failedDay}일 차 미달로 어머니 인내심이 소진! 군대에 말뚝을 박아 직업군인이 되었습니다… (말뚝 엔딩)`);
        this.save();
        return {
          ok: true,
          gameOver: true,
          endingId: 'military_career',
          failedDay,
          patience: 0
        };
      }

      this.state.day += 1;
      this.state.dailyEnhancedUids = [];
      this.state.extraDailyLogosToday = 0;
      this.state.consumables.drinksBoughtToday = 0;

      this._addLog('fail', `😠 ${failedDay}일 차 요구량 미달! 어머니 인내심 -1 (남은 인내심: ${this.state.patience}/${this.balance.MOTHER.MAX_PATIENCE})`);
      this.save();

      return {
        ok: true,
        gameOver: false,
        failedDay,
        patience: this.state.patience
      };
    }

    // ==================== 상점 & 소모품 ====================

    buyRelic(relicId) {
      const relic = this.balance.RELICS.find((r) => r.id === relicId);
      if (!relic) return { ok: false, message: '존재하지 않는 유물입니다.' };
      if (this.hasRelic(relicId)) return { ok: false, message: '이미 보유한 유물입니다.' };
      if (this.state.coins < relic.price) {
        return { ok: false, message: `코인이 ${(relic.price - this.state.coins).toLocaleString()} 부족합니다.` };
      }

      this.state.coins -= relic.price;
      this.state.relics.push(relicId);

      this._addLog('coin', `🛍️ 유물 획득: ${relic.icon} ${relic.name} — ${relic.desc}`);
      this.save();
      return { ok: true, relic };
    }

    buyConsumable(consumableId) {
      const item = this.balance.CONSUMABLES.find((c) => c.id === consumableId);
      if (!item) return { ok: false, message: '존재하지 않는 소모품입니다.' };
      if (this.state.coins < item.price) {
        return { ok: false, message: `코인이 ${(item.price - this.state.coins).toLocaleString()} 부족합니다.` };
      }

      if (consumableId === 'insurance') {
        this.state.coins -= item.price;
        this.state.consumables.insurance += 1;
        this._addLog('insurance', `📄 강화 파손 보험권 1장 구매 (보유: ${this.state.consumables.insurance}장 · [G]로 1회 사용)`);
        this.save();
        return { ok: true, item };
      }

      if (consumableId === 'drink') {
        const maxBuy = this.balance.ECONOMY.MAX_DAILY_EXTRA_LOGOS || 1;
        if (this.state.consumables.drinksBoughtToday >= maxBuy) {
          return { ok: false, message: `오늘은 이미 최대치(${maxBuy}회)까지 구매했습니다.` };
        }
        this.state.coins -= item.price;
        this.state.consumables.drinksBoughtToday += 1;
        this.state.extraDailyLogosToday = (this.state.extraDailyLogosToday || 0) + 1;
        this._addLog('coin', `🎫 추가 단조 허가권 사용! 오늘 강화 가능 로고 +1 (최대: ${this.getMaxDailyLogos()}개)`);
        this.save();
        return { ok: true, item };
      }

      if (consumableId === 'recovery') {
        if (!this.state.lastBrokenItem) {
          return { ok: false, message: '복구할 파손 기록이 없습니다.' };
        }
        if (this.state.regionMode === 'random' && this.state.lockedRegion && this.state.lastBrokenItem.regionId !== this.state.lockedRegion && this.state.lastBrokenItem.regionId !== 'WORLD') {
          return { ok: false, message: '다른 지역의 아이템은 복구할 수 없습니다.' };
        }
        // 모루에 대학이 있으면 보관함 빈 칸 확인
        const current = this.state.activeItem;
        if (current && current.tier > 0 && current.level > 0) {
          if (this.state.inventory.length >= this.getMaxInventorySlots()) {
            return { ok: false, message: '보관함이 가득 차서 현재 대학을 옮길 수 없습니다. 먼저 보관함 칸을 비워 주세요.' };
          }
          this.state.inventory.push(current);
        }
        this.state.coins -= item.price;
        const targetLevel = Math.max(1, (this.state.lastBrokenItem.level || 1) - 1);
        const rid = this.state.lastBrokenItem.regionId || this.state.lockedRegion;
        if (this.state.regionMode === 'random') {
          this.state.lockedRegion = rid === 'WORLD' ? 'seoul' : rid;
        }
        const poolId = this.state.regionMode === 'all' ? 'ALL' : (rid === 'WORLD' ? 'WORLD' : rid);
        const mapped = this.getUniversityForLevel(poolId, targetLevel, this.state.lastBrokenItem.univId);
        const u = mapped.university;
        this.state.activeItem = {
          uid: this.state.lastBrokenItem.uid || this._nextUid(),
          regionId: u.regionId,
          level: targetLevel,
          tier: u.tier,
          univId: u.id,
          university: u,
          promotionLevel: mapped.promotionLevel,
          name: u.name,
          shortName: u.shortName,
          desc: u.desc,
          baseValue: this.getRawValueForLevel(poolId, targetLevel, u.id)
        };
        this.state.streak = 0;
        const restoredName = this.state.activeItem.name;
        this.state.lastBrokenItem = null;
        this._addLog('insurance', `🩹 긴급 복구 완료! +${targetLevel} ${restoredName}이(가) 강화대로 돌아왔습니다.`);
        this.save();
        return { ok: true, item, restored: this.state.activeItem };
      }

      if (consumableId === 'clockwork') {
        this.state.coins -= item.price;
        this.state.consumables.clockwork = (this.state.consumables.clockwork || 0) + 1;
        this._addLog('insurance', `🕰️ 시계 태엽 1개 구매! (보유: ${this.state.consumables.clockwork}개 · 파손 시 [T]로 100% 원복)`);
        this.save();
        return { ok: true, item, clockwork: this.state.consumables.clockwork };
      }

      if (consumableId === 'patience') {
        const maxCap = this.balance.MOTHER.MAX_PATIENCE_CAP || 5;
        if (this.state.patience >= maxCap) {
          return { ok: false, message: `어머니의 인내심이 이미 최대치(${maxCap})입니다!` };
        }
        this.state.coins -= item.price;
        this.state.patience += 1;
        this._addLog('clear', `💝 어머니 인내심 +1 구매 완료! (현재 인내심: ${this.state.patience}/${maxCap})`);
        this.save();
        return { ok: true, item, patience: this.state.patience };
      }

      return { ok: false, message: '알 수 없는 소모품입니다.' };
    }

    useClockwork() {
      if (this.state.gameOver) {
        return { ok: false, message: '게임이 종료되었습니다.' };
      }
      if ((this.state.consumables.clockwork || 0) <= 0) {
        return { ok: false, message: '보유한 시계 태엽이 없습니다. 상점에서 50,000 코인에 구매할 수 있습니다.' };
      }
      const broken = this.state.lastBrokenItem;
      if (!broken || !broken.univId) {
        return { ok: false, message: '되돌릴 파손 기록이 없습니다.' };
      }
      const current = this.state.activeItem;
      if (current && current.tier > 0 && current.level > 0) {
        if (this.state.inventory.length >= this.getMaxInventorySlots()) {
          return { ok: false, message: '보관함이 가득 차서 현재 대학을 옮길 수 없습니다. 먼저 보관함 칸을 비워 주세요.' };
        }
        this.state.inventory.push(current);
      }
      const u = this.univById[broken.univId];
      if (!u) {
        return { ok: false, message: '파손된 대학 데이터를 찾을 수 없습니다.' };
      }
      this.state.consumables.clockwork -= 1;
      const poolId = u.regionId === 'WORLD' ? 'WORLD' : (this.state.regionMode === 'all' ? 'ALL' : u.regionId);
      const targetLevel = Math.max(1, broken.level || u.minLevel);
      this.state.activeItem = {
        uid: broken.uid || this._nextUid(),
        regionId: u.regionId,
        level: targetLevel,
        tier: u.tier,
        univId: u.id,
        university: u,
        promotionLevel: broken.promotionLevel || 0,
        name: u.name,
        shortName: u.shortName,
        desc: u.desc,
        baseValue: broken.baseValue || this.getRawValueForLevel(poolId, targetLevel, u.id)
      };
      if (this.state.regionMode === 'random') {
        this.state.lockedRegion = broken.lockedRegionAtBreak || (u.regionId === 'WORLD' ? 'seoul' : u.regionId);
      }
      if (typeof broken.streakAtBreak === 'number') {
        this.state.streak = broken.streakAtBreak;
      }
      this.state.insuranceEnabled = false;
      this.state.lastBrokenItem = null;
      this._addLog('great', `🕰️ 시계 태엽 역행 발동! +${targetLevel} ${u.name}이(가) 파손 전 상태 그대로 복원되었습니다!`);
      this.save();
      return { ok: true, restored: this.state.activeItem };
    }

    toggleInsurance() {
      if (this.state.insuranceEnabled) {
        this.state.insuranceEnabled = false;
        this.save();
        return { ok: true, enabled: false };
      }
      if (this.state.consumables.insurance <= 0) {
        return { ok: false, message: '보유한 보험권이 없습니다. 상점에서 구매하세요.' };
      }
      const item = this.state.activeItem;
      const { isFever, preInsuranceBreak } = this.getEffectiveProbabilities(item ? item.level : 0);
      if (isFever || !item || item.level <= 0 || preInsuranceBreak <= 0) {
        return { ok: false, message: '현재 파손 확률이 0%입니다! +1 이상(피버 외) 위험 구간에서 사용해 주세요.' };
      }
      this.state.insuranceEnabled = true;
      this.save();
      return { ok: true, enabled: true };
    }

    // ==================== 도감 & 통계 ====================

    isRegionCodexComplete(regionId) {
      const list = this.getRegionUniversities(regionId);
      if (!list.length) return false;
      return list.every((u) => this.meta.discoveredIds.includes(u.id));
    }

    getRegionCodexStats(regionId) {
      if (regionId) {
        const list = this.getRegionUniversities(regionId);
        const discovered = list.filter((u) => this.meta.discoveredIds.includes(u.id)).length;
        return {
          regionId,
          total: list.length,
          discovered,
          pct: list.length ? Math.round((discovered / list.length) * 100) : 0,
          complete: list.length > 0 && discovered === list.length
        };
      }
      const koreanTotal = this.universities.length;
      const worldTotal = this.worldUniversities.length;
      const total = koreanTotal + worldTotal;
      const discovered = this.meta.discoveredIds.length;
      return {
        total,
        koreanTotal,
        worldTotal,
        discovered,
        pct: total ? Math.round((discovered / total) * 100) : 0,
        byRegion: this.regions.map((r) => this.getRegionCodexStats(r.id)),
        world: this.getRegionCodexStats('WORLD')
      };
    }

    getVaultTotalValue() {
      return this.state.inventory.reduce((acc, it) => acc + this.getItemValue(it), 0);
    }

    getNobelTargetValue() {
      return (this.balance.ENDINGS && this.balance.ENDINGS.NOBEL_VAULT_TARGET) || 1000000;
    }

    isNobelDoorUnlocked() {
      return this.getVaultTotalValue() >= this.getNobelTargetValue();
    }

    triggerNobelEnding() {
      const vaultValue = this.getVaultTotalValue();
      const target = this.getNobelTargetValue();
      if (vaultValue < target) {
        return {
          ok: false,
          vaultValue,
          target,
          message: `진열장 총 가치가 ${(target - vaultValue).toLocaleString()} 코인 부족합니다!`
        };
      }
      this.state.nobelCleared = true;
      if (!Array.isArray(this.meta.endingsUnlocked)) this.meta.endingsUnlocked = [];
      if (!this.meta.endingsUnlocked.includes('nobel_prize')) {
        this.meta.endingsUnlocked.push('nobel_prize');
      }
      this._addLog('evolution', `🏆 진 엔딩 달성! 진열장 ${vaultValue.toLocaleString()} 코인으로 뒤편 문을 열고 스톡홀름 노벨상을 수상했습니다!`);
      this.save();
      return {
        ok: true,
        endingId: 'nobel_prize',
        vaultValue,
        target,
        vaultItems: this.state.inventory.slice(),
        day: this.state.day
      };
    }

    getTotalCollectionValue() {
      let sum = 0;
      if (this.state.activeItem && this.state.activeItem.tier > 0) {
        sum += this.getItemValue(this.state.activeItem);
      }
      this.state.inventory.forEach((it) => {
        sum += this.getItemValue(it);
      });
      return sum;
    }
  }

  window.UnivForge.ALL_REGION_META = ALL_REGION_META;
  window.UnivForge.GameEngine = GameEngine;
})();
