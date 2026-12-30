/**
 * 《엄마의 대학교 강화 3D》 대한민국 실존 대학교 상징 트레이드마크 매핑 (237개 전 캠퍼스 지원)
 *
 * 중요: 공식 로고·엠블럼 이미지를 복제하거나 사칭하지 않고,
 * 각 대학교의 상징 동물·랜드마크·전공 정체성에서 영감을 얻은 게임 전용 아이콘/3D 조형물 테마입니다.
 */
window.UnivForge = window.UnivForge || {};

(function () {
  const TRADEMARKS = {
    // ===== 서울특별시 주요 대학 =====
    seoul_snu:        { icon: '門', label: '관악 정문 아치(샤)', model: 'snu_gate' },
    seoul_yonsei:     { icon: '🦅', label: '푸른 독수리', model: 'eagle' },
    seoul_korea:      { icon: '🐯', label: '안암 붉은 호랑이', model: 'tiger' },
    seoul_sogang:     { icon: '🕊️', label: '알바트로스', model: 'eagle' },
    seoul_skku:       { icon: '🍂', label: '600년 은행나무', model: 'ginkgo' },
    seoul_hanyang:    { icon: '🦁', label: '실용 푸른 사자', model: 'lion' },
    seoul_cau:        { icon: '🐉', label: '청룡의 기상', model: 'dragon' },
    seoul_kyunghee:   { icon: '🏛️', label: '평화의전당 돔', model: 'palace_dome' },
    seoul_hufs:       { icon: '🌍', label: '세계 지구본', model: 'globe' },
    seoul_uos:        { icon: '🏙️', label: '도시 스카이라인', model: 'skyline' },
    seoul_ewha:       { icon: '🌸', label: '배꽃(이화)', model: 'blossom' },
    seoul_konkuk:     { icon: '🐂', label: '일감호 황소', model: 'lion' },
    seoul_dongguk:    { icon: '🪷', label: '남산 연꽃', model: 'lotus' },
    seoul_hongik:     { icon: '🎨', label: '예술 프리즘', model: 'palette' },
    seoul_smu:        { icon: '❄️', label: '눈꽃 송이', model: 'blossom' },
    seoul_kookmin:    { icon: '🏎️', label: '자동차 터빈', model: 'rocket' },
    seoul_ssu:        { icon: '💻', label: '디지털 큐브', model: 'atom_core' },
    seoul_sejong:     { icon: '🚀', label: '우주 로켓', model: 'rocket' },
    seoul_seoultech:  { icon: '⚙️', label: '첨단 기어 코어', model: 'atom_core' },
    seoul_karts:      { icon: '🎭', label: '예술의 프리즘', model: 'palette' },
    seoul_kma:        { icon: '⚔️', label: '화랑의 검과 별', model: 'saber_star' },
    seoul_snue:       { icon: '📖', label: '교육의 횃불', model: 'torch_book' },
    seoul_knsu:       { icon: '🔥', label: '올림픽 성화', model: 'torch_book' },
    seoul_kw:         { icon: '📡', label: '전자파 안테나', model: 'atom_core' },
    seoul_sungshin:   { icon: '💎', label: '수정 크리스탈', model: 'palette' },
    seoul_mju:        { icon: '🏛️', label: '백마·진리탑', model: 'palace_dome' },
    seoul_chugye:     { icon: '🎶', label: '예술 팔레트', model: 'palette' },
    seoul_swu:        { icon: '🌹', label: '바롬 장미', model: 'blossom' },
    seoul_duksung:    { icon: '🌺', label: '무궁화 꽃잎', model: 'blossom' },
    seoul_dongduk:    { icon: '🌼', label: '목화 꽃송이', model: 'blossom' },
    seoul_sangmyung:  { icon: '🦌', label: '사슴과 성탑', model: 'pine_peak' },

    // ===== 경기도 · 인천 주요 대학 =====
    gyeonggi_skku_nsc:      { icon: '🍂', label: '반도체 은행나무', model: 'ginkgo' },
    gyeonggi_khu_global:    { icon: '🏛️', label: '글로벌 평화 돔', model: 'palace_dome' },
    gyeonggi_hanyang_erica: { icon: '🦁', label: 'ERICA 산학 사자', model: 'lion' },
    gyeonggi_ajou:          { icon: '🌐', label: '아주 지구본', model: 'globe' },
    gyeonggi_kau:           { icon: '✈️', label: '제트 날개', model: 'jet_wing' },
    gyeonggi_cha:           { icon: '🧬', label: '생명 DNA 나선', model: 'dna_helix' },
    gyeonggi_gachon:        { icon: '🦋', label: '무한 바람개비', model: 'energy_core' },
    gyeonggi_dankook:       { icon: '🐻', label: '단국 검은 곰', model: 'tiger' },
    gyeonggi_dongguk_bmc:   { icon: '🪷', label: '바이오 연꽃', model: 'lotus' },
    gyeonggi_cau_davinci:   { icon: '🐉', label: '다빈치 청룡', model: 'dragon' },
    gyeonggi_hufs_global:   { icon: '🌍', label: '글로벌 지구본', model: 'globe' },
    gyeonggi_cuk:           { icon: '🕊️', label: '성심 비둘기', model: 'blossom' },
    gyeonggi_tuk:           { icon: '⚙️', label: '산학 엔지니어링', model: 'atom_core' },
    gyeonggi_kyonggi:       { icon: '🐢', label: '거북바위 수호상', model: 'dragon' },
    gyeonggi_yongin:        { icon: '🐉', label: '무도 청룡', model: 'dragon' },
    incheon_yonsei_intl:    { icon: '🦅', label: '송도 푸른 독수리', model: 'eagle' },
    incheon_inha:           { icon: '🌊', label: '비룡의 날개', model: 'dragon' },
    incheon_inu:            { icon: '🔥', label: '송도 횃불', model: 'torch_book' },
    incheon_inhatc:         { icon: '✈️', label: '항공 스카이윙', model: 'jet_wing' },
    incheon_gachon_med:     { icon: '🧬', label: '메디컬 DNA', model: 'dna_helix' },

    // ===== 과기원 & 특수목적대 =====
    daejeon_kaist:      { icon: '⚛️', label: '양자 원자코어', model: 'atom_core' },
    gyeongbuk_postech:  { icon: '🔥', label: '방사광 가속기·불사조', model: 'accelerator' },
    ulsan_unist:        { icon: '⚡', label: '플라즈마 에너지코어', model: 'energy_core' },
    gwangju_gist:       { icon: '💎', label: '레이저 프리즘', model: 'palette' },
    daegu_dgist:        { icon: '⚛️', label: '융복합 양자링', model: 'atom_core' },
    jeonnam_kentech:    { icon: '⚡', label: '그린 에너지코어', model: 'energy_core' },
    chungbuk_afa:       { icon: '✈️', label: '성무대 제트윙', model: 'jet_wing' },
    gyeongnam_kna:      { icon: '⚓', label: '옥포만 황금 닻', model: 'anchor' },
    chungnam_knpu:      { icon: '⚔️', label: '참수리 별과 방패', model: 'saber_star' },
    daejeon_afna:       { icon: '🧬', label: '백의의 날개·DNA', model: 'dna_helix' },
    chungbuk_knue:      { icon: '📖', label: '스승의 황금 횃불', model: 'torch_book' },
    sejong_kdis:        { icon: '🌍', label: '글로벌 정책 지구본', model: 'globe' },
    chungnam_knuh:      { icon: '🏯', label: '백제 전통 누각', model: 'hanok_gate' },

    // ===== 권역별 거점 국립대 & 대표 명문 =====
    busan_pusan:        { icon: '🦅', label: '독수리 진리탑', model: 'eagle' },
    busan_kmou:         { icon: '⚓', label: '아치섬 황금 닻', model: 'anchor' },
    busan_pknu:         { icon: '⚓', label: '해양 파도 닻', model: 'anchor' },
    busan_donga:        { icon: '🏛️', label: '석당 시계탑', model: 'palace_dome' },
    daegu_knu:          { icon: '⚛️', label: '첨성대·전자칩', model: 'atom_core' },
    daegu_kmu:          { icon: '🏛️', label: '붉은 벽돌 아치', model: 'palace_dome' },
    gwangju_jnu:        { icon: '🐉', label: '용봉 청룡', model: 'dragon' },
    gwangju_chosun:     { icon: '🏛️', label: '서석대 흰 성채', model: 'palace_dome' },
    daejeon_cnu:        { icon: '🐎', label: '백마의 기상', model: 'lion' },
    daejeon_hanbat:     { icon: '⚙️', label: '유성 산학 코어', model: 'atom_core' },
    daejeon_woosong:    { icon: '🌍', label: '글로벌 브릿지', model: 'globe' },
    ulsan_uou:          { icon: '🏛️', label: '문수산 성탑', model: 'skyline' },
    gangwon_knu:        { icon: '🐻', label: '백령 반달곰·솔봉', model: 'pine_peak' },
    gangwon_yonsei_mirae: { icon: '🦅', label: '매지호 독수리', model: 'eagle' },
    gangwon_hallym:     { icon: '🧬', label: '일송 생명 DNA', model: 'dna_helix' },
    chungbuk_cbnu:      { icon: '🐂', label: '개신 황소·바이오', model: 'lion' },
    chungbuk_ut:        { icon: '🚀', label: '모빌리티 로켓', model: 'rocket' },
    chungnam_hanseo:    { icon: '✈️', label: '태안 제트 날개', model: 'jet_wing' },
    chungnam_koreatech: { icon: '⚙️', label: '정밀 메카 코어', model: 'accelerator' },
    chungnam_dankook_ca: { icon: '🐻', label: '천안 백곰', model: 'tiger' },
    chungnam_sch:       { icon: '🧬', label: '인간사랑 DNA', model: 'dna_helix' },
    jeonbuk_jbnu:       { icon: '🏯', label: '전주 한옥 정문', model: 'hanok_gate' },
    jeonbuk_wku:        { icon: '🪷', label: '봉황과 연꽃', model: 'lotus' },
    jeonnam_mmu:        { icon: '⚓', label: '유달산 황금 닻', model: 'anchor' },
    jeonnam_scnu:       { icon: '🌲', label: '순천만 에코 봉우리', model: 'pine_peak' },
    jeonnam_mnu:        { icon: '⚓', label: '서남해 닻과 바람', model: 'anchor' },
    gyeongbuk_yu:       { icon: '🐎', label: '천마의 비상', model: 'eagle' },
    gyeongbuk_handong:  { icon: '🌍', label: '동해 글로벌 지구본', model: 'globe' },
    gyeongbuk_kumoh:    { icon: '⚙️', label: '금오 전자 코어', model: 'atom_core' },
    gyeongnam_gnu:      { icon: '🚀', label: '진주 우주항공 로켓', model: 'rocket' },
    gyeongnam_cwnu:     { icon: '⚙️', label: '기계·방산 가속기', model: 'accelerator' },
    gyeongnam_inje:     { icon: '🧬', label: '백병원 DNA 나선', model: 'dna_helix' },
    jeju_jnu:           { icon: '🌋', label: '한라산·아라 태양', model: 'hallasan' },
    jeju_jnu_sara:      { icon: '🌋', label: '사라봉 교육 태양', model: 'hallasan' },
    jeju_chu:           { icon: '🌋', label: '한라 오름 햇살', model: 'hallasan' },
    jeju_jtu:           { icon: '🌊', label: '탐라 관광 태양', model: 'hallasan' },
    jeju_kopo:          { icon: '🌋', label: '제주 기술 봉우리', model: 'hallasan' },

    // ===== 특화 한국 신규 대학 =====
    seoul_knou:         { icon: '📡', label: '전국 전파 횃불', model: 'torch_book' },
    gyeonggi_seoularts: { icon: '🎭', label: '남산 예술 프리즘', model: 'palette' },
    gyeonggi_ck:        { icon: '🎮', label: '웹툰·게임 프리즘', model: 'palette' },
    gyeonggi_dima:      { icon: '🎬', label: '방송예술 스포트라이트', model: 'palette' },
    gyeonggi_nonghyup:  { icon: '🌾', label: '황금 벼이삭·협동관', model: 'ginkgo' },
    incheon_sunykorea:  { icon: '🗽', label: '송도 글로벌 지구본', model: 'globe' },
    incheon_gmukorea:   { icon: '🌍', label: '메이슨 글로벌 지구본', model: 'globe' },
    incheon_ghent:      { icon: '🧬', label: '겐트 바이오 DNA', model: 'dna_helix' },
    incheon_utah:       { icon: '🦅', label: '유타 아시아 독수리', model: 'eagle' },
    incheon_fitkorea:   { icon: '👗', label: '뉴욕 패션 프리즘', model: 'palette' },
    daejeon_ust:        { icon: '⚛️', label: '국가연구소 양자코어', model: 'atom_core' },
    sejong_snu_gs:      { icon: '門', label: '세종 관악 정책 아치', model: 'snu_gate' },
    chungnam_yonam:     { icon: '🌱', label: '스마트팜 그린 봉우리', model: 'pine_peak' },
    jeonbuk_baekje:     { icon: '🎵', label: '백제 예술 프리즘', model: 'palette' },

    // ===== 세계 초월 명문 (글로벌 24개교) =====
    world_tokyo:        { icon: '🍂', label: '아카몬 황금 은행잎', model: 'ginkgo' },
    world_melbourne:    { icon: '🛡️', label: '남십자성 백조 방패', model: 'eagle' },
    world_nus:          { icon: '🦁', label: '멀라이언 글로벌 코어', model: 'lion' },
    world_ntu:          { icon: '⚛️', label: '난양 스마트 양자코어', model: 'atom_core' },
    world_peking:       { icon: '🏯', label: '미명호 보야탑 누각', model: 'hanok_gate' },
    world_eth:          { icon: '⚛️', label: '알프스 상대성 코어', model: 'atom_core' },
    world_toronto:      { icon: '🍁', label: '단풍 딥러닝 코어', model: 'ginkgo' },
    world_tsinghua:     { icon: '⚙️', label: '청화 첨단 가속기', model: 'accelerator' },
    world_imperial:     { icon: '🏛️', label: '퀸스타워 황실 첨탑', model: 'palace_dome' },
    world_ucl:          { icon: '🏛️', label: '블룸즈버리 진리 기둥', model: 'palace_dome' },
    world_caltech:      { icon: '🚀', label: '우주 제트추진 로켓', model: 'rocket' },
    world_cornell:      { icon: '🗼', label: '맥그로 시계탑', model: 'skyline' },
    world_princeton:    { icon: '🐯', label: '아이비 황금 호랑이', model: 'tiger' },
    world_upenn:        { icon: '🦅', label: '와튼 황금 독수리', model: 'eagle' },
    world_yale:         { icon: '📘', label: '스털링 고딕 진리관', model: 'world_crown' },
    world_chicago:      { icon: '🔥', label: '불사조 시카고 코어', model: 'accelerator' },
    world_cambridge:    { icon: '👑', label: '캠강 왕관·지구본', model: 'world_crown' },
    world_columbia:     { icon: '👑', label: '맨해튼 황금 왕관', model: 'world_crown' },
    world_oxford:       { icon: '📖', label: '래드클리프 영원한 서', model: 'world_crown' },
    world_ucberkeley:   { icon: '🐻', label: '새더타워 골든베어', model: 'world_crown' },
    world_stanford:     { icon: '🌲', label: '실리콘밸리 붉은 삼나무', model: 'world_crown' },
    world_jhu:          { icon: '🧬', label: '글로벌 메디컬 DNA', model: 'dna_helix' },
    world_harvard:      { icon: '👑', label: '베리타스 황제 왕관', model: 'world_crown' },
    world_mit:          { icon: '🌌', label: '천체 그레이트돔 코어', model: 'world_crown' }
  };

  function inferFallbackTrademark(u) {
    if (!u) return { icon: '🛡️', label: '군대 휘장', model: 'military' };
    const name = u.name || '';
    const desc = u.desc || '';
    const type = u.type || '';
    const reg = u.regionId || '';
    const full = `${name} ${desc} ${type}`;

    if (/사관|경찰대/.test(name)) return { icon: '⚔️', label: '수호의 검과 별', model: 'saber_star' };
    if (/해양|수산|조선/.test(full)) return { icon: '⚓', label: '푸른 바다의 닻', model: 'anchor' };
    if (/항공|비행|무인기/.test(full)) return { icon: '✈️', label: '창공 제트 날개', model: 'jet_wing' };
    if (/교육대|교원|사범|초등교/.test(full)) return { icon: '📖', label: '지혜의 횃불과 책', model: 'torch_book' };
    if (/보건|간호|의과|한의|약학|의료|바이오|생명/.test(full)) return { icon: '🧬', label: '생명 DNA 나선', model: 'dna_helix' };
    if (/예술|디자인|음악|영상|공연|뷰티|패션|만화|K-POP/.test(full)) return { icon: '🎨', label: '크리에이티브 프리즘', model: 'palette' };
    if (/불교|원불교|전통|한옥|금강대|위덕대|동양대/.test(full)) return { icon: '🪷', label: '전통 연꽃 문양', model: 'lotus' };
    if (/방송통신|원격/.test(full)) return { icon: '📡', label: '전국 전파 횃불', model: 'torch_book' };
    if (/외국어|외국대학|글로벌|국제|세계|언어/.test(full)) return { icon: '🌍', label: '글로벌 지구본', model: 'globe' };
    if (/에너지|전기|이차전지|태양|풍력/.test(full)) return { icon: '⚡', label: '에너지 코어', model: 'energy_core' };
    if (/우주|로켓|철도|자동차|모빌리티/.test(full)) return { icon: '🚀', label: '미래 모빌리티 로켓', model: 'rocket' };
    if (/과학기술|공과|공학|폴리텍|전자|IT|SW|AI|반도체|컴퓨터|로봇/.test(full)) return { icon: '⚛️', label: '첨단 기술 코어', model: 'atom_core' };
    if (/여자대|여대/.test(name)) return { icon: '🌸', label: '우아한 꽃잎 문장', model: 'blossom' };
    if (reg === 'jeju') return { icon: '🌋', label: '한라산·오름 태양', model: 'hallasan' };
    if (reg === 'gangwon') return { icon: '🌲', label: '태백 소나무 봉우리', model: 'pine_peak' };
    if (reg === 'jeonbuk') return { icon: '🏯', label: '전북 한옥 아치', model: 'hanok_gate' };

    switch (u.motif) {
      case 'crown': return { icon: '👑', label: '명문 황금 관', model: 'palace_dome' };
      case 'laurel': return { icon: '🌿', label: '승리의 월계관', model: 'ginkgo' };
      case 'gear': return { icon: '⚙️', label: '공학 정밀 기어', model: 'atom_core' };
      case 'tower': return { icon: '🏙️', label: '캠퍼스 진리탑', model: 'skyline' };
      case 'star': return { icon: '✨', label: '빛나는 별의 상징', model: 'palette' };
      case 'book': return { icon: '📖', label: '진리의 열린 책', model: 'torch_book' };
      case 'shield':
      default: return { icon: '🛡️', label: '수호의 방패', model: 'saber_star' };
    }
  }

  function getUniversityTrademark(u) {
    if (!u) return { icon: '🎖️', label: '신병훈련소 이병 휘장', model: 'military' };
    if (TRADEMARKS[u.id]) return TRADEMARKS[u.id];
    return inferFallbackTrademark(u);
  }

  window.UnivForge.TRADEMARKS = TRADEMARKS;
  window.UnivForge.getUniversityTrademark = getUniversityTrademark;
})();
