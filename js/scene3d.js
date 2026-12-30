/**
 * 《엄마의 대학교 강화 3D》 ForgeTax 스타일 1인칭 자유 이동 3D 워크숍 (Three.js r147)
 *
 * - 단일 WebGL2 씬 안에 5대 인터랙티브 스테이션 + 실시간 3D 어머니 보스 통합
 *   1) 중앙 단조 모루 (anvil) + 뒤편 아치형 석조 화로 & 실시간 불꽃
 *   2) 어머니 납부 카운터 & 황동 호출 종 + 3D 어머니 보스 (mother)
 *   3) 유물 & 보험 자판기 (shop)
 *   4) 대학 보관 진열대 (vault) — 보관한 대학이 실제 3D 미니 트로피 방패로 진열됨!
 *   5) 237 대학 도감 & 기록 서재 (codex)
 * - WASD / 방향키 이동 + 헤드바빙 + 발소리 + 벽/시설 충돌 판정
 * - 마우스 드래그 360° 시점 회전 + Q/E 회전 + 선택형 Pointer Lock FPS 모드
 * - 카메라 부착 1인칭 3D 대장장이 망치(쿨타임 동기화 타격 & 황금 입시 망치 스킨)
 * - 237개 대학 고유 3D 캠퍼스 랜드마크 조형물, 후면 궤도 링, 윙 장식, 물리 스파크/파편/보호막
 *
 * 주의: 공식 대학 로고를 사칭하지 않는 게임 전용 가상 문장 아이콘입니다.
 */
window.UnivForge = window.UnivForge || {};

(function () {
  const TIER_MATERIALS = {
    0: { rim: 0x6f8470, metal: 0.72, rough: 0.42, glow: 0x3b5240, body: 0x243326 },
    1: { rim: 0x8b98a9, metal: 0.80, rough: 0.40, glow: 0x334155, body: 0x1e293b },
    2: { rim: 0x7dd3fc, metal: 0.86, rough: 0.28, glow: 0x0284c7, body: 0x0c243d },
    3: { rim: 0xdbeafe, metal: 0.92, rough: 0.20, glow: 0x22c55e, body: 0x0f2d1e },
    4: { rim: 0xe9d5ff, metal: 0.90, rough: 0.20, glow: 0x9333ea, body: 0x281344 },
    5: { rim: 0xfbbf24, metal: 0.96, rough: 0.16, glow: 0xf59e0b, body: 0x332005 },
    6: { rim: 0xfde047, metal: 0.98, rough: 0.12, glow: 0xf43f5e, body: 0x1f0a17 },
    7: { rim: 0x7dd3fc, metal: 0.99, rough: 0.08, glow: 0xfde047, body: 0x0b1630 }
  };

  // 6대 스테이션 좌표 및 이동/충돌 정의 (각 tp 지점이 해당 스테이션에 확실히 가장 가깝도록 배치)
  const STATIONS = [
    { id: 'anvil',  label: '모루 강화대',     short: '모루',   color: '#fbbf24', x: 0.0,  z: -0.9, radius: 3.45, colR: 1.35, tp: { x: 0.0,   z: 2.35,  yaw: 0.0,   pitch: 0.02 } },
    { id: 'mother', label: '어머니 카운터',   short: '어머니', color: '#fb7185', x: 4.5,  z: -1.8, radius: 3.4,  colR: 1.65, tp: { x: 2.95,  z: -0.95, yaw: -1.12, pitch: -0.02 } },
    { id: 'shop',   label: '유물 & 보험 상점', short: '상점',   color: '#38bdf8', x: -4.6, z: -1.4, radius: 3.4,  colR: 1.45, tp: { x: -2.95, z: -0.65, yaw: 1.15,  pitch: -0.03 } },
    { id: 'vault',  label: '대학 보관 진열대', short: '보관함', color: '#4ade80', x: -4.4, z: 3.3,  radius: 3.4,  colR: 1.40, tp: { x: -2.75, z: 2.25,  yaw: 2.05,  pitch: -0.04 } },
    { id: 'codex',  label: '도감 & 기록 서재', short: '도감',   color: '#c084fc', x: 4.4,  z: 3.3,  radius: 3.4,  colR: 1.35, tp: { x: 2.75,  z: 2.25,  yaw: -2.05, pitch: -0.04 } },
    { id: 'exit',   label: '뒤편 출입문 (노벨상)', short: '출입문', color: '#fde047', x: 0.0,  z: 6.45, radius: 2.65, colR: 0.70, tp: { x: 0.0,   z: 4.45,  yaw: Math.PI, pitch: 0.02 } }
  ];

  const ROOM_BOUNDS = { minX: -5.65, maxX: 5.65, minZ: -3.95, maxZ: 5.45 };
  const EYE_Y = 1.88;

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function makeRoundedShieldShape(scale = 1) {
    const s = scale;
    const shape = new THREE.Shape();
    shape.moveTo(0, 1.48 * s);
    shape.quadraticCurveTo(0.75 * s, 1.38 * s, 1.18 * s, 1.05 * s);
    shape.bezierCurveTo(1.22 * s, 0.25 * s, 1.08 * s, -0.58 * s, 0.62 * s, -1.08 * s);
    shape.quadraticCurveTo(0.30 * s, -1.38 * s, 0, -1.56 * s);
    shape.quadraticCurveTo(-0.30 * s, -1.38 * s, -0.62 * s, -1.08 * s);
    shape.bezierCurveTo(-1.08 * s, -0.58 * s, -1.22 * s, 0.25 * s, -1.18 * s, 1.05 * s);
    shape.quadraticCurveTo(-0.75 * s, 1.38 * s, 0, 1.48 * s);
    return shape;
  }

  function makeCrestShapeByTier(tier = 0, scale = 1) {
    const s = scale;
    const shape = new THREE.Shape();
    if (tier === 0) {
      // 군대 도그태그형 방패 (둥근 상단 + 직선 측면)
      const w = 0.96 * s, hTop = 1.34 * s, hBot = -1.38 * s, r = 0.34 * s;
      shape.moveTo(-w + r, hTop);
      shape.lineTo(w - r, hTop);
      shape.quadraticCurveTo(w, hTop, w, hTop - r);
      shape.lineTo(w, hBot + r + 0.22 * s);
      shape.quadraticCurveTo(w * 0.72, hBot + 0.08 * s, 0, hBot - 0.1 * s);
      shape.quadraticCurveTo(-w * 0.72, hBot + 0.08 * s, -w, hBot + r + 0.22 * s);
      shape.lineTo(-w, hTop - r);
      shape.quadraticCurveTo(-w, hTop, -w + r, hTop);
      return shape;
    }
    if (tier === 1) {
      // T1: 견고한 육각형 강철 배지
      const pts = [[0, 1.46], [1.14, 0.78], [1.14, -0.68], [0, -1.48], [-1.14, -0.68], [-1.14, 0.78]];
      shape.moveTo(pts[0][0] * s, pts[0][1] * s);
      for (let i = 1; i < pts.length; i++) shape.lineTo(pts[i][0] * s, pts[i][1] * s);
      shape.closePath();
      return shape;
    }
    if (tier === 2) {
      // T2: 클래식 고딕 히터 쉴드
      shape.moveTo(-1.12 * s, 1.24 * s);
      shape.lineTo(1.12 * s, 1.24 * s);
      shape.bezierCurveTo(1.18 * s, 0.15 * s, 0.95 * s, -0.78 * s, 0, -1.54 * s);
      shape.bezierCurveTo(-0.95 * s, -0.78 * s, -1.18 * s, 0.15 * s, -1.12 * s, 1.24 * s);
      return shape;
    }
    if (tier === 3) {
      // T3: 바로크 곡선 윙 쉴드
      shape.moveTo(0, 1.54 * s);
      shape.quadraticCurveTo(0.68 * s, 1.38 * s, 1.3 * s, 1.02 * s);
      shape.quadraticCurveTo(1.06 * s, 0.35 * s, 1.26 * s, -0.22 * s);
      shape.quadraticCurveTo(0.88 * s, -0.98 * s, 0, -1.62 * s);
      shape.quadraticCurveTo(-0.88 * s, -0.98 * s, -1.26 * s, -0.22 * s);
      shape.quadraticCurveTo(-1.06 * s, 0.35 * s, -1.3 * s, 1.02 * s);
      shape.quadraticCurveTo(-0.68 * s, 1.38 * s, 0, 1.54 * s);
      return shape;
    }
    if (tier === 4) {
      // T4: 팔각형 황실 스타 크레스트
      const spikes = 16;
      for (let i = 0; i < spikes; i++) {
        const a = Math.PI / 2 - (i / spikes) * Math.PI * 2;
        const r = (i % 2 === 0 ? 1.52 : 1.18) * s;
        const x = Math.cos(a) * r * 0.94;
        const y = Math.sin(a) * r * 1.06;
        if (i === 0) shape.moveTo(x, y);
        else shape.lineTo(x, y);
      }
      shape.closePath();
      return shape;
    }
    if (tier === 5) {
      // T5: 24K 골드 햇살 왕관 크레스트 (12갈래 햇살)
      const spikes = 24;
      for (let i = 0; i < spikes; i++) {
        const a = Math.PI / 2 - (i / spikes) * Math.PI * 2;
        const r = (i % 2 === 0 ? 1.64 : 1.22) * s;
        const x = Math.cos(a) * r * 0.96;
        const y = Math.sin(a) * r * 1.04;
        if (i === 0) shape.moveTo(x, y);
        else shape.lineTo(x, y);
      }
      shape.closePath();
      return shape;
    }
    if (tier >= 7) {
      // T7: 세계 초월 명문 천체 8각 다이아몬드 왕관 크레스트
      const spikes = 16;
      for (let i = 0; i < spikes; i++) {
        const a = Math.PI / 2 - (i / spikes) * Math.PI * 2;
        const r = (i % 2 === 0 ? 1.88 : 1.34) * s;
        const x = Math.cos(a) * r * 0.96;
        const y = Math.sin(a) * r * 1.05;
        if (i === 0) shape.moveTo(x, y);
        else shape.lineTo(x, y);
      }
      shape.closePath();
      return shape;
    }
    // T6: 신화적 천체 옵시디언·골드 크리스탈 크레스트
    const pts = [
      [0, 1.78], [0.46, 1.24], [1.14, 1.48], [1.18, 0.72],
      [1.72, 0.08], [1.18, -0.64], [1.14, -1.26], [0.46, -1.3],
      [0, -1.78], [-0.46, -1.3], [-1.14, -1.26], [-1.18, -0.64],
      [-1.72, 0.08], [-1.18, 0.72], [-1.14, 1.48], [-0.46, 1.24]
    ];
    shape.moveTo(pts[0][0] * s, pts[0][1] * s);
    for (let i = 1; i < pts.length; i++) shape.lineTo(pts[i][0] * s, pts[i][1] * s);
    shape.closePath();
    return shape;
  }

  function normalizeFaceUVs(geo) {
    geo.computeBoundingBox();
    const bb = geo.boundingBox;
    const sx = Math.max(0.0001, bb.max.x - bb.min.x);
    const sy = Math.max(0.0001, bb.max.y - bb.min.y);
    const pos = geo.attributes.position;
    const uv = new Float32Array(pos.count * 2);
    for (let i = 0; i < pos.count; i++) {
      uv[i * 2] = (pos.getX(i) - bb.min.x) / sx;
      uv[i * 2 + 1] = (pos.getY(i) - bb.min.y) / sy;
    }
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  }

  function makeAnvilProfileShape() {
    // 런던 패턴 대장장이 모루 측면 곡선 실루엣 (아치형 바닥, 모래시계 허리, 커팅 테이블, 돌출 뒤꿈치)
    const s = new THREE.Shape();
    s.moveTo(-0.78, 0.0);
    s.lineTo(-0.28, 0.0);
    s.quadraticCurveTo(0.0, 0.16, 0.28, 0.0);
    s.lineTo(0.76, 0.0);
    s.quadraticCurveTo(0.78, 0.12, 0.56, 0.18);
    s.bezierCurveTo(0.36, 0.24, 0.34, 0.42, 0.50, 0.50);
    s.quadraticCurveTo(0.72, 0.54, 0.90, 0.54);
    s.lineTo(0.90, 0.62);
    s.lineTo(-0.48, 0.62);
    s.lineTo(-0.52, 0.53);
    s.lineTo(-0.80, 0.53);
    s.bezierCurveTo(-0.80, 0.34, -0.44, 0.32, -0.44, 0.18);
    s.quadraticCurveTo(-0.62, 0.14, -0.78, 0.08);
    s.closePath();
    return s;
  }

  function createFireSpriteTexture(size = 128) {
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(size * 0.5, size * 0.68, size * 0.04, size * 0.5, size * 0.52, size * 0.5);
    g.addColorStop(0.0, 'rgba(255, 250, 220, 1.0)');
    g.addColorStop(0.22, 'rgba(255, 196, 72, 0.92)');
    g.addColorStop(0.52, 'rgba(235, 92, 16, 0.58)');
    g.addColorStop(0.78, 'rgba(110, 22, 6, 0.22)');
    g.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createSmokeSpriteTexture(size = 128) {
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(size * 0.5, size * 0.5, 4, size * 0.5, size * 0.5, size * 0.5);
    g.addColorStop(0, 'rgba(42, 44, 52, 0.42)');
    g.addColorStop(0.5, 'rgba(22, 23, 28, 0.22)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    const tex = new THREE.CanvasTexture(c);
    return tex;
  }

  function createEmberDotTexture(size = 64) {
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');
    const r = size / 2;
    const g = ctx.createRadialGradient(r, r, 1, r, r, r);
    g.addColorStop(0.0, 'rgba(255, 252, 224, 1.0)');
    g.addColorStop(0.28, 'rgba(255, 192, 64, 0.92)');
    g.addColorStop(0.62, 'rgba(234, 88, 12, 0.36)');
    g.addColorStop(1.0, 'rgba(234, 88, 12, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createAntiqueGlobeTexture(size = 256) {
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');
    // 양피지 바다 배경
    const bg = ctx.createLinearGradient(0, 0, 0, size);
    bg.addColorStop(0, '#a89268');
    bg.addColorStop(0.5, '#cbb589');
    bg.addColorStop(1, '#9d875c');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, size, size);
    // 세피아 대륙 실루엣 (추상 앤티크 해도)
    ctx.fillStyle = '#5c4328';
    const blobs = [
      [0.20, 0.36, 0.12, 0.10], [0.27, 0.62, 0.06, 0.14],
      [0.54, 0.32, 0.17, 0.11], [0.50, 0.56, 0.09, 0.16],
      [0.77, 0.68, 0.08, 0.07]
    ];
    blobs.forEach(([bx, by, rx, ry]) => {
      ctx.beginPath();
      ctx.ellipse(bx * size, by * size, rx * size, ry * size, 0.2, 0, Math.PI * 2);
      ctx.fill();
    });
    // 한반도 황금빛 포인트
    ctx.fillStyle = '#d4af37';
    ctx.beginPath();
    ctx.ellipse(0.69 * size, 0.41 * size, 0.018 * size, 0.044 * size, 0.12, 0, Math.PI * 2);
    ctx.fill();
    // 금색 위선 / 경선 그리드
    ctx.strokeStyle = 'rgba(68, 44, 18, 0.42)';
    ctx.lineWidth = 1.2;
    for (let i = 1; i < 6; i++) {
      ctx.beginPath(); ctx.moveTo(0, (i / 6) * size); ctx.lineTo(size, (i / 6) * size); ctx.stroke();
    }
    for (let i = 0; i < 8; i++) {
      ctx.beginPath(); ctx.moveTo((i / 8) * size, 0); ctx.lineTo((i / 8) * size, size); ctx.stroke();
    }
    // 적도 금박선
    ctx.strokeStyle = 'rgba(180, 128, 32, 0.72)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, size * 0.5); ctx.lineTo(size, size * 0.5); ctx.stroke();
    // 나침반 장식 로즈
    ctx.strokeStyle = 'rgba(42, 24, 10, 0.58)';
    ctx.lineWidth = 1.5;
    const cx = size * 0.38, cy = size * 0.76;
    ctx.beginPath(); ctx.arc(cx, cy, 10, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - 14, cy); ctx.lineTo(cx + 14, cy); ctx.moveTo(cx, cy - 14); ctx.lineTo(cx, cy + 14); ctx.stroke();
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createBookSpineTexture(size = 128, baseHex = '#3a1a1a') {
    const c = document.createElement('canvas');
    c.width = size; c.height = size * 2;
    const ctx = c.getContext('2d');
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, c.width, c.height);
    // 가죽 음영 및 미세 노이즈
    const g = ctx.createLinearGradient(0, 0, c.width, 0);
    g.addColorStop(0, 'rgba(0,0,0,0.45)');
    g.addColorStop(0.5, 'rgba(255,255,255,0.08)');
    g.addColorStop(1, 'rgba(0,0,0,0.48)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, c.width, c.height);
    for (let i = 0; i < 240; i++) {
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,235,210,0.04)' : 'rgba(0,0,0,0.1)';
      ctx.fillRect(Math.random() * c.width, Math.random() * c.height, 2, 2);
    }
    // 상/하단 이중 금박 리브 & 중앙 금장 제목 패널
    ctx.fillStyle = 'rgba(212, 175, 55, 0.78)';
    [22, 34, c.height - 38, c.height - 26].forEach((by) => ctx.fillRect(6, by, c.width - 12, 6));
    ctx.fillStyle = 'rgba(18, 12, 8, 0.55)';
    ctx.fillRect(16, 68, c.width - 32, 66);
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.65)';
    ctx.lineWidth = 3;
    ctx.strokeRect(16, 68, c.width - 32, 66);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createWovenFabricTexture(size = 256, baseHex = '#2a0810', accentHex = '#420d1a') {
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y += 4) {
      ctx.fillStyle = (y % 8 === 0) ? accentHex : 'rgba(0,0,0,0.18)';
      ctx.fillRect(0, y, size, 2);
    }
    for (let x = 0; x < size; x += 6) {
      ctx.fillStyle = 'rgba(255,255,255,0.03)';
      ctx.fillRect(x, 0, 2, size);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createMotherFaceTexture(size = 256) {
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(size * 0.5, size * 0.46, 12, size * 0.5, size * 0.5, size * 0.55);
    g.addColorStop(0, '#c89270');
    g.addColorStop(0.55, '#ad7757');
    g.addColorStop(1, '#7c4d35');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    // 은은한 볼 홍조 & 콧대 명암
    const blushL = ctx.createRadialGradient(size * 0.36, size * 0.58, 2, size * 0.36, size * 0.58, 24);
    blushL.addColorStop(0, 'rgba(175, 72, 68, 0.32)');
    blushL.addColorStop(1, 'rgba(175, 72, 68, 0)');
    ctx.fillStyle = blushL; ctx.fillRect(0, 0, size, size);
    const blushR = ctx.createRadialGradient(size * 0.64, size * 0.58, 2, size * 0.64, size * 0.58, 24);
    blushR.addColorStop(0, 'rgba(175, 72, 68, 0.32)');
    blushR.addColorStop(1, 'rgba(175, 72, 68, 0)');
    ctx.fillStyle = blushR; ctx.fillRect(0, 0, size, size);
    // 자연스러운 미세 피부결 노이즈
    for (let i = 0; i < 600; i++) {
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,230,210,0.035)' : 'rgba(60,28,16,0.04)';
      ctx.fillRect(Math.random() * size, Math.random() * size, 2, 2);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createWovenBasketTexture(size = 256) {
    const col = document.createElement('canvas'); col.width = size; col.height = size;
    const cctx = col.getContext('2d');
    const bmp = document.createElement('canvas'); bmp.width = size; bmp.height = size;
    const bctx = bmp.getContext('2d');
    cctx.fillStyle = '#3d2817'; cctx.fillRect(0, 0, size, size);
    bctx.fillStyle = '#404040'; bctx.fillRect(0, 0, size, size);
    const step = 16;
    for (let y = 0; y < size; y += step) {
      const off = ((y / step) % 2) * (step / 2);
      for (let x = -step; x < size + step; x += step) {
        const shade = 78 + Math.floor(Math.random() * 28);
        cctx.fillStyle = `rgb(${shade + 22},${shade - 6},${Math.floor(shade * 0.55)})`;
        roundRect(cctx, x + off + 1, y + 2, step - 3, step - 4, 3);
        cctx.fill();
        bctx.fillStyle = '#cfcfcf';
        roundRect(bctx, x + off + 1, y + 2, step - 3, step - 4, 3);
        bctx.fill();
      }
    }
    const colorTex = new THREE.CanvasTexture(col);
    colorTex.wrapS = colorTex.wrapT = THREE.RepeatWrapping;
    colorTex.encoding = THREE.sRGBEncoding;
    const bumpTex = new THREE.CanvasTexture(bmp);
    bumpTex.wrapS = bumpTex.wrapT = THREE.RepeatWrapping;
    return { colorTex, bumpTex };
  }

  function createBarrelStaveTexture(size = 256) {
    const c = document.createElement('canvas'); c.width = size; c.height = size;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#2d1b11'; ctx.fillRect(0, 0, size, size);
    const staves = 10, sw = size / staves;
    for (let i = 0; i < staves; i++) {
      const v = 42 + Math.floor(Math.random() * 24);
      ctx.fillStyle = `rgb(${v + 18},${v},${Math.floor(v * 0.62)})`;
      ctx.fillRect(i * sw + 1, 0, sw - 2, size);
      for (let g = 0; g < 16; g++) {
        ctx.fillStyle = 'rgba(18,9,4,0.28)';
        ctx.fillRect(i * sw + Math.random() * sw, 0, 1.5, size);
      }
      ctx.fillStyle = '#0f0804';
      ctx.fillRect(i * sw, 0, 2, size);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createHairStrandTexture(size = 256, baseHex = '#3a2214') {
    const c = document.createElement('canvas'); c.width = size; c.height = size;
    const ctx = c.getContext('2d');
    ctx.fillStyle = baseHex; ctx.fillRect(0, 0, size, size);
    for (let x = 0; x < size; x += 2) {
      ctx.fillStyle = x % 6 === 0 ? 'rgba(255,235,215,0.08)' : 'rgba(10,5,2,0.28)';
      ctx.fillRect(x, 0, 1.2, size);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createMarbleTexture(size = 256) {
    const c = document.createElement('canvas'); c.width = size; c.height = size;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#14151a'; ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 18; i++) {
      ctx.beginPath();
      let x = Math.random() * size, y = 0;
      ctx.moveTo(x, y);
      while (y < size) {
        x += (Math.random() - 0.5) * 28;
        y += 18 + Math.random() * 14;
        ctx.lineTo(x, y);
      }
      ctx.strokeStyle = i % 4 === 0 ? 'rgba(186,158,110,0.22)' : 'rgba(165,175,190,0.12)';
      ctx.lineWidth = i % 4 === 0 ? 1.8 : 1.0;
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createDialTexture(size = 128) {
    const c = document.createElement('canvas'); c.width = size; c.height = size;
    const ctx = c.getContext('2d');
    const r = size / 2;
    ctx.fillStyle = '#d4c39e'; ctx.beginPath(); ctx.arc(r, r, r - 4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#3b2c1a'; ctx.lineWidth = 6; ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = -Math.PI * 0.8 + (i / 11) * Math.PI * 1.6;
      ctx.beginPath();
      ctx.moveTo(r + Math.cos(a) * (r - 18), r + Math.sin(a) * (r - 18));
      ctx.lineTo(r + Math.cos(a) * (r - 10), r + Math.sin(a) * (r - 10));
      ctx.lineWidth = i >= 9 ? 3.5 : 2;
      ctx.strokeStyle = i >= 9 ? '#991b1b' : '#261c10';
      ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(r, r); ctx.lineTo(r + 28, r - 20);
    ctx.strokeStyle = '#991b1b'; ctx.lineWidth = 3.5; ctx.stroke();
    ctx.fillStyle = '#261c10'; ctx.beginPath(); ctx.arc(r, r, 6, 0, Math.PI * 2); ctx.fill();
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createGlowingBilletTexture(size = 128) {
    const c = document.createElement('canvas'); c.width = size; c.height = size;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, size, 0);
    g.addColorStop(0.0, '#1e1b18');
    g.addColorStop(0.22, '#7f1d1d');
    g.addColorStop(0.48, '#f97316');
    g.addColorStop(0.62, '#fef08a');
    g.addColorStop(0.78, '#ea580c');
    g.addColorStop(1.0, '#271a14');
    ctx.fillStyle = g; ctx.fillRect(0, 0, size, size);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createAshScatterTexture(size = 256) {
    const c = document.createElement('canvas'); c.width = size; c.height = size;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(size / 2, size / 2, 18, size / 2, size / 2, size / 2);
    g.addColorStop(0, 'rgba(18, 16, 15, 0.85)');
    g.addColorStop(0.6, 'rgba(32, 28, 26, 0.45)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 420; i++) {
      const a = Math.random() * Math.PI * 2, d = Math.random() * size * 0.45;
      ctx.fillStyle = Math.random() > 0.3 ? 'rgba(65,62,60,0.45)' : 'rgba(10,8,8,0.6)';
      ctx.fillRect(size / 2 + Math.cos(a) * d, size / 2 + Math.sin(a) * d, 2.5, 2.5);
    }
    const tex = new THREE.CanvasTexture(c);
    return tex;
  }

  function createBookPageTexture(size = 256) {
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#c4ab82';
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = 'rgba(72,48,28,0.45)';
    ctx.lineWidth = 4;
    ctx.strokeRect(14, 14, size - 28, size - 28);
    ctx.fillStyle = 'rgba(42,26,14,0.58)';
    for (let y = 38; y < size - 28; y += 14) {
      ctx.fillRect(28, y, size - 56 - (y % 28), 3);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createStoneTextures(size = 512) {
    const col = document.createElement('canvas');
    col.width = size; col.height = size;
    const cctx = col.getContext('2d');
    const bump = document.createElement('canvas');
    bump.width = size; bump.height = size;
    const bctx = bump.getContext('2d');

    cctx.fillStyle = '#06070a';
    cctx.fillRect(0, 0, size, size);
    bctx.fillStyle = '#202020';
    bctx.fillRect(0, 0, size, size);

    const rows = 8, rowH = size / rows;
    for (let r = 0; r < rows; r++) {
      const cols = 4, off = (r % 2) * (size / (cols * 2));
      for (let c = -1; c <= cols; c++) {
        const w = size / cols, x = c * w + off, y = r * rowH;
        const soot = (r + c) % 3 === 0 ? 5 : 0;
        const v = 16 + Math.floor(Math.random() * 18);
        const cg = cctx.createLinearGradient(x, y, x, y + rowH);
        cg.addColorStop(0, `rgb(${v + soot + 4},${v + 4},${v + 7})`);
        cg.addColorStop(1, `rgb(${v - 3},${v - 2},${v + 1})`);
        cctx.fillStyle = cg;
        roundRect(cctx, x + 3, y + 3, w - 6, rowH - 6, 4);
        cctx.fill();
        cctx.strokeStyle = 'rgba(255,255,255,0.03)';
        cctx.lineWidth = 1.2;
        cctx.stroke();

        const bv = 135 + Math.floor(Math.random() * 80);
        bctx.fillStyle = `rgb(${bv},${bv},${bv})`;
        roundRect(bctx, x + 4, y + 4, w - 8, rowH - 8, 4);
        bctx.fill();
      }
    }
    for (let i = 0; i < 4800; i++) {
      const gx = Math.random() * size, gy = Math.random() * size, a = Math.random() * 0.09;
      cctx.fillStyle = Math.random() > 0.48 ? `rgba(220,210,200,${a})` : `rgba(0,0,0,${a * 1.8})`;
      cctx.fillRect(gx, gy, 2, 2);
      bctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.22)';
      bctx.fillRect(gx, gy, 2, 2);
    }

    const colorTex = new THREE.CanvasTexture(col);
    colorTex.wrapS = colorTex.wrapT = THREE.RepeatWrapping;
    colorTex.encoding = THREE.sRGBEncoding;
    const bumpTex = new THREE.CanvasTexture(bump);
    bumpTex.wrapS = bumpTex.wrapT = THREE.RepeatWrapping;
    return { colorTex, bumpTex };
  }

  function createOakBarkTexture(size = 256) {
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#332014';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 190; i++) {
      const x = Math.random() * size;
      const w = 1.5 + Math.random() * 5;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(92,58,34,0.48)' : i % 2 === 0 ? 'rgba(22,12,6,0.62)' : 'rgba(64,42,26,0.4)';
      ctx.fillRect(x, 0, w, size);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createTreeRingTexture(size = 256) {
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');
    const cx = size / 2, cy = size / 2;
    ctx.fillStyle = '#6f482b';
    ctx.fillRect(0, 0, size, size);
    for (let r = size * 0.49; r > 6; r -= 7) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = r % 14 === 0 ? '#5c3a21' : '#7b5030';
      ctx.fill();
      ctx.strokeStyle = 'rgba(30,16,8,0.42)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    // 방사형 건조 균열
    ctx.strokeStyle = 'rgba(18,10,4,0.58)';
    ctx.lineWidth = 2;
    [0.4, 2.2, 4.1].forEach((a) => {
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 18, cy + Math.sin(a) * 18);
      ctx.lineTo(cx + Math.cos(a) * (size * 0.47), cy + Math.sin(a) * (size * 0.47));
      ctx.stroke();
    });
    // 모루 아래 그을음 자국
    const scorch = ctx.createRadialGradient(cx, cy, 12, cx, cy, size * 0.36);
    scorch.addColorStop(0, 'rgba(10,8,8,0.72)');
    scorch.addColorStop(1, 'rgba(10,8,8,0)');
    ctx.fillStyle = scorch;
    ctx.fillRect(0, 0, size, size);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createForgedAnvilTextures(size = 512) {
    const bCol = document.createElement('canvas');
    bCol.width = size; bCol.height = size;
    const bc = bCol.getContext('2d');
    const bBmp = document.createElement('canvas');
    bBmp.width = size; bBmp.height = size;
    const bb = bBmp.getContext('2d');

    bc.fillStyle = '#242a34'; bc.fillRect(0, 0, size, size);
    bb.fillStyle = '#808080'; bb.fillRect(0, 0, size, size);
    for (let i = 0; i < 3200; i++) {
      const x = Math.random() * size, y = Math.random() * size, r = 1 + Math.random() * 5;
      const v = 28 + Math.floor(Math.random() * 36);
      bc.fillStyle = `rgba(${v},${v + 4},${v + 10},0.35)`;
      bc.beginPath(); bc.arc(x, y, r, 0, Math.PI * 2); bc.fill();
      const bv = 80 + Math.floor(Math.random() * 120);
      bb.fillStyle = `rgba(${bv},${bv},${bv},0.35)`;
      bb.beginPath(); bb.arc(x, y, r, 0, Math.PI * 2); bb.fill();
    }

    const fCol = document.createElement('canvas');
    fCol.width = size; fCol.height = size;
    const fc = fCol.getContext('2d');
    const fBmp = document.createElement('canvas');
    fBmp.width = size; fBmp.height = size;
    const fb = fBmp.getContext('2d');

    fc.fillStyle = '#737f91'; fc.fillRect(0, 0, size, size);
    fb.fillStyle = '#909090'; fb.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y += 2) {
      fc.fillStyle = Math.random() > 0.5 ? 'rgba(220,235,255,0.08)' : 'rgba(25,35,50,0.09)';
      fc.fillRect(0, y, size, 1.5);
    }
    // 중앙 망치질 마모 흔적
    for (let i = 0; i < 95; i++) {
      const x = size * 0.2 + Math.random() * size * 0.6;
      const y = size * 0.25 + Math.random() * size * 0.5;
      const r = 3 + Math.random() * 9;
      fc.strokeStyle = 'rgba(235,245,255,0.16)';
      fc.beginPath(); fc.arc(x, y, r, 0, Math.PI * 2); fc.stroke();
      fb.fillStyle = 'rgba(60,60,60,0.28)';
      fb.beginPath(); fb.arc(x, y, r, 0, Math.PI * 2); fb.fill();
    }

    const bodyColorTex = new THREE.CanvasTexture(bCol);
    bodyColorTex.wrapS = bodyColorTex.wrapT = THREE.RepeatWrapping;
    bodyColorTex.encoding = THREE.sRGBEncoding;
    const bodyBumpTex = new THREE.CanvasTexture(bBmp);
    bodyBumpTex.wrapS = bodyBumpTex.wrapT = THREE.RepeatWrapping;
    const faceColorTex = new THREE.CanvasTexture(fCol);
    faceColorTex.encoding = THREE.sRGBEncoding;
    const faceBumpTex = new THREE.CanvasTexture(fBmp);
    return { bodyColorTex, bodyBumpTex, faceColorTex, faceBumpTex };
  }

  function createWallTapestryTexture(w = 512, h = 384, kind = 'map') {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    if (kind === 'map') {
      bg.addColorStop(0, '#3a2d1d');
      bg.addColorStop(1, '#1d150c');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#d4af37'; ctx.lineWidth = 10;
      ctx.strokeRect(14, 14, w - 28, h - 28);
      ctx.textAlign = 'center'; ctx.fillStyle = '#fde68a';
      ctx.font = '900 26px "Pretendard","Malgun Gothic",sans-serif';
      ctx.fillText('대한민국 17개 광역자치단체 대학 진화도', w / 2, 54);
      // 한반도 개략 실루엣 + 17개 지역 노드
      ctx.fillStyle = 'rgba(212,175,55,0.2)';
      ctx.beginPath();
      ctx.moveTo(220, 96); ctx.lineTo(286, 118); ctx.lineTo(316, 206);
      ctx.lineTo(298, 286); ctx.lineTo(212, 304); ctx.lineTo(188, 240);
      ctx.lineTo(202, 162); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 3; ctx.stroke();
      const nodes = [
        [222,138,'#fb7185'],[236,154,'#38bdf8'],[204,136,'#60a5fa'],[282,132,'#4ade80'],
        [246,184,'#a78bfa'],[232,202,'#facc15'],[238,218,'#fb923c'],[212,216,'#2dd4bf'],
        [226,246,'#818cf8'],[218,274,'#34d399'],[282,202,'#f472b6'],[296,228,'#f87171'],
        [308,248,'#fbbf24'],[288,266,'#60a5fa'],[312,268,'#38bdf8'],[268,266,'#a3e635'],
        [222,332,'#fb923c']
      ];
      nodes.forEach(([nx, ny, col]) => {
        ctx.beginPath(); ctx.arc(nx, ny, 7.5, 0, Math.PI * 2);
        ctx.fillStyle = col; ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();
      });
    } else {
      bg.addColorStop(0, '#2a1215');
      bg.addColorStop(1, '#12080a');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 10;
      ctx.strokeRect(16, 16, w - 32, h - 32);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#fca5a5';
      ctx.font = '800 28px "Pretendard","Malgun Gothic",sans-serif';
      ctx.fillText('— 공방 가훈 —', w / 2, 92);
      ctx.fillStyle = '#fef08a';
      ctx.font = '900 36px "Pretendard","Malgun Gothic",sans-serif';
      ctx.fillText('쇠는 두드릴수록 강해지고', w / 2, 178);
      ctx.fillText('대학은 강화할수록 빛난다', w / 2, 236);
      ctx.fillStyle = '#fde68a';
      ctx.font = '700 22px "Pretendard","Malgun Gothic",sans-serif';
      ctx.fillText('인내심 3개 · 파손 주의', w / 2, 306);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createWoodTexture(size = 256, base = '#3b2416') {
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 150; i++) {
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(130,82,46,0.22)' : 'rgba(20,10,5,0.34)';
      ctx.fillRect(Math.random() * size, 0, 1 + Math.random() * 4, size);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createAnvilTexture(size = 256) {
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#2d3442';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 1600; i++) {
      const v = 36 + Math.floor(Math.random() * 42);
      ctx.fillStyle = `rgba(${v},${v + 5},${v + 12},0.35)`;
      ctx.fillRect(Math.random() * size, Math.random() * size, 2, 2);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createDamascusSteelTexture(size = 256) {
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#252c38';
    ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y += 3) {
      ctx.beginPath();
      for (let x = 0; x <= size; x += 8) {
        const wave = Math.sin(x * 0.045 + y * 0.12) * 5 + Math.cos(x * 0.09 - y * 0.06) * 3;
        if (x === 0) ctx.moveTo(x, y + wave);
        else ctx.lineTo(x, y + wave);
      }
      ctx.strokeStyle = (y % 6 === 0) ? 'rgba(130, 150, 180, 0.28)' : 'rgba(15, 20, 30, 0.42)';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    for (let i = 0; i < 32; i++) {
      ctx.beginPath();
      ctx.arc(Math.random() * size, Math.random() * size, 5 + Math.random() * 10, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(200,220,255,0.08)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createQuotaCanvas(day = 1, demand = 4500) {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 192;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 0, 192);
    g.addColorStop(0, '#1e1022');
    g.addColorStop(1, '#0d060f');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 192);

    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, 492, 172);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fda4af';
    ctx.font = '800 32px "Pretendard","Malgun Gothic",sans-serif';
    ctx.fillText(`DAY ${day} · 오늘의 최소 요구 가치`, 256, 62);

    ctx.fillStyle = '#fde047';
    ctx.font = '900 58px "Pretendard","Malgun Gothic",sans-serif';
    ctx.fillText(`${Math.round(demand).toLocaleString('ko-KR')} 코인`, 256, 128);
    return c;
  }

  function createSignSprite(title, sub, borderColor) {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 148;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, c.width, c.height);

    ctx.fillStyle = 'rgba(7, 8, 12, 0.92)';
    ctx.strokeStyle = borderColor || '#9a7b3f';
    ctx.lineWidth = 6;
    roundRect(ctx, 16, 16, 480, 116, 16);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#f8fafc';
    ctx.font = '900 44px "Pretendard", "Malgun Gothic", sans-serif';
    ctx.fillText(title, 256, 56);

    ctx.fillStyle = borderColor || '#fbbf24';
    ctx.font = '800 26px "Pretendard", "Malgun Gothic", sans-serif';
    ctx.fillText(sub, 256, 102);

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
    const sp = new THREE.Sprite(mat);
    sp.scale.set(2.35, 0.68, 1);
    sp.renderOrder = 10;
    return sp;
  }

  function drawMotifOnCanvas(ctx, motif, cx, cy, size, color) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    switch (motif) {
      case 'crown':
        ctx.beginPath();
        ctx.moveTo(-size * 0.65, size * 0.3);
        ctx.lineTo(-size * 0.5, -size * 0.35);
        ctx.lineTo(-size * 0.18, 0);
        ctx.lineTo(0, -size * 0.52);
        ctx.lineTo(size * 0.18, 0);
        ctx.lineTo(size * 0.5, -size * 0.35);
        ctx.lineTo(size * 0.65, size * 0.3);
        ctx.closePath();
        ctx.fill();
        break;
      case 'laurel':
        ctx.beginPath();
        ctx.arc(0, 0, size * 0.52, Math.PI * 0.2, Math.PI * 0.85, false);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, size * 0.52, -Math.PI * 0.15, Math.PI * 0.5, true);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, -size * 0.08, size * 0.18, 0, Math.PI * 2);
        ctx.fill();
        break;
      case 'gear':
        for (let i = 0; i < 8; i++) {
          ctx.save();
          ctx.rotate((i * Math.PI) / 4);
          ctx.fillRect(-10, -size * 0.55, 20, size * 0.28);
          ctx.restore();
        }
        ctx.beginPath();
        ctx.arc(0, 0, size * 0.32, 0, Math.PI * 2);
        ctx.lineWidth = 18;
        ctx.stroke();
        break;
      case 'tower':
        ctx.fillRect(-size * 0.26, -size * 0.12, size * 0.52, size * 0.5);
        ctx.beginPath();
        ctx.moveTo(-size * 0.35, -size * 0.12);
        ctx.lineTo(0, -size * 0.6);
        ctx.lineTo(size * 0.35, -size * 0.12);
        ctx.closePath();
        ctx.fill();
        break;
      case 'star':
        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
          const r = i % 2 === 0 ? size * 0.52 : size * 0.22;
          const a = -Math.PI / 2 + (i * Math.PI) / 5;
          if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.fill();
        break;
      case 'book':
        ctx.beginPath();
        ctx.moveTo(0, -size * 0.18);
        ctx.quadraticCurveTo(-size * 0.32, -size * 0.42, -size * 0.58, -size * 0.2);
        ctx.lineTo(-size * 0.58, size * 0.28);
        ctx.quadraticCurveTo(-size * 0.32, size * 0.08, 0, size * 0.3);
        ctx.quadraticCurveTo(size * 0.32, size * 0.08, size * 0.58, size * 0.28);
        ctx.lineTo(size * 0.58, -size * 0.2);
        ctx.quadraticCurveTo(size * 0.32, -size * 0.42, 0, -size * 0.18);
        ctx.fill();
        break;
      case 'shield':
      default:
        ctx.beginPath();
        ctx.moveTo(0, -size * 0.52);
        ctx.lineTo(size * 0.45, -size * 0.3);
        ctx.lineTo(size * 0.36, size * 0.22);
        ctx.lineTo(0, size * 0.5);
        ctx.lineTo(-size * 0.36, size * 0.22);
        ctx.lineTo(-size * 0.45, -size * 0.3);
        ctx.closePath();
        ctx.fill();
        break;
    }
    ctx.restore();
  }

  function createCrestTextures(item, region, size = 1024) {
    const col = document.createElement('canvas');
    col.width = size; col.height = size;
    const ctx = col.getContext('2d');
    const bump = document.createElement('canvas');
    bump.width = size; bump.height = size;
    const bctx = bump.getContext('2d');
    bctx.fillStyle = '#404040';
    bctx.fillRect(0, 0, size, size);

    const isMil = !item || item.tier === 0 || !item.university;
    if (isMil) {
      const grad = ctx.createRadialGradient(size / 2, size * 0.38, 40, size / 2, size / 2, size * 0.62);
      grad.addColorStop(0, '#5a785f');
      grad.addColorStop(0.6, '#2b3e2e');
      grad.addColorStop(1, '#141f16');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);
      ctx.strokeStyle = 'rgba(190,218,194,0.55)';
      ctx.lineWidth = Math.max(4, size * 0.01);
      ctx.setLineDash([size * 0.028, size * 0.018]);
      ctx.strokeRect(size * 0.11, size * 0.12, size * 0.78, size * 0.76);
      ctx.setLineDash([]);
      drawMotifOnCanvas(ctx, 'star', size / 2, size * 0.23, size * 0.11, '#e2f5b0');
      drawMotifOnCanvas(bctx, 'star', size / 2, size * 0.23, size * 0.11, '#ffffff');
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#e5f2e7';
      ctx.font = `900 ${Math.round(size * 0.075)}px "Pretendard","Malgun Gothic",sans-serif`;
      ctx.fillText('ROK ARMY', size / 2, size * 0.67);
      ctx.fillStyle = '#b4cfb9';
      ctx.font = `800 ${Math.round(size * 0.056)}px "Pretendard","Malgun Gothic",sans-serif`;
      ctx.fillText('이병 휘장', size / 2, size * 0.76);
    } else {
      const u = item.university;
      const tierInfo = window.UnivForge.BALANCE.TIERS[u.tier] || window.UnivForge.BALANCE.TIERS[1];
      const tm = window.UnivForge.getUniversityTrademark ? window.UnivForge.getUniversityTrademark(u) : { icon: '🛡️', label: '' };
      const accent = u.accent || tierInfo.color;
      const secondary = u.secondary || '#fde68a';
      const shortName = u.shortName || u.name;
      const scaleF = size / 1024;

      // 티어별 고급 배경 패턴
      const grad = ctx.createRadialGradient(size / 2, size * 0.35, size * 0.04, size / 2, size / 2, size * 0.66);
      if (u.tier >= 6) {
        grad.addColorStop(0, secondary);
        grad.addColorStop(0.22, accent);
        grad.addColorStop(0.6, '#1f0a17');
        grad.addColorStop(1, '#050208');
      } else if (u.tier >= 5) {
        grad.addColorStop(0, '#fef08a');
        grad.addColorStop(0.25, accent);
        grad.addColorStop(0.7, '#1a1106');
        grad.addColorStop(1, '#090602');
      } else {
        grad.addColorStop(0, accent);
        grad.addColorStop(0.56, '#111827');
        grad.addColorStop(1, '#070b14');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);

      // T3 이상 햇살/필리그리 아우라 배경 문양
      if (u.tier >= 3) {
        ctx.save();
        ctx.translate(size / 2, size * 0.48);
        const rays = u.tier >= 6 ? 24 : u.tier >= 5 ? 16 : 12;
        ctx.fillStyle = u.tier >= 5 ? 'rgba(253,224,71,0.14)' : 'rgba(255,255,255,0.08)';
        for (let i = 0; i < rays; i++) {
          ctx.rotate((Math.PI * 2) / rays);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(-size * 0.045, -size * 0.62);
          ctx.lineTo(size * 0.045, -size * 0.62);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      // T4 이상 장식 동심 링
      if (u.tier >= 4) {
        ctx.strokeStyle = u.tier >= 5 ? 'rgba(253,224,71,0.42)' : 'rgba(233,213,255,0.34)';
        ctx.lineWidth = Math.max(3, size * 0.008);
        ctx.beginPath();
        ctx.arc(size / 2, size * 0.48, size * 0.39, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 대학 고유 트레이드마크 아이콘 (상단 중앙)
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `900 ${Math.round((u.tier >= 5 ? 154 : 132) * scaleF)}px "Pretendard","Segoe UI Emoji","Apple Color Emoji","Malgun Gothic",sans-serif`;
      ctx.fillStyle = secondary;
      ctx.fillText(tm.icon, size / 2, size * 0.235);
      if (tm.label) {
        ctx.font = `800 ${Math.round(30 * scaleF)}px "Pretendard","Malgun Gothic",sans-serif`;
        ctx.fillStyle = '#fef08a';
        ctx.fillText(tm.label, size / 2, size * 0.328);
      }

      // 중앙 명패 리본
      ctx.fillStyle = u.tier >= 6 ? 'rgba(18,6,16,0.92)' : 'rgba(8,12,22,0.92)';
      ctx.strokeStyle = tierInfo.color;
      ctx.lineWidth = Math.max(5, size * 0.015);
      roundRect(ctx, size * 0.08, size * 0.385, size * 0.84, size * 0.205, size * 0.036);
      ctx.fill();
      ctx.stroke();

      bctx.fillStyle = '#a0a0a0';
      roundRect(bctx, size * 0.08, size * 0.385, size * 0.84, size * 0.205, size * 0.036);
      bctx.fill();

      const fSize = Math.round((shortName.length >= 7 ? 78 : shortName.length >= 5 ? 98 : shortName.length >= 4 ? 118 : 138) * scaleF);
      ctx.fillStyle = '#f8fafc';
      ctx.font = `900 ${fSize}px "Pretendard","Malgun Gothic",sans-serif`;
      ctx.fillText(shortName, size / 2, size * 0.49);
      bctx.textAlign = 'center';
      bctx.textBaseline = 'middle';
      bctx.fillStyle = '#ffffff';
      bctx.font = `900 ${fSize}px "Pretendard","Malgun Gothic",sans-serif`;
      bctx.fillText(shortName, size / 2, size * 0.49);

      ctx.fillStyle = tierInfo.color;
      roundRect(ctx, size * 0.31, size * 0.615, size * 0.38, size * 0.075, size * 0.038);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.font = `900 ${Math.round(44 * scaleF)}px "Pretendard","Malgun Gothic",sans-serif`;
      ctx.fillText(`+${item.level} ${tierInfo.shortName}`, size / 2, size * 0.654);

      const promo = item.promotionLevel || 0;
      if (promo > 0) {
        ctx.fillStyle = '#fde047';
        ctx.font = `900 ${Math.round(58 * scaleF)}px "Pretendard","Malgun Gothic",sans-serif`;
        ctx.fillText('★'.repeat(Math.min(5, promo)) + (promo > 5 ? `+${promo - 5}` : ''), size / 2, size * 0.758);
      } else {
        ctx.fillStyle = secondary;
        ctx.font = `800 ${Math.round(40 * scaleF)}px "Pretendard","Malgun Gothic",sans-serif`;
        ctx.fillText(region ? `${region.shortName} · ${u.city}` : u.city, size / 2, size * 0.752);
      }
      ctx.fillStyle = 'rgba(226,232,240,0.76)';
      ctx.font = `700 ${Math.round(28 * scaleF)}px "Pretendard","Malgun Gothic",sans-serif`;
      ctx.fillText(u.type, size / 2, size * 0.828);
    }

    const colorTex = new THREE.CanvasTexture(col);
    colorTex.encoding = THREE.sRGBEncoding;
    colorTex.anisotropy = 4;
    const bumpTex = new THREE.CanvasTexture(bump);
    return { colorTex, bumpTex };
  }

  class ForgeScene3D {
    constructor(canvas, opts = {}) {
      this.canvas = canvas;
      this.onInteract = opts.onInteract || null;
      this.onMoveState = opts.onMoveState || null;
      this.onFootstep = opts.onFootstep || null;
      this.enabled = false;
      this.disposed = false;

      // 게임 상태
      this.currentItem = null;
      this.currentRegion = null;
      this.currentTier = 0;
      this.goldenHammer = false;
      this.feverActive = false;
      this.insuranceArmed = false;
      this.nobelDoorUnlocked = false;
      this.doorOpenAngle = 0;
      this.bossPhase = 1;
      this.bossMood = 'normal';
      this.previewMode = false;
      this.vaultItemsCount = 0;

      // 1인칭 플레이어 상태 (모루 정면 상호작용 범위 안에서 문장과 상단 3D 조형물이 모두 보이도록 시작)
      this.player = { x: 0.0, z: 2.35, vx: 0, vz: 0, yaw: 0.0, pitch: 0.02 };
      this.targetTeleport = null;
      this.keys = {};
      this.headBobT = 0;
      this.stepAccum = 0;
      this.nearbyStation = 'anvil';
      this.inputLocked = false; // 모달 열림 시 이동/회전 일시정지

      // 마우스 시점 드래그 / 포인터락
      this.dragActive = false;
      this.dragMoved = false;
      this.dragLastX = 0;
      this.dragLastY = 0;
      this.pointerLocked = false;

      // 애니메이션 타임라인
      this.clock = new THREE.Clock();
      this.elapsed = 0;
      this.strikeAnim = null;
      this.hitStopTimer = 0;
      this.crestHitRecoil = { z: 0, vz: 0, scaleY: 1, vsy: 0, rotX: 0, vrx: 0, rotZ: 0, vrz: 0, flash: 0 };
      this.impactFlashLife = 0;
      this.shakeTime = 0;
      this.shakeIntensity = 0;
      this.evolveSpin = 0;
      this.shieldFlash = 0;
      this.pillarFlash = 0;
      this.pillarColor = 0xfde047;
      this.respawnDrop = 0;
      this.isBrokenHidden = false;
      this.brokenHideTimer = 0;
      this.bellRingT = 0;
      this.motherAngryShake = 0;

      // 동적 배열
      this.sparks = [];
      this.hammerSparks = [];
      this.shards = [];
      this.shockwaves = [];
      this.floatingTexts = [];
      this.torchFlames = [];
      this.steamPuffs = [];
      this.smokePuffs = [];
      this.bellowsRings = [];
      this.codexGlobe = null;
      this.shopGears = [];
      this.beaconRings = [];
      this.crestTextures = [];
      this.vaultTextures = [];
      this.decorRings = [];
      this.orbitStars = [];
      this.orbitCrystals = [];
      this.pendingItemUpdate = null;
      this.quotaCanvas = null;
      this.quotaTex = null;

      this._init();
    }

    _init() {
      if (typeof THREE === 'undefined' || !this.canvas) {
        this._publishStatus(false, 'THREE unavailable');
        return;
      }
      try {
        this.renderer = new THREE.WebGLRenderer({
          canvas: this.canvas,
          antialias: true,
          alpha: false,
          powerPreference: 'high-performance'
        });
      } catch (e) {
        this._publishStatus(false, String(e.message || e));
        return;
      }

      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.outputEncoding = THREE.sRGBEncoding;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 0.94;
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

      this.scene = new THREE.Scene();
      this.scene.background = new THREE.Color(0x030305);
      this.scene.fog = new THREE.FogExp2(0x040305, 0.068);
      this.fireTex = createFireSpriteTexture(128);
      this.smokeTex = createSmokeSpriteTexture(128);

      this.camera = new THREE.PerspectiveCamera(62, 16 / 9, 0.08, 60);
      this.scene.add(this.camera);

      this._buildEnvironmentMap();
      this._buildLights();
      this._buildWorkshopRoom();
      this._buildAnvilStation();
      this._buildFurnace();
      this._buildMotherStation();
      this._buildShopStation();
      this._buildVaultStation();
      this._buildCodexStation();
      this._buildEmbers();
      this._buildFirstPersonHammer();
      this._buildVfxAnchors();

      this.setItem({ tier: 0, level: 0, name: '신병훈련소 이병 휘장' }, null, false);
      this._applyCameraTransform(0, 0);
      this._bindEvents();
      this.resize();
      this.enabled = true;
      this._publishStatus(true);
      this._loop();
    }

    _publishStatus(enabled, errMsg) {
      window.__FORGE_3D_STATUS__ = {
        enabled: !!enabled,
        renderer: enabled ? (this.renderer.capabilities.isWebGL2 ? 'WebGL2' : 'WebGL1') : 'fallback-2d',
        width: this.canvas ? this.canvas.width : 0,
        height: this.canvas ? this.canvas.height : 0,
        currentTier: this.currentTier,
        goldenHammer: this.goldenHammer,
        fever: this.feverActive,
        insuranceArmed: this.insuranceArmed,
        nobelDoorUnlocked: this.nobelDoorUnlocked,
        nearbyStation: this.nearbyStation,
        playerX: Number(this.player.x.toFixed(2)),
        playerZ: Number(this.player.z.toFixed(2)),
        playerYaw: Number(this.player.yaw.toFixed(2)),
        vaultCount: this.vaultItemsCount,
        motherPhase: this.bossPhase,
        motherMood: this.bossMood,
        error: errMsg || null
      };
    }

    getStations() {
      return STATIONS.map((s) => ({ id: s.id, label: s.label, short: s.short, color: s.color, x: s.x, z: s.z }));
    }

    getPlayerState() {
      return {
        x: this.player.x,
        z: this.player.z,
        yaw: this.player.yaw,
        pitch: this.player.pitch,
        nearbyStation: this.nearbyStation,
        pointerLocked: this.pointerLocked,
        bounds: ROOM_BOUNDS
      };
    }

    setInputLocked(flag) {
      this.inputLocked = !!flag;
      if (this.inputLocked) {
        this.keys = {};
        this.dragActive = false;
      }
    }

    _buildEnvironmentMap() {
      const pmrem = new THREE.PMREMGenerator(this.renderer);
      const envScene = new THREE.Scene();
      envScene.background = new THREE.Color(0x040406);

      const addStrip = (w, h, color, x, y, z, rx = 0, ry = 0) => {
        const m = new THREE.Mesh(
          new THREE.PlaneGeometry(w, h),
          new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide })
        );
        m.position.set(x, y, z);
        m.rotation.set(rx, ry, 0);
        envScene.add(m);
      };
      // 현실적인 검은 대장간 반사광 (따뜻한 화로 오렌지 + 미세한 차가운 천창 빛)
      addStrip(12, 5, 0xb84208, 0, 1.4, -8, 0, 0);
      addStrip(8, 3, 0x1b2434, 0, 8, 0, Math.PI / 2, 0);
      addStrip(5, 4, 0x3d1e0c, -9, 2.5, 0, 0, Math.PI / 2);
      addStrip(5, 4, 0x3b1a0c, 9, 2.5, 0, 0, -Math.PI / 2);

      const rt = pmrem.fromScene(envScene, 0.06);
      this.scene.environment = rt.texture;
      pmrem.dispose();
    }

    _buildLights() {
      this.scene.add(new THREE.HemisphereLight(0x283244, 0x1a0c06, 0.24));

      this.keyLight = new THREE.DirectionalLight(0xffcf99, 0.56);
      this.keyLight.position.set(-3.5, 6.0, 4.2);
      this.keyLight.castShadow = true;
      this.keyLight.shadow.mapSize.set(2048, 2048);
      this.keyLight.shadow.bias = -0.0005;
      this.keyLight.shadow.camera.near = 1;
      this.keyLight.shadow.camera.far = 22;
      this.keyLight.shadow.camera.left = -8;
      this.keyLight.shadow.camera.right = 8;
      this.keyLight.shadow.camera.top = 8;
      this.keyLight.shadow.camera.bottom = -8;
      this.scene.add(this.keyLight);

      // 화로 조명 (검은 대장간 속 현실적 용광로 반사광)
      this.furnaceLight = new THREE.PointLight(0xff5500, 4.4, 15.5, 1.65);
      this.furnaceLight.position.set(0, 2.2, -3.9);
      this.scene.add(this.furnaceLight);

      // 각 스테이션 국소 조명 (과노출 없이 어둠 속에서 은은히 강조)
      this.motherLight = new THREE.PointLight(0xd98a5b, 0.72, 6.5, 1.9);
      this.motherLight.position.set(3.55, 3.45, -0.6);
      this.scene.add(this.motherLight);

      const shopLight = new THREE.PointLight(0xd49b4b, 0.72, 6.5, 1.9);
      shopLight.position.set(-3.8, 3.1, -0.8);
      this.scene.add(shopLight);

      const vaultLight = new THREE.PointLight(0xc99f58, 0.7, 6.5, 1.9);
      vaultLight.position.set(-3.8, 2.8, 2.9);
      this.scene.add(vaultLight);

      const codexLight = new THREE.PointLight(0x5ca67c, 0.78, 6.5, 1.9);
      codexLight.position.set(3.8, 2.8, 2.9);
      this.scene.add(codexLight);

      this.impactLight = new THREE.PointLight(0xfde047, 0, 12, 1.6);
      this.impactLight.position.set(0, 2.4, -0.4);
      this.scene.add(this.impactLight);
    }

    _buildWorkshopRoom() {
      const floorStone = createStoneTextures(512);
      floorStone.colorTex.repeat.set(6, 6);
      floorStone.bumpTex.repeat.set(6, 6);
      const floorMat = new THREE.MeshStandardMaterial({
        map: floorStone.colorTex,
        bumpMap: floorStone.bumpTex,
        bumpScale: 0.05,
        roughness: 0.88,
        metalness: 0.14
      });
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(14.5, 13.5), floorMat);
      floor.rotation.x = -Math.PI / 2;
      floor.position.set(0, 0, 0.6);
      floor.receiveShadow = true;
      this.scene.add(floor);

      // 원형 카펫/석재 인장 + 동쪽 어머니 카운터로 이어지는 크림슨 벨벳 러너
      const ringMat = new THREE.MeshStandardMaterial({ color: 0x3b352c, roughness: 0.72, metalness: 0.35 });
      const centerPad = new THREE.Mesh(new THREE.RingGeometry(1.48, 2.22, 48), ringMat);
      centerPad.rotation.x = -Math.PI / 2;
      centerPad.position.set(0, 0.012, -0.9);
      this.scene.add(centerPad);
      const brassInlay = new THREE.Mesh(
        new THREE.RingGeometry(2.18, 2.28, 48),
        new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.88, roughness: 0.28 })
      );
      brassInlay.rotation.x = -Math.PI / 2;
      brassInlay.position.set(0, 0.014, -0.9);
      this.scene.add(brassInlay);

      const runnerMat = new THREE.MeshStandardMaterial({ color: 0x6e1428, roughness: 0.92, metalness: 0.05 });
      const runner = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.3), runnerMat);
      runner.rotation.x = -Math.PI / 2;
      runner.rotation.z = -0.22;
      runner.position.set(2.45, 0.013, -1.35);
      this.scene.add(runner);
      const runnerGold = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.8, roughness: 0.35 });
      [-0.6, 0.6].forEach((off) => {
        const trim = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.07), runnerGold);
        trim.rotation.x = -Math.PI / 2;
        trim.rotation.z = -0.22;
        trim.position.set(2.45 + Math.sin(0.22) * off, 0.015, -1.35 + Math.cos(0.22) * off);
        this.scene.add(trim);
      });

      // 서쪽 상점/보관함 오크 원목 데크 + 철제 마감 연석
      const deck = new THREE.Mesh(
        new THREE.PlaneGeometry(3.6, 8.2),
        new THREE.MeshStandardMaterial({ map: createWoodTexture(256, '#3a2417'), roughness: 0.88 })
      );
      deck.rotation.x = -Math.PI / 2;
      deck.position.set(-4.85, 0.012, 0.95);
      this.scene.add(deck);
      const deckTrim = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.06, 8.28),
        new THREE.MeshStandardMaterial({ color: 0x1e222a, metalness: 0.82, roughness: 0.42 })
      );
      deckTrim.position.set(-3.04, 0.03, 0.95);
      this.scene.add(deckTrim);

      // 화로 앞 발광 바닥 쇠격자 (Floor Ember Grate)
      const grateGrp = new THREE.Group();
      grateGrp.position.set(0, 0.014, -3.28);
      const grateGlow = new THREE.Mesh(
        new THREE.PlaneGeometry(2.5, 0.74),
        new THREE.MeshBasicMaterial({ color: 0xb9380b, transparent: true, opacity: 0.62 })
      );
      grateGlow.rotation.x = -Math.PI / 2;
      grateGrp.add(grateGlow);
      const grateIronMat = new THREE.MeshStandardMaterial({ color: 0x15181f, metalness: 0.9, roughness: 0.36 });
      [[-1.28, 0, 0.1, 0.84], [1.28, 0, 0.1, 0.84], [0, -0.39, 2.66, 0.08], [0, 0.39, 2.66, 0.08]].forEach(([gx, gz, gw, gd]) => {
        const b = new THREE.Mesh(new THREE.BoxGeometry(gw, 0.04, gd), grateIronMat);
        b.position.set(gx, 0.018, gz);
        grateGrp.add(b);
      });
      for (let bx = -1.04; bx <= 1.05; bx += 0.26) {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.038, 0.74), grateIronMat);
        bar.position.set(bx, 0.02, 0);
        grateGrp.add(bar);
      }
      const midCross = new THREE.Mesh(new THREE.BoxGeometry(2.52, 0.036, 0.05), grateIronMat);
      midCross.position.set(0, 0.018, 0);
      grateGrp.add(midCross);
      this.scene.add(grateGrp);

      // 4면 벽 (닫힌 대장간 작업실 — 360도 어느 방향으로 돌아봐도 완성된 공간!)
      const wallStone = createStoneTextures(512);
      wallStone.colorTex.repeat.set(5, 2.2);
      wallStone.bumpTex.repeat.set(5, 2.2);
      const wallMat = new THREE.MeshStandardMaterial({
        map: wallStone.colorTex,
        bumpMap: wallStone.bumpTex,
        bumpScale: 0.08,
        color: 0x6b7280,
        roughness: 0.95,
        metalness: 0.08
      });

      const makeWall = (w, h, x, y, z, ry) => {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), wallMat);
        m.position.set(x, y, z);
        m.rotation.y = ry;
        m.receiveShadow = true;
        this.scene.add(m);
      };
      makeWall(14.4, 6.2, 0, 3.1, -5.8, 0);          // 북벽 (화로)
      makeWall(14.4, 6.2, 0, 3.1, 6.8, Math.PI);     // 남벽 (출입문 방향)
      makeWall(13.0, 6.2, -6.9, 3.1, 0.5, Math.PI / 2);  // 서벽 (상점/보관함)
      makeWall(13.0, 6.2, 6.9, 3.1, 0.5, -Math.PI / 2);  // 동벽 (어머니/도감)

      // 어두운 오크 널빤지 천장 & 가로/세로 들보 트러스
      const ceilWood = createWoodTexture(256, '#1a110b');
      ceilWood.repeat.set(4, 4);
      const ceilMat = new THREE.MeshStandardMaterial({ map: ceilWood, roughness: 0.94, metalness: 0.04 });
      const ceil = new THREE.Mesh(new THREE.PlaneGeometry(14.6, 13.4), ceilMat);
      ceil.rotation.x = Math.PI / 2;
      ceil.position.set(0, 6.2, 0.5);
      this.scene.add(ceil);

      const beamMat = new THREE.MeshStandardMaterial({ map: createWoodTexture(256, '#2e1b10'), roughness: 0.9 });
      [-3.5, 0, 3.5].forEach((bz) => {
        const beam = new THREE.Mesh(new THREE.BoxGeometry(14.0, 0.36, 0.38), beamMat);
        beam.position.set(0, 5.95, bz);
        this.scene.add(beam);
        [-1, 1].forEach((side) => {
          const brace = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.22, 0.24), beamMat);
          brace.position.set(side * 5.2, 5.2, bz);
          brace.rotation.z = side * 0.56;
          this.scene.add(brace);
        });
      });
      // 세로 방향 보조 서까래(Purlins) 3줄
      [-4.2, 0, 4.2].forEach((px) => {
        const purlin = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 13.0), beamMat);
        purlin.position.set(px, 6.02, 0.5);
        this.scene.add(purlin);
      });

      // 4면 벽 3D 석조 필라스터(기둥) + 주춧돌 + 주두 + 벽면 철제 케이지 랜턴 4개
      const pilMat = new THREE.MeshStandardMaterial({ color: 0x202530, roughness: 0.92, metalness: 0.12 });
      const capMat = new THREE.MeshStandardMaterial({ color: 0x2d3340, roughness: 0.85, metalness: 0.18 });
      const lanternIronMat = new THREE.MeshStandardMaterial({ color: 0x181b22, metalness: 0.9, roughness: 0.38 });
      const addPilaster = (px, pz, ry, withLantern = false) => {
        const g = new THREE.Group();
        g.position.set(px, 0, pz);
        g.rotation.y = ry;
        const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.62, 6.0, 0.42), pilMat);
        shaft.position.y = 3.0;
        const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.48, 0.56), capMat);
        plinth.position.y = 0.24;
        const capital = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.34, 0.56), capMat);
        capital.position.y = 5.82;
        g.add(shaft, plinth, capital);
        if (withLantern) {
          const lGrp = new THREE.Group();
          lGrp.position.set(0, 3.55, 0.44);
          const arm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.46), lanternIronMat);
          arm.position.set(0, 0.22, -0.18);
          const cageTop = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.14, 6), lanternIronMat);
          cageTop.position.set(0, 0.1, 0);
          const cageBot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.1, 0.08, 6), lanternIronMat);
          cageBot.position.set(0, -0.28, 0);
          const glass = new THREE.Mesh(
            new THREE.CylinderGeometry(0.14, 0.12, 0.32, 6),
            new THREE.MeshBasicMaterial({ color: 0xffb347, transparent: true, opacity: 0.28 })
          );
          glass.position.set(0, -0.09, 0);
          const lFlame = new THREE.Sprite(
            new THREE.SpriteMaterial({ map: this.fireTex, color: 0xffcc70, transparent: true, opacity: 0.94, blending: THREE.AdditiveBlending, depthWrite: false })
          );
          lFlame.position.set(0, -0.09, 0);
          lFlame.scale.set(0.32, 0.42, 1);
          this.torchFlames.push({ mesh: lFlame, baseY: -0.09, phase: Math.random() * Math.PI * 2 });
          lGrp.add(arm, cageTop, cageBot, glass, lFlame);
          g.add(lGrp);
        }
        this.scene.add(g);
      };
      addPilaster(-4.95, 6.62, Math.PI, false);
      addPilaster(4.95, 6.62, Math.PI, false);
      addPilaster(-6.72, -2.4, Math.PI / 2, false);
      addPilaster(-6.72, 2.4, Math.PI / 2, true);
      addPilaster(6.72, -2.4, -Math.PI / 2, false);
      addPilaster(6.72, 2.4, -Math.PI / 2, true);

      // 북벽 공구/무구 거치대 위 철제 벽 랜턴 2개 (겹침 없음!)
      [-4.65, 4.65].forEach((lx) => {
        const lGrp = new THREE.Group();
        lGrp.position.set(lx, 4.08, -5.52);
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.44), lanternIronMat);
        arm.position.set(0, 0.22, -0.18);
        const cageTop = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.14, 6), lanternIronMat);
        cageTop.position.set(0, 0.1, 0);
        const cageBot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.1, 0.08, 6), lanternIronMat);
        cageBot.position.set(0, -0.28, 0);
        const glass = new THREE.Mesh(
          new THREE.CylinderGeometry(0.14, 0.12, 0.32, 6),
          new THREE.MeshBasicMaterial({ color: 0xffb347, transparent: true, opacity: 0.28 })
        );
        glass.position.set(0, -0.09, 0);
        const lFlame = new THREE.Sprite(
          new THREE.SpriteMaterial({ map: this.fireTex, color: 0xffcc70, transparent: true, opacity: 0.94, blending: THREE.AdditiveBlending, depthWrite: false })
        );
        lFlame.position.set(0, -0.09, 0);
        lFlame.scale.set(0.32, 0.42, 1);
        this.torchFlames.push({ mesh: lFlame, baseY: -0.09, phase: Math.random() * Math.PI * 2 });
        lGrp.add(arm, cageTop, cageBot, glass, lFlame);
        this.scene.add(lGrp);
      });

      // 벽면 하부 석재 웨인스코팅(걸레받이 선반)으로 입체감 강화
      const dadoMat = new THREE.MeshStandardMaterial({ color: 0x252c38, roughness: 0.85, metalness: 0.2 });
      const addDado = (w, x, z, ry) => {
        const d = new THREE.Mesh(new THREE.BoxGeometry(w, 0.16, 0.26), dadoMat);
        d.position.set(x, 1.25, z);
        d.rotation.y = ry;
        this.scene.add(d);
      };
      addDado(13.8, 0, -5.68, 0);
      addDado(13.8, 0, 6.68, 0);
      addDado(12.6, -6.78, 0.5, Math.PI / 2);
      addDado(12.6, 6.78, 0.5, Math.PI / 2);

      // 좌/우 아치형 달빛 스테인드글라스 창문 + 은은한 푸른 달빛 볼륨 콘
      const winFrameMat = new THREE.MeshStandardMaterial({ color: 0x1e2430, metalness: 0.72, roughness: 0.42 });
      const winGlassMat = new THREE.MeshBasicMaterial({ color: 0x3b82f6, transparent: true, opacity: 0.34, side: THREE.DoubleSide });
      const moonConeMat = new THREE.MeshBasicMaterial({ color: 0x60a5fa, transparent: true, opacity: 0.042, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
      [-1, 1].forEach((side) => {
        const wGrp = new THREE.Group();
        wGrp.position.set(side * 6.82, 4.35, 0.8);
        wGrp.rotation.y = side * -Math.PI / 2;
        const pane = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.0), winGlassMat);
        wGrp.add(pane);
        const topArch = new THREE.Mesh(new THREE.CircleGeometry(0.75, 18, 0, Math.PI), winGlassMat);
        topArch.position.y = 1.0;
        wGrp.add(topArch);
        const fL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.1, 0.16), winFrameMat); fL.position.x = -0.78;
        const fR = fL.clone(); fR.position.x = 0.78;
        const mullionV = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.75, 0.1), winFrameMat); mullionV.position.y = 0.32;
        const mullionH = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.06, 0.1), winFrameMat); mullionH.position.y = 0.25;
        wGrp.add(fL, fR, mullionV, mullionH);
        this.scene.add(wGrp);

        const mCone = new THREE.Mesh(new THREE.ConeGeometry(1.6, 5.2, 16, 1, true), moonConeMat);
        mCone.position.set(side * 4.5, 3.1, 0.8);
        mCone.rotation.z = side * 0.82;
        this.scene.add(mCone);
      });

      // 벽면 태피스트리: 한국 17개 지역 진화 지도 & 공방 가훈 액자 (기둥·문틀 간격 여유 배치)
      const mapTex = createWallTapestryTexture(512, 384, 'map');
      const mapFrame = new THREE.Mesh(
        new THREE.BoxGeometry(2.42, 1.84, 0.08),
        new THREE.MeshStandardMaterial({ color: 0x3b2416, roughness: 0.75 })
      );
      mapFrame.position.set(3.05, 3.55, 6.66);
      mapFrame.rotation.y = Math.PI;
      const mapCanvas = new THREE.Mesh(new THREE.PlaneGeometry(2.22, 1.64), new THREE.MeshBasicMaterial({ map: mapTex }));
      mapCanvas.position.set(0, 0, 0.046);
      mapFrame.add(mapCanvas);
      this.scene.add(mapFrame);

      const mottoTex = createWallTapestryTexture(512, 384, 'motto');
      const mottoFrame = new THREE.Mesh(
        new THREE.BoxGeometry(2.42, 1.84, 0.08),
        new THREE.MeshStandardMaterial({ color: 0x3b2416, roughness: 0.75 })
      );
      mottoFrame.position.set(-3.05, 3.55, 6.66);
      mottoFrame.rotation.y = Math.PI;
      const mottoCanvas = new THREE.Mesh(new THREE.PlaneGeometry(2.22, 1.64), new THREE.MeshBasicMaterial({ map: mottoTex }));
      mottoCanvas.position.set(0, 0, 0.046);
      mottoFrame.add(mottoCanvas);
      this.scene.add(mottoFrame);

      // 화로 왼쪽 벽면 대장장이 공구 걸이 + 하단 석재 받침대 주괴 피라미드 + 오른쪽 무구/방패 벽걸이
      const rack = new THREE.Group();
      rack.position.set(-4.65, 2.48, -5.66);
      const board = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.15, 0.1), beamMat);
      rack.add(board);
      const ironMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.88, roughness: 0.32 });
      [-0.6, 0, 0.6].forEach((tx, idx) => {
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.72, 8), beamMat);
        shaft.position.set(tx, -0.08, 0.09);
        rack.add(shaft);
        const head = new THREE.Mesh(new THREE.BoxGeometry(idx === 1 ? 0.32 : 0.24, 0.14, 0.12), ironMat);
        head.position.set(tx, 0.24, 0.09);
        rack.add(head);
      });
      this.scene.add(rack);

      // 북서쪽 강철/청동 주괴 피라미드 선반
      const ingotShelf = new THREE.Group();
      ingotShelf.position.set(-4.65, 0, -5.18);
      const bench = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.56, 0.62), beamMat);
      bench.position.y = 0.28;
      ingotShelf.add(bench);
      const bronzeMat = new THREE.MeshStandardMaterial({ color: 0xa1622a, metalness: 0.9, roughness: 0.3 });
      [[ -0.34, 0.64, 0], [0, 0.64, 0], [0.34, 0.64, 0], [-0.17, 0.78, 0], [0.17, 0.78, 0], [0, 0.92, 0]].forEach(([ix, iy, iz], idx) => {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.16), idx % 2 === 0 ? ironMat : bronzeMat);
        bar.position.set(ix, iy, iz);
        ingotShelf.add(bar);
      });
      this.scene.add(ingotShelf);

      // 북동쪽 벽면 무기·방패 거치대 (대검 + 히터 쉴드 + 사슬 고리)
      const armory = new THREE.Group();
      armory.position.set(4.65, 2.48, -5.66);
      const aBoard = new THREE.Mesh(new THREE.BoxGeometry(1.85, 1.35, 0.1), beamMat);
      armory.add(aBoard);
      const shieldGeo = new THREE.ExtrudeGeometry(makeRoundedShieldShape(0.32), { depth: 0.06, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 });
      shieldGeo.center();
      const wallShield = new THREE.Mesh(shieldGeo, new THREE.MeshStandardMaterial({ color: 0x3b4454, metalness: 0.88, roughness: 0.3 }));
      wallShield.position.set(0.38, 0.02, 0.11);
      const swordBlade = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.12, 0.025), new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.95, roughness: 0.18 }));
      swordBlade.position.set(-0.42, 0.08, 0.12);
      swordBlade.rotation.z = -0.18;
      const swordGuard = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.06, 0.06), ironMat);
      swordGuard.position.set(-0.35, -0.32, 0.12);
      swordGuard.rotation.z = -0.18;
      const swordHilt = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.024, 0.24, 8), beamMat);
      swordHilt.position.set(-0.31, -0.46, 0.12);
      swordHilt.rotation.z = -0.18;
      armory.add(wallShield, swordBlade, swordGuard, swordHilt);
      this.scene.add(armory);

      // 네 모서리 석조 기둥 + 현실적인 화염 스프라이트 횃불 4개
      const pGeo = new THREE.BoxGeometry(0.9, 6.2, 0.9);
      const pMat = new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.92, metalness: 0.14 });
      const bracketMat = new THREE.MeshStandardMaterial({ color: 0x1f222a, metalness: 0.88, roughness: 0.38 });
      [[-6.4, -5.3, 1, 1], [6.4, -5.3, -1, 1], [-6.4, 6.3, 1, -1], [6.4, 6.3, -1, -1]].forEach(([px, pz, dx, dz], idx) => {
        const p = new THREE.Mesh(pGeo, pMat);
        p.position.set(px, 3.1, pz);
        this.scene.add(p);

        const tGrp = new THREE.Group();
        tGrp.position.set(px + dx * 0.62, 3.45, pz + dz * 0.62);
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.035, 0.65, 8), bracketMat);
        pole.rotation.z = dx * -0.25;
        tGrp.add(pole);
        const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.08, 0.14, 10), bracketMat);
        cup.position.set(dx * 0.08, 0.3, 0);
        tGrp.add(cup);
        const tFlame = new THREE.Sprite(
          new THREE.SpriteMaterial({ map: this.fireTex, color: 0xffc06a, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false })
        );
        tFlame.position.set(dx * 0.08, 0.56, 0);
        tFlame.scale.set(0.46, 0.68, 1);
        tGrp.add(tFlame);
        this.torchFlames.push({ mesh: tFlame, baseY: 0.56, phase: idx * 1.4 });
        this.scene.add(tGrp);
      });

      // 중앙 천장 철제 샹들리에 (4가닥 사슬 + 왁스 양초 기둥 + 실시간 화염 스프라이트!)
      const chGrp = new THREE.Group();
      chGrp.position.set(0, 4.95, -0.9);
      const chRing = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.055, 8, 28), bracketMat);
      chRing.rotation.x = Math.PI / 2;
      chGrp.add(chRing);
      const waxMat = new THREE.MeshStandardMaterial({ color: 0xe6dcc5, roughness: 0.82 });
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
        const cx = Math.cos(a) * 1.15, cz = Math.sin(a) * 1.15;
        const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.48, 6), bracketMat);
        chain.position.set(cx * 0.56, 0.62, cz * 0.56);
        chain.rotation.z = Math.cos(a) * 0.62;
        chain.rotation.x = -Math.sin(a) * 0.62;
        chGrp.add(chain);
        const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.07, 0.07, 10), bracketMat);
        cup.position.set(cx, 0.06, cz);
        const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.24, 10), waxMat);
        candle.position.set(cx, 0.19, cz);
        const cFlame = new THREE.Sprite(
          new THREE.SpriteMaterial({ map: this.fireTex, color: 0xffe08a, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false })
        );
        cFlame.position.set(cx, 0.42, cz);
        cFlame.scale.set(0.32, 0.46, 1);
        chGrp.add(cup, candle, cFlame);
        this.torchFlames.push({ mesh: cFlame, baseY: 0.42, phase: i * 1.7 + 0.5 });
      }
      this.scene.add(chGrp);

      // 화로 오른쪽 다중 널빤지 담금질 오크통 (Quench Barrel) + animated 수증기
      const barrelGrp = new THREE.Group();
      barrelGrp.position.set(2.35, 0, -4.05);
      const bWood = new THREE.MeshStandardMaterial({ map: createBarrelStaveTexture(256), roughness: 0.88 });
      const bPts = [
        new THREE.Vector2(0.45, 0.0),
        new THREE.Vector2(0.54, 0.45),
        new THREE.Vector2(0.50, 0.96),
        new THREE.Vector2(0.46, 0.96),
        new THREE.Vector2(0.46, 0.82)
      ];
      const bMesh = new THREE.Mesh(new THREE.LatheGeometry(bPts, 24), bWood);
      bMesh.castShadow = true;
      barrelGrp.add(bMesh);
      [0.14, 0.48, 0.84].forEach((hy, idx) => {
        const rad = idx === 1 ? 0.545 : 0.505;
        const hoop = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.028, 8, 28), bracketMat);
        hoop.rotation.x = Math.PI / 2;
        hoop.position.y = hy;
        barrelGrp.add(hoop);
      });
      const water = new THREE.Mesh(
        new THREE.CircleGeometry(0.46, 22),
        new THREE.MeshStandardMaterial({ color: 0x091f2e, metalness: 0.95, roughness: 0.06 })
      );
      water.rotation.x = -Math.PI / 2;
      water.position.y = 0.87;
      barrelGrp.add(water);
      // 물 속에 담가 식히는 시뻘건 쇠 막대기
      const quenchBar = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 0.72, 0.08),
        new THREE.MeshStandardMaterial({ map: createGlowingBilletTexture(128), roughness: 0.45, metalness: 0.7 })
      );
      quenchBar.position.set(0.1, 0.95, 0.08);
      quenchBar.rotation.z = -0.35;
      barrelGrp.add(quenchBar);
      for (let st = 0; st < 4; st++) {
        const puff = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.smokeTex, color: 0xcbd5e1, transparent: true, opacity: 0.2, depthWrite: false }));
        puff.position.set((Math.random() - 0.5) * 0.28, 1.0 + st * 0.28, (Math.random() - 0.5) * 0.28);
        puff.scale.set(0.65, 0.55, 1);
        barrelGrp.add(puff);
        this.steamPuffs.push({ sprite: puff, baseY: 0.95, phase: st * 1.6, speed: 0.42 + st * 0.08 });
      }
      this.scene.add(barrelGrp);

      // 모루 오른쪽 철제 부품·편자 엮은 바구니 (Woven Basket #2)
      const basketTex = createWovenBasketTexture(256);
      const basketMat = new THREE.MeshStandardMaterial({ map: basketTex.colorTex, bumpMap: basketTex.bumpTex, bumpScale: 0.055, roughness: 0.92, side: THREE.DoubleSide });
      const bWallPts = [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.32, 0.0),
        new THREE.Vector2(0.46, 0.48),
        new THREE.Vector2(0.44, 0.52)
      ];
      const basketGeo = new THREE.LatheGeometry(bWallPts, 20);
      const ironBarMat = new THREE.MeshStandardMaterial({ color: 0x4b5563, metalness: 0.9, roughness: 0.34 });

      const partsBasket = new THREE.Group();
      partsBasket.position.set(2.05, 0, -2.95);
      partsBasket.add(new THREE.Mesh(basketGeo, basketMat));
      const pRim = new THREE.Mesh(new THREE.TorusGeometry(0.455, 0.036, 8, 24), basketMat);
      pRim.rotation.x = Math.PI / 2; pRim.position.y = 0.5; partsBasket.add(pRim);
      [-1, 1].forEach((side) => {
        const handle = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.022, 6, 14, Math.PI), basketMat);
        handle.position.set(side * 0.45, 0.52, 0); handle.rotation.y = Math.PI / 2; partsBasket.add(handle);
      });
      for (let i = 0; i < 4; i++) {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.09, 0.14), ironBarMat);
        bar.position.set(-0.08 + (i % 2) * 0.16, 0.38 + Math.floor(i / 2) * 0.11, -0.06 + (i % 2) * 0.1);
        bar.rotation.set(0.3, i * 0.7, 0.45);
        partsBasket.add(bar);
      }
      const shoe = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.026, 6, 14, Math.PI * 1.45), ironBarMat);
      shoe.position.set(0.14, 0.56, 0.18); shoe.rotation.set(0.8, 0.4, 0.5); partsBasket.add(shoe);
      this.scene.add(partsBasket);

      // 화로 왼쪽 엮은 석탄 바구니(Woven Basket #1) + 석탄 18덩이 + 쇠 삽 + 주름 가죽 풀무
      const coalBasket = new THREE.Group();
      coalBasket.position.set(-2.25, 0, -3.55);
      coalBasket.add(new THREE.Mesh(basketGeo, basketMat));
      const cRim = new THREE.Mesh(new THREE.TorusGeometry(0.455, 0.036, 8, 24), basketMat);
      cRim.rotation.x = Math.PI / 2; cRim.position.y = 0.5; coalBasket.add(cRim);
      [-1, 1].forEach((side) => {
        const handle = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.022, 6, 14, Math.PI), basketMat);
        handle.position.set(side * 0.45, 0.52, 0); handle.rotation.y = Math.PI / 2; coalBasket.add(handle);
      });
      const coalRockMat = new THREE.MeshStandardMaterial({ color: 0x101116, roughness: 0.94, metalness: 0.2 });
      const glowCoalMat = new THREE.MeshStandardMaterial({ color: 0x26100a, emissive: 0xd9480f, emissiveIntensity: 0.55, roughness: 0.9 });
      for (let i = 0; i < 18; i++) {
        const a = Math.random() * Math.PI * 2, r = Math.random() * 0.34;
        const lump = new THREE.Mesh(new THREE.DodecahedronGeometry(0.08 + Math.random() * 0.06, 0), i % 6 === 0 ? glowCoalMat : coalRockMat);
        lump.position.set(Math.cos(a) * r, 0.46 + (1 - r / 0.38) * 0.16, Math.sin(a) * r);
        lump.rotation.set(Math.random(), Math.random(), Math.random());
        coalBasket.add(lump);
      }
      // 쇠 석탄 삽
      const shovShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.12, 8), new THREE.MeshStandardMaterial({ map: createWoodTexture(256, '#4c301c'), roughness: 0.85 }));
      shovShaft.position.set(-0.18, 0.86, 0.12); shovShaft.rotation.z = 0.28;
      const shovBlade = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.02, 0.28), ironBarMat);
      shovBlade.position.set(-0.04, 0.5, 0.12); shovBlade.rotation.set(0.3, 0, 0.28);
      coalBasket.add(shovShaft, shovBlade);
      this.scene.add(coalBasket);

      // 트윈 패들 주름 가죽 풀무(Bellows) + 쇠 노즐
      const bellowsGrp = new THREE.Group();
      bellowsGrp.position.set(-2.95, 0.92, -4.45);
      bellowsGrp.rotation.y = 0.55;
      const paddleMat = new THREE.MeshStandardMaterial({ map: createWoodTexture(256, '#362013'), roughness: 0.82 });
      const bLeather = new THREE.MeshStandardMaterial({ color: 0x2a1a12, roughness: 0.94 });
      const pBot = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.08, 1.25), paddleMat); pBot.position.y = -0.22;
      const pTop = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.08, 1.25), paddleMat); pTop.position.y = 0.22;
      bellowsGrp.add(pBot, pTop);
      this.bellowsMesh = pTop;
      for (let i = 0; i < 4; i++) {
        const pleat = new THREE.Mesh(new THREE.CylinderGeometry(0.38 - (i % 2) * 0.04, 0.34, 0.11, 14), bLeather);
        pleat.position.set(0, -0.15 + i * 0.1, 0);
        bellowsGrp.add(pleat);
        this.bellowsRings.push(pleat);
      }
      const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.11, 0.72, 12), bracketMat);
      nozzle.rotation.x = Math.PI / 2; nozzle.position.set(0, -0.05, -0.92);
      bellowsGrp.add(nozzle);
      this.scene.add(bellowsGrp);

      // 5대 스테이션 바닥 맥동 비콘 링
      STATIONS.forEach((s) => {
        const bMat = new THREE.MeshBasicMaterial({
          color: s.color,
          transparent: true,
          opacity: 0.24,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.DoubleSide
        });
        const ring = new THREE.Mesh(new THREE.RingGeometry(1.12, 1.24, 36), bMat);
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(s.tp.x, 0.018, s.tp.z);
        this.scene.add(ring);
        this.beaconRings.push({ mesh: ring, mat: bMat, phase: Math.random() * Math.PI * 2 });
      });

      // 남쪽 대장간 이중 판넬 대문 (경첩 회전 개방형 + 뒤편 황금 노벨상 포털!)
      const doorMat = new THREE.MeshStandardMaterial({ map: createWoodTexture(256, '#362115'), roughness: 0.85 });
      const frameMat = new THREE.MeshStandardMaterial({ color: 0x2a313e, metalness: 0.45, roughness: 0.65 });
      const strapMat = new THREE.MeshStandardMaterial({ color: 0x161920, metalness: 0.9, roughness: 0.36 });
      const ringBrass = new THREE.MeshStandardMaterial({ color: 0xb8933c, metalness: 0.92, roughness: 0.28 });
      const doorGrp = new THREE.Group();
      doorGrp.position.set(0, 0, 6.66);

      // 좌/우 문짝 경첩 피벗 (노벨상 문 개방 시 바깥으로 활짝 열림)
      this.southDoorPivotL = new THREE.Group();
      this.southDoorPivotL.position.set(-1.24, 0, 0);
      const leafL = new THREE.Mesh(new THREE.BoxGeometry(1.22, 3.55, 0.2), doorMat);
      leafL.position.set(0.61, 1.78, 0);
      this.southDoorPivotL.add(leafL);
      [0.85, 2.65].forEach((hy) => {
        const hinge = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.1, 0.06), strapMat);
        hinge.position.set(0.55, hy, -0.11);
        this.southDoorPivotL.add(hinge);
      });
      const ringL = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.022, 8, 18), ringBrass);
      ringL.position.set(1.02, 1.62, -0.13);
      this.southDoorPivotL.add(ringL);

      this.southDoorPivotR = new THREE.Group();
      this.southDoorPivotR.position.set(1.24, 0, 0);
      const leafR = new THREE.Mesh(new THREE.BoxGeometry(1.22, 3.55, 0.2), doorMat);
      leafR.position.set(-0.61, 1.78, 0);
      this.southDoorPivotR.add(leafR);
      [0.85, 2.65].forEach((hy) => {
        const hinge = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.1, 0.06), strapMat);
        hinge.position.set(-0.55, hy, -0.11);
        this.southDoorPivotR.add(hinge);
      });
      const ringR = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.022, 8, 18), ringBrass);
      ringR.position.set(-1.02, 1.62, -0.13);
      this.southDoorPivotR.add(ringR);

      doorGrp.add(this.southDoorPivotL, this.southDoorPivotR);
      const jambL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 3.72, 0.34), frameMat); jambL.position.set(-1.38, 1.86, -0.02);
      const jambR = jambL.clone(); jambR.position.x = 1.38;
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(3.15, 0.32, 0.38), frameMat); lintel.position.set(0, 3.72, -0.02);
      doorGrp.add(jambL, jambR, lintel);

      // 문 뒤편 스톡홀름 노벨상 황금 포털
      const pCanvas = document.createElement('canvas');
      pCanvas.width = 256; pCanvas.height = 384;
      const pCtx = pCanvas.getContext('2d');
      const pGrad = pCtx.createRadialGradient(128, 192, 16, 128, 192, 220);
      pGrad.addColorStop(0.0, '#fffbeb');
      pGrad.addColorStop(0.35, '#fde047');
      pGrad.addColorStop(0.75, '#d97706');
      pGrad.addColorStop(1.0, '#451a03');
      pCtx.fillStyle = pGrad;
      pCtx.fillRect(0, 0, 256, 384);
      const pTex = new THREE.CanvasTexture(pCanvas);
      pTex.encoding = THREE.sRGBEncoding;
      this.exitPortalMat = new THREE.MeshBasicMaterial({ map: pTex, transparent: true, opacity: 0.0, side: THREE.DoubleSide });
      this.exitPortalMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.44, 3.55), this.exitPortalMat);
      this.exitPortalMesh.position.set(0, 1.78, 0.08);
      doorGrp.add(this.exitPortalMesh);

      this.exitPortalLight = new THREE.PointLight(0xfde047, 0, 10, 1.5);
      this.exitPortalLight.position.set(0, 2.1, -0.8);
      doorGrp.add(this.exitPortalLight);

      this.scene.add(doorGrp);

      // 동적 업데이트 가능한 출입문 표지판
      this.exitSignCanvas = document.createElement('canvas');
      this.exitSignCanvas.width = 512; this.exitSignCanvas.height = 128;
      this.exitSignTex = new THREE.CanvasTexture(this.exitSignCanvas);
      this.exitSignTex.encoding = THREE.sRGBEncoding;
      const exitSign = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.exitSignTex, transparent: true }));
      exitSign.scale.set(2.9, 0.72, 1);
      exitSign.position.set(0, 4.35, 6.42);
      this.scene.add(exitSign);
      this._drawExitSign(false, 0, 1000000);

      // 천장 빛줄기 (God-Ray)
      const godMat = new THREE.MeshBasicMaterial({
        color: 0xffe4b5,
        transparent: true,
        opacity: 0.055,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide
      });
      const ray = new THREE.Mesh(new THREE.ConeGeometry(2.4, 6.5, 24, 1, true), godMat);
      ray.position.set(0, 3.2, -0.9);
      this.scene.add(ray);
    }

    // ==================== 1. 중앙 단조 모루 (현실적 런던 패턴 주철 모루 + 참나무 그루터기) ====================
    _buildAnvilStation() {
      this.anvilGroup = new THREE.Group();
      this.anvilGroup.position.set(0, 0, -0.9);

      const barkMat = new THREE.MeshStandardMaterial({ map: createOakBarkTexture(256), roughness: 0.94, metalness: 0.04 });
      const ringCapMat = new THREE.MeshStandardMaterial({ map: createTreeRingTexture(256), roughness: 0.86, metalness: 0.05 });
      const stump = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 1.12, 0.86, 28), [barkMat, ringCapMat, barkMat]);
      stump.position.y = 0.43;
      stump.castShadow = true;
      stump.receiveShadow = true;
      this.anvilGroup.add(stump);

      // 리벳 박힌 철제 결속 밴드 2개
      const ironMat = new THREE.MeshStandardMaterial({ color: 0x262f3c, metalness: 0.88, roughness: 0.38 });
      [0.2, 0.72].forEach((by, idx) => {
        const rad = idx === 0 ? 1.075 : 0.95;
        const band = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.036, 10, 32), ironMat);
        band.rotation.x = Math.PI / 2;
        band.position.y = by;
        this.anvilGroup.add(band);
        for (let r = 0; r < 12; r++) {
          const a = (r / 12) * Math.PI * 2;
          const rivet = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), ironMat);
          rivet.position.set(Math.cos(a) * (rad + 0.032), by, Math.sin(a) * (rad + 0.032));
          this.anvilGroup.add(rivet);
        }
      });

      // 그루터기 바닥 쇠 고정 꺾쇠 4개
      [[-0.68, 0.28], [-0.68, -0.28], [0.64, 0.28], [0.64, -0.28]].forEach(([bx, bz]) => {
        const strap = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.09, 0.08), ironMat);
        strap.position.set(bx, 0.89, bz);
        this.anvilGroup.add(strap);
      });

      // 조각된 런던 패턴 주철 모루 본체
      const anvilTex = createForgedAnvilTextures(512);
      this.anvilMat = new THREE.MeshStandardMaterial({
        map: anvilTex.bodyColorTex,
        bumpMap: anvilTex.bodyBumpTex,
        bumpScale: 0.045,
        color: 0x3b4452,
        metalness: 0.86,
        roughness: 0.42,
        emissive: new THREE.Color(0x000000),
        emissiveIntensity: 0
      });
      const bodyGeo = new THREE.ExtrudeGeometry(makeAnvilProfileShape(), {
        depth: 0.56,
        bevelEnabled: true,
        bevelThickness: 0.042,
        bevelSize: 0.038,
        bevelSegments: 4
      });
      bodyGeo.translate(0, 0, -0.28);
      const anvilBody = new THREE.Mesh(bodyGeo, this.anvilMat);
      anvilBody.position.set(0.04, 0.87, 0);
      anvilBody.castShadow = true;
      anvilBody.receiveShadow = true;
      this.anvilGroup.add(anvilBody);

      // 상단 경화 강철 타격면 (광택 브러시드 스틸)
      const faceMat = new THREE.MeshStandardMaterial({
        map: anvilTex.faceColorTex,
        bumpMap: anvilTex.faceBumpTex,
        bumpScale: 0.025,
        color: 0x9aa6b8,
        metalness: 0.94,
        roughness: 0.22
      });
      const facePlate = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.055, 0.62), faceMat);
      facePlate.position.set(0.24, 1.505, 0);
      facePlate.receiveShadow = true;
      this.anvilGroup.add(facePlate);

      // 사각 하디 홀(Hardy Hole) & 원형 프리첼 홀(Pritchel Hole)
      const holeMat = new THREE.MeshBasicMaterial({ color: 0x05070b });
      const hardy = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.02, 0.11), holeMat);
      hardy.position.set(0.68, 1.529, 0);
      const pritchel = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.02, 12), holeMat);
      pritchel.position.set(0.49, 1.529, 0);
      this.anvilGroup.add(hardy, pritchel);

      // 매끄럽게 테이퍼진 원뿔 뿔(Horn / Bick) + 연결 칼라
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.215, 0.225, 0.12, 20), this.anvilMat);
      collar.rotation.z = Math.PI / 2;
      collar.position.set(-0.74, 1.33, 0);
      const horn = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.21, 0.92, 24), faceMat);
      horn.rotation.z = Math.PI / 2;
      horn.position.set(-1.22, 1.34, 0);
      horn.castShadow = true;
      this.anvilGroup.add(collar, horn);

      // 발광 인레이 룬 링 (모루 타격면 위)
      this.pedestalGlowMat = new THREE.MeshBasicMaterial({
        color: 0xfbbf24,
        transparent: true,
        opacity: 0.3,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide
      });
      const glow = new THREE.Mesh(new THREE.RingGeometry(0.22, 0.31, 36), this.pedestalGlowMat);
      glow.rotation.x = -Math.PI / 2;
      glow.position.set(0.08, 1.538, 0);
      this.anvilGroup.add(glow);

      // 모루 바닥 재/쇠 비늘(Forge Scale) 더스트 데칼
      const ashDecal = new THREE.Mesh(
        new THREE.CircleGeometry(1.65, 32),
        new THREE.MeshBasicMaterial({ map: createAshScatterTexture(256), transparent: true, opacity: 0.82, depthWrite: false })
      );
      ashDecal.rotation.x = -Math.PI / 2;
      ashDecal.position.y = 0.016;
      this.anvilGroup.add(ashDecal);

      // 모루 허리를 감싸 고정하는 철제 사슬 (Forged Anchor Chain)
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        const link = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.018, 6, 12), ironMat);
        link.position.set(Math.cos(a) * 0.62, 1.02 + Math.sin(a) * 0.02, Math.sin(a) * 0.42);
        link.rotation.set(i % 2 === 0 ? Math.PI / 2 : 0, a, 0);
        this.anvilGroup.add(link);
      }

      // 커팅 테이블 위 달궈진 그라데이션 주괴 & 하디 홀 정(Chisel) & 교차 집게
      const ingot = new THREE.Mesh(
        new THREE.BoxGeometry(0.38, 0.085, 0.16),
        new THREE.MeshStandardMaterial({ map: createGlowingBilletTexture(128), emissive: 0xea580c, emissiveIntensity: 0.55, roughness: 0.34, metalness: 0.55 })
      );
      ingot.position.set(-0.6, 1.48, 0.16);
      ingot.rotation.y = 0.35;
      this.anvilGroup.add(ingot);

      const hardyChisel = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.22, 4), faceMat);
      hardyChisel.position.set(0.68, 1.61, 0);
      hardyChisel.rotation.y = Math.PI / 4;
      this.anvilGroup.add(hardyChisel);

      const tongGrp = new THREE.Group();
      tongGrp.position.set(0.56, 0.89, 0.62);
      tongGrp.rotation.y = 0.32;
      const tong1 = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.78, 8), ironMat);
      tong1.rotation.set(0, 0.16, Math.PI / 2);
      const tong2 = tong1.clone(); tong2.rotation.y = -0.16;
      const tRivet = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), ironMat);
      tRivet.position.set(-0.14, 0, 0);
      tongGrp.add(tong1, tong2, tRivet);
      this.anvilGroup.add(tongGrp);

      const sign = createSignSprite('🔨 단조 모루', '[SPACE / 클릭] 강화', '#fbbf24');
      sign.position.set(0, 4.45, 0);
      this.anvilGroup.add(sign);

      this.scene.add(this.anvilGroup);
    }

    _buildFurnace() {
      this.furnaceGroup = new THREE.Group();
      this.furnaceGroup.position.set(0, 0, -5.25);

      const fStone = createStoneTextures(256);
      fStone.colorTex.repeat.set(1.5, 2.5);
      fStone.bumpTex.repeat.set(1.5, 2.5);
      const archMat = new THREE.MeshStandardMaterial({
        map: fStone.colorTex,
        bumpMap: fStone.bumpTex,
        bumpScale: 0.08,
        color: 0x3b4254,
        roughness: 0.92
      });
      const l = new THREE.Mesh(new THREE.BoxGeometry(1.3, 4.5, 1.2), archMat);
      l.position.set(-2.75, 2.25, 0);
      const r = l.clone();
      r.position.x = 2.75;
      const arch = new THREE.Mesh(new THREE.TorusGeometry(2.55, 0.56, 12, 32, Math.PI), archMat);
      arch.position.set(0, 2.95, 0);
      const hearth = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.92, 1.5), archMat);
      hearth.position.set(0, 0.46, 0.12);
      const hood = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 2.95, 2.6, 4), archMat);
      hood.rotation.y = Math.PI / 4;
      hood.position.set(0, 5.2, 0.1);
      // 아치 중앙 돌출 쐐기돌(Keystone) & 후드 리벳 철제 밴드
      const keystone = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.92, 1.38), archMat);
      keystone.position.set(0, 5.45, 0.06);
      const strapMat = new THREE.MeshStandardMaterial({ color: 0x181a20, metalness: 0.9, roughness: 0.36 });
      const hStrap = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.14, 0.12), strapMat);
      hStrap.position.set(0, 4.18, 1.98);
      this.furnaceGroup.add(l, r, arch, hearth, hood, keystone, hStrap);

      // 달아오른 3D 석탄 바위 더미 24개
      const emberRockMat = new THREE.MeshStandardMaterial({ color: 0x260c05, emissive: 0xff4500, emissiveIntensity: 0.98, roughness: 0.88 });
      const darkRockMat = new THREE.MeshStandardMaterial({ color: 0x120f12, emissive: 0x7c1d05, emissiveIntensity: 0.42, roughness: 0.94 });
      for (let i = 0; i < 24; i++) {
        const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24 + (i % 3) * 0.09, 0), i % 3 === 0 ? darkRockMat : emberRockMat);
        rock.position.set(-2.0 + (i % 12) * 0.36, 0.94 + Math.floor(i / 12) * 0.18, 0.12 + (i % 3) * 0.09);
        rock.scale.set(1.18, 0.72, 1.0);
        this.furnaceGroup.add(rock);
      }
      // 화로 위 철제 크레인 암 & 사슬로 매달린 녹은 청동 도가니
      const craneArm = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.08, 0.08), strapMat);
      craneArm.position.set(1.35, 3.1, 0.16);
      const craneChain = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.85, 6), strapMat);
      craneChain.position.set(0.85, 2.7, 0.16);
      const crucible = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.22, 0.52, 14), strapMat);
      crucible.position.set(0.85, 2.22, 0.16);
      const moltenTop = new THREE.Mesh(
        new THREE.CircleGeometry(0.29, 14),
        new THREE.MeshBasicMaterial({ color: 0xffaa33 })
      );
      moltenTop.rotation.x = -Math.PI / 2; moltenTop.position.set(0.85, 2.49, 0.16);
      // 기대어 세운 쇠 부지깽이(Fire Poker)
      const poker = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.016, 2.2, 8), strapMat);
      poker.position.set(-2.05, 1.15, 0.82); poker.rotation.set(-0.22, 0, -0.18);
      this.furnaceGroup.add(craneArm, craneChain, crucible, moltenTop, poker);

      const c = document.createElement('canvas');
      c.width = 256; c.height = 256;
      const gctx = c.getContext('2d');
      const cg = gctx.createRadialGradient(128, 185, 18, 128, 150, 150);
      cg.addColorStop(0, '#fff3b0');
      cg.addColorStop(0.28, '#ff9f1c');
      cg.addColorStop(0.65, '#e85d04');
      cg.addColorStop(1, '#370617');
      gctx.fillStyle = cg;
      gctx.fillRect(0, 0, 256, 256);
      const coalTex = new THREE.CanvasTexture(c);
      coalTex.encoding = THREE.sRGBEncoding;

      this.coalMat = new THREE.MeshBasicMaterial({ map: coalTex, color: 0xffcfb3 });
      const back = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 4.8), this.coalMat);
      back.position.set(0, 2.4, -0.35);
      this.furnaceGroup.add(back);

      this.flames = [];
      for (let i = 0; i < 11; i++) {
        const fMat = new THREE.SpriteMaterial({
          map: this.fireTex,
          color: i % 2 === 0 ? 0xffbb55 : 0xff621a,
          transparent: true,
          opacity: 0.82,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        });
        const fMesh = new THREE.Sprite(fMat);
        fMesh.position.set(-1.95 + i * 0.39, 1.48 + (i % 2) * 0.14, 0.02 + (i % 3) * 0.06);
        fMesh.scale.set(1.15 + (i % 3) * 0.25, 1.85 + (i % 2) * 0.55, 1);
        this.furnaceGroup.add(fMesh);
        this.flames.push({ mesh: fMesh, baseY: fMesh.position.y, phase: Math.random() * Math.PI * 2, speed: 3.4 + Math.random() * 2.2 });
      }
      // 화로 상단 실시간 올라가는 연기 퍼프
      for (let s = 0; s < 5; s++) {
        const puff = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.smokeTex, transparent: true, opacity: 0.22, depthWrite: false }));
        puff.position.set(-1.1 + s * 0.55, 2.8 + s * 0.32, 0.16);
        puff.scale.set(1.65, 1.35, 1);
        this.furnaceGroup.add(puff);
        this.smokePuffs.push({ sprite: puff, baseY: 2.55, baseX: -1.1 + s * 0.55, phase: s * 1.25, speed: 0.32 + (s % 2) * 0.1 });
      }

      const barMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.88, roughness: 0.48 });
      for (let x = -1.8; x <= 1.81; x += 0.72) {
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 3.8, 8), barMat);
        bar.position.set(x, 1.95, 0.36);
        this.furnaceGroup.add(bar);
      }

      this.scene.add(this.furnaceGroup);
    }

    // ==================== 2. 어머니 납부 카운터 + 실시간 3D 어머니 보스 (mother) ====================
    _buildMotherStation() {
      const grp = new THREE.Group();
      grp.position.set(4.5, 0, -1.8);
      grp.rotation.y = -Math.PI / 2 - 0.35; // 대장간 중앙을 바라봄

      // 마호가니 카운터 + 결이 있는 흑요석 대리석 상판 + 황동 코너 장식
      const woodMat = new THREE.MeshStandardMaterial({ map: createWoodTexture(256, '#2b1518'), roughness: 0.8 });
      const topMat = new THREE.MeshStandardMaterial({ map: createMarbleTexture(256), roughness: 0.26, metalness: 0.28 });
      const counter = new THREE.Mesh(new THREE.BoxGeometry(3.1, 1.18, 0.95), woodMat);
      counter.position.set(0, 0.59, 0.42);
      counter.castShadow = true;
      counter.receiveShadow = true;
      grp.add(counter);

      const slab = new THREE.Mesh(new THREE.BoxGeometry(3.32, 0.14, 1.16), topMat);
      slab.position.set(0, 1.24, 0.42);
      slab.receiveShadow = true;
      grp.add(slab);

      // 3D 황동 호출 종 (Bell)
      const brassMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.94, roughness: 0.2, emissive: 0x78350f, emissiveIntensity: 0.25 });
      this.bellMesh = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2), brassMat);
      this.bellMesh.position.set(-0.78, 1.31, 0.58);
      grp.add(this.bellMesh);
      const bellBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.06, 12), brassMat);
      bellBtn.position.set(-0.78, 1.5, 0.58);
      grp.add(bellBtn);

      // 양옆 짙은 크림슨-블랙 직물 벨벳 커튼 + 고풍스러운 황동 캐노피
      const curtainTex = createWovenFabricTexture(256, '#26060d', '#3e0c18');
      const curtainMat = new THREE.MeshStandardMaterial({ map: curtainTex, roughness: 0.94, metalness: 0.03 });
      [-1.72, 1.72].forEach((cx) => {
        const curtain = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 4.1, 14), curtainMat);
        curtain.position.set(cx, 2.05, -0.58);
        grp.add(curtain);
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 10), brassMat);
        cap.position.set(cx, 4.15, -0.58);
        grp.add(cap);
      });
      const canopyBar = new THREE.Mesh(new THREE.BoxGeometry(3.75, 0.26, 0.55), curtainMat);
      canopyBar.position.set(0, 4.02, -0.58);
      const canopyTrim = new THREE.Mesh(new THREE.BoxGeometry(3.85, 0.09, 0.62), brassMat);
      canopyTrim.position.set(0, 3.88, -0.58);
      grp.add(canopyBar, canopyTrim);

      // 커튼 뒤편 마호가니 조각 패널 + 황동 액자 몰딩 (3칸 백드롭)
      const backPanel = new THREE.Mesh(new THREE.BoxGeometry(3.38, 3.9, 0.12), new THREE.MeshStandardMaterial({ map: createWoodTexture(256, '#1f0d12'), roughness: 0.88 }));
      backPanel.position.set(0, 1.98, -1.08);
      grp.add(backPanel);
      [-1.05, 0, 1.05].forEach((bx) => {
        const trimBox = new THREE.Mesh(new THREE.BoxGeometry(0.84, 2.75, 0.05), brassMat);
        trimBox.position.set(bx, 2.35, -1.01);
        const inner = new THREE.Mesh(new THREE.BoxGeometry(0.74, 2.65, 0.06), new THREE.MeshStandardMaterial({ color: 0x16090d, roughness: 0.9 }));
        inner.position.set(bx, 2.35, -1.00);
        grp.add(trimBox, inner);
      });

      // 카운터 왼쪽 황동 2구 촛대 (실시간 불꽃 스프라이트)
      const cStand = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, 0.14, 10), brassMat);
      cStand.position.set(-1.26, 1.38, 0.66);
      const cBar = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.03, 0.03), brassMat);
      cBar.position.set(-1.26, 1.46, 0.66);
      grp.add(cStand, cBar);
      const mWaxMat = new THREE.MeshStandardMaterial({ color: 0xe6dcc5, roughness: 0.85 });
      [-1.38, -1.14].forEach((cx, i) => {
        const wStick = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.025, 0.18, 8), mWaxMat);
        wStick.position.set(cx, 1.56, 0.66);
        const mFlame = new THREE.Sprite(
          new THREE.SpriteMaterial({ map: this.fireTex, color: 0xffd073, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false })
        );
        mFlame.position.set(cx, 1.71, 0.66);
        mFlame.scale.set(0.16, 0.24, 1);
        this.torchFlames.push({ mesh: mFlame, baseY: 1.71, phase: i * 2.1 + 0.3 });
        grp.add(wStick, mFlame);
      });

      // 카운터 전면 실시간 3D 목표 코인 전광판
      this.quotaCanvas = createQuotaCanvas(1, 4500);
      this.quotaTex = new THREE.CanvasTexture(this.quotaCanvas);
      this.quotaTex.encoding = THREE.sRGBEncoding;
      const qBoard = new THREE.Mesh(
        new THREE.PlaneGeometry(2.15, 0.8),
        new THREE.MeshBasicMaterial({ map: this.quotaTex })
      );
      qBoard.position.set(0, 0.68, 0.91);
      grp.add(qBoard);

      // 카운터 위 움직이는 쌍접시 황금 가치 저울 + 시험지 더미
      const scBase = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.08, 12), brassMat);
      scBase.position.set(1.18, 1.35, 0.45);
      const scStem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.54, 8), brassMat);
      scStem.position.set(1.18, 1.62, 0.45);
      this.scaleBeam = new THREE.Group();
      this.scaleBeam.position.set(1.18, 1.88, 0.45);
      const scArm = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.032, 0.032), brassMat);
      this.scaleBeam.add(scArm);
      [-0.26, 0.26].forEach((px) => {
        const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.08, 0.04, 14), brassMat);
        pan.position.set(px, -0.18, 0);
        this.scaleBeam.add(pan);
      });
      grp.add(scBase, scStem, this.scaleBeam);

      const paperMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.9 });
      const papers = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.12, 0.48), paperMat);
      papers.position.set(-1.18, 1.37, 0.38);
      papers.rotation.y = 0.22;
      grp.add(papers);

      // 제출용 짙은 버건디 가죽 쟁반 + 황동 모서리 리벳
      const tray = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.06, 0.62), new THREE.MeshStandardMaterial({ color: 0x2b0a12, roughness: 0.88 }));
      tray.position.set(0.32, 1.34, 0.52);
      grp.add(tray);

      // ==================== 5단계 완전 변신형 3D 어머니 보스 ====================
      this.motherRoot = new THREE.Group();
      this.motherRoot.position.set(0, 2.02, -0.45);
      grp.add(this.motherRoot);

      this.mPhaseGroups = {};
      this.mHairGroups = {};
      this.mPropGroups = {};
      this.mPhaseAuraRings = [];
      this.mBossOrbs = [];

      const skinTex = createMotherFaceTexture(256);
      const skinMat = new THREE.MeshStandardMaterial({ map: skinTex, color: 0xe6c1a8, roughness: 0.84, metalness: 0.02 });
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.26, 14), skinMat);
      neck.position.set(0, -0.28, 0);
      this.motherRoot.add(neck);

      const coatTex = createWovenFabricTexture(256, '#5c402a', '#473120');
      this.mCoatMat = new THREE.MeshStandardMaterial({ map: coatTex, roughness: 0.9 });
      const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.78, 1.2, 22), this.mCoatMat);
      torso.position.set(0, -0.82, 0);
      torso.scale.set(1.15, 1, 0.72);
      this.motherRoot.add(torso);

      // 3D 양팔
      this.mArmL = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.72, 12), this.mCoatMat);
      this.mArmL.position.set(-0.66, -0.58, 0.18);
      this.mArmL.rotation.set(-0.55, 0, 0.25);
      this.mArmR = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.72, 12), this.mCoatMat);
      this.mArmR.position.set(0.66, -0.58, 0.18);
      this.mArmR.rotation.set(-0.55, 0, -0.25);
      const handL = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 10), skinMat);
      handL.position.set(0, -0.38, 0);
      this.mArmL.add(handL);
      this.mArmR.add(handL.clone());
      this.motherRoot.add(this.mArmL, this.mArmR);

      // Phase별 의상·장식 그룹 (1~5)
      const goldMat = new THREE.MeshStandardMaterial({ color: 0xffd54a, metalness: 0.96, roughness: 0.16, emissive: 0xf59e0b, emissiveIntensity: 0.35 });
      const p1 = new THREE.Group();
      const pearlMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.5, roughness: 0.2 });
      for (let i = -3; i <= 3; i++) {
        const a = i * 0.24;
        const p = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), pearlMat);
        p.position.set(Math.sin(a) * 0.28, -0.35 - Math.cos(a) * 0.06, Math.cos(a) * 0.28);
        p1.add(p);
      }
      this.mPhaseGroups[1] = p1;

      const p2 = new THREE.Group();
      const tie = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.62, 0.06), new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.6 }));
      tie.position.set(0, -0.62, 0.44);
      const lapelL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.46, 0.08), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.7 }));
      lapelL.position.set(-0.2, -0.45, 0.38); lapelL.rotation.z = -0.35;
      const lapelR = lapelL.clone(); lapelR.position.x = 0.2; lapelR.rotation.z = 0.35;
      p2.add(tie, lapelL, lapelR);
      this.mPhaseGroups[2] = p2;

      const p3 = new THREE.Group();
      const dongjeong = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.055, 8, 22, Math.PI), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.65 }));
      dongjeong.position.set(0, -0.32, 0.24); dongjeong.rotation.z = Math.PI;
      const brooch = new THREE.Mesh(new THREE.OctahedronGeometry(0.1, 0), goldMat);
      brooch.position.set(0, -0.52, 0.42);
      const ring3 = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.04, 10, 48), new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.72 }));
      ring3.position.set(0, 0.05, -0.55);
      p3.add(dongjeong, brooch, ring3);
      this.mPhaseAuraRings.push({ mesh: ring3, speed: 0.75 });
      this.mPhaseGroups[3] = p3;

      const p4 = new THREE.Group();
      [-0.78, 0.78].forEach((px) => {
        const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x7f1d1d, metalness: 0.85, roughness: 0.25 }));
        pauldron.position.set(px, -0.25, 0.02);
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.34, 6), goldMat);
        spike.position.set(px * 1.1, 0.02, 0.02); spike.rotation.z = px < 0 ? 0.45 : -0.45;
        p4.add(pauldron, spike);
      });
      const ring4a = new THREE.Mesh(new THREE.TorusGeometry(1.24, 0.045, 10, 48), new THREE.MeshBasicMaterial({ color: 0xf97316 }));
      ring4a.position.set(0, 0.08, -0.6);
      const ring4b = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.03, 10, 48), new THREE.MeshBasicMaterial({ color: 0xfde047 }));
      ring4b.position.set(0, 0.08, -0.62);
      p4.add(ring4a, ring4b);
      this.mPhaseAuraRings.push({ mesh: ring4a, speed: 1.4 }, { mesh: ring4b, speed: -1.1 });
      this.mPhaseGroups[4] = p4;

      const p5 = new THREE.Group();
      const capeMat = new THREE.MeshStandardMaterial({ color: 0x4c0519, emissive: 0x9f1239, emissiveIntensity: 0.42, roughness: 0.55, side: THREE.DoubleSide });
      [-1, 1].forEach((side) => {
        const wing = new THREE.Mesh(new THREE.ConeGeometry(0.65, 1.95, 5), capeMat);
        wing.position.set(side * 1.05, 0.15, -0.52);
        wing.rotation.z = side * -0.95;
        p5.add(wing);
      });
      const halo5 = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.06, 12, 64), goldMat);
      halo5.position.set(0, 0.18, -0.62);
      p5.add(halo5);
      this.mPhaseAuraRings.push({ mesh: halo5, speed: 0.9 });
      for (let i = 0; i < 2; i++) {
        const orb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 14), new THREE.MeshBasicMaterial({ color: i === 0 ? 0xfde047 : 0xf43f5e }));
        p5.add(orb);
        this.mBossOrbs.push({ mesh: orb, angle: i * Math.PI });
      }
      this.mPhaseGroups[5] = p5;

      Object.values(this.mPhaseGroups).forEach((pg) => this.motherRoot.add(pg));

      // 머리 & 표정
      this.motherHead = new THREE.Group();
      this.motherHead.position.set(0, 0.12, 0);
      this.motherRoot.add(this.motherHead);

      const head = new THREE.Mesh(new THREE.SphereGeometry(0.56, 24, 20), skinMat);
      head.scale.set(0.96, 1.06, 0.92);
      this.motherHead.add(head);

      // 귀 & 황금 귀걸이
      [-0.53, 0.53].forEach((ex) => {
        const ear = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 10), skinMat);
        ear.position.set(ex, -0.02, -0.02);
        const eRing = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), goldMat);
        eRing.position.set(ex, -0.14, -0.02);
        this.motherHead.add(ear, eRing);
      });

      // Phase별 고유 헤어스타일 (1~5)
      this.mHairMat = new THREE.MeshStandardMaterial({ map: createHairStrandTexture(256, '#452613'), roughness: 0.9 });
      const h1 = new THREE.Group();
      [[0, 0.52, -0.04, 0.3], [-0.28, 0.48, -0.04, 0.27], [0.28, 0.48, -0.04, 0.27], [-0.5, 0.24, -0.08, 0.26], [0.5, 0.24, -0.08, 0.26], [-0.54, -0.02, -0.14, 0.24], [0.54, -0.02, -0.14, 0.24], [0, 0.34, -0.28, 0.44]].forEach(([x, y, z, r]) => {
        const c = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 12), this.mHairMat);
        c.position.set(x, y, z); h1.add(c);
      });
      this.mHairGroups[1] = h1;

      const h2 = new THREE.Group();
      const bobMat = new THREE.MeshStandardMaterial({ color: 0x2d1e17, roughness: 0.72 });
      const bobTop = new THREE.Mesh(new THREE.SphereGeometry(0.58, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.6), bobMat);
      bobTop.position.set(0, 0.14, -0.06);
      const bobL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.76, 0.52), bobMat); bobL.position.set(-0.5, -0.06, -0.14);
      const bobR = bobL.clone(); bobR.position.x = 0.5;
      h2.add(bobTop, bobL, bobR);
      this.mHairGroups[2] = h2;

      const h3 = new THREE.Group();
      const updoMat = new THREE.MeshStandardMaterial({ color: 0x1e151a, roughness: 0.68 });
      const cap3 = new THREE.Mesh(new THREE.SphereGeometry(0.56, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), updoMat);
      cap3.position.set(0, 0.16, -0.06);
      const bun = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 14), updoMat); bun.position.set(0, 0.64, -0.22);
      const binyeo = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.02, 1.05, 8), goldMat);
      binyeo.rotation.z = Math.PI / 2.2; binyeo.position.set(0, 0.64, -0.2);
      const gem = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), new THREE.MeshStandardMaterial({ color: 0xe11d48, emissive: 0x9f1239, emissiveIntensity: 0.7 }));
      gem.position.set(0.5, 0.7, -0.2);
      h3.add(cap3, bun, binyeo, gem);
      this.mHairGroups[3] = h3;

      const h4 = new THREE.Group();
      const spkMat = new THREE.MeshStandardMaterial({ color: 0x2a0a18, emissive: 0x7f1d1d, emissiveIntensity: 0.35, roughness: 0.55 });
      for (let i = 0; i < 9; i++) {
        const a = -1.2 + (i / 8) * 2.4;
        const sp = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.58, 6), spkMat);
        sp.position.set(Math.sin(a) * 0.58, 0.42 + Math.cos(a) * 0.25, -0.18);
        sp.rotation.z = -a * 0.7;
        h4.add(sp);
      }
      const hornL = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.45, 6), goldMat); hornL.position.set(-0.34, 0.78, 0.08); hornL.rotation.z = 0.25;
      const hornR = hornL.clone(); hornR.position.x = 0.34; hornR.rotation.z = -0.25;
      h4.add(hornL, hornR);
      this.mHairGroups[4] = h4;

      const h5 = new THREE.Group();
      const empHair = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.76, 1.35, 18), new THREE.MeshStandardMaterial({ color: 0x120612, roughness: 0.6 }));
      empHair.position.set(0, -0.18, -0.28);
      h5.add(empHair);
      this.mCrown = new THREE.Group();
      this.mCrown.position.set(0, 0.74, 0);
      const cBand = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.048, 8, 22), goldMat);
      cBand.rotation.x = Math.PI / 2;
      this.mCrown.add(cBand);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const sp = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.32, 6), goldMat);
        sp.position.set(Math.cos(a) * 0.3, 0.16, Math.sin(a) * 0.3);
        this.mCrown.add(sp);
      }
      h5.add(this.mCrown);
      this.mHairGroups[5] = h5;

      Object.values(this.mHairGroups).forEach((hg) => this.motherHead.add(hg));

      // Phase별 오른손 소품 (1:나무 국자, 2:빨간펜 보드, 3:부채, 4:지휘봉, 5:황제 지팡이)
      const prop1 = new THREE.Group();
      const ladle = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.028, 0.78, 8), new THREE.MeshStandardMaterial({ color: 0xc68b59, roughness: 0.8 }));
      ladle.position.y = -0.35;
      const scoop = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), new THREE.MeshStandardMaterial({ color: 0xb07240, roughness: 0.8 }));
      scoop.position.y = -0.74;
      prop1.add(ladle, scoop);
      this.mPropGroups[1] = prop1;

      const prop2 = new THREE.Group();
      const clip = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.48, 0.04), new THREE.MeshStandardMaterial({ color: 0xfef2f2, roughness: 0.75 }));
      clip.position.set(0, -0.42, 0.12);
      const redPen = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.015, 0.48, 8), new THREE.MeshStandardMaterial({ color: 0xef4444 }));
      redPen.position.set(0.18, -0.38, 0.18); redPen.rotation.z = 0.4;
      prop2.add(clip, redPen);
      this.mPropGroups[2] = prop2;

      const prop3 = new THREE.Group();
      const fan = new THREE.Mesh(new THREE.CircleGeometry(0.38, 16, 0, Math.PI * 0.85), new THREE.MeshStandardMaterial({ color: 0xbe123c, side: THREE.DoubleSide }));
      fan.position.set(0, -0.48, 0.18); fan.rotation.z = 0.25;
      prop3.add(fan);
      this.mPropGroups[3] = prop3;

      const prop4 = new THREE.Group();
      const baton = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.022, 0.92, 8), goldMat);
      baton.position.y = -0.42;
      const tip4 = new THREE.Mesh(new THREE.OctahedronGeometry(0.12, 0), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
      tip4.position.y = -0.9;
      prop4.add(baton, tip4);
      this.mPropGroups[4] = prop4;

      const prop5 = new THREE.Group();
      const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.028, 1.45, 10), goldMat);
      staff.position.y = -0.5;
      const sGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), new THREE.MeshBasicMaterial({ color: 0xf43f5e }));
      sGem.position.y = -1.24;
      prop5.add(staff, sGem);
      this.mPropGroups[5] = prop5;

      Object.values(this.mPropGroups).forEach((pg) => this.mArmR.add(pg));

      const browMat = new THREE.MeshStandardMaterial({ color: 0x1e293b });
      this.mBrowL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.045, 0.05), browMat);
      this.mBrowL.position.set(-0.2, 0.2, 0.52);
      this.mBrowR = this.mBrowL.clone();
      this.mBrowR.position.x = 0.2;
      this.motherHead.add(this.mBrowL, this.mBrowR);

      // 조각된 콧날 & 얇은 금속 테 안경 + 다리 + 차분한 로즈빛 입술
      const nose = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.16, 6), skinMat);
      nose.rotation.x = Math.PI * 0.18;
      nose.position.set(0, -0.05, 0.56);
      this.motherHead.add(nose);

      this.mLensMat = new THREE.MeshStandardMaterial({
        color: 0xdbeafe,
        metalness: 0.92,
        roughness: 0.08,
        transparent: true,
        opacity: 0.28,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: 0.06
      });
      const wireMat = new THREE.MeshStandardMaterial({ color: 0x1f232b, metalness: 0.92, roughness: 0.24 });
      [-0.19, 0.19].forEach((gx) => {
        const lens = new THREE.Mesh(new THREE.CircleGeometry(0.11, 20), this.mLensMat);
        lens.position.set(gx, 0.05, 0.535);
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.114, 0.011, 8, 24), wireMat);
        rim.position.set(gx, 0.05, 0.538);
        const temple = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.48, 6), wireMat);
        temple.rotation.x = Math.PI / 2;
        temple.position.set(gx * 1.62, 0.05, 0.30);
        this.motherHead.add(lens, rim, temple);
      });
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.016, 0.018), wireMat);
      bridge.position.set(0, 0.06, 0.542);
      this.motherHead.add(bridge);

      this.mEyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
      [-0.2, 0.2].forEach((ex) => {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), this.mEyeMat);
        eye.position.set(ex, 0.05, 0.5);
        this.motherHead.add(eye);
      });

      this.mMouth = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.025, 8, 16, Math.PI), new THREE.MeshStandardMaterial({ color: 0x991b1b }));
      this.mMouth.position.set(0, -0.22, 0.48);
      this.mMouth.rotation.z = Math.PI;
      this.motherHead.add(this.mMouth);

      this.setBossState(1, 'normal');

      const sign = createSignSprite('👹 어머니 납부 카운터', '[E / 클릭] 대학 제출', '#fb7185');
      sign.position.set(0, 4.35, 0);
      grp.add(sign);

      this.scene.add(grp);
    }

    // ==================== 3. 유물 & 약병 진열장 (현실적 다크 오크·황동 캐비닛) ====================
    _buildShopStation() {
      const grp = new THREE.Group();
      grp.position.set(-4.6, 0, -1.4);
      grp.rotation.y = Math.PI / 2 - 0.3;

      const bodyMat = new THREE.MeshStandardMaterial({ map: createWoodTexture(256, '#21150e'), roughness: 0.82, metalness: 0.1 });
      const ironMat = new THREE.MeshStandardMaterial({ color: 0x1e2028, metalness: 0.88, roughness: 0.38 });
      const brassMat = new THREE.MeshStandardMaterial({ color: 0x9a7b3f, metalness: 0.88, roughness: 0.32 });

      const base = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.3, 1.25), bodyMat);
      base.position.y = 0.65;
      base.castShadow = true;
      grp.add(base);

      const cap = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.42, 1.35), ironMat);
      cap.position.y = 2.9;
      grp.add(cap);

      // 은은한 스모크 유리 진열창
      const glass = new THREE.Mesh(
        new THREE.BoxGeometry(1.75, 1.4, 0.95),
        new THREE.MeshStandardMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.12, roughness: 0.08, metalness: 0.4 })
      );
      glass.position.y = 2.0;
      grp.add(glass);

      [[-0.92, -0.52], [0.92, -0.52], [-0.92, 0.52], [0.92, 0.52]].forEach(([px, pz]) => {
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.5, 10), brassMat);
        p.position.set(px, 2.0, pz);
        grp.add(p);
      });

      // 앤티크 황동 아스트롤라베 링 & 다크 사파이어 유물
      this.shopCrystal = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.32, 0),
        new THREE.MeshStandardMaterial({ color: 0x1d4ed8, emissive: 0x0b2c66, emissiveIntensity: 0.48, metalness: 0.92, roughness: 0.16 })
      );
      this.shopCrystal.position.set(0, 2.08, 0);
      grp.add(this.shopCrystal);

      const coreRing = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.032, 10, 32), brassMat);
      coreRing.position.set(0, 2.08, 0);
      grp.add(coreRing);
      this.shopGears.push({ mesh: coreRing, axis: 'x', speed: 1.1 });

      [-1.12, 1.12].forEach((gx, idx) => {
        const gear = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.065, 6, 10), brassMat);
        gear.position.set(gx, 1.65 + idx * 0.4, 0);
        gear.rotation.y = Math.PI / 2;
        grp.add(gear);
        this.shopGears.push({ mesh: gear, axis: 'x', speed: idx === 0 ? 0.9 : -1.2 });
      });

      const slot = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.12, 0.14), brassMat);
      slot.position.set(0, 0.98, 0.64);
      grp.add(slot);

      // 현실적인 LatheGeometry 코르크 마개 유리 물약 플라스크 4개
      const flaskPts = [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.095, 0.0),
        new THREE.Vector2(0.11, 0.09),
        new THREE.Vector2(0.04, 0.19),
        new THREE.Vector2(0.038, 0.27),
        new THREE.Vector2(0.052, 0.29)
      ];
      const flaskGeo = new THREE.LatheGeometry(flaskPts, 16);
      const corkMat = new THREE.MeshStandardMaterial({ color: 0x8b6239, roughness: 0.92 });
      [0x0e5c8a, 0x165e3a, 0x9c5508, 0x7c1528].forEach((pc, idx) => {
        const fGrp = new THREE.Group();
        fGrp.position.set(-0.62 + idx * 0.41, 1.32, 0.48);
        const flask = new THREE.Mesh(
          flaskGeo,
          new THREE.MeshStandardMaterial({ color: pc, emissive: pc, emissiveIntensity: 0.24, transparent: true, opacity: 0.86, roughness: 0.12, metalness: 0.18 })
        );
        const cork = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.028, 0.06, 10), corkMat);
        cork.position.y = 0.305;
        fGrp.add(flask, cork);
        grp.add(fGrp);
      });

      const gauge = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.05, 20), new THREE.MeshStandardMaterial({ map: createDialTexture(128), roughness: 0.4 }));
      gauge.rotation.x = Math.PI / 2;
      gauge.position.set(0.68, 2.9, 0.68);
      grp.add(gauge);
      // 하단 서랍 3칸 + 황동 손잡이 + 구리 보일러 배관
      [-0.58, 0, 0.58].forEach((dx) => {
        const pull = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.04, 0.06), brassMat);
        pull.position.set(dx, 0.42, 0.65);
        grp.add(pull);
      });
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.7, 10), new THREE.MeshStandardMaterial({ color: 0x9c5528, metalness: 0.88, roughness: 0.34 }));
      pipe.position.set(-1.12, 2.0, 0.25);
      grp.add(pipe);

      const sign = createSignSprite('🎰 유물 & 보험 상점', '[E / 클릭] 상점 열기', '#9a7b3f');
      sign.position.set(0, 3.85, 0);
      grp.add(sign);

      this.scene.add(grp);
    }

    // ==================== 4. 대학 보관 진열대 (양문형 철제 유리장 + 벨벳 쿠션) ====================
    _buildVaultStation() {
      const grp = new THREE.Group();
      grp.position.set(-4.4, 0, 3.3);
      grp.rotation.y = Math.PI / 2 + 0.55;

      const woodMat = new THREE.MeshStandardMaterial({ map: createWoodTexture(256, '#261710'), roughness: 0.82 });
      const velvetMat = new THREE.MeshStandardMaterial({ map: createWovenFabricTexture(256, '#0a1c14', '#122e21'), roughness: 0.94 });
      const brassMat = new THREE.MeshStandardMaterial({ color: 0x9a7b3f, metalness: 0.88, roughness: 0.3 });
      const ironMat = new THREE.MeshStandardMaterial({ color: 0x1a1d24, metalness: 0.88, roughness: 0.38 });

      const frame = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.5, 0.72), woodMat);
      frame.position.set(0, 1.25, -0.18);
      grp.add(frame);

      const crown = new THREE.Mesh(new THREE.BoxGeometry(3.02, 0.2, 0.88), woodMat);
      crown.position.set(0, 2.56, -0.08);
      grp.add(crown);

      const back = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 2.15), velvetMat);
      back.position.set(0, 1.28, 0.19);
      grp.add(back);

      [0.72, 1.55, 2.38].forEach((sy) => {
        const shelf = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.1, 0.68), woodMat);
        shelf.position.set(0, sy, 0.18);
        grp.add(shelf);
      });
      // 황동 테두리 벨벳 쿠션 6개 (슬롯별 전시 받침)
      for (let idx = 0; idx < 6; idx++) {
        const col = idx % 3, row = Math.floor(idx / 3);
        const pad = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 0.3), brassMat);
        pad.position.set(-0.78 + col * 0.78, row === 0 ? 1.62 : 0.79, 0.28);
        grp.add(pad);
      }
      // 양쪽 활짝 열린 철제 유리문 (Open Hinged Showcase Doors)
      [-1, 1].forEach((side) => {
        const doorGrp = new THREE.Group();
        doorGrp.position.set(side * 1.38, 1.28, 0.48);
        doorGrp.rotation.y = side * -1.15;
        const pane = new THREE.Mesh(new THREE.BoxGeometry(1.18, 2.2, 0.04), new THREE.MeshStandardMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.14, roughness: 0.08 }));
        pane.position.x = side * -0.59;
        const rim = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.08, 0.06), ironMat);
        rim.position.set(side * -0.59, 1.08, 0);
        const rimB = rim.clone(); rimB.position.y = -1.08;
        doorGrp.add(pane, rim, rimB);
        grp.add(doorGrp);
      });

      this.vaultItemsGroup = new THREE.Group();
      grp.add(this.vaultItemsGroup);

      const sign = createSignSprite('📦 대학 컬렉션 진열장', '[E / 클릭] 보관함 열기', '#9a7b3f');
      sign.position.set(0, 3.35, 0);
      grp.add(sign);

      this.scene.add(grp);
    }

    setVaultItems(items, region) {
      if (!this.vaultItemsGroup) return;
      this.vaultItemsCount = items ? items.length : 0;
      while (this.vaultItemsGroup.children.length > 0) {
        const ch = this.vaultItemsGroup.children[0];
        this.vaultItemsGroup.remove(ch);
        ch.traverse((o) => {
          if (o.geometry) o.geometry.dispose();
          if (o.material) o.material.dispose();
        });
      }
      this.vaultTextures.forEach((t) => t.dispose());
      this.vaultTextures = [];

      if (!items || !items.length) {
        this._publishStatus(this.enabled);
        return;
      }

      const miniShape = makeRoundedShieldShape(0.2);
      const bodyGeo = new THREE.ExtrudeGeometry(miniShape, { depth: 0.06, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2 });
      bodyGeo.center();
      const faceGeo = new THREE.ShapeGeometry(makeRoundedShieldShape(0.18), 12);
      normalizeFaceUVs(faceGeo);

      items.slice(0, 6).forEach((it, idx) => {
        const col = idx % 3;
        const row = Math.floor(idx / 3);
        const spec = TIER_MATERIALS[it.tier] || TIER_MATERIALS[1];
        const mGrp = new THREE.Group();
        mGrp.position.set(-0.78 + col * 0.78, row === 0 ? 1.92 : 1.09, 0.34);

        const tBodyGeo = new THREE.ExtrudeGeometry(makeCrestShapeByTier(it.tier || 1, 0.19), { depth: 0.06, bevelEnabled: true, bevelSize: 0.014, bevelThickness: 0.014, bevelSegments: 2 });
        tBodyGeo.center();
        const tFaceGeo = new THREE.ShapeGeometry(makeCrestShapeByTier(it.tier || 1, 0.17), 12);
        normalizeFaceUVs(tFaceGeo);

        const body = new THREE.Mesh(tBodyGeo, new THREE.MeshStandardMaterial({ color: spec.rim, metalness: 0.9, roughness: 0.25 }));
        mGrp.add(body);

        const { colorTex } = createCrestTextures(it, region, 256);
        this.vaultTextures.push(colorTex);
        const face = new THREE.Mesh(tFaceGeo, new THREE.MeshStandardMaterial({ map: colorTex, roughness: 0.4 }));
        face.position.z = 0.048;
        mGrp.add(face);
        this.vaultItemsGroup.add(mGrp);
      });
      this._publishStatus(this.enabled);
    }

    // ==================== 5. 도감 & 기록 서재 (codex) ====================
    _buildCodexStation() {
      const grp = new THREE.Group();
      grp.position.set(4.4, 0, 3.3);
      grp.rotation.y = -Math.PI / 2 - 0.55;

      const woodMat = new THREE.MeshStandardMaterial({ map: createWoodTexture(256, '#362115'), roughness: 0.8 });
      const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.92, roughness: 0.2 });

      // 선반 가공 오크 독서대 (LatheGeometry) + 회전 지구본 + 황동 잠금식 양피지 도감
      const lecPts = [new THREE.Vector2(0.0, 0.0), new THREE.Vector2(0.54, 0.0), new THREE.Vector2(0.46, 0.16), new THREE.Vector2(0.22, 0.45), new THREE.Vector2(0.26, 0.85), new THREE.Vector2(0.18, 1.28), new THREE.Vector2(0.32, 1.38)];
      const stand = new THREE.Mesh(new THREE.LatheGeometry(lecPts, 16), woodMat);
      grp.add(stand);

      const globeGrp = new THREE.Group();
      globeGrp.position.set(-0.95, 1.18, -0.1);
      const gStand = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.1, 14), goldMat);
      const gBall = new THREE.Mesh(
        new THREE.SphereGeometry(0.3, 24, 20),
        new THREE.MeshStandardMaterial({ map: createAntiqueGlobeTexture(256), roughness: 0.52, metalness: 0.14 })
      );
      gBall.position.y = 0.42;
      gBall.rotation.z = 0.41;
      const gRing = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.022, 8, 28), goldMat);
      gRing.position.y = 0.42; gRing.rotation.z = 0.41;
      globeGrp.add(gStand, gBall, gRing);
      grp.add(globeGrp);
      this.codexGlobe = gBall;

      const desk = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.12, 0.92), woodMat);
      desk.position.set(0, 1.42, 0);
      desk.rotation.x = 0.35;
      grp.add(desk);

      // 부유 황금 도감 책
      this.codexBook = new THREE.Group();
      this.codexBook.position.set(0, 1.98, 0);
      const pageTex = createBookPageTexture(256);
      const pageMat = new THREE.MeshStandardMaterial({ map: pageTex, roughness: 0.92, metalness: 0.04 });
      const pageL = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, 0.56), pageMat);
      pageL.position.x = -0.22;
      pageL.rotation.z = -0.28;
      const pageR = pageL.clone();
      pageR.position.x = 0.22;
      pageR.rotation.z = 0.28;
      this.codexBook.add(pageL, pageR);

      const halo = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.025, 8, 32), goldMat);
      halo.rotation.x = Math.PI / 2;
      this.codexBook.add(halo);
      grp.add(this.codexBook);

      const sign = createSignSprite('📘 237 대학 도감 · 기록', '[E / 클릭] 서재 열기', '#c084fc');
      sign.position.set(0, 3.25, 0);
      grp.add(sign);

      // 뒤편 컬러풀한 학술 서적 대형 3D 책장
      const shelfGrp = new THREE.Group();
      shelfGrp.position.set(0, 0, -1.35);
      const caseMesh = new THREE.Mesh(new THREE.BoxGeometry(2.65, 3.2, 0.48), woodMat);
      caseMesh.position.y = 1.6;
      shelfGrp.add(caseMesh);
      const bookCols = ['#4c1419', '#132645', '#133a27', '#4a2b12', '#2d163c', '#103b3b'];
      const bookMats = bookCols.map((hex) => new THREE.MeshStandardMaterial({ map: createBookSpineTexture(128, hex), roughness: 0.84, metalness: 0.08 }));
      [0.65, 1.38, 2.1, 2.75].forEach((sy, r) => {
        for (let b = 0; b < 8; b++) {
          const bk = new THREE.Mesh(
            new THREE.BoxGeometry(0.17 + (b % 2) * 0.045, 0.42 + ((b + r) % 3) * 0.055, 0.34),
            bookMats[(b + r * 2) % bookMats.length]
          );
          bk.position.set(-1.0 + b * 0.28, sy, 0.18 + ((b + r) % 2) * 0.015);
          if (b === 6 && r % 2 === 1) bk.rotation.z = 0.18;
          shelfGrp.add(bk);
        }
      });
      // 도서관 목재 사다리 & 에메랄드 글래스 은행가 스탠드
      const ladder = new THREE.Group();
      ladder.position.set(1.05, 1.5, 0.48);
      ladder.rotation.x = -0.18;
      [-0.18, 0.18].forEach((lx) => {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.05, 3.0, 0.05), woodMat);
        rail.position.x = lx; ladder.add(rail);
      });
      for (let s = -1.1; s <= 1.2; s += 0.45) {
        const step = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.04, 0.06), woodMat);
        step.position.y = s; ladder.add(step);
      }
      shelfGrp.add(ladder);
      const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.12, 0.38, 12), goldMat);
      lampBase.position.set(0.55, 1.62, 0.05);
      const lampNeck = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.016, 6, 12, Math.PI), goldMat);
      lampNeck.position.set(0.55, 1.82, 0.05);
      const lampShade = new THREE.Mesh(
        new THREE.ConeGeometry(0.19, 0.14, 14),
        new THREE.MeshStandardMaterial({ color: 0x059669, emissive: 0x10b981, emissiveIntensity: 0.72, roughness: 0.18, metalness: 0.15 })
      );
      lampShade.position.set(0.55, 1.84, 0.05);
      grp.add(lampBase, lampNeck, lampShade);
      grp.add(shelfGrp);

      this.scene.add(grp);
    }

    _buildEmbers() {
      const count = 95;
      const pos = new Float32Array(count * 3);
      this.emberSpeeds = [];
      for (let i = 0; i < count; i++) {
        pos[i * 3] = (Math.random() - 0.5) * 10.5;
        pos[i * 3 + 1] = 0.2 + Math.random() * 5.6;
        pos[i * 3 + 2] = -4.8 + Math.random() * 9.5;
        this.emberSpeeds.push({ vy: 0.35 + Math.random() * 0.85, drift: (Math.random() - 0.5) * 0.55, phase: Math.random() * Math.PI * 2 });
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      this.emberTex = createEmberDotTexture(64);
      this.emberMat = new THREE.PointsMaterial({
        map: this.emberTex,
        color: 0xffb347,
        size: 0.18,
        transparent: true,
        opacity: 0.86,
        alphaTest: 0.01,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      this.embers = new THREE.Points(geo, this.emberMat);
      this.scene.add(this.embers);
    }

    // ==================== 1인칭 현실적 대장장이 망치 (LatheGeometry 물푸레나무 자루 + 단조 크로스핀 헤드) ====================
    _buildFirstPersonHammer() {
      this.hammerViewGroup = new THREE.Group();
      this.hammerRestPos = { x: 0.44, y: -0.38, z: -0.78 };
      this.hammerRestRot = { x: 0.14, y: 0.28, z: 0.22 };
      this.hammerViewGroup.position.set(this.hammerRestPos.x, this.hammerRestPos.y, this.hammerRestPos.z);
      this.hammerViewGroup.rotation.set(this.hammerRestRot.x, this.hammerRestRot.y, this.hammerRestRot.z);

      this.hammerHeadMat = new THREE.MeshStandardMaterial({
        map: createDamascusSteelTexture(256),
        color: 0x3b414c,
        metalness: 0.88,
        roughness: 0.36
      });
      this.hammerBandMat = new THREE.MeshStandardMaterial({ color: 0x8b95a5, metalness: 0.94, roughness: 0.2 });
      this.hammerRuneMat = new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.0 });
      const handleMat = new THREE.MeshStandardMaterial({ map: createWoodTexture(256, '#5c361c'), roughness: 0.82 });
      const leatherMat = new THREE.MeshStandardMaterial({ color: 0x24140c, roughness: 0.92 });

      // 인체공학적 선반 가공 자루 (LatheGeometry)
      const hPts = [
        new THREE.Vector2(0.036, -0.24),
        new THREE.Vector2(0.032, -0.14),
        new THREE.Vector2(0.025, 0.04),
        new THREE.Vector2(0.028, 0.22),
        new THREE.Vector2(0.024, 0.36)
      ];
      const handle = new THREE.Mesh(new THREE.LatheGeometry(hPts, 14), handleMat);
      this.hammerViewGroup.add(handle);

      // 하단 엇갈린 가죽 그립 6겹 + 끝단 쇠 폼멜 + 황동 끈 고리 + 상단 철제 칼라
      for (let g = 0; g < 6; g++) {
        const band = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.0055, 6, 14), leatherMat);
        band.position.y = -0.18 + g * 0.028;
        band.rotation.x = Math.PI / 2 + (g % 2 === 0 ? 0.18 : -0.18);
        this.hammerViewGroup.add(band);
      }
      const pommel = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.034, 0.036, 12), this.hammerHeadMat);
      pommel.position.y = -0.245;
      const eyeWedge = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.024, 0.046), new THREE.MeshStandardMaterial({ color: 0x7c4a26, roughness: 0.9 }));
      eyeWedge.position.set(0, 0.445, 0);
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.031, 0.033, 0.085, 12), this.hammerHeadMat);
      collar.position.y = 0.25;
      this.hammerViewGroup.add(pommel, eyeWedge, collar);

      // 단조 팔각 헤드 + 빛나는 타격면 베벨 + 반대쪽 크로스핀(쐐기)
      const headGeo = new THREE.CylinderGeometry(0.086, 0.086, 0.24, 8);
      headGeo.rotateZ(Math.PI / 2);
      const head = new THREE.Mesh(headGeo, this.hammerHeadMat);
      head.position.set(0, 0.36, 0);
      this.hammerViewGroup.add(head);

      const capGeo = new THREE.CylinderGeometry(0.072, 0.09, 0.046, 8);
      capGeo.rotateZ(Math.PI / 2);
      const cL = new THREE.Mesh(capGeo, this.hammerBandMat);
      cL.position.set(-0.14, 0.36, 0);
      const peen = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.082, 0.11, 4), this.hammerHeadMat);
      peen.rotation.z = -Math.PI / 2;
      peen.rotation.x = Math.PI / 4;
      peen.position.set(0.16, 0.36, 0);
      this.hammerViewGroup.add(cL, peen);

      const rune = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.022, 0.175), this.hammerRuneMat);
      rune.position.set(0, 0.36, 0);
      this.hammerViewGroup.add(rune);

      this.camera.add(this.hammerViewGroup);
    }

    _buildVfxAnchors() {
      this.crestRoot = new THREE.Group();
      this.crestRoot.position.set(0, 2.48, -0.9);
      this.crestRoot.scale.set(0.55, 0.55, 0.55);
      this.scene.add(this.crestRoot);

      this.crestGroup = new THREE.Group();
      this.crestRoot.add(this.crestGroup);

      this.pillarMat = new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
      this.lightPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.3, 6.2, 24, 1, true), this.pillarMat);
      this.lightPillar.position.set(0, 3.1, -0.9);
      this.scene.add(this.lightPillar);

      this.shieldMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
      this.shieldDome = new THREE.Mesh(new THREE.IcosahedronGeometry(1.55, 1), this.shieldMat);
      this.shieldDome.position.set(0, 2.55, -0.9);
      this.scene.add(this.shieldDome);

      // 1회용 보험 ON 상태 상시 보호막 룬 구체 & 궤도 링
      this.armedShieldMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
      this.armedShieldMesh = new THREE.Mesh(new THREE.IcosahedronGeometry(1.28, 1), this.armedShieldMat);
      this.armedShieldMesh.position.set(0, 2.5, -0.9);
      this.scene.add(this.armedShieldMesh);

      this.armedRingMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
      this.armedShieldRing = new THREE.Mesh(new THREE.TorusGeometry(1.38, 0.028, 8, 48), this.armedRingMat);
      this.armedShieldRing.rotation.x = Math.PI / 2;
      this.armedShieldRing.position.set(0, 2.5, -0.9);
      this.scene.add(this.armedShieldRing);

      // 임팩트 백열 충격 플래시 구체 (90ms 번쩍! — 로고 정면 타격 지점)
      this.impactFlashMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
      this.impactFlashSphere = new THREE.Mesh(new THREE.SphereGeometry(0.95, 16, 12), this.impactFlashMat);
      this.impactFlashSphere.position.set(0, 2.48, -0.52);
      this.scene.add(this.impactFlashSphere);
    }

    _clearCrestGroup() {
      while (this.crestGroup.children.length > 0) {
        const ch = this.crestGroup.children[0];
        this.crestGroup.remove(ch);
        ch.traverse((o) => {
          if (o.geometry) o.geometry.dispose();
          if (o.material) {
            if (Array.isArray(o.material)) o.material.forEach((m) => m.dispose());
            else o.material.dispose();
          }
        });
      }
      this.crestTextures.forEach((t) => t.dispose());
      this.crestTextures = [];
      this.decorRings = [];
      this.orbitStars = [];
      this.orbitCrystals = [];
    }

    setItem(item, region, animateDrop = false) {
      this.currentItem = item;
      this.currentRegion = region;
      this.currentTier = item ? (item.tier || 0) : 0;
      if (this.isBrokenHidden) {
        this.pendingItemUpdate = { item, region };
        this._publishStatus(this.enabled);
        return;
      }
      this._rebuildCrest(item, region);
      if (animateDrop) this.respawnDrop = 1;
      this._publishStatus(this.enabled);
    }

    _buildTopMonument(tmModel, tier, spec) {
      const g = new THREE.Group();
      const matMetal = new THREE.MeshStandardMaterial({ color: spec.rim, metalness: 0.92, roughness: 0.2, emissive: spec.glow, emissiveIntensity: tier >= 4 ? 0.38 : 0.16 });
      const matGlow = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: spec.glow, emissiveIntensity: 0.92, metalness: 0.6, roughness: 0.15 });
      const matCrimson = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x991b1b, emissiveIntensity: 0.6, metalness: 0.65, roughness: 0.24 });
      const matBlue = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.72, metalness: 0.72, roughness: 0.2 });
      const matGreen = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x15803d, emissiveIntensity: 0.48, metalness: 0.45, roughness: 0.32 });

      if (tmModel === 'military') {
        const domeMat = new THREE.MeshStandardMaterial({ color: 0x4d6b53, roughness: 0.62, metalness: 0.28 });
        g.add(new THREE.Mesh(new THREE.SphereGeometry(0.46, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2), domeMat));
        const brim = new THREE.Mesh(new THREE.TorusGeometry(0.47, 0.055, 8, 24), domeMat);
        brim.rotation.x = Math.PI / 2;
        g.add(brim);
        const badge = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), matGlow);
        badge.position.set(0, 0.26, 0.42);
        g.add(badge);
        return g;
      }
      if (tmModel === 'snu_gate') {
        // 관악 정문 '샤' 조형물
        const pL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.95, 0.2), matMetal); pL.position.set(-0.42, 0.36, 0);
        const pR = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.95, 0.2), matMetal); pR.position.set(0.42, 0.36, 0);
        const top = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.16, 0.22), matGlow); top.position.set(0, 0.84, 0);
        const mid = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.5, 0.2), matGlow); mid.position.set(0, 0.56, 0);
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.12, 0.2), matMetal); bar.position.set(0, 0.38, 0);
        g.add(pL, pR, top, mid, bar);
        return g;
      }
      if (tmModel === 'eagle' || tmModel === 'jet_wing') {
        const wingMat = tmModel === 'jet_wing' ? matMetal : matBlue;
        const body = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.72, 6), wingMat); body.position.set(0, 0.32, 0); g.add(body);
        [-1, 1].forEach((side) => {
          const w1 = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.12, 0.18), wingMat);
          w1.position.set(side * 0.42, 0.34, -0.02); w1.rotation.z = side * 0.32;
          const w2 = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.09, 0.14), matGlow);
          w2.position.set(side * 0.58, 0.48, 0.02); w2.rotation.z = side * 0.52;
          g.add(w1, w2);
        });
        return g;
      }
      if (tmModel === 'tiger' || tmModel === 'lion') {
        const maneMat = tmModel === 'tiger' ? matCrimson : matGlow;
        const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 0), maneMat); head.position.set(0, 0.34, 0); g.add(head);
        [-0.22, 0.22].forEach((ex) => {
          const ear = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.2, 4), matMetal); ear.position.set(ex, 0.62, 0); g.add(ear);
        });
        const crownRing = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.04, 8, 12), matGlow);
        crownRing.position.set(0, 0.34, -0.08); g.add(crownRing);
        return g;
      }
      if (tmModel === 'ginkgo') {
        for (let i = -2; i <= 2; i++) {
          const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.48, 4), matGlow);
          leaf.position.set(i * 0.2, 0.26 + (2 - Math.abs(i)) * 0.1, 0);
          leaf.rotation.z = -i * 0.38;
          g.add(leaf);
        }
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.4, 8), matGreen);
        stem.position.set(0, 0.05, 0); g.add(stem);
        return g;
      }
      if (tmModel === 'dragon') {
        const coil = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.085, 10, 24, Math.PI * 1.45), matBlue);
        coil.position.set(0, 0.32, 0); coil.rotation.z = 0.4; g.add(coil);
        const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 16), matGlow); pearl.position.set(0, 0.34, 0.12); g.add(pearl);
        const hornL = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.3, 6), matMetal); hornL.position.set(-0.24, 0.68, 0); hornL.rotation.z = 0.4;
        const hornR = hornL.clone(); hornR.position.x = 0.24; hornR.rotation.z = -0.4; g.add(hornL, hornR);
        return g;
      }
      if (tmModel === 'palace_dome' || tmModel === 'hanok_gate') {
        const base = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.28, 0.42), matMetal); base.position.set(0, 0.12, 0); g.add(base);
        if (tmModel === 'hanok_gate') {
          const roof = new THREE.Mesh(new THREE.ConeGeometry(0.76, 0.42, 4), matCrimson); roof.position.set(0, 0.48, 0); roof.rotation.y = Math.PI / 4; g.add(roof);
        } else {
          const dome = new THREE.Mesh(new THREE.SphereGeometry(0.38, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), matGlow); dome.position.set(0, 0.26, 0); g.add(dome);
          const spire = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.32, 8), matMetal); spire.position.set(0, 0.72, 0); g.add(spire);
        }
        return g;
      }
      if (tmModel === 'globe') {
        const ball = new THREE.Mesh(new THREE.SphereGeometry(0.32, 18, 16), matBlue); ball.position.set(0, 0.34, 0); g.add(ball);
        const eq = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.03, 8, 24), matGlow); eq.position.set(0, 0.34, 0); eq.rotation.x = Math.PI / 2.2; g.add(eq);
        const mer = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.025, 8, 24), matMetal); mer.position.set(0, 0.34, 0); g.add(mer);
        this.decorRings.push({ mesh: eq, rx: 0, ry: 1.4, rz: 0.2 });
        return g;
      }
      if (tmModel === 'blossom' || tmModel === 'lotus') {
        const petalMat = tmModel === 'lotus' ? matGlow : matCrimson;
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          const pet = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), petalMat);
          pet.scale.set(0.85, 1.45, 0.5);
          pet.position.set(Math.cos(a) * 0.24, 0.3 + Math.sin(a) * 0.16, Math.sin(a) * 0.08);
          pet.rotation.z = a;
          g.add(pet);
        }
        const core = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12), matGlow); core.position.set(0, 0.3, 0.08); g.add(core);
        return g;
      }
      if (tmModel === 'palette') {
        const prism = new THREE.Mesh(new THREE.OctahedronGeometry(0.38, 0), matGlow); prism.position.set(0, 0.36, 0); prism.scale.set(0.95, 1.35, 0.95); g.add(prism);
        const r = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.032, 8, 24), matBlue); r.position.set(0, 0.36, 0); g.add(r);
        this.decorRings.push({ mesh: prism, rx: 0.3, ry: 1.8, rz: 0.2 });
        this.decorRings.push({ mesh: r, rx: 1.1, ry: -0.9, rz: 0 });
        return g;
      }
      if (tmModel === 'rocket') {
        const hull = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.22, 0.68, 12), matMetal); hull.position.set(0, 0.4, 0); g.add(hull);
        const nose = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.28, 12), matCrimson); nose.position.set(0, 0.88, 0); g.add(nose);
        const flame = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.3, 8), matGlow); flame.rotation.x = Math.PI; flame.position.set(0, -0.02, 0); g.add(flame);
        return g;
      }
      if (tmModel === 'atom_core' || tmModel === 'accelerator' || tmModel === 'energy_core') {
        const cMat = tmModel === 'energy_core' ? matBlue : tmModel === 'accelerator' ? matCrimson : matGlow;
        const core = new THREE.Mesh(new THREE.SphereGeometry(0.21, 16, 16), cMat); core.position.set(0, 0.32, 0); g.add(core);
        [0, Math.PI / 3, -Math.PI / 3].forEach((rz, idx) => {
          const o = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.034, 8, 32), matMetal);
          o.position.set(0, 0.32, 0); o.rotation.x = Math.PI / 2.5; o.rotation.y = rz; g.add(o);
          this.decorRings.push({ mesh: o, rx: 0.5 * (idx % 2 === 0 ? 1 : -1), ry: 1.1, rz: 0.3 });
        });
        return g;
      }
      if (tmModel === 'anchor') {
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.72, 10), matGlow); shaft.position.set(0, 0.36, 0); g.add(shaft);
        const cross = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.08, 0.08), matGlow); cross.position.set(0, 0.54, 0); g.add(cross);
        const arc = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.055, 8, 20, Math.PI), matMetal); arc.rotation.z = Math.PI; arc.position.set(0, 0.18, 0); g.add(arc);
        return g;
      }
      if (tmModel === 'hallasan' || tmModel === 'pine_peak') {
        const pMat = tmModel === 'hallasan' ? matMetal : matGreen;
        const peak = new THREE.Mesh(new THREE.ConeGeometry(0.56, 0.62, 6), pMat); peak.position.set(0, 0.24, 0); g.add(peak);
        const sun = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 14), matGlow); sun.position.set(0, 0.68, -0.08); g.add(sun);
        return g;
      }
      if (tmModel === 'dna_helix') {
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          const o1 = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), matBlue);
          const o2 = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), matGlow);
          o1.position.set(Math.cos(a) * 0.26, i * 0.13, Math.sin(a) * 0.16);
          o2.position.set(-Math.cos(a) * 0.26, i * 0.13, -Math.sin(a) * 0.16);
          g.add(o1, o2);
        }
        return g;
      }
      if (tmModel === 'torch_book') {
        const pL = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.08, 0.34), matMetal); pL.position.set(-0.22, 0.1, 0); pL.rotation.z = -0.25;
        const pR = pL.clone(); pR.position.x = 0.22; pR.rotation.z = 0.25; g.add(pL, pR);
        const flame = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), matGlow); flame.position.set(0, 0.48, 0); flame.scale.set(0.8, 1.4, 0.8); g.add(flame);
        return g;
      }
      if (tmModel === 'world_crown') {
        const ball = new THREE.Mesh(new THREE.SphereGeometry(0.36, 20, 18), matBlue);
        ball.position.set(0, 0.34, 0);
        const eq = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.036, 8, 32), matGlow);
        eq.position.set(0, 0.34, 0); eq.rotation.x = Math.PI / 2.2;
        const mer = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.03, 8, 32), matMetal);
        mer.position.set(0, 0.34, 0);
        const crown = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.04, 8, 24), matGlow);
        crown.rotation.x = Math.PI / 2; crown.position.set(0, 0.78, 0);
        const spire = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), matGlow);
        spire.position.set(0, 0.96, 0);
        g.add(ball, eq, mer, crown, spire);
        this.decorRings.push({ mesh: eq, rx: 0, ry: 1.5, rz: 0.25 });
        this.decorRings.push({ mesh: mer, rx: 0.6, ry: -0.9, rz: 0 });
        return g;
      }
      if (tmModel === 'skyline') {
        [-0.3, 0, 0.3].forEach((bx, idx) => {
          const h = idx === 1 ? 0.85 : idx === 0 ? 0.56 : 0.66;
          const tower = new THREE.Mesh(new THREE.BoxGeometry(0.22, h, 0.22), idx === 1 ? matGlow : matMetal);
          tower.position.set(bx, h / 2 - 0.06, 0);
          g.add(tower);
        });
        return g;
      }
      // saber_star / fallback
      const bladeGeo = new THREE.BoxGeometry(0.085, 0.96, 0.045);
      const b1 = new THREE.Mesh(bladeGeo, matMetal); b1.position.set(0, 0.28, 0); b1.rotation.z = 0.65;
      const b2 = b1.clone(); b2.rotation.z = -0.65; g.add(b1, b2);
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.2, 0), matGlow); star.position.set(0, 0.3, 0.08); g.add(star);
      return g;
    }

    _rebuildCrest(item, region) {
      this._clearCrestGroup();
      const tier = item ? (item.tier || 0) : 0;
      const spec = TIER_MATERIALS[tier] || TIER_MATERIALS[1];
      const promo = item ? (item.promotionLevel || 0) : 0;
      const tm = window.UnivForge.getUniversityTrademark
        ? window.UnivForge.getUniversityTrademark(item && item.university)
        : { icon: '🛡️', label: '', model: tier === 0 ? 'military' : 'saber_star' };

      const crestShape = makeCrestShapeByTier(tier, 1.0);
      const bodyGeo = new THREE.ExtrudeGeometry(crestShape, { depth: 0.42, bevelEnabled: true, bevelSegments: 5, steps: 1, bevelSize: 0.09, bevelThickness: 0.1 });
      bodyGeo.center();
      this.crestBodyMat = new THREE.MeshStandardMaterial({ color: spec.rim, metalness: spec.metal, roughness: spec.rough, emissive: spec.glow, emissiveIntensity: tier >= 5 ? 0.32 : 0.14 });
      const body = new THREE.Mesh(bodyGeo, this.crestBodyMat);
      body.castShadow = true;
      this.crestGroup.add(body);

      const faceGeo = new THREE.ShapeGeometry(makeCrestShapeByTier(tier, 0.87), 24);
      normalizeFaceUVs(faceGeo);
      const { colorTex, bumpTex } = createCrestTextures(item, region, 1024);
      this.crestTextures.push(colorTex, bumpTex);
      const faceMat = new THREE.MeshStandardMaterial({ map: colorTex, bumpMap: bumpTex, bumpScale: 0.055, metalness: tier >= 4 ? 0.48 : 0.28, roughness: 0.34 });
      const front = new THREE.Mesh(faceGeo, faceMat); front.position.z = 0.315; this.crestGroup.add(front);
      const back = new THREE.Mesh(faceGeo.clone(), faceMat); back.rotation.y = Math.PI; back.position.z = -0.315; this.crestGroup.add(back);

      if (tier === 0) {
        const barMat = new THREE.MeshStandardMaterial({ color: 0xe5edf5, metalness: 0.9, roughness: 0.22 });
        const s1 = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.24, 0.09), barMat); s1.position.set(0, -0.02, 0.36); this.crestGroup.add(s1);
        const s2 = s1.clone(); s2.position.z = -0.36; this.crestGroup.add(s2);
        const arc = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.032, 8, 28, Math.PI), barMat); arc.position.set(0, 1.32, 0); this.crestGroup.add(arc);
        const helm = this._buildTopMonument('military', 0, spec); helm.position.set(0, 1.72, 0); this.crestGroup.add(helm);
      } else {
        const mon = this._buildTopMonument(tm.model || 'saber_star', tier, spec);
        mon.position.set(0, tier >= 5 ? 1.82 : 1.72, 0);
        this.crestGroup.add(mon);
        if (tier >= 3) {
          const wMat = new THREE.MeshStandardMaterial({ color: spec.rim, metalness: 0.92, roughness: 0.2, emissive: spec.glow, emissiveIntensity: 0.3 });
          [-1, 1].forEach((side) => {
            const wg = new THREE.Group();
            wg.position.set(side * (tier >= 5 ? 1.42 : 1.28), 0.45, -0.14);
            for (let f = 0; f < (tier >= 5 ? 4 : 3); f++) {
              const fe = new THREE.Mesh(new THREE.BoxGeometry(0.76 - f * 0.14, 0.14, 0.12), wMat);
              fe.position.set(side * (0.28 - f * 0.06), f * -0.22 + 0.2, -f * 0.04);
              fe.rotation.z = side * (0.38 - f * 0.12);
              wg.add(fe);
            }
            this.crestGroup.add(wg);
          });
          const r1 = new THREE.Mesh(new THREE.TorusGeometry(1.76, 0.042, 12, 64), new THREE.MeshStandardMaterial({ color: spec.rim, metalness: 0.94, roughness: 0.22, emissive: spec.glow, emissiveIntensity: 0.42 }));
          r1.position.z = -0.34;
          this.crestGroup.add(r1);
          this.decorRings.push({ mesh: r1, rx: 0, ry: 0, rz: 0.35 });
        }
        if (tier >= 4) {
          const r2 = new THREE.Mesh(new THREE.TorusGeometry(1.98, 0.032, 10, 64), new THREE.MeshStandardMaterial({ color: tier >= 5 ? 0xfde047 : 0xc084fc, metalness: 0.94, roughness: 0.18, emissive: tier >= 5 ? 0xf59e0b : 0x7e22ce, emissiveIntensity: 0.55 }));
          r2.position.z = -0.44;
          this.crestGroup.add(r2);
          this.decorRings.push({ mesh: r2, rx: 0, ry: 0, rz: -0.26 });
        }
        if (tier >= 6) {
          const cGeo = new THREE.OctahedronGeometry(tier >= 7 ? 0.19 : 0.16, 0);
          const cCount = tier >= 7 ? 8 : 6;
          for (let i = 0; i < cCount; i++) {
            const cMat = new THREE.MeshStandardMaterial({
              color: tier >= 7 && i % 2 === 0 ? 0x7dd3fc : 0xfde047,
              emissive: tier >= 7 && i % 2 === 0 ? 0x0284c7 : 0xf43f5e,
              emissiveIntensity: 0.9,
              metalness: 0.88,
              roughness: 0.08
            });
            const c = new THREE.Mesh(cGeo, cMat);
            this.crestGroup.add(c);
            this.orbitCrystals.push({ mesh: c, angle: (i / cCount) * Math.PI * 2, radius: tier >= 7 ? 2.26 : 2.02 });
          }
        }
        if (tier >= 7) {
          const r3 = new THREE.Mesh(
            new THREE.TorusGeometry(2.26, 0.042, 12, 64),
            new THREE.MeshStandardMaterial({ color: 0x7dd3fc, metalness: 0.96, roughness: 0.12, emissive: 0xfde047, emissiveIntensity: 0.65 })
          );
          r3.position.z = -0.5;
          this.crestGroup.add(r3);
          this.decorRings.push({ mesh: r3, rx: 0.3, ry: 0, rz: 0.52 });
        }
      }

      const starCount = Math.min(8, promo);
      if (starCount > 0) {
        const sGeo = new THREE.OctahedronGeometry(0.17, 0);
        const sMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 0.9, metalness: 0.96, roughness: 0.1 });
        for (let i = 0; i < starCount; i++) {
          const s = new THREE.Mesh(sGeo, sMat);
          this.crestGroup.add(s);
          this.orbitStars.push({ mesh: s, angle: (i / starCount) * Math.PI * 2, radius: 1.55 + (i % 2) * 0.25 });
        }
      }

      if (this.pedestalGlowMat) {
        this.pedestalGlowMat.color.setHex(spec.glow);
        this.pedestalGlowMat.opacity = tier >= 5 ? 0.48 : 0.28;
      }
    }

    // ==================== 외부 상태 API ====================
    setGoldenHammer(active) {
      if (this.goldenHammer === !!active) return;
      this.goldenHammer = !!active;
      if (!this.hammerHeadMat) return;
      if (this.goldenHammer) {
        this.hammerHeadMat.color.setHex(0xffd54a);
        this.hammerHeadMat.metalness = 0.95;
        this.hammerHeadMat.roughness = 0.15;
        this.hammerHeadMat.emissive.setHex(0xf59e0b);
        this.hammerHeadMat.emissiveIntensity = 0.35;
        this.hammerRuneMat.opacity = 0.95;
      } else {
        this.hammerHeadMat.color.setHex(0x4b5563);
        this.hammerHeadMat.metalness = 0.8;
        this.hammerHeadMat.roughness = 0.4;
        this.hammerHeadMat.emissive.setHex(0x000000);
        this.hammerHeadMat.emissiveIntensity = 0;
        this.hammerRuneMat.opacity = 0;
      }
      this._publishStatus(this.enabled);
    }

    setFever(active) {
      this.feverActive = !!active;
      if (this.emberMat) {
        this.emberMat.color.setHex(this.feverActive ? 0xfde047 : 0xffb347);
        this.emberMat.size = this.feverActive ? 0.25 : 0.18;
      }
      this._publishStatus(this.enabled);
    }

    setInsuranceArmed(active) {
      const next = !!active;
      if (this.insuranceArmed === next) return;
      this.insuranceArmed = next;
      this._publishStatus(this.enabled);
    }

    _drawExitSign(unlocked, vaultVal, targetVal) {
      if (!this.exitSignCanvas || !this.exitSignTex) return;
      const ctx = this.exitSignCanvas.getContext('2d');
      ctx.clearRect(0, 0, 512, 128);
      roundRect(ctx, 8, 8, 496, 112, 22);
      ctx.fillStyle = unlocked ? 'rgba(120, 53, 15, 0.94)' : 'rgba(15, 23, 42, 0.92)';
      ctx.fill();
      ctx.lineWidth = 6;
      ctx.strokeStyle = unlocked ? '#fde047' : '#64748b';
      ctx.stroke();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '900 32px "Pretendard","Malgun Gothic",sans-serif';
      ctx.fillStyle = unlocked ? '#fef08a' : '#e2e8f0';
      ctx.fillText(unlocked ? '🏆 EXIT · 노벨상 시상식장' : 'EXIT · 뒤편 출입문 (잠김)', 256, 48);
      ctx.font = '700 22px "Pretendard","Malgun Gothic",sans-serif';
      ctx.fillStyle = unlocked ? '#ffffff' : '#94a3b8';
      ctx.fillText(
        unlocked
          ? '[E / 클릭] 황금문으로 나가기!'
          : `진열장 ${Math.round(vaultVal).toLocaleString('ko-KR')} / ${Math.round(targetVal).toLocaleString('ko-KR')} 코인`,
        256,
        88
      );
      this.exitSignTex.needsUpdate = true;
    }

    setNobelDoorUnlocked(unlocked, vaultVal = 0, targetVal = 1000000) {
      const next = !!unlocked;
      const key = `${next}:${Math.round(vaultVal)}:${Math.round(targetVal)}`;
      if (this._lastExitKey === key) return;
      this._lastExitKey = key;
      this.nobelDoorUnlocked = next;
      this._drawExitSign(next, vaultVal, targetVal);
      this._publishStatus(this.enabled);
    }

    playClockworkFX() {
      if (!this.enabled) return;
      this.evolveSpin = 1.0;
      this.pillarColor = 0xfde047;
      this.pillarFlash = 1.0;
      this.shakeTime = 0.28;
      this.shakeIntensity = 0.1;
      this._spawnShockwave(0xfde047, 1.55);
      this._spawnLogoImpactRing(0xfef08a, 1.45);
      this._spawnSparks(90, 0xfde047, 1.45);
      this.spawnFloatingText('🕰️ 시간 역행 100% 복원!', '#fde047');
    }

    setBossState(phaseId, mood = 'normal') {
      const prevMood = this.bossMood;
      this.bossPhase = Math.max(1, Math.min(5, phaseId || 1));
      this.bossMood = mood || 'normal';
      if ((mood === 'angry' || mood === 'furious') && prevMood !== mood) {
        this.motherAngryShake = 0.6;
      }
      const pColors = [0xd98a5b, 0x8ea4c8, 0xd48b48, 0xd94848, 0xb81d48];
      const coatColors = [0x8f6644, 0x1e3a5f, 0x881337, 0x450a0a, 0x2e0414];
      const scales = [1.0, 1.02, 1.06, 1.11, 1.16];
      if (this.motherLight) this.motherLight.color.setHex(pColors[this.bossPhase - 1]);
      if (this.mCoatMat) this.mCoatMat.color.setHex(coatColors[this.bossPhase - 1]);
      if (this.motherRoot) {
        const s = scales[this.bossPhase - 1];
        this.motherRoot.scale.set(s, s, s);
      }
      if (this.mPhaseGroups) {
        for (let p = 1; p <= 5; p++) {
          if (this.mPhaseGroups[p]) this.mPhaseGroups[p].visible = (p === this.bossPhase);
          if (this.mHairGroups && this.mHairGroups[p]) this.mHairGroups[p].visible = (p === this.bossPhase);
          if (this.mPropGroups && this.mPropGroups[p]) this.mPropGroups[p].visible = (p === this.bossPhase);
        }
      }

      const angry = mood === 'angry' || mood === 'furious' || this.bossPhase >= 4;
      const happy = mood === 'happy' || mood === 'clear' || mood === 'ready';
      if (this.mLensMat) {
        if (this.bossPhase >= 3 || angry) {
          this.mLensMat.opacity = 0.88;
          this.mLensMat.emissive.setHex(this.bossPhase >= 5 ? 0xfb7185 : 0xffffff);
          this.mLensMat.emissiveIntensity = 0.78;
        } else {
          this.mLensMat.opacity = 0.36;
          this.mLensMat.emissiveIntensity = 0.08;
        }
      }
      if (this.mEyeMat) this.mEyeMat.color.setHex(this.bossPhase >= 5 || mood === 'furious' ? 0xef4444 : 0x0f172a);
      if (this.mBrowL && this.mBrowR) {
        this.mBrowL.rotation.z = angry ? -0.34 : happy ? 0.14 : 0.02;
        this.mBrowR.rotation.z = -this.mBrowL.rotation.z;
      }
      if (this.mMouth) {
        this.mMouth.rotation.z = angry ? 0 : Math.PI;
        this.mMouth.position.y = angry ? -0.28 : -0.22;
      }
      if (this.scene) {
        const bgColors = [0x030305, 0x040306, 0x060305, 0x080204, 0x0b0103];
        this.scene.background.setHex(bgColors[this.bossPhase - 1]);
        this.scene.fog.color.setHex(bgColors[this.bossPhase - 1]);
      }
      this._publishStatus(this.enabled);
    }

    setQuotaDisplay(day, demand) {
      if (!this.quotaCanvas || !this.quotaTex) return;
      const c = this.quotaCanvas;
      const ctx = c.getContext('2d');
      const g = ctx.createLinearGradient(0, 0, 0, 192);
      g.addColorStop(0, '#1e1022');
      g.addColorStop(1, '#0d060f');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 512, 192);
      ctx.strokeStyle = this.bossPhase >= 4 ? '#f43f5e' : '#fbbf24';
      ctx.lineWidth = 8;
      ctx.strokeRect(10, 10, 492, 172);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#fda4af';
      ctx.font = '800 32px "Pretendard","Malgun Gothic",sans-serif';
      ctx.fillText(`DAY ${day} · 오늘의 최소 요구 가치`, 256, 62);
      ctx.fillStyle = '#fde047';
      ctx.font = '900 56px "Pretendard","Malgun Gothic",sans-serif';
      ctx.fillText(`${Math.round(demand).toLocaleString('ko-KR')} 코인`, 256, 128);
      this.quotaTex.needsUpdate = true;
    }

    spawnFloatingText(text, colorHex = '#fde047') {
      if (!this.scene) return;
      const c = document.createElement('canvas');
      c.width = 512; c.height = 128;
      const ctx = c.getContext('2d');
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '900 54px "Pretendard","Malgun Gothic",sans-serif';
      ctx.lineWidth = 10;
      ctx.strokeStyle = 'rgba(0,0,0,0.85)';
      ctx.strokeText(text, 256, 64);
      ctx.fillStyle = colorHex;
      ctx.fillText(text, 256, 64);
      const tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
      const sp = new THREE.Sprite(mat);
      sp.position.set((Math.random() - 0.5) * 0.45, 3.25, -0.75);
      sp.scale.set(2.8, 0.7, 1);
      sp.renderOrder = 20;
      this.scene.add(sp);
      this.floatingTexts.push({ sprite: sp, tex, mat, life: 1.35, maxLife: 1.35 });
    }

    ringBell() {
      this.bellRingT = 0.65;
    }

    setPreviewItem(item, region) {
      this.previewMode = true;
      this.teleportToStation('anvil');
      this.setItem(item, region, true);
    }

    clearPreview(activeItem, activeRegion) {
      this.previewMode = false;
      this.setItem(activeItem, activeRegion, false);
    }

    teleportToStation(id) {
      const st = STATIONS.find((s) => s.id === id);
      if (!st) return false;
      this.targetTeleport = { x: st.tp.x, z: st.tp.z, yaw: st.tp.yaw, pitch: st.tp.pitch };
      return true;
    }

    togglePointerLock() {
      if (!this.canvas) return;
      try {
        if (document.pointerLockElement === this.canvas) {
          document.exitPointerLock();
        } else if (this.canvas.requestPointerLock) {
          this.canvas.requestPointerLock();
        }
      } catch (e) {}
    }

    // ==================== 타격 VFX (망치가 로고 정면을 직접 강타! + 55ms 히트스탑 + 이중 스파크) ====================
    playStrike(result, cooldownMs = 1100, onImpact = null) {
      if (!this.enabled) {
        if (typeof onImpact === 'function') onImpact();
        return;
      }
      const outcome = (result && result.outcome) || 'success';
      const evolved = !!(result && result.evolved && outcome !== 'break');
      const insuranceUsed = !!(result && result.insuranceUsed);

      // 카메라 로컬 공간에서 3D 로고 정면 중앙 좌표를 계산해 망치가 실제로 로고를 때리도록 조준!
      this.camera.updateMatrixWorld();
      const logoLocal = this.camera.worldToLocal(new THREE.Vector3(0, 2.48, -0.56));
      const depth = Math.max(0.5, -logoLocal.z);
      const scaleToReach = 1.26 / depth;
      const strikeTarget = {
        x: Math.max(-0.22, Math.min(0.22, logoLocal.x * scaleToReach)),
        y: Math.max(-0.18, Math.min(0.18, logoLocal.y * scaleToReach)),
        z: -1.26
      };

      this.strikeAnim = {
        t: 0,
        dur: Math.max(0.32, cooldownMs / 1000),
        hitFired: false,
        outcome,
        evolved,
        insuranceUsed,
        strikeTarget,
        onImpact
      };
    }

    _spawnLogoImpactRing(colorHex, boost = 1) {
      const mat = new THREE.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 0.96,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide
      });
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.24, 0.42, 40), mat);
      ring.position.set(0, 2.48, -0.50); // 수직 정면 충격파 링!
      this.scene.add(ring);
      this.shockwaves.push({ mesh: ring, life: 0.42, maxLife: 0.42, maxScale: 3.1 * boost });
    }

    _triggerImpactFX(outcome, evolved, insuranceUsed, strikeTarget = null) {
      // 55ms 히트스탑 + 로고 정면 백열 플래시 + 강한 로고 찌그러짐·반동 흔들림
      this.hitStopTimer = 0.055;
      this.impactFlashLife = 0.095;
      if (this.impactFlashSphere) {
        this.impactFlashSphere.position.set(0, 2.48, -0.52);
        this.impactFlashSphere.scale.set(0.85, 0.85, 0.85);
      }

      const r = this.crestHitRecoil;
      r.vz = -5.4;
      r.vsy = -2.9;
      r.vrx = 7.4;
      r.vrz = (Math.random() > 0.5 ? 1 : -1) * 6.0;
      r.flash = 1.0;

      // 1인칭 망치 머리 타격 지점에서 화면 쪽으로 팡! 휘날리는 스파크 버스트
      const sparkColor = outcome === 'greatSuccess' ? 0xfde047
        : outcome === 'break' ? 0xef4444
        : outcome === 'fail' ? 0xfb923c
        : outcome === 'keep' && insuranceUsed ? 0x38bdf8
        : 0xffd166;
      this._spawnCameraHammerSparks(outcome === 'greatSuccess' || outcome === 'break' ? 46 : 34, sparkColor, strikeTarget);
      this._spawnLogoImpactRing(outcome === 'break' ? 0xfca5a5 : sparkColor, outcome === 'greatSuccess' || outcome === 'break' ? 1.3 : 1.0);

      if (outcome === 'greatSuccess') {
        this._spawnSparks(125, 0xfde047, 1.6);
        this._spawnShockwave(0xfacc15, 1.35);
        this.spawnFloatingText('✨ +2 대성공!', '#fde047');
        this.pillarColor = 0xfde047;
        this.pillarFlash = 1.0;
        this.shakeTime = 0.36;
        this.shakeIntensity = 0.16;
        this.impactLight.color.setHex(0xfde047);
        this.impactLight.intensity = 10.5;
      } else if (outcome === 'success') {
        this._spawnSparks(82, 0xffd166, 1.25);
        this._spawnShockwave(0x4ade80, 1.0);
        this.spawnFloatingText('🔨 +1 강화 성공!', '#4ade80');
        this.shakeTime = 0.2;
        this.shakeIntensity = 0.095;
        this.impactLight.color.setHex(0xfff3b0);
        this.impactLight.intensity = 7.5;
      } else if (outcome === 'keep') {
        if (insuranceUsed) {
          this.shieldFlash = 1.0;
          this._spawnSparks(58, 0x38bdf8, 1.1);
          this._spawnShockwave(0x38bdf8, 1.2);
          this.spawnFloatingText('🛡️ 보험 방어!', '#38bdf8');
          this.impactLight.color.setHex(0x38bdf8);
          this.impactLight.intensity = 7.8;
        } else {
          this._spawnSparks(44, 0xe2e8f0, 0.9);
          this.spawnFloatingText('➖ 유지', '#cbd5e1');
          this.impactLight.color.setHex(0xcbd5e1);
          this.impactLight.intensity = 4.2;
        }
        this.shakeTime = 0.13;
        this.shakeIntensity = 0.055;
      } else if (outcome === 'fail') {
        this._spawnSparks(58, 0xfb923c, 1.05);
        this._spawnShockwave(0xf97316, 0.88);
        this.spawnFloatingText('📉 -1 실패…', '#fb923c');
        this.shakeTime = 0.26;
        this.shakeIntensity = 0.125;
        this.impactLight.color.setHex(0xfb923c);
        this.impactLight.intensity = 5.5;
      } else if (outcome === 'break') {
        this._spawnSparks(135, 0xef4444, 1.65);
        this._spawnShockwave(0xef4444, 1.5);
        this._spawnShatterShards(34);
        this.spawnFloatingText('💥 와장창! 파손!', '#f87171');
        this.isBrokenHidden = true;
        this.brokenHideTimer = 0.68;
        this.crestGroup.visible = false;
        this.shakeTime = 0.52;
        this.shakeIntensity = 0.23;
        this.impactLight.color.setHex(0xef4444);
        this.impactLight.intensity = 12.0;
      }
      if (evolved) {
        this.evolveSpin = 1.0;
        this.pillarColor = 0xc084fc;
        this.pillarFlash = Math.max(this.pillarFlash, 1.0);
        this._spawnSparks(75, 0xc084fc, 1.35);
        this.spawnFloatingText('🎓 대학 진화!', '#e9d5ff');
      }
    }

    _spawnCameraHammerSparks(count, colorHex, strikeTarget = null) {
      if (!this.camera) return;
      const sx = strikeTarget ? strikeTarget.x : 0.02;
      const sy = strikeTarget ? strikeTarget.y : -0.02;
      const geo = new THREE.BoxGeometry(0.012, 0.012, 0.095);
      for (let i = 0; i < count; i++) {
        const mat = new THREE.MeshBasicMaterial({
          color: Math.random() > 0.35 ? 0xffffff : colorHex,
          transparent: true,
          opacity: 1,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        });
        const m = new THREE.Mesh(geo, mat);
        m.position.set(sx + (Math.random() - 0.5) * 0.14, sy + (Math.random() - 0.5) * 0.12, -0.98);
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.4 + Math.random() * 2.9;
        this.camera.add(m);
        this.hammerSparks.push({
          mesh: m,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed + 0.6,
          vz: 0.72 + Math.random() * 1.45,
          life: 0.34 + Math.random() * 0.22,
          maxLife: 0.56
        });
      }
    }

    _spawnSparks(count, colorHex, power = 1) {
      const geo = new THREE.BoxGeometry(0.036, 0.036, 0.26);
      for (let i = 0; i < count; i++) {
        const mat = new THREE.MeshBasicMaterial({ color: Math.random() > 0.32 ? colorHex : 0xffffff, transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false });
        const m = new THREE.Mesh(geo, mat);
        // 로고 정면 타격 지점에서 사방으로 폭발!
        m.position.set((Math.random() - 0.5) * 0.26, 2.48 + (Math.random() - 0.5) * 0.22, -0.52 + (Math.random() - 0.5) * 0.18);
        const a = Math.random() * Math.PI * 2, sp = (2.6 + Math.random() * 5.6) * power;
        const vx = Math.cos(a) * sp, vy = (2.0 + Math.random() * 4.5) * power, vz = Math.sin(a) * sp;
        m.lookAt(m.position.x + vx, m.position.y + vy, m.position.z + vz);
        this.scene.add(m);
        this.sparks.push({ mesh: m, vx, vy, vz, life: 0.58 + Math.random() * 0.48, maxLife: 1.06 });
      }
    }

    _spawnShockwave(colorHex, boost = 1) {
      const mat = new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.35, 0.55, 40), mat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(0, 1.56, -0.9);
      this.scene.add(ring);
      this.shockwaves.push({ mesh: ring, life: 0.5, maxLife: 0.5, maxScale: 3.6 * boost });
    }

    _spawnShatterShards(count = 34) {
      const spec = TIER_MATERIALS[this.currentTier] || TIER_MATERIALS[1];
      for (let i = 0; i < count; i++) {
        const isGlass = i % 2 === 0;
        const geo = isGlass
          ? new THREE.OctahedronGeometry(0.11 + Math.random() * 0.14, 0)
          : new THREE.TetrahedronGeometry(0.13 + Math.random() * 0.15, 0);
        const mat = isGlass
          ? new THREE.MeshStandardMaterial({
              color: Math.random() > 0.4 ? 0xe0f2fe : 0xfecaca,
              transparent: true,
              opacity: 0.84,
              metalness: 0.35,
              roughness: 0.05,
              emissive: 0xffffff,
              emissiveIntensity: 0.35
            })
          : new THREE.MeshStandardMaterial({
              color: spec.rim,
              metalness: 0.88,
              roughness: 0.28,
              emissive: 0x7f1d1d,
              emissiveIntensity: 0.45
            });
        const m = new THREE.Mesh(geo, mat);
        if (isGlass) m.scale.set(1.3, 0.32, 0.9);
        m.position.set((Math.random() - 0.5) * 0.85, 2.48 + (Math.random() - 0.5) * 0.65, -0.68 + (Math.random() - 0.5) * 0.28);
        const a = Math.random() * Math.PI * 2, sp = 2.4 + Math.random() * 4.4;
        this.scene.add(m);
        this.shards.push({
          mesh: m,
          vx: Math.cos(a) * sp,
          vy: 1.9 + Math.random() * 3.6,
          vz: Math.sin(a) * sp + 1.2,
          rx: (Math.random() - 0.5) * 14,
          ry: (Math.random() - 0.5) * 14,
          life: 1.45
        });
      }
    }

    // ==================== 이벤트 바인딩 ====================
    _bindEvents() {
      window.addEventListener('resize', () => this.resize());

      document.addEventListener('pointerlockchange', () => {
        this.pointerLocked = document.pointerLockElement === this.canvas;
      });

      window.addEventListener('keydown', (e) => {
        if (this.inputLocked) return;
        const tag = (document.activeElement && document.activeElement.tagName) || '';
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        this.keys[e.code] = true;
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
          e.preventDefault();
        }
      });

      window.addEventListener('keyup', (e) => {
        this.keys[e.code] = false;
      });

      window.addEventListener('blur', () => {
        this.keys = {};
      });

      window.addEventListener('pointermove', (e) => {
        if (this.inputLocked) return;
        if (this.pointerLocked) {
          this.player.yaw -= e.movementX * 0.0026;
          this.player.pitch = Math.max(-0.82, Math.min(0.7, this.player.pitch - e.movementY * 0.0024));
          this.targetTeleport = null;
          return;
        }
        if (this.dragActive) {
          const dx = e.clientX - this.dragLastX;
          const dy = e.clientY - this.dragLastY;
          if (Math.abs(dx) + Math.abs(dy) > 3) this.dragMoved = true;
          this.player.yaw -= dx * 0.0046;
          this.player.pitch = Math.max(-0.82, Math.min(0.7, this.player.pitch - dy * 0.004));
          this.dragLastX = e.clientX;
          this.dragLastY = e.clientY;
          this.targetTeleport = null;
        }
      });

      this.canvas.addEventListener('pointerdown', (e) => {
        if (this.inputLocked) return;
        this.dragActive = true;
        this.dragMoved = false;
        this.dragLastX = e.clientX;
        this.dragLastY = e.clientY;
      });

      window.addEventListener('pointerup', (e) => {
        if (!this.dragActive) return;
        const wasClick = !this.dragMoved && (e.target === this.canvas || this.pointerLocked);
        this.dragActive = false;
        if (wasClick && !this.inputLocked && typeof this.onInteract === 'function' && this.nearbyStation) {
          this.onInteract(this.nearbyStation);
        }
      });
    }

    resize() {
      if (!this.renderer || !this.canvas) return;
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      this.renderer.setSize(w, h, false);
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      if (window.__FORGE_3D_STATUS__) {
        window.__FORGE_3D_STATUS__.width = w;
        window.__FORGE_3D_STATUS__.height = h;
      }
    }

    _updateMovement(dt) {
      if (this.inputLocked) return;

      // 빠른 이동(1~5) 부드러운 보간 (즉각 반응하도록 속도 상향)
      if (this.targetTeleport) {
        const tp = this.targetTeleport;
        const k = Math.min(1, dt * 9.0);
        this.player.x += (tp.x - this.player.x) * k;
        this.player.z += (tp.z - this.player.z) * k;
        // 최단 각도 보간
        let dYaw = tp.yaw - this.player.yaw;
        while (dYaw > Math.PI) dYaw -= Math.PI * 2;
        while (dYaw < -Math.PI) dYaw += Math.PI * 2;
        this.player.yaw += dYaw * k;
        this.player.pitch += (tp.pitch - this.player.pitch) * k;
        if (Math.hypot(tp.x - this.player.x, tp.z - this.player.z) < 0.04 && Math.abs(dYaw) < 0.03) {
          this.targetTeleport = null;
        }
      }

      // Q / E 키 시점 회전
      const turnSpeed = 1.9;
      if (this.keys['KeyQ']) { this.player.yaw += turnSpeed * dt; this.targetTeleport = null; }
      if (this.keys['KeyE'] && !this.nearbyStation) { /* E는 상호작용 우선 */ }

      // WASD / 방향키 이동
      let fwd = 0, strafe = 0;
      if (this.keys['KeyW'] || this.keys['ArrowUp']) fwd += 1;
      if (this.keys['KeyS'] || this.keys['ArrowDown']) fwd -= 1;
      if (this.keys['KeyD']) strafe += 1;
      if (this.keys['KeyA']) strafe -= 1;
      if (this.keys['ArrowRight']) { this.player.yaw -= turnSpeed * dt; this.targetTeleport = null; }
      if (this.keys['ArrowLeft']) { this.player.yaw += turnSpeed * dt; this.targetTeleport = null; }

      const moving = fwd !== 0 || strafe !== 0;
      if (moving) this.targetTeleport = null;

      const sinY = Math.sin(this.player.yaw);
      const cosY = Math.cos(this.player.yaw);
      const moveSpeed = 4.6;
      const len = moving ? Math.hypot(fwd, strafe) : 1;
      const targetVx = ((-sinY * fwd) + (cosY * strafe)) / len * moveSpeed;
      const targetVz = ((-cosY * fwd) + (-sinY * strafe)) / len * moveSpeed;

      this.player.vx += (targetVx - this.player.vx) * Math.min(1, dt * 11);
      this.player.vz += (targetVz - this.player.vz) * Math.min(1, dt * 11);

      let nx = this.player.x + this.player.vx * dt;
      let nz = this.player.z + this.player.vz * dt;

      // 벽 충돌 클램프
      nx = Math.max(ROOM_BOUNDS.minX, Math.min(ROOM_BOUNDS.maxX, nx));
      nz = Math.max(ROOM_BOUNDS.minZ, Math.min(ROOM_BOUNDS.maxZ, nz));

      // 스테이션 원형 충돌 밀어내기
      for (const s of STATIONS) {
        const dx = nx - s.x;
        const dz = nz - s.z;
        const d = Math.hypot(dx, dz);
        if (d < s.colR && d > 0.0001) {
          nx = s.x + (dx / d) * s.colR;
          nz = s.z + (dz / d) * s.colR;
        }
      }
      this.player.x = nx;
      this.player.z = nz;

      // 헤드바빙 & 발소리
      const spd = Math.hypot(this.player.vx, this.player.vz);
      if (spd > 0.35) {
        this.headBobT += dt * spd * 2.2;
        this.stepAccum += dt * spd;
        if (this.stepAccum >= 1.75) {
          this.stepAccum = 0;
          if (typeof this.onFootstep === 'function') this.onFootstep();
        }
      } else {
        this.stepAccum = 0.8;
      }

      // 가장 가까운 인터랙티브 스테이션 판정 (모루/카운터 간 겹침 방지를 위해 거리 보정)
      let best = null;
      let bestScore = Infinity;
      for (const s of STATIONS) {
        const d = Math.hypot(this.player.x - s.x, this.player.z - s.z);
        if (d <= s.radius) {
          // 비-모루 스테이션은 모루와 거리가 비슷할 때 우선 인식되도록 0.25m 가중
          const score = s.id === 'anvil' ? d : d - 0.25;
          if (score < bestScore) {
            best = s.id;
            bestScore = score;
          }
        }
      }
      const changed = best !== this.nearbyStation;
      this.nearbyStation = best;
      if (changed) this._publishStatus(this.enabled);
    }

    _applyCameraTransform(sx, sy) {
      const bobY = Math.sin(this.headBobT) * 0.045 * Math.min(1, Math.hypot(this.player.vx, this.player.vz) / 4.2);
      this.camera.position.set(this.player.x + sx, EYE_Y + bobY + sy, this.player.z);
      this.camera.rotation.order = 'YXZ';
      this.camera.rotation.y = this.player.yaw;
      this.camera.rotation.x = this.player.pitch;
      this.camera.rotation.z = 0;
    }

    // ==================== 메인 렌더 루프 ====================
    _loop() {
      if (this.disposed) return;
      requestAnimationFrame(() => this._loop());

      const dt = Math.min(0.05, this.clock.getDelta());
      this.elapsed += dt;

      this._updateMovement(dt);

      // 화로 & 불꽃
      const feverMult = this.feverActive ? 1.8 : 1.0;
      const flicker = Math.sin(this.elapsed * 9.5) * 0.35 + Math.cos(this.elapsed * 15.2) * 0.25;
      this.furnaceLight.color.setHex(this.feverActive ? 0xffc107 : this.bossPhase >= 4 ? 0xf43f5e : 0xff6b1a);
      this.furnaceLight.intensity = (4.2 + this.bossPhase * 0.3 + flicker) * feverMult;
      this.flames.forEach((f) => {
        const sy = (1.75 + Math.abs(Math.sin(this.elapsed * f.speed * feverMult + f.phase)) * 0.72) * (this.feverActive ? 1.25 : 1.0);
        const sx = 1.15 + Math.sin(this.elapsed * (f.speed * 0.8) + f.phase) * 0.16;
        f.mesh.scale.set(sx, sy, 1);
        f.mesh.position.y = f.baseY + (sy - 1.85) * 0.28;
      });
      this.anvilMat.emissive.setHex(this.feverActive ? 0xf97316 : 0xbe123c);
      this.anvilMat.emissiveIntensity += ((this.feverActive ? 0.55 : 0) - this.anvilMat.emissiveIntensity) * Math.min(1, dt * 4);

      // 불티 상승
      const ep = this.embers.geometry.attributes.position;
      for (let i = 0; i < this.emberSpeeds.length; i++) {
        const sp = this.emberSpeeds[i];
        let y = ep.getY(i) + sp.vy * dt * (this.feverActive ? 2.6 : 1.0);
        if (y > 5.8) { y = 0.2; ep.setX(i, (Math.random() - 0.5) * 10.2); }
        ep.setY(i, y);
      }
      ep.needsUpdate = true;

      if (this.motherRoot) {
        const nod = (this.bossMood === 'happy' || this.bossMood === 'clear') ? Math.sin(this.elapsed * 6) * 0.06 : Math.sin(this.elapsed * 2) * 0.025;
        this.motherRoot.position.y = 2.02 + nod;
        if (this.motherAngryShake > 0) {
          this.motherAngryShake = Math.max(0, this.motherAngryShake - dt);
          this.motherRoot.position.x = (Math.random() - 0.5) * 0.1;
        } else {
          this.motherRoot.position.x = 0;
        }
        if (this.mCrown && this.mCrown.visible) this.mCrown.rotation.y += dt * 1.2;
      }
      if (this.mPhaseAuraRings) {
        this.mPhaseAuraRings.forEach((ar) => { ar.mesh.rotation.z += ar.speed * dt; });
      }
      if (this.mBossOrbs) {
        this.mBossOrbs.forEach((bo) => {
          bo.angle += dt * 2.1;
          bo.mesh.position.set(Math.cos(bo.angle) * 1.15, 0.25 + Math.sin(bo.angle * 2) * 0.22, Math.sin(bo.angle) * 0.45);
        });
      }
      if (this.scaleBeam) {
        this.scaleBeam.rotation.z = Math.sin(this.elapsed * 1.8) * 0.08;
      }
      if (this.bellRingT > 0 && this.bellMesh) {
        this.bellRingT = Math.max(0, this.bellRingT - dt);
        this.bellMesh.position.y = 1.31 + Math.abs(Math.sin(this.bellRingT * 36)) * 0.04;
      }
      // 횃불/샹들리에 화염 스프라이트, 풀무 호흡, 스팀펑크 기어, 은은한 바닥 비콘 링 애니메이션
      this.torchFlames.forEach((tf) => {
        const sy = 0.56 + Math.abs(Math.sin(this.elapsed * 7.5 + tf.phase)) * 0.24;
        tf.mesh.scale.set(0.42 + Math.sin(this.elapsed * 6.0 + tf.phase) * 0.05, sy, 1);
        tf.mesh.position.y = tf.baseY + (sy - 0.62) * 0.12;
      });
      if (this.bellowsMesh) {
        const squeeze = Math.sin(this.elapsed * (this.feverActive ? 5.2 : 1.9));
        this.bellowsMesh.position.y = 0.22 + squeeze * 0.06;
        if (this.bellowsRings) {
          this.bellowsRings.forEach((pr, idx) => {
            pr.scale.y = 0.85 + squeeze * 0.22;
            pr.position.y = -0.15 + idx * (0.1 + squeeze * 0.015);
          });
        }
      }
      if (this.steamPuffs) {
        this.steamPuffs.forEach((st) => {
          const p = (this.elapsed * st.speed + st.phase) % 1;
          st.sprite.position.y = st.baseY + p * 1.15;
          st.sprite.material.opacity = Math.sin(p * Math.PI) * 0.22;
          const sc = 0.45 + p * 0.55;
          st.sprite.scale.set(sc, sc * 0.9, 1);
        });
      }
      if (this.smokePuffs) {
        this.smokePuffs.forEach((sm) => {
          const p = (this.elapsed * sm.speed + sm.phase) % 1;
          sm.sprite.position.y = sm.baseY + p * 2.2;
          sm.sprite.position.x = sm.baseX + Math.sin(this.elapsed * 0.9 + sm.phase) * 0.22;
          sm.sprite.material.opacity = Math.sin(p * Math.PI) * 0.26;
        });
      }
      if (this.codexGlobe) {
        this.codexGlobe.rotation.y += dt * 0.45;
      }
      this.shopGears.forEach((g) => {
        g.mesh.rotation[g.axis] += g.speed * dt;
      });
      this.beaconRings.forEach((b) => {
        const p = 0.94 + Math.sin(this.elapsed * 2.2 + b.phase) * 0.06;
        b.mesh.scale.set(p, p, 1);
        b.mat.opacity = 0.08 + Math.sin(this.elapsed * 2.2 + b.phase) * 0.04;
      });
      // 3D 떠오르는 결과 팝업
      for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
        const ft = this.floatingTexts[i];
        ft.life -= dt;
        ft.sprite.position.y += dt * 1.1;
        ft.mat.opacity = Math.max(0, ft.life / ft.maxLife);
        if (ft.life <= 0) {
          this.scene.remove(ft.sprite);
          ft.tex.dispose();
          ft.mat.dispose();
          this.floatingTexts.splice(i, 1);
        }
      }
      // 어머니 양팔 분노/인사 움직임
      if (this.mArmL && this.mArmR) {
        const slam = this.motherAngryShake > 0 ? Math.sin(this.elapsed * 28) * 0.35 : Math.sin(this.elapsed * 2.0) * 0.06;
        this.mArmL.rotation.x = -0.55 + slam;
        this.mArmR.rotation.x = -0.55 - slam;
      }

      if (this.shopCrystal) { this.shopCrystal.rotation.y += dt * 1.2; this.shopCrystal.position.y = 2.0 + Math.sin(this.elapsed * 2.2) * 0.08; }
      if (this.codexBook) { this.codexBook.rotation.y += dt * 0.65; this.codexBook.position.y = 1.98 + Math.sin(this.elapsed * 1.9) * 0.07; }

      // 모루 위 문장 애니메이션
      if (this.isBrokenHidden) {
        this.brokenHideTimer -= dt;
        if (this.brokenHideTimer <= 0) {
          this.isBrokenHidden = false;
          this.crestGroup.visible = true;
          if (this.pendingItemUpdate) {
            this._rebuildCrest(this.pendingItemUpdate.item, this.pendingItemUpdate.region);
            this.pendingItemUpdate = null;
          }
          this.respawnDrop = 1.0;
        }
      }
      let dropOff = 0;
      if (this.respawnDrop > 0) { this.respawnDrop = Math.max(0, this.respawnDrop - dt * 2.5); dropOff = Math.pow(this.respawnDrop, 2) * 3.0; }
      let spinBonus = 0;
      if (this.evolveSpin > 0) { this.evolveSpin = Math.max(0, this.evolveSpin - dt * 1.35); spinBonus = (1 - this.evolveSpin) * Math.PI * 4; }

      // 로고(3D 문장) 타격 리코일·감쇠 스프링 흔들림 물리
      const rc = this.crestHitRecoil;
      const damp = Math.exp(-8.5 * dt);
      rc.vz += (-rc.z * 165) * dt; rc.vz *= damp; rc.z += rc.vz * dt;
      rc.vsy += ((1 - rc.scaleY) * 190) * dt; rc.vsy *= damp; rc.scaleY += rc.vsy * dt;
      rc.vrx += (-rc.rotX * 145) * dt; rc.vrx *= damp; rc.rotX += rc.vrx * dt;
      rc.vrz += (-rc.rotZ * 135) * dt; rc.vrz *= damp; rc.rotZ += rc.vrz * dt;
      const clampedSY = Math.max(0.76, Math.min(1.22, rc.scaleY));
      const invSX = 1 / Math.sqrt(clampedSY);

      this.crestRoot.position.y = 2.48 + Math.sin(this.elapsed * 1.8) * 0.065 + dropOff;
      this.crestRoot.position.z = -0.9 + rc.z * 0.14;
      this.crestRoot.scale.set(0.55 * invSX, 0.55 * clampedSY, 0.55);
      this.crestGroup.rotation.x = rc.rotX * 0.08;
      this.crestGroup.rotation.y = Math.sin(this.elapsed * 0.85) * 0.36 + spinBonus;
      this.crestGroup.rotation.z = rc.rotZ * 0.075;
      if (rc.flash > 0) {
        rc.flash = Math.max(0, rc.flash - dt * 4.5);
        if (this.crestBodyMat) {
          this.crestBodyMat.emissiveIntensity = (this.currentTier >= 5 ? 0.32 : 0.14) + rc.flash * 1.1;
        }
      }

      this.decorRings.forEach((d) => { d.mesh.rotation.x += d.rx * dt; d.mesh.rotation.y += d.ry * dt; d.mesh.rotation.z += d.rz * dt; });
      this.orbitCrystals.forEach((c) => { c.angle += dt * 1.15; c.mesh.position.set(Math.cos(c.angle) * c.radius, Math.sin(c.angle * 1.5) * 0.55, Math.sin(c.angle) * c.radius); });
      this.orbitStars.forEach((s) => { s.angle -= dt * 1.6; s.mesh.position.set(Math.cos(s.angle) * s.radius, 0.9 + Math.sin(s.angle * 2) * 0.25, Math.sin(s.angle) * s.radius * 0.65); });

      // 1인칭 망치 애니메이션 (로고 정면을 직접 대각선 강타 -> 55ms 히트스탑 -> 탄성 반동 -> 복귀!)
      const walkSwing = Math.sin(this.headBobT) * 0.025 * Math.min(1, Math.hypot(this.player.vx, this.player.vz) / 4.2);
      if (this.hitStopTimer > 0) {
        this.hitStopTimer = Math.max(0, this.hitStopTimer - dt);
      } else if (this.strikeAnim) {
        const s = this.strikeAnim;
        const tgt = s.strikeTarget || { x: 0.04, y: 0.0, z: -1.26 };
        const rp = this.hammerRestPos, rr = this.hammerRestRot;
        s.t += dt;
        const p = Math.min(1, s.t / s.dur);
        if (p < 0.19) {
          // 1) 힘차게 우상단 뒤로 젖히기 (Wind-up)
          const u = p / 0.19;
          const e = 1 - Math.pow(1 - u, 2);
          this.hammerViewGroup.position.set(
            rp.x + e * (0.62 - rp.x),
            rp.y + e * (0.16 - rp.y),
            rp.z + e * (-0.54 - rp.z)
          );
          this.hammerViewGroup.rotation.set(
            rr.x + e * (-0.74 - rr.x),
            rr.y + e * (0.52 - rr.y),
            rr.z + e * (-0.34 - rr.z)
          );
        } else if (p < 0.29) {
          // 2) 로고 정면 중앙으로 초고속 대각선 강타!
          const u = (p - 0.19) / 0.10;
          const e = u * u * u;
          this.hammerViewGroup.position.set(
            0.62 + e * (tgt.x - 0.62),
            0.16 + e * (tgt.y - 0.16),
            -0.54 + e * (tgt.z + 0.54)
          );
          this.hammerViewGroup.rotation.set(
            -0.74 + e * (1.24 + 0.74),
            0.52 + e * (-0.16 - 0.52),
            -0.34 + e * (0.58 + 0.34)
          );
        } else {
          if (!s.hitFired) {
            s.hitFired = true;
            this.hammerViewGroup.position.set(tgt.x, tgt.y, tgt.z);
            this.hammerViewGroup.rotation.set(1.24, -0.16, 0.58);
            this._triggerImpactFX(s.outcome, s.evolved, s.insuranceUsed, tgt);
            if (typeof s.onImpact === 'function') s.onImpact();
          } else if (p < 0.43) {
            // 3) 강철 로고에 맞고 튕겨 오르는 탄성 리바운드
            const u = (p - 0.29) / 0.14;
            const e = 1 - Math.pow(1 - u, 2);
            this.hammerViewGroup.position.set(
              tgt.x + e * 0.14,
              tgt.y + e * -0.05,
              tgt.z + e * (-0.96 - tgt.z)
            );
            this.hammerViewGroup.rotation.set(
              1.24 + e * (0.62 - 1.24),
              -0.16 + e * 0.18,
              0.58 + e * -0.2
            );
          } else {
            // 4) 기본 자세로 부드럽게 복귀
            const u = (p - 0.43) / 0.57;
            const e = 1 - Math.pow(1 - u, 2.2);
            this.hammerViewGroup.position.set(
              (tgt.x + 0.14) + e * (rp.x - (tgt.x + 0.14)),
              (tgt.y - 0.05) + e * (rp.y - (tgt.y - 0.05)),
              -0.96 + e * (rp.z + 0.96)
            );
            this.hammerViewGroup.rotation.set(
              0.62 + e * (rr.x - 0.62),
              0.02 + e * (rr.y - 0.02),
              0.38 + e * (rr.z - 0.38)
            );
          }
        }
        if (p >= 1) {
          this.strikeAnim = null;
          this.hammerViewGroup.position.set(rp.x, rp.y, rp.z);
          this.hammerViewGroup.rotation.set(rr.x, rr.y, rr.z);
        }
      } else {
        this.hammerViewGroup.position.y = this.hammerRestPos.y + Math.sin(this.elapsed * 2.1) * 0.014 + walkSwing;
      }

      // 백열 충격 플래시 구체 감쇠
      if (this.impactFlashLife > 0) {
        this.impactFlashLife = Math.max(0, this.impactFlashLife - dt);
        const fp = this.impactFlashLife / 0.095;
        this.impactFlashMat.opacity = fp * 0.92;
        const sc = 0.75 + (1 - fp) * 1.35;
        this.impactFlashSphere.scale.set(sc, sc, sc);
      } else if (this.impactFlashMat) {
        this.impactFlashMat.opacity = 0;
      }

      // 1인칭 망치 머리 스파크 (화면 앞으로 팡!)
      for (let i = this.hammerSparks.length - 1; i >= 0; i--) {
        const hs = this.hammerSparks[i];
        hs.life -= dt;
        hs.vy -= 5.8 * dt;
        hs.mesh.position.x += hs.vx * dt;
        hs.mesh.position.y += hs.vy * dt;
        hs.mesh.position.z += hs.vz * dt;
        hs.mesh.material.opacity = Math.max(0, hs.life / hs.maxLife);
        if (hs.life <= 0) {
          this.camera.remove(hs.mesh);
          hs.mesh.material.dispose();
          this.hammerSparks.splice(i, 1);
        }
      }

      // VFX 감쇠
      this.impactLight.intensity = Math.max(0, this.impactLight.intensity - dt * 16);
      if (this.pillarFlash > 0) {
        this.pillarFlash = Math.max(0, this.pillarFlash - dt * 1.4);
        this.pillarMat.color.setHex(this.pillarColor);
        this.pillarMat.opacity = this.pillarFlash * 0.36;
      }
      if (this.shieldFlash > 0) {
        this.shieldFlash = Math.max(0, this.shieldFlash - dt * 1.7);
        this.shieldMat.opacity = this.shieldFlash * 0.72;
        this.shieldDome.rotation.y += dt * 2.4;
      }
      if (this.armedShieldMat && this.armedRingMat) {
        const targetOp = (this.insuranceArmed && !this.isBrokenHidden) ? 0.30 : 0.0;
        const pulse = targetOp > 0 ? Math.sin(this.elapsed * 4.2) * 0.09 : 0;
        this.armedShieldMat.opacity += ((targetOp + pulse) - this.armedShieldMat.opacity) * Math.min(1, dt * 8);
        this.armedRingMat.opacity += ((targetOp * 1.85 + pulse) - this.armedRingMat.opacity) * Math.min(1, dt * 8);
        if (this.armedShieldMat.opacity > 0.01) {
          this.armedShieldMesh.rotation.y += dt * 0.9;
          this.armedShieldMesh.rotation.x += dt * 0.32;
          this.armedShieldRing.rotation.z -= dt * 1.4;
          const sc = 1.0 + Math.sin(this.elapsed * 3.1) * 0.04;
          this.armedShieldMesh.scale.set(sc, sc, sc);
        }
      }
      if (this.hammerHeadMat && !this.goldenHammer) {
        const heatTarget = this.feverActive ? (0.34 + Math.sin(this.elapsed * 8.0) * 0.12) : 0;
        this.hammerHeadMat.emissive.setHex(0xea580c);
        this.hammerHeadMat.emissiveIntensity += (heatTarget - this.hammerHeadMat.emissiveIntensity) * Math.min(1, dt * 5);
      }

      // 남쪽 뒤편 출입문(노벨상 진열장 100만 달성 시 활짝 열림!)
      if (this.southDoorPivotL && this.southDoorPivotR) {
        const targetAngle = this.nobelDoorUnlocked ? 1.32 : 0.0;
        this.doorOpenAngle += (targetAngle - this.doorOpenAngle) * Math.min(1, dt * 2.8);
        this.southDoorPivotL.rotation.y = this.doorOpenAngle;
        this.southDoorPivotR.rotation.y = -this.doorOpenAngle;
        if (this.exitPortalMat && this.exitPortalLight) {
          const portalTarget = this.nobelDoorUnlocked ? (0.86 + Math.sin(this.elapsed * 3.4) * 0.12) : 0.0;
          this.exitPortalMat.opacity += (portalTarget - this.exitPortalMat.opacity) * Math.min(1, dt * 3.2);
          this.exitPortalLight.intensity += ((this.nobelDoorUnlocked ? (3.6 + Math.sin(this.elapsed * 3.4) * 0.8) : 0) - this.exitPortalLight.intensity) * Math.min(1, dt * 3.2);
        }
      }

      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const sp = this.sparks[i];
        sp.life -= dt; sp.vy -= 11.5 * dt;
        sp.mesh.position.x += sp.vx * dt; sp.mesh.position.y += sp.vy * dt; sp.mesh.position.z += sp.vz * dt;
        if (sp.mesh.position.y < 0.05 && sp.vy < 0) { sp.mesh.position.y = 0.05; sp.vy *= -0.35; }
        sp.mesh.material.opacity = Math.max(0, sp.life / sp.maxLife);
        if (sp.life <= 0) { this.scene.remove(sp.mesh); sp.mesh.material.dispose(); this.sparks.splice(i, 1); }
      }
      for (let i = this.shards.length - 1; i >= 0; i--) {
        const sh = this.shards[i];
        sh.life -= dt; sh.vy -= 12.5 * dt;
        sh.mesh.position.x += sh.vx * dt; sh.mesh.position.y += sh.vy * dt; sh.mesh.position.z += sh.vz * dt;
        sh.mesh.rotation.x += sh.rx * dt; sh.mesh.rotation.y += sh.ry * dt;
        if (sh.mesh.position.y < 0.08 && sh.vy < 0) { sh.mesh.position.y = 0.08; sh.vy *= -0.32; sh.vx *= 0.68; sh.vz *= 0.68; }
        if (sh.life <= 0) { this.scene.remove(sh.mesh); sh.mesh.geometry.dispose(); sh.mesh.material.dispose(); this.shards.splice(i, 1); }
      }
      for (let i = this.shockwaves.length - 1; i >= 0; i--) {
        const sw = this.shockwaves[i];
        sw.life -= dt;
        const p = 1 - Math.max(0, sw.life / sw.maxLife);
        sw.mesh.scale.set(0.5 + p * sw.maxScale, 0.5 + p * sw.maxScale, 1);
        sw.mesh.material.opacity = (1 - p) * 0.9;
        if (sw.life <= 0) { this.scene.remove(sw.mesh); sw.mesh.geometry.dispose(); sw.mesh.material.dispose(); this.shockwaves.splice(i, 1); }
      }

      let sx = 0, sy = 0;
      if (this.shakeTime > 0) {
        this.shakeTime = Math.max(0, this.shakeTime - dt);
        sx = (Math.random() - 0.5) * this.shakeIntensity;
        sy = (Math.random() - 0.5) * this.shakeIntensity;
      }
      this._applyCameraTransform(sx, sy);

      if (typeof this.onMoveState === 'function') {
        this.onMoveState(this.getPlayerState());
      }
      this.renderer.render(this.scene, this.camera);
    }
  }

  window.UnivForge.Scene3D = ForgeScene3D;
})();
