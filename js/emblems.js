/**
 * 커스텀 RPG 스타일 가상 문장 SVG & 어머니 보스 일러스트 생성기
 *
 * 중요: 실제 대학교의 공식 로고를 모방·사칭하지 않고,
 * 대학 등급·모티프·약칭을 조합한 게임 전용 가상 문장으로 표현합니다.
 */
window.UnivForge = window.UnivForge || {};

(function () {
  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderMotifIcon(motif, color) {
    switch (motif) {
      case 'crown':
        return `<path d="M74 60 L82 40 L96 52 L110 34 L124 52 L138 40 L146 60 Z" fill="${color}" stroke="#0f172a" stroke-width="2.5" stroke-linejoin="round"/>
                <circle cx="110" cy="32" r="4" fill="#fff7ed"/>`;
      case 'laurel':
        return `<path d="M58 140 C42 120 42 86 58 66 M162 140 C178 120 178 86 162 66" fill="none" stroke="${color}" stroke-width="5" stroke-linecap="round" stroke-dasharray="10 6"/>
                <circle cx="110" cy="48" r="8" fill="${color}"/>`;
      case 'gear':
        return `<g transform="translate(110 50)">
                  <circle r="13" fill="none" stroke="${color}" stroke-width="5" stroke-dasharray="6 5"/>
                  <circle r="6" fill="${color}"/>
                </g>`;
      case 'tower':
        return `<path d="M98 62 L98 44 L104 38 L104 32 L110 26 L116 32 L116 38 L122 44 L122 62 Z" fill="${color}" stroke="#0f172a" stroke-width="2"/>
                <rect x="106" y="46" width="8" height="10" rx="2" fill="#0f172a"/>`;
      case 'star':
        return `<path d="M110 28 L116 42 L131 44 L120 54 L123 68 L110 60 L97 68 L100 54 L89 44 L104 42 Z" fill="${color}" stroke="#0f172a" stroke-width="2"/>`;
      case 'book':
        return `<path d="M88 54 Q99 46 110 54 Q121 46 132 54 L132 68 Q121 60 110 68 Q99 60 88 68 Z" fill="${color}" stroke="#0f172a" stroke-width="2"/>
                <line x1="110" y1="54" x2="110" y2="68" stroke="#0f172a" stroke-width="2"/>`;
      case 'shield':
      default:
        return `<path d="M110 30 L126 38 L124 56 L110 64 L96 56 L94 38 Z" fill="${color}" stroke="#0f172a" stroke-width="2"/>`;
    }
  }

  function renderMilitaryEmblemSVG(item) {
    return `
      <svg viewBox="0 0 220 220" class="emblem-svg emblem-military" role="img" aria-label="군대 휘장">
        <defs>
          <radialGradient id="milBg" cx="50%" cy="40%" r="60%">
            <stop offset="0%" stop-color="#4d6b53"/>
            <stop offset="100%" stop-color="#1e2a20"/>
          </radialGradient>
          <linearGradient id="milRim" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#cbd5c0"/>
            <stop offset="50%" stop-color="#6b7f6c"/>
            <stop offset="100%" stop-color="#374739"/>
          </linearGradient>
        </defs>
        <!-- 군번줄 -->
        <path d="M72 18 Q110 4 148 18" fill="none" stroke="#94a3b8" stroke-width="3" stroke-dasharray="3 4"/>
        <!-- 방패 외곽 -->
        <path d="M110 20 L180 48 L174 134 C168 172 140 194 110 206 C80 194 52 172 46 134 L40 48 Z"
              fill="url(#milBg)" stroke="url(#milRim)" stroke-width="8" stroke-linejoin="round"/>
        <path d="M110 33 L166 56 L161 128 C156 159 134 179 110 190 C86 179 64 159 59 128 L54 56 Z"
              fill="none" stroke="#84a98c" stroke-width="2" stroke-dasharray="6 4" opacity="0.7"/>
        <!-- 상단 군대 별 -->
        <path d="M110 52 L115 64 L128 65 L118 73 L121 86 L110 79 L99 86 L102 73 L92 65 L105 64 Z" fill="#d9f99d" opacity="0.9"/>
        <!-- 이등병 작대기 1개 -->
        <rect x="74" y="106" width="72" height="16" rx="4" fill="#e2e8f0" stroke="#1e293b" stroke-width="2.5"/>
        <rect x="74" y="106" width="72" height="6" rx="3" fill="#ffffff" opacity="0.45"/>
        <!-- 텍스트 -->
        <text x="110" y="149" text-anchor="middle" fill="#e2f0e4" font-size="16" font-weight="800" letter-spacing="1">ROK ARMY</text>
        <text x="110" y="170" text-anchor="middle" fill="#a3c4aa" font-size="13" font-weight="700">이병 휘장</text>
      </svg>
    `;
  }

  function getShieldPaths(tier) {
    switch (tier) {
      case 1: // 견고한 육각형 강철 배지
        return {
          outer: 'M110 22 L178 60 L178 154 L110 198 L42 154 L42 60 Z',
          inner: 'M110 35 L165 67 L165 147 L110 184 L55 147 L55 67 Z'
        };
      case 2: // 클래식 고딕 히터 쉴드
        return {
          outer: 'M42 36 L178 36 L176 118 C172 162 142 188 110 206 C78 188 48 162 44 118 Z',
          inner: 'M55 48 L165 48 L163 114 C159 152 136 174 110 190 C84 174 61 152 57 114 Z'
        };
      case 3: // 바로크 곡선 윙 쉴드
        return {
          outer: 'M110 18 Q152 28 190 54 Q174 96 184 134 Q162 178 110 208 Q58 178 36 134 Q46 96 30 54 Q68 28 110 18 Z',
          inner: 'M110 32 Q146 40 176 62 Q162 96 170 128 Q152 166 110 192 Q68 166 50 128 Q58 96 44 62 Q74 40 110 32 Z'
        };
      case 4: // 팔각형 황실 스타 크레스트
        return {
          outer: 'M110 16 L142 34 L184 46 L186 92 L198 124 L172 158 L150 192 L110 208 L70 192 L48 158 L22 124 L34 92 L36 46 L78 34 Z',
          inner: 'M110 30 L136 45 L171 56 L173 94 L182 122 L160 150 L142 178 L110 192 L78 178 L60 150 L38 122 L47 94 L49 56 L84 45 Z'
        };
      case 5: // 24K 골드 햇살 왕관 크레스트
        return {
          outer: 'M110 12 L134 32 L170 28 L174 62 L202 82 L188 114 L198 148 L168 168 L150 198 L110 210 L70 198 L52 168 L22 148 L32 114 L18 82 L46 62 L50 28 L86 32 Z',
          inner: 'M110 28 L128 45 L158 44 L160 72 L184 88 L172 114 L180 140 L156 156 L140 182 L110 192 L80 182 L64 156 L40 140 L48 114 L36 88 L60 72 L62 44 L92 45 Z'
        };
      case 6: // 신화적 천체 크리스탈 크레스트
        return {
          outer: 'M110 8 L138 36 L176 24 L178 68 L208 106 L176 146 L172 184 L132 190 L110 214 L88 190 L48 184 L44 146 L12 106 L42 68 L44 24 L82 36 Z',
          inner: 'M110 26 L132 48 L164 40 L166 74 L190 106 L164 138 L160 170 L128 176 L110 196 L92 176 L60 170 L56 138 L30 106 L54 74 L56 40 L88 48 Z'
        };
      case 7: // 세계 초월 명문: 천체 8각 다이아몬드 왕관 실루엣
        return {
          outer: 'M110 4 L136 28 L178 16 L184 58 L214 90 L194 126 L204 164 L164 182 L144 208 L110 216 L76 208 L56 182 L16 164 L26 126 L6 90 L36 58 L42 16 L84 28 Z',
          inner: 'M110 22 L130 42 L166 32 L170 66 L196 92 L178 124 L186 152 L154 168 L136 190 L110 198 L84 190 L66 168 L34 152 L42 124 L24 92 L50 66 L54 32 L90 42 Z'
        };
      default:
        return {
          outer: 'M110 18 L184 44 L178 130 C172 170 144 195 110 207 C76 195 48 170 42 130 L36 44 Z',
          inner: 'M110 31 L170 53 L165 126 C160 158 136 180 110 192 C84 180 60 158 55 126 L50 53 Z'
        };
    }
  }

  function renderItemEmblemSVG(item, region, opts = {}) {
    if (!item || item.tier === 0 || !item.university) {
      return renderMilitaryEmblemSVG(item);
    }
    const u = item.university;
    const tierInfo = window.UnivForge.BALANCE.TIERS[u.tier] || window.UnivForge.BALANCE.TIERS[1];
    const tm = window.UnivForge.getUniversityTrademark ? window.UnivForge.getUniversityTrademark(u) : { icon: '🛡️', label: '' };
    const paths = getShieldPaths(u.tier);
    const uid = `em_${esc(item.uid || u.id)}_${opts.small ? 's' : 'l'}`;
    const accent = u.accent || tierInfo.color;
    const secondary = u.secondary || '#fde68a';
    const shortName = u.shortName || u.name;
    const fontSize = shortName.length >= 7 ? 17 : shortName.length >= 5 ? 20 : shortName.length >= 4 ? 24 : 28;
    const promo = item.promotionLevel || 0;
    const isSpecial = u.tier >= 6 || promo > 0;
    const starCount = Math.min(5, promo);

    const starsSvg = promo > 0
      ? `<text x="110" y="176" text-anchor="middle" fill="#fde047" font-size="14" font-weight="900" letter-spacing="2">${'★'.repeat(starCount)}${promo > 5 ? '+' + (promo - 5) : ''}</text>`
      : `<text x="110" y="176" text-anchor="middle" fill="${secondary}" font-size="10.5" font-weight="700" opacity="0.92">${esc(region ? region.shortName : '')} · ${esc(u.city)}</text>`;

    return `
      <svg viewBox="0 0 220 220" class="emblem-svg emblem-tier-${u.tier} ${isSpecial ? 'emblem-special' : ''}" role="img" aria-label="${esc(u.name)} 게임 문장">
        <defs>
          <radialGradient id="${uid}_bg" cx="50%" cy="38%" r="65%">
            <stop offset="0%" stop-color="${accent}"/>
            <stop offset="100%" stop-color="#0b1120"/>
          </radialGradient>
          <linearGradient id="${uid}_rim" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="${secondary}"/>
            <stop offset="50%" stop-color="${tierInfo.color}"/>
            <stop offset="100%" stop-color="${accent}"/>
          </linearGradient>
        </defs>

        <!-- 등급 아우라 링 -->
        ${u.tier >= 3 ? `<circle cx="110" cy="110" r="103" fill="none" stroke="${tierInfo.color}" stroke-width="${u.tier >= 6 ? 4 : 2.5}" stroke-dasharray="${u.tier >= 6 ? '12 6' : '8 8'}" opacity="0.72"/>` : ''}
        ${u.tier >= 5 ? `<circle cx="110" cy="110" r="94" fill="none" stroke="${secondary}" stroke-width="1.6" opacity="0.6"/>` : ''}

        <!-- 티어별 고유 실루엣 방패 본체 -->
        <path d="${paths.outer}"
              fill="url(#${uid}_bg)" stroke="url(#${uid}_rim)" stroke-width="${u.tier >= 5 ? 8 : 6.5}" stroke-linejoin="round"/>
        <path d="${paths.inner}"
              fill="none" stroke="${secondary}" stroke-width="1.5" opacity="0.55"/>

        <!-- 상단 대학 고유 트레이드마크 아이콘 -->
        <text x="110" y="66" text-anchor="middle" dominant-baseline="middle" font-size="${u.tier >= 5 ? 36 : 31}" font-family="Pretendard, 'Segoe UI Emoji', 'Apple Color Emoji', sans-serif">${esc(tm.icon)}</text>

        <!-- 중앙 명패 리본 -->
        <rect x="24" y="90" width="172" height="52" rx="12" fill="#0f172a" fill-opacity="0.9" stroke="${tierInfo.color}" stroke-width="3"/>
        <rect x="28" y="94" width="164" height="44" rx="9" fill="none" stroke="${secondary}" stroke-width="1" opacity="0.38"/>

        <!-- 대학 약칭 (공식 로고 사칭 없는 가상 문장 텍스트) -->
        <text x="110" y="121" text-anchor="middle" dominant-baseline="middle"
              fill="#f8fafc" font-size="${fontSize}" font-weight="900" letter-spacing="-0.5"
              font-family="Pretendard, 'Malgun Gothic', sans-serif">${esc(shortName)}</text>

        <!-- 하단 강화 단계 배지 -->
        <rect x="74" y="142" width="72" height="19" rx="9.5" fill="${tierInfo.color}"/>
        <text x="110" y="155" text-anchor="middle" fill="#0f172a" font-size="11" font-weight="900">+${item.level} ${esc(tierInfo.shortName)}</text>

        <!-- 하단 위치/특별 진급 별 -->
        ${starsSvg}
      </svg>
    `;
  }

  function renderMotherPortraitSVG(phase, mood = 'normal') {
    const pId = phase ? Math.max(1, Math.min(5, phase.id || 1)) : 1;
    const auraColor = pId >= 5 ? '#e11d48' : pId === 4 ? '#f97316' : pId === 3 ? '#fb923c' : pId === 2 ? '#60a5fa' : '#34d399';
    const isAngry = mood === 'angry' || mood === 'furious' || pId >= 4;
    const isHappy = mood === 'happy' || mood === 'clear' || mood === 'ready';
    const glassesShine = pId >= 3 || mood === 'angry' || mood === 'furious';

    const browLeft = isHappy ? 'M56 70 Q67 64 77 70' : isAngry ? 'M53 65 L77 75' : 'M55 68 Q66 64 77 69';
    const browRight = isHappy ? 'M103 70 Q113 64 124 70' : isAngry ? 'M127 65 L103 75' : 'M103 69 Q114 64 125 68';
    const mouth = isHappy
      ? 'M74 113 Q90 127 106 113'
      : mood === 'furious'
      ? 'M72 121 Q90 105 108 121'
      : isAngry
      ? 'M74 119 Q90 109 106 119'
      : 'M76 115 Q90 120 104 115';

    // 페이즈별 고유 헤어 실루엣
    let backHair = '';
    let frontHair = '';
    if (pId === 1) {
      // 따뜻한 갈색 파마 머리
      backHair = `<circle cx="48" cy="72" r="22" fill="#6b4226"/><circle cx="132" cy="72" r="22" fill="#6b4226"/>
                  <circle cx="64" cy="42" r="21" fill="#6b4226"/><circle cx="90" cy="36" r="22" fill="#6b4226"/><circle cx="116" cy="42" r="21" fill="#6b4226"/>`;
      frontHair = `<path d="M48 68 Q68 42 90 54 Q112 40 132 68 Q116 52 90 58 Q64 52 48 68 Z" fill="#5c361c"/>`;
    } else if (pId === 2) {
      // 단정한 다크브라운 단발 보브컷
      backHair = `<path d="M40 76 C38 30 62 22 90 22 C118 22 142 30 140 76 L142 122 L126 122 L126 98 L54 98 L54 122 L38 122 Z" fill="#2d1e17"/>`;
      frontHair = `<path d="M46 72 C52 38 72 34 96 42 C114 48 126 52 134 72 Q108 50 74 52 Q56 54 46 72 Z" fill="#2d1e17"/>`;
    } else if (pId === 3) {
      // 명절 보스 올림머리 + 황금 비녀
      backHair = `<circle cx="90" cy="24" r="22" fill="#1e151a"/>
                  <line x1="56" y1="22" x2="132" y2="28" stroke="#fbbf24" stroke-width="5" stroke-linecap="round"/>
                  <circle cx="134" cy="28" r="6" fill="#e11d48" stroke="#fde047" stroke-width="2"/>
                  <path d="M42 74 C40 36 62 26 90 26 C118 26 140 36 138 74 Z" fill="#24161e"/>`;
      frontHair = `<path d="M46 70 Q90 38 134 70 Q114 54 90 50 Q66 54 46 70 Z" fill="#1b1016"/>`;
    } else if (pId === 4) {
      // 폭주 대군주 스파이크 엠버 헤어 + 황금 뿔 티아라
      backHair = `<path d="M32 94 L42 54 L30 34 L58 44 L72 16 L90 38 L108 16 L122 44 L150 34 L138 54 L148 94 Z" fill="#2a0a18"/>
                  <path d="M54 34 L62 10 L76 32 M104 32 L118 10 L126 34" fill="#fbbf24" stroke="#78350f" stroke-width="1.5"/>`;
      frontHair = `<path d="M44 74 L60 44 L80 58 L94 40 L110 58 L134 72 Q108 50 90 54 Q66 50 44 74 Z" fill="#3b0c20"/>`;
    } else {
      // 진·어머니 대제: 우아한 롱 웨이브 + 5뾰족 황제 왕관 + 후광
      backHair = `<circle cx="90" cy="70" r="62" fill="none" stroke="#fde047" stroke-width="4" stroke-dasharray="10 6" opacity="0.82"/>
                  <path d="M34 68 C26 112 30 144 40 165 L140 165 C150 144 154 112 146 68 C142 30 118 20 90 20 C62 20 38 30 34 68 Z" fill="#140814"/>
                  <path d="M56 26 L62 6 L78 20 L90 2 L102 20 L118 6 L124 26 Z" fill="#fbbf24" stroke="#78350f" stroke-width="2"/>
                  <circle cx="90" cy="14" r="3.5" fill="#e11d48"/>`;
      frontHair = `<path d="M44 70 Q68 38 90 50 Q112 38 136 70 Q116 50 90 56 Q64 50 44 70 Z" fill="#1f0a1c"/>`;
    }

    // 페이즈별 의상 & 소품
    let outfit = '';
    let prop = '';
    if (pId === 1) {
      outfit = `<path d="M26 165 C30 132 56 126 90 126 C124 126 150 132 154 165 Z" fill="#b48a64" stroke="#785233" stroke-width="2.5"/>
                <path d="M72 128 L90 148 L108 128" fill="#f8fafc"/>
                <circle cx="78" cy="134" r="2.6" fill="#fff"/><circle cx="84" cy="138" r="2.6" fill="#fff"/><circle cx="90" cy="140" r="2.6" fill="#fff"/><circle cx="96" cy="138" r="2.6" fill="#fff"/><circle cx="102" cy="134" r="2.6" fill="#fff"/>`;
      prop = `<g transform="translate(148 118) rotate(22)"><rect x="-4" y="-36" width="8" height="46" rx="4" fill="#d9a066" stroke="#7c4a21" stroke-width="2"/><ellipse cx="0" cy="-40" rx="11" ry="7" fill="#c68b59" stroke="#7c4a21" stroke-width="2"/></g>`;
    } else if (pId === 2) {
      outfit = `<path d="M26 165 C30 130 56 126 90 126 C124 126 150 130 154 165 Z" fill="#1e3a5f" stroke="#60a5fa" stroke-width="2"/>
                <path d="M70 128 L90 154 L110 128 Z" fill="#f8fafc"/>
                <path d="M87 132 L93 132 L95 162 L90 165 L85 162 Z" fill="#dc2626"/>`;
      prop = `<g transform="translate(148 122) rotate(12)"><rect x="-14" y="-26" width="26" height="34" rx="3" fill="#fef2f2" stroke="#991b1b" stroke-width="2"/><line x1="-8" y1="-16" x2="6" y2="-16" stroke="#dc2626" stroke-width="2.5"/><line x1="12" y1="-34" x2="4" y2="0" stroke="#ef4444" stroke-width="4" stroke-linecap="round"/></g>`;
    } else if (pId === 3) {
      outfit = `<path d="M24 165 C28 130 56 125 90 125 C124 125 152 130 156 165 Z" fill="#881337" stroke="#fbbf24" stroke-width="2.5"/>
                <path d="M68 126 L90 152 L112 126" fill="none" stroke="#f8fafc" stroke-width="6"/>
                <circle cx="90" cy="148" r="6" fill="#fbbf24" stroke="#78350f" stroke-width="1.5"/>`;
      prop = `<g transform="translate(146 130) rotate(-14)"><path d="M0 0 L-26 -28 A38 38 0 0 1 24 -30 Z" fill="#be123c" stroke="#fbbf24" stroke-width="2.5"/><path d="M0 0 L-10 -34 M0 0 L8 -35" stroke="#fde047" stroke-width="1.5"/></g>`;
    } else if (pId === 4) {
      outfit = `<path d="M18 165 C22 126 52 122 90 122 C128 122 158 126 162 165 Z" fill="#450a0a" stroke="#fbbf24" stroke-width="2.5"/>
                <path d="M22 134 L46 116 L60 138 Z M158 134 L134 116 L120 138 Z" fill="#7f1d1d" stroke="#f59e0b" stroke-width="2"/>
                <path d="M74 126 L90 152 L106 126" fill="none" stroke="#fde047" stroke-width="3"/>`;
      prop = `<g transform="translate(150 112) rotate(18)"><line x1="0" y1="34" x2="0" y2="-32" stroke="#f59e0b" stroke-width="5"/><circle cx="0" cy="-34" r="9" fill="#ef4444" stroke="#fef08a" stroke-width="2.5"/></g>`;
    } else {
      outfit = `<path d="M14 165 C18 122 50 118 90 118 C130 118 162 122 166 165 Z" fill="#2e0414" stroke="#fde047" stroke-width="3"/>
                <path d="M14 134 L46 108 L64 138 Z M166 134 L134 108 L116 138 Z" fill="#4c0519" stroke="#fbbf24" stroke-width="2.5"/>
                <circle cx="90" cy="144" r="8" fill="#e11d48" stroke="#fde047" stroke-width="2.5"/>`;
      prop = `<circle cx="24" cy="108" r="8" fill="#fbbf24" opacity="0.9"/><circle cx="156" cy="108" r="8" fill="#f43f5e" opacity="0.9"/>`;
    }

    const lightning = pId >= 4 || mood === 'furious'
      ? `<path d="M18 22 L32 46 L22 50 L38 78" fill="none" stroke="#fde047" stroke-width="3" stroke-linecap="round"/>
         <path d="M162 22 L148 46 L158 50 L142 78" fill="none" stroke="#fde047" stroke-width="3" stroke-linecap="round"/>`
      : '';

    const glassesFrame = pId === 1
      ? `<circle cx="68" cy="83" r="14" fill="#e0f2fe" fill-opacity="0.32" stroke="#92400e" stroke-width="3"/>
         <circle cx="112" cy="83" r="14" fill="#e0f2fe" fill-opacity="0.32" stroke="#92400e" stroke-width="3"/>
         <line x1="82" y1="83" x2="98" y2="83" stroke="#92400e" stroke-width="3"/>`
      : `<rect x="52" y="73" width="32" height="21" rx="6" fill="${glassesShine ? '#f8fafc' : '#e0f2fe'}" fill-opacity="${glassesShine ? 0.92 : 0.35}" stroke="${pId >= 4 ? '#fbbf24' : '#0f172a'}" stroke-width="3"/>
         <rect x="96" y="73" width="32" height="21" rx="6" fill="${glassesShine ? '#f8fafc' : '#e0f2fe'}" fill-opacity="${glassesShine ? 0.92 : 0.35}" stroke="${pId >= 4 ? '#fbbf24' : '#0f172a'}" stroke-width="3"/>
         <line x1="84" y1="82" x2="96" y2="82" stroke="${pId >= 4 ? '#fbbf24' : '#0f172a'}" stroke-width="3"/>`;

    return `
      <svg viewBox="0 0 180 165" class="mother-svg mood-${esc(mood)} phase-${pId}" role="img" aria-label="어머니 보스 페이즈 ${pId}">
        <defs>
          <radialGradient id="momAura_${pId}" cx="50%" cy="55%" r="55%">
            <stop offset="0%" stop-color="${auraColor}" stop-opacity="${0.24 + pId * 0.08}"/>
            <stop offset="100%" stop-color="${auraColor}" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <circle cx="90" cy="86" r="76" fill="url(#momAura_${pId})"/>
        ${lightning}
        ${backHair}
        ${outfit}
        <rect x="78" y="118" width="24" height="16" rx="5" fill="#f1c29b"/>
        <ellipse cx="90" cy="84" rx="42" ry="46" fill="#fbd3b0" stroke="#c89068" stroke-width="2"/>
        <ellipse cx="59" cy="96" rx="8" ry="4.5" fill="#fb7185" opacity="${isAngry ? 0.56 : 0.24}"/>
        <ellipse cx="121" cy="96" rx="8" ry="4.5" fill="#fb7185" opacity="${isAngry ? 0.56 : 0.24}"/>
        ${frontHair}
        <path d="${browLeft}" fill="none" stroke="#1e293b" stroke-width="4" stroke-linecap="round"/>
        <path d="${browRight}" fill="none" stroke="#1e293b" stroke-width="4" stroke-linecap="round"/>
        ${glassesFrame}
        ${glassesShine
          ? `<line x1="58" y1="89" x2="76" y2="76" stroke="#ffffff" stroke-width="3.2"/>
             <line x1="102" y1="89" x2="120" y2="76" stroke="#ffffff" stroke-width="3.2"/>
             ${pId >= 4 ? `<circle cx="68" cy="83" r="4" fill="#e11d48"/><circle cx="112" cy="83" r="4" fill="#e11d48"/>` : ''}`
          : `<circle cx="68" cy="83" r="4" fill="#0f172a"/><circle cx="112" cy="83" r="4" fill="#0f172a"/>
             <circle cx="69.5" cy="81.5" r="1.3" fill="#fff"/><circle cx="113.5" cy="81.5" r="1.3" fill="#fff"/>`}
        <path d="M90 92 L87 100 L93 100" fill="none" stroke="#c89068" stroke-width="2" stroke-linecap="round"/>
        <path d="${mouth}" fill="none" stroke="#7f1d1d" stroke-width="3.2" stroke-linecap="round"/>
        ${prop}
        ${(mood === 'angry' || mood === 'furious')
          ? `<g transform="translate(128 38)" stroke="#ef4444" stroke-width="3" fill="none" stroke-linecap="round">
               <path d="M-8 -4 Q-2 -2 0 -8"/><path d="M8 -4 Q2 -2 0 -8"/>
               <path d="M-8 4 Q-2 2 0 8"/><path d="M8 4 Q2 2 0 8"/>
             </g>`
          : ''}
      </svg>
    `;
  }

  function renderEndingMilitarySVG() {
    return `
      <svg viewBox="0 0 420 200" class="ending-svg" role="img" aria-label="직업군인 말뚝 엔딩 일러스트">
        <defs>
          <linearGradient id="milSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#1e293b"/>
            <stop offset="55%" stop-color="#334155"/>
            <stop offset="100%" stop-color="#4d5d47"/>
          </linearGradient>
        </defs>
        <rect width="420" height="200" rx="14" fill="url(#milSky)"/>
        <circle cx="330" cy="48" r="24" fill="#fb923c" opacity="0.68"/>
        <!-- 연병장 막사 실루엣 -->
        <rect x="20" y="102" width="120" height="44" fill="#1f2d21"/>
        <polygon points="14,102 80,76 146,102" fill="#2c3e2f"/>
        <rect x="275" y="110" width="125" height="36" fill="#1f2d21"/>
        <rect x="0" y="142" width="420" height="58" fill="#283629"/>
        <!-- 땅에 깊게 박힌 거대한 말뚝 -->
        <g transform="translate(210 116)">
          <polygon points="-24,-48 24,-48 19,44 0,60 -19,44" fill="#8b5a2b" stroke="#3f2612" stroke-width="3"/>
          <line x1="-22" y1="-34" x2="22" y2="-34" stroke="#5c3a1a" stroke-width="3"/>
          <rect x="-14" y="-12" width="28" height="28" rx="4" fill="#1e2a20" stroke="#fbbf24" stroke-width="2"/>
          <text x="0" y="6" text-anchor="middle" fill="#fde047" font-size="11" font-weight="900">말뚝</text>
        </g>
        <!-- 원사/하사 베레모 & 군번줄 -->
        <g transform="translate(115 128)">
          <ellipse cx="0" cy="-28" rx="34" ry="14" fill="#14532d" stroke="#84a98c" stroke-width="2.5"/>
          <circle cx="14" cy="-28" r="5" fill="#fbbf24"/>
          <path d="M-24 22 L0 10 L24 22 L24 32 L0 20 L-24 32 Z" fill="#fde047"/>
          <path d="M-24 36 L0 24 L24 36 L24 44 L0 32 L-24 44 Z" fill="#fde047"/>
        </g>
        <!-- 호령하는 어머니 실루엣 -->
        <g transform="translate(328 118)" opacity="0.88">
          <circle cx="0" cy="-22" r="14" fill="#0f172a"/>
          <path d="M-26 30 C-22 -2 22 -2 26 30 Z" fill="#0f172a"/>
          <circle cx="-5" cy="-23" r="2.2" fill="#ef4444"/>
          <circle cx="5" cy="-23" r="2.2" fill="#ef4444"/>
        </g>
        <text x="210" y="34" text-anchor="middle" fill="#e2e8f0" font-size="14" font-weight="900" letter-spacing="2">ROK ARMY · FOREVER</text>
      </svg>
    `;
  }

  function renderEndingNobelSVG() {
    return `
      <svg viewBox="0 0 420 200" class="ending-svg" role="img" aria-label="스톡홀름 노벨상 수상 진 엔딩 일러스트">
        <defs>
          <radialGradient id="nobelBg" cx="50%" cy="46%" r="60%">
            <stop offset="0%" stop-color="#3b2608"/>
            <stop offset="55%" stop-color="#172554"/>
            <stop offset="100%" stop-color="#060a14"/>
          </radialGradient>
          <linearGradient id="medalGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#fef08a"/>
            <stop offset="45%" stop-color="#f59e0b"/>
            <stop offset="100%" stop-color="#92400e"/>
          </linearGradient>
        </defs>
        <rect width="420" height="200" rx="14" fill="url(#nobelBg)"/>
        <!-- 스톡홀름 콘서트홀 조명 기둥 -->
        <polygon points="90,0 165,0 210,190 120,190" fill="#fde047" opacity="0.1"/>
        <polygon points="255,0 330,0 300,190 210,190" fill="#fde047" opacity="0.1"/>
        <!-- 로얄 블루 리본 -->
        <polygon points="168,0 210,88 186,92 140,0" fill="#1d4ed8"/>
        <polygon points="252,0 210,88 234,92 280,0" fill="#2563eb"/>
        <!-- 황금 노벨상 메달 -->
        <circle cx="210" cy="108" r="56" fill="url(#medalGold)" stroke="#fef9c3" stroke-width="5"/>
        <circle cx="210" cy="108" r="45" fill="none" stroke="#78350f" stroke-width="2" stroke-dasharray="6 4"/>
        <text x="210" y="96" text-anchor="middle" fill="#451a03" font-size="13" font-weight="900" letter-spacing="1">NOBEL</text>
        <text x="210" y="122" text-anchor="middle" fill="#451a03" font-size="24" font-weight="900">🏆</text>
        <text x="210" y="142" text-anchor="middle" fill="#78350f" font-size="9.5" font-weight="900">STOCKHOLM</text>
        <!-- 금가루 폭죽 -->
        <circle cx="72" cy="48" r="4" fill="#fde047"/>
        <circle cx="96" cy="128" r="3.5" fill="#7dd3fc"/>
        <circle cx="348" cy="52" r="4.5" fill="#fde047"/>
        <circle cx="326" cy="134" r="3.5" fill="#fda4af"/>
        <circle cx="132" cy="72" r="3" fill="#fef08a"/>
        <circle cx="290" cy="68" r="3" fill="#fef08a"/>
        <text x="210" y="186" text-anchor="middle" fill="#fde68a" font-size="12.5" font-weight="900" letter-spacing="1.5">★ 1,000,000 COIN COLLECTION ACHIEVED ★</text>
      </svg>
    `;
  }

  window.UnivForge.Emblems = {
    renderItemEmblemSVG,
    renderMilitaryEmblemSVG,
    renderMotherPortraitSVG,
    renderEndingMilitarySVG,
    renderEndingNobelSVG
  };
})();
