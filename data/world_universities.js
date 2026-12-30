/**
 * 서울대학교(+11) 이후 진화하는 세계 최상위 초월 명문 대학교 데이터베이스 (12개 실존 명문 대학)
 *
 * 원칙:
 * 1. 서울대학교보다 세계 주요 대학 평가 순위가 높은 실존 글로벌 최상위 대학 12개교.
 * 2. 서울특별시 및 전국 통합(ALL) 모드에서 +12 ~ +16 단계에 도달하면 진화한다.
 * 3. 타 16개 한국 광역자치단체의 지역 고정 규칙은 절대 침범하지 않는다.
 * 4. baseValue는 게임 밸런스를 위한 가상의 코인 수치이며 실제 대학의 공식 가치가 아니다.
 * 5. 문장/조형물 테마는 공식 로고를 사칭하지 않는 게임 전용 상징 아이콘이다.
 */
window.UnivForge = window.UnivForge || {};

window.UnivForge.WORLD_REGION_META = {
  id: 'WORLD',
  name: '세계 초월 명문 (글로벌)',
  shortName: '세계 명문',
  color: '#0ea5e9',
  accent: '#fde047',
  tagline: '서울대를 넘어 인류 지성의 정점에 선 전 세계 최상위 명문 대학'
};

window.UnivForge.WORLD_UNIVERSITIES = [
  // +12 (아시아·유럽 최상위 3강)
  {
    id: 'world_tokyo',
    regionId: 'WORLD',
    name: '도쿄대학교',
    shortName: '도쿄대',
    city: '일본 도쿄',
    type: '세계명문',
    minLevel: 12,
    tier: 7,
    baseValue: 110000,
    accent: '#1d4ed8',
    secondary: '#fde047',
    motif: 'laurel',
    desc: '아카몬과 은행잎의 상징, 수많은 노벨상 수상자를 배출한 아시아 최고학부.'
  },
  {
    id: 'world_nus',
    regionId: 'WORLD',
    name: '싱가포르국립대학교',
    shortName: '싱가포르국립대',
    city: '싱가포르',
    type: '세계명문',
    minLevel: 12,
    tier: 7,
    baseValue: 115000,
    accent: '#ea580c',
    secondary: '#93c5fd',
    motif: 'shield',
    desc: '동남아시아를 넘어 세계 최상위 연구 혁신의 중심으로 우뚝 선 글로벌 명문.'
  },
  {
    id: 'world_eth',
    regionId: 'WORLD',
    name: '취리히 연방 공과대학교',
    shortName: 'ETH 취리히',
    city: '스위스 취리히',
    type: '세계명문',
    minLevel: 12,
    tier: 7,
    baseValue: 125000,
    accent: '#0f2d5e',
    secondary: '#38bdf8',
    motif: 'gear',
    desc: '아인슈타인을 비롯한 20명 이상의 노벨상 수상자를 낳은 유럽 최고의 이공계 전당.'
  },

  // +13 (영미권 과학·학문의 거성)
  {
    id: 'world_imperial',
    regionId: 'WORLD',
    name: '임페리얼 칼리지 런던',
    shortName: '임페리얼 칼리지',
    city: '영국 런던',
    type: '세계명문',
    minLevel: 13,
    tier: 7,
    baseValue: 175000,
    accent: '#003e74',
    secondary: '#bae6fd',
    motif: 'tower',
    desc: '과학·공학·의학·경영에 집중해 런던의 혁신을 이끄는 초일류 연구 대학.'
  },
  {
    id: 'world_caltech',
    regionId: 'WORLD',
    name: '캘리포니아 공과대학교',
    shortName: '칼텍',
    city: '미국 패서디나',
    type: '세계명문',
    minLevel: 13,
    tier: 7,
    baseValue: 185000,
    accent: '#ea580c',
    secondary: '#fde68a',
    motif: 'star',
    desc: '소수정예의 극한, NASA JPL과 함께 우주·물리학의 새 지평을 여는 과학의 성지.'
  },
  {
    id: 'world_princeton',
    regionId: 'WORLD',
    name: '프린스턴 대학교',
    shortName: '프린스턴대',
    city: '미국 뉴저지',
    type: '세계명문',
    minLevel: 13,
    tier: 7,
    baseValue: 195000,
    accent: '#d97706',
    secondary: '#f8fafc',
    motif: 'shield',
    desc: '순수학문·이론물리·인문학의 정점, 고딕 아치와 호랑이의 기상이 서린 명문.'
  },

  // +14 (역사와 권위의 옥스브리지 & 예일)
  {
    id: 'world_yale',
    regionId: 'WORLD',
    name: '예일 대학교',
    shortName: '예일대',
    city: '미국 코네티컷',
    type: '세계명문',
    minLevel: 14,
    tier: 7,
    baseValue: 265000,
    accent: '#00356b',
    secondary: '#e2e8f0',
    motif: 'tower',
    desc: '수많은 세계 지도자와 법학·인문학 거장을 배출한 아이비리그의 귀족.'
  },
  {
    id: 'world_cambridge',
    regionId: 'WORLD',
    name: '케임브리지 대학교',
    shortName: '케임브리지대',
    city: '영국 케임브리지',
    type: '세계명문',
    minLevel: 14,
    tier: 7,
    baseValue: 280000,
    accent: '#0284c7',
    secondary: '#a3e635',
    motif: 'crown',
    desc: '뉴턴·다윈·호킹의 숨결이 깃든 800년 역사의 세계 최고 노벨상 산실.'
  },
  {
    id: 'world_oxford',
    regionId: 'WORLD',
    name: '옥스퍼드 대학교',
    shortName: '옥스퍼드대',
    city: '영국 옥스퍼드',
    type: '세계명문',
    minLevel: 14,
    tier: 7,
    baseValue: 295000,
    accent: '#002147',
    secondary: '#fbbf24',
    motif: 'book',
    desc: '영어권에서 가장 오랜 역사를 지닌 학문·지성의 불멸의 수도.'
  },

  // +15 (실리콘밸리 & 아이비리그의 정점)
  {
    id: 'world_stanford',
    regionId: 'WORLD',
    name: '스탠퍼드 대학교',
    shortName: '스탠퍼드대',
    city: '미국 캘리포니아',
    type: '세계명문',
    minLevel: 15,
    tier: 7,
    baseValue: 410000,
    accent: '#8c1515',
    secondary: '#fde68a',
    motif: 'laurel',
    desc: '실리콘밸리의 심장, 인류 미래 기술과 창업 신화를 만들어가는 세계 최강자.'
  },
  {
    id: 'world_harvard',
    regionId: 'WORLD',
    name: '하버드 대학교',
    shortName: '하버드대',
    city: '미국 매사추세츠',
    type: '세계명문',
    minLevel: 15,
    tier: 7,
    baseValue: 440000,
    accent: '#a51c30',
    secondary: '#fef08a',
    motif: 'crown',
    desc: '진리(Veritas)를 향한 400년의 권위, 전 세계 모든 학부모가 우러러보는 명문.'
  },

  // +16 (세계 최정상 공학·지성의 왕좌)
  {
    id: 'world_mit',
    regionId: 'WORLD',
    name: '매사추세츠 공과대학교',
    shortName: 'MIT',
    city: '미국 매사추세츠',
    type: '세계명문',
    minLevel: 16,
    tier: 7,
    baseValue: 620000,
    accent: '#750014',
    secondary: '#38bdf8',
    motif: 'gear',
    desc: '인류 과학·공학·AI의 절대 정점! 이 문장을 손에 쥐는 순간 노벨상이 눈앞에 온다.'
  }
];
