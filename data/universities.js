/**
 * 대한민국 실존·운영 중 대학교 데이터베이스 (총 17개 광역자치단체, 310개 캠퍼스)
 *
 * 원칙:
 * 1. 실제 운영 중인 공식 명칭 및 실제 캠퍼스 소재지 기준으로 분류 (멀티-분기 진화 풀 지원)
 * 2. 폐교 및 존립 위기 대학 제외, 대구광역시 내 경산시 소재 대학 절대 제외
 * 3. baseValue는 게임 밸런스를 위한 가상의 코인 수치이며 실제 대학의 공식 가치가 아님
 * 4. 동일 지역 내 모든 인접 minLevel 브래킷 간 max(L1) < min(L2) 및 min(tier L2) >= max(tier L1) 엄수
 * 5. accent/secondary/motif는 공식 로고를 사칭하지 않는 게임 연출용 3D 문장·조형물 테마
 */
window.UnivForge = window.UnivForge || {};

window.UnivForge.UNIVERSITIES = [
  // ===================== 1. 서울특별시 (seoul, 44개) =====================
  { id: 'seoul_sahmyook', regionId: 'seoul', name: '삼육대학교', shortName: '삼육대', city: '노원구', type: '사립', minLevel: 1, tier: 1, baseValue: 900, accent: '#1d4ed8', secondary: '#93c5fd', motif: 'book', desc: '불암산 자락 자연 친화적 캠퍼스에서 인서울의 첫걸음을 떼다.' },
  { id: 'seoul_induk', regionId: 'seoul', name: '인덕대학교', shortName: '인덕대', city: '노원구', type: '전문대학', minLevel: 1, tier: 1, baseValue: 920, accent: '#0284c7', secondary: '#7dd3fc', motif: 'gear', desc: '방송연예·디자인·공학 창업 특성화로 유명한 노원구 전문대학.' },
  { id: 'seoul_seokyeong', regionId: 'seoul', name: '서경대학교', shortName: '서경대', city: '성북구', type: '사립', minLevel: 1, tier: 1, baseValue: 1000, accent: '#0369a1', secondary: '#7dd3fc', motif: 'star', desc: '뷰티·공연예술·실용학문 특성화가 돋보이는 성북구의 실용 대학.' },
  { id: 'seoul_baewha', regionId: 'seoul', name: '배화여자대학교', shortName: '배화여대', city: '종로구', type: '전문대학', minLevel: 1, tier: 1, baseValue: 1020, accent: '#be123c', secondary: '#fda4af', motif: 'laurel', desc: '서촌 인왕산 자락에서 전통조리·패션·IT 인재를 키우는 종로구 전문대.' },
  { id: 'seoul_hansung', regionId: 'seoul', name: '한성대학교', shortName: '한성대', city: '성북구', type: '사립', minLevel: 1, tier: 1, baseValue: 1050, accent: '#1e3a8a', secondary: '#93c5fd', motif: 'shield', desc: '낙산 자락에 자리한 IT·디자인·트랙제 교육 중심 대학.' },
  { id: 'seoul_sahmyook_health', regionId: 'seoul', name: '삼육보건대학교', shortName: '삼육보건대', city: '동대문구', type: '전문대학', minLevel: 1, tier: 1, baseValue: 1120, accent: '#0f766e', secondary: '#5eead4', motif: 'laurel', desc: '간호·치위생·보건복지 실무에 특화된 동대문구 보건 전문대학.' },
  { id: 'seoul_chugye', regionId: 'seoul', name: '추계예술대학교', shortName: '추계예술대', city: '서대문구', type: '사립', minLevel: 1, tier: 1, baseValue: 1150, accent: '#7c3aed', secondary: '#d8b4fe', motif: 'laurel', desc: '미술·음악·문예창작 인재를 배출하는 서대문구의 전통 예술대학.' },

  { id: 'seoul_duksung', regionId: 'seoul', name: '덕성여자대학교', shortName: '덕성여대', city: '도봉구', type: '사립', minLevel: 2, tier: 2, baseValue: 1500, accent: '#9f1239', secondary: '#fda4af', motif: 'book', desc: '도봉산 배경의 고즈넉한 캠퍼스와 약학대학을 품은 여자대학.' },
  { id: 'seoul_hywoman', regionId: 'seoul', name: '한양여자대학교', shortName: '한양여대', city: '성동구', type: '전문대학', minLevel: 2, tier: 2, baseValue: 1540, accent: '#0f2d5e', secondary: '#93c5fd', motif: 'star', desc: '디자인·항공·보건·식품영양으로 인기 높은 성동구 대표 여자 전문대.' },
  { id: 'seoul_dongduk', regionId: 'seoul', name: '동덕여자대학교', shortName: '동덕여대', city: '성북구', type: '사립', minLevel: 2, tier: 2, baseValue: 1600, accent: '#881337', secondary: '#fbcfe8', motif: 'star', desc: '패션·방송연예·약학 분야의 활력이 넘치는 월곡동 캠퍼스.' },
  { id: 'seoul_mjc', regionId: 'seoul', name: '명지전문대학', shortName: '명지전문대', city: '서대문구', type: '전문대학', minLevel: 2, tier: 2, baseValue: 1640, accent: '#003876', secondary: '#7dd3fc', motif: 'gear', desc: '연극영상·실용음악·공학 실무 교육으로 잘 알려진 서울 서대문구 전문대.' },
  { id: 'seoul_chongshin', regionId: 'seoul', name: '총신대학교', shortName: '총신대', city: '동작구', type: '사립', minLevel: 2, tier: 2, baseValue: 1680, accent: '#4338ca', secondary: '#c4b5fd', motif: 'book', desc: '동작구 사당동에 자리한 깊은 역사의 신학·교육·사회복지 종합대학.' },
  { id: 'seoul_dongyang', regionId: 'seoul', name: '동양미래대학교', shortName: '동양미래대', city: '구로구', type: '전문대학', minLevel: 2, tier: 2, baseValue: 1720, accent: '#0369a1', secondary: '#38bdf8', motif: 'gear', desc: '로봇·AI·기계·컴퓨터공학 최상위권 취업률의 구로구 공학 명문 전문대.' },
  { id: 'seoul_swu', regionId: 'seoul', name: '서울여자대학교', shortName: '서울여대', city: '노원구', type: '사립', minLevel: 2, tier: 2, baseValue: 1750, accent: '#be123c', secondary: '#fda4af', motif: 'laurel', desc: '바롬인성교육과 정보보호·콘텐츠 분야가 강한 서울 동북권 여대.' },
  { id: 'seoul_swcn', regionId: 'seoul', name: '서울여자간호대학교', shortName: '서울여간호대', city: '서대문구', type: '전문대학', minLevel: 2, tier: 2, baseValue: 1800, accent: '#15803d', secondary: '#86efac', motif: 'laurel', desc: '70년 전통을 이어가는 대한민국 간호교육 단일 특화 명문 대학.' },
  { id: 'seoul_sangmyung', regionId: 'seoul', name: '상명대학교 서울캠퍼스', shortName: '상명대', city: '종로구', type: '사립', minLevel: 2, tier: 2, baseValue: 1850, accent: '#0369a1', secondary: '#7dd3fc', motif: 'tower', desc: '종로구 홍지동 언덕 위, 예술과 인문학이 숨 쉬는 서울 캠퍼스.' },

  { id: 'seoul_mju', regionId: 'seoul', name: '명지대학교 인문캠퍼스', shortName: '명지대(인문)', city: '서대문구', type: '사립', minLevel: 3, tier: 3, baseValue: 2400, accent: '#003876', secondary: '#93c5fd', motif: 'book', desc: '서대문구 남가좌동에서 인문사회·경영 교육을 이끄는 도심 캠퍼스.' },
  { id: 'seoul_skhu', regionId: 'seoul', name: '성공회대학교', shortName: '성공회대', city: '구로구', type: '사립', minLevel: 3, tier: 3, baseValue: 2460, accent: '#0f766e', secondary: '#5eead4', motif: 'shield', desc: '인문·사회과학·IT 융합 자율전공 학풍으로 유명한 구로구 사립대.' },
  { id: 'seoul_kw', regionId: 'seoul', name: '광운대학교', shortName: '광운대', city: '노원구', type: '사립', minLevel: 3, tier: 3, baseValue: 2550, accent: '#7f1d1d', secondary: '#fca5a5', motif: 'gear', desc: '전자·정보통신·로봇 공학의 깊은 전통을 자랑하는 이공계 강자.' },
  { id: 'seoul_knou', regionId: 'seoul', name: '한국방송통신대학교', shortName: '방송통신대', city: '종로구', type: '방송통신대', minLevel: 3, tier: 3, baseValue: 2620, accent: '#1d4ed8', secondary: '#fde047', motif: 'book', desc: '대학로에 본부를 두고 전 국민 평생고등교육을 선도하는 국립 원격대학.' },
  { id: 'seoul_sungshin', regionId: 'seoul', name: '성신여자대학교', shortName: '성신여대', city: '성북구', type: '사립', minLevel: 3, tier: 3, baseValue: 2700, accent: '#4338ca', secondary: '#c4b5fd', motif: 'star', desc: '수정캠퍼스와 운정그린캠퍼스에서 문화·뷰티·바이오를 키우는 대학.' },
  { id: 'seoul_knsu', regionId: 'seoul', name: '한국체육대학교', shortName: '한국체대', city: '송파구', type: '국립', minLevel: 3, tier: 3, baseValue: 2800, accent: '#0f2d5e', secondary: '#fbbf24', motif: 'laurel', desc: '대한민국 올림픽 메달리스트와 엘리트 체육의 산실인 국립대.' },

  { id: 'seoul_kookmin', regionId: 'seoul', name: '국민대학교', shortName: '국민대', city: '성북구', type: '사립', minLevel: 4, tier: 3, baseValue: 3700, accent: '#1e3a8a', secondary: '#cbd5e1', motif: 'gear', desc: '자동차공학과 디자인 분야에서 독보적 존재감을 뽐내는 대학.' },
  { id: 'seoul_ssu', regionId: 'seoul', name: '숭실대학교', shortName: '숭실대', city: '동작구', type: '사립', minLevel: 4, tier: 3, baseValue: 3900, accent: '#0284c7', secondary: '#bae6fd', motif: 'tower', desc: '한국 근대 대학의 시초이자 컴퓨터·IT·소프트웨어 특성화 명문.' },
  { id: 'seoul_sejong', regionId: 'seoul', name: '세종대학교', shortName: '세종대', city: '광진구', type: '사립', minLevel: 4, tier: 3, baseValue: 4100, accent: '#b91c1c', secondary: '#fca5a5', motif: 'crown', desc: '호텔관광경영·AI·우주항공 연구로 급성장 중인 광진구 사립 명문.' },
  { id: 'seoul_seoultech', regionId: 'seoul', name: '서울과학기술대학교', shortName: '서울과기대', city: '노원구', type: '국립', minLevel: 4, tier: 3, baseValue: 4300, accent: '#003876', secondary: '#38bdf8', motif: 'gear', desc: '서울 유일의 종합 국립 과기대로 공학과 디자인의 탄탄한 시너지 보유.' },

  { id: 'seoul_smu', regionId: 'seoul', name: '숙명여자대학교', shortName: '숙명여대', city: '용산구', type: '사립', minLevel: 5, tier: 4, baseValue: 5600, accent: '#0f2d5e', secondary: '#93c5fd', motif: 'laurel', desc: '효창공원 앞, 약학·법학·인문사회 전통을 이어가는 명문 여자대학.' },
  { id: 'seoul_hongik', regionId: 'seoul', name: '홍익대학교 서울캠퍼스', shortName: '홍익대', city: '마포구', type: '사립', minLevel: 5, tier: 4, baseValue: 5950, accent: '#1d4ed8', secondary: '#60a5fa', motif: 'star', desc: '대한민국 미술·디자인·건축의 상징이자 활기찬 홍대 문화의 중심.' },
  { id: 'seoul_dongguk', regionId: 'seoul', name: '동국대학교 서울캠퍼스', shortName: '동국대', city: '중구', type: '사립', minLevel: 5, tier: 4, baseValue: 6200, accent: '#ea580c', secondary: '#fdba74', motif: 'tower', desc: '남산 자락에서 경찰행정·연극영화·불교학 전통을 빛내는 명문.' },
  { id: 'seoul_konkuk', regionId: 'seoul', name: '건국대학교 서울캠퍼스', shortName: '건국대', city: '광진구', type: '사립', minLevel: 5, tier: 4, baseValue: 6550, accent: '#15803d', secondary: '#86efac', motif: 'laurel', desc: '일감호를 품은 도심 명문, 수의학·생명과학과 높은 접근성으로 유명.' },

  { id: 'seoul_snue', regionId: 'seoul', name: '서울교육대학교', shortName: '서울교대', city: '서초구', type: '교육대학', minLevel: 6, tier: 4, baseValue: 8500, accent: '#047857', secondary: '#fde047', motif: 'book', desc: '서초동에 위치한 대한민국 초등교육 인재 양성의 최상위 교육대학교.' },
  { id: 'seoul_uos', regionId: 'seoul', name: '서울시립대학교', shortName: '서울시립대', city: '동대문구', type: '공립', minLevel: 6, tier: 4, baseValue: 8900, accent: '#00498c', secondary: '#38bdf8', motif: 'tower', desc: '반값 등록금과 도시행정·세무·건축 분야의 독보적 명성을 지닌 공립대.' },
  { id: 'seoul_hufs', regionId: 'seoul', name: '한국외국어대학교 서울캠퍼스', shortName: '한국외대', city: '동대문구', type: '사립', minLevel: 6, tier: 4, baseValue: 9100, accent: '#0f766e', secondary: '#5eead4', motif: 'book', desc: '세계 45개 언어를 가르치는 글로벌 외교·통번역 교육의 전당.' },
  { id: 'seoul_kyunghee', regionId: 'seoul', name: '경희대학교 서울캠퍼스', shortName: '경희대', city: '동대문구', type: '사립', minLevel: 6, tier: 4, baseValue: 9500, accent: '#991b1b', secondary: '#fca5a5', motif: 'crown', desc: '고풍스러운 평화의전당과 한의학·인문사회 강세를 자랑하는 명문.' },

  { id: 'seoul_ewha', regionId: 'seoul', name: '이화여자대학교', shortName: '이화여대', city: '서대문구', type: '사립', minLevel: 7, tier: 5, baseValue: 13000, accent: '#00462a', secondary: '#6ee7b7', motif: 'laurel', desc: '신촌 ECC와 오랜 역사 위에서 글로벌 여성 리더를 길러내는 명문.' },
  { id: 'seoul_cau', regionId: 'seoul', name: '중앙대학교 서울캠퍼스', shortName: '중앙대', city: '동작구', type: '사립', minLevel: 7, tier: 5, baseValue: 13500, accent: '#1d4ed8', secondary: '#60a5fa', motif: 'tower', desc: '한강변 흑석동에 자리한 경영·약학·미디어·예술 분야의 강자.' },
  { id: 'seoul_karts', regionId: 'seoul', name: '한국예술종합학교', shortName: '한예종', city: '성북구', type: '국립', minLevel: 7, tier: 5, baseValue: 14000, accent: '#9333ea', secondary: '#f0abfc', motif: 'star', desc: '세계 무대를 휩쓰는 영화·음악·연극·무용 예술 인재의 최고봉.' },
  { id: 'seoul_kma', regionId: 'seoul', name: '육군사관학교', shortName: '육사', city: '노원구', type: '사관학교', minLevel: 7, tier: 5, baseValue: 14500, accent: '#14532d', secondary: '#fbbf24', motif: 'shield', desc: '화랑대에서 국가 안보를 책임질 정예 장교를 양성하는 사관학교.' },

  { id: 'seoul_hanyang', regionId: 'seoul', name: '한양대학교 서울캠퍼스', shortName: '한양대', city: '성동구', type: '사립', minLevel: 8, tier: 5, baseValue: 20000, accent: '#0f2d5e', secondary: '#93c5fd', motif: 'gear', desc: '실용학풍과 전통의 공학 명문, 수많은 산업계 리더를 배출.' },
  { id: 'seoul_skku', regionId: 'seoul', name: '성균관대학교 인문사회과학캠퍼스', shortName: '성균관대', city: '종로구', type: '사립', minLevel: 8, tier: 5, baseValue: 21000, accent: '#166534', secondary: '#facc15', motif: 'book', desc: '600년 넘는 역사 위에서 글로벌 연구력을 이어가는 인문사회 본교.' },
  { id: 'seoul_sogang', regionId: 'seoul', name: '서강대학교', shortName: '서강대', city: '마포구', type: '사립', minLevel: 8, tier: 5, baseValue: 22000, accent: '#7f1d1d', secondary: '#fde68a', motif: 'crown', desc: '소수정예 알바트로스 학풍과 금융·경제·공학 다전공의 최강자.' },

  { id: 'seoul_korea', regionId: 'seoul', name: '고려대학교 서울캠퍼스', shortName: '고려대', city: '성북구', type: '사립', minLevel: 9, tier: 5, baseValue: 30000, accent: '#7f1d1d', secondary: '#f87171', motif: 'shield', desc: '안암골 호랑이의 기상, 자유·정의·진리를 내세운 최상위 사립 명문.' },
  { id: 'seoul_yonsei', regionId: 'seoul', name: '연세대학교 신촌캠퍼스', shortName: '연세대', city: '서대문구', type: '사립', minLevel: 10, tier: 5, baseValue: 40000, accent: '#1e3a8a', secondary: '#e2e8f0', motif: 'shield', desc: '백양로와 독수리의 상징, 국내 최상위권 연구·교육의 전당.' },
  { id: 'seoul_snu', regionId: 'seoul', name: '서울대학교', shortName: '서울대', city: '관악구', type: '국립대학법인', minLevel: 11, tier: 6, baseValue: 70000, accent: '#0f1f5c', secondary: '#fbbf24', motif: 'crown', desc: '관악산 기슭, 모든 수험생과 어머니가 꿈꾸는 대한민국 최고학부.' },

  // ===================== 2. 경기도 (gyeonggi, 42개) =====================
  { id: 'gyeonggi_ptu', regionId: 'gyeonggi', name: '평택대학교', shortName: '평택대', city: '평택시', type: '사립', minLevel: 1, tier: 1, baseValue: 900, accent: '#1d4ed8', secondary: '#93c5fd', motif: 'book', desc: '경기 남부 물류·반도체 거점 도시에 자리한 사립 종합대학.' },
  { id: 'gyeonggi_osan', regionId: 'gyeonggi', name: '오산대학교', shortName: '오산대', city: '오산시', type: '전문대학', minLevel: 1, tier: 1, baseValue: 930, accent: '#0369a1', secondary: '#7dd3fc', motif: 'gear', desc: '오산역 인근에서 항공·뷰티·e스포츠 실무를 교육하는 전문대학.' },
  { id: 'gyeonggi_yeojoo', regionId: 'gyeonggi', name: '여주대학교', shortName: '여주대', city: '여주시', type: '전문대학', minLevel: 1, tier: 1, baseValue: 980, accent: '#0f766e', secondary: '#5eead4', motif: 'star', desc: '여주시에서 간호·실용음악·군사 실무 인재를 양성하는 전문대학.' },
  { id: 'gyeonggi_uhs', regionId: 'gyeonggi', name: '협성대학교', shortName: '협성대', city: '화성시', type: '사립', minLevel: 1, tier: 1, baseValue: 1000, accent: '#0369a1', secondary: '#bae6fd', motif: 'shield', desc: '화성시 봉담읍에서 인성·예술·실무 교육을 이어가는 대학.' },
  { id: 'gyeonggi_hsmu', regionId: 'gyeonggi', name: '화성의과학대학교', shortName: '화성의과학대', city: '화성시', type: '사립', minLevel: 1, tier: 1, baseValue: 1050, accent: '#0f766e', secondary: '#5eead4', motif: 'laurel', desc: '간호·보건·의과학 분야로 새롭게 도약 중인 화성 소재 대학.' },
  { id: 'gyeonggi_ansan', regionId: 'gyeonggi', name: '안산대학교', shortName: '안산대', city: '안산시', type: '전문대학', minLevel: 1, tier: 1, baseValue: 1080, accent: '#0284c7', secondary: '#bae6fd', motif: 'laurel', desc: '간호·물리치료·임상병리 보건계열 명문 안산시 전문대학.' },
  { id: 'gyeonggi_kb', regionId: 'gyeonggi', name: '경복대학교', shortName: '경복대', city: '남양주시', type: '전문대학', minLevel: 1, tier: 1, baseValue: 1120, accent: '#1e3a8a', secondary: '#93c5fd', motif: 'shield', desc: '수도권 최상위 취업률과 진접역 초역세권 남양주 전문대학.' },
  { id: 'gyeonggi_hanshin', regionId: 'gyeonggi', name: '한신대학교', shortName: '한신대', city: '오산시', type: '사립', minLevel: 1, tier: 1, baseValue: 1150, accent: '#6d28d9', secondary: '#c4b5fd', motif: 'star', desc: '인문·사회과학 전통이 깊은 오산시의 종합 사립대학교.' },

  { id: 'gyeonggi_usw', regionId: 'gyeonggi', name: '수원대학교', shortName: '수원대', city: '화성시', type: '사립', minLevel: 2, tier: 2, baseValue: 1500, accent: '#0369a1', secondary: '#7dd3fc', motif: 'tower', desc: '화성시 봉담읍에 위치한 규모 있는 수도권 종합 사립대.' },
  { id: 'gyeonggi_bucheon', regionId: 'gyeonggi', name: '부천대학교', shortName: '부천대', city: '부천시', type: '전문대학', minLevel: 2, tier: 2, baseValue: 1540, accent: '#1d4ed8', secondary: '#93c5fd', motif: 'gear', desc: '부천 도심에서 건축·간호·호텔조리 실무 인재를 키우는 전문대.' },
  { id: 'gyeonggi_anyang', regionId: 'gyeonggi', name: '안양대학교 안양캠퍼스', shortName: '안양대', city: '안양시', type: '사립', minLevel: 2, tier: 2, baseValue: 1600, accent: '#1d4ed8', secondary: '#93c5fd', motif: 'book', desc: '수리산 자락에서 인문·IT 융합 교육을 펼치는 안양 본교.' },
  { id: 'gyeonggi_yuhan', regionId: 'gyeonggi', name: '유한대학교', shortName: '유한대', city: '부천시', type: '전문대학', minLevel: 2, tier: 2, baseValue: 1640, accent: '#15803d', secondary: '#86efac', motif: 'laurel', desc: '유일한 박사의 설립 정신을 이어 바이오·공학 실무를 이끄는 전문대.' },
  { id: 'gyeonggi_daelim', regionId: 'gyeonggi', name: '대림대학교', shortName: '대림대', city: '안양시', type: '전문대학', minLevel: 2, tier: 2, baseValue: 1700, accent: '#004c97', secondary: '#38bdf8', motif: 'gear', desc: '자동차·반도체·항공서비스 분야로 인정받는 안양 대표 전문대학.' },
  { id: 'gyeonggi_sungkyul', regionId: 'gyeonggi', name: '성결대학교', shortName: '성결대', city: '안양시', type: '사립', minLevel: 2, tier: 2, baseValue: 1750, accent: '#0e7490', secondary: '#67e8f9', motif: 'shield', desc: '안양 만안구에 자리한 글로벌·예술·복지 특성화 사립대.' },
  { id: 'gyeonggi_yeonsung', regionId: 'gyeonggi', name: '연성대학교', shortName: '연성대', city: '안양시', type: '전문대학', minLevel: 2, tier: 2, baseValue: 1780, accent: '#7c3aed', secondary: '#d8b4fe', motif: 'star', desc: '항공서비스·웹툰·패션·뷰티로 수도권 최상위 인기를 누리는 전문대.' },
  { id: 'gyeonggi_daejin', regionId: 'gyeonggi', name: '대진대학교', shortName: '대진대', city: '포천시', type: '사립', minLevel: 2, tier: 2, baseValue: 1850, accent: '#1e3a8a', secondary: '#fbbf24', motif: 'laurel', desc: '경기 북부를 대표하는 넓은 캠퍼스의 종합 사립대학교.' },

  { id: 'gyeonggi_kangnam', regionId: 'gyeonggi', name: '강남대학교', shortName: '강남대', city: '용인시', type: '사립', minLevel: 3, tier: 3, baseValue: 2400, accent: '#0284c7', secondary: '#bae6fd', motif: 'book', desc: '사회복지·특수교육 분야의 오랜 명성을 지닌 용인 기흥구 대학.' },
  { id: 'gyeonggi_ck', regionId: 'gyeonggi', name: '청강문화산업대학교', shortName: '청강대', city: '이천시', type: '전문대학', minLevel: 3, tier: 3, baseValue: 2480, accent: '#9333ea', secondary: '#f0abfc', motif: 'star', desc: '웹툰·게임·애니메이션·푸드 콘텐츠 분야 국내 독보적 특성화 명문.' },
  { id: 'gyeonggi_yongin', regionId: 'gyeonggi', name: '용인대학교', shortName: '용인대', city: '용인시', type: '사립', minLevel: 3, tier: 3, baseValue: 2550, accent: '#15803d', secondary: '#86efac', motif: 'shield', desc: '유도·태권도 등 무도와 문화예술 분야에서 독보적인 대학.' },
  { id: 'gyeonggi_dima', regionId: 'gyeonggi', name: '동아방송예술대학교', shortName: '동아방송예대', city: '안성시', type: '전문대학', minLevel: 3, tier: 3, baseValue: 2620, accent: '#e11d48', secondary: '#fda4af', motif: 'star', desc: '방송제작·실용음악·K-POP 인재를 쏟아내는 방송예술 특화 명문.' },
  { id: 'gyeonggi_shinhan', regionId: 'gyeonggi', name: '신한대학교', shortName: '신한대', city: '의정부시', type: '사립', minLevel: 3, tier: 3, baseValue: 2700, accent: '#0f766e', secondary: '#5eead4', motif: 'star', desc: '의정부·동두천 이원화 캠퍼스로 보건·사회공헌을 선도하는 대학.' },
  { id: 'gyeonggi_nonghyup', regionId: 'gyeonggi', name: '농협대학교', shortName: '농협대', city: '고양시', type: '전문대학', minLevel: 3, tier: 3, baseValue: 2750, accent: '#15803d', secondary: '#fde047', motif: 'laurel', desc: '협동조합·금융·농산업 리더를 양성하는 최상위 취업 특화 특수 전문대.' },
  { id: 'gyeonggi_hansei', regionId: 'gyeonggi', name: '한세대학교', shortName: '한세대', city: '군포시', type: '사립', minLevel: 3, tier: 3, baseValue: 2800, accent: '#1d4ed8', secondary: '#93c5fd', motif: 'laurel', desc: '군포시 당정동에 위치한 간호·예술·경찰행정 강점 사립대.' },
  { id: 'gyeonggi_seoularts', regionId: 'gyeonggi', name: '서울예술대학교', shortName: '서울예대', city: '안산시', type: '전문대학', minLevel: 3, tier: 3, baseValue: 2850, accent: '#b91c1c', secondary: '#fde047', motif: 'crown', desc: '영화·연기·문예창작·실용음악 거장을 배출하는 대한민국 예술 사관학교.' },

  { id: 'gyeonggi_kyonggi', regionId: 'gyeonggi', name: '경기대학교 수원캠퍼스', shortName: '경기대', city: '수원시', type: '사립', minLevel: 4, tier: 3, baseValue: 3700, accent: '#0f766e', secondary: '#5eead4', motif: 'star', desc: '광교신도시 인근, 관광·경찰행정·공학으로 잘 알려진 대학.' },
  { id: 'gyeonggi_tuk', regionId: 'gyeonggi', name: '한국공학대학교', shortName: '한국공학대', city: '시흥시', type: '사립', minLevel: 4, tier: 3, baseValue: 3950, accent: '#1e40af', secondary: '#38bdf8', motif: 'gear', desc: '반월·시화 국가산업단지와 호흡하는 실전 공학 특성화 대학.' },
  { id: 'gyeonggi_hknu', regionId: 'gyeonggi', name: '한경국립대학교', shortName: '한경국립대', city: '안성시', type: '국립', minLevel: 4, tier: 3, baseValue: 4200, accent: '#004c97', secondary: '#86efac', motif: 'tower', desc: '경기도 유일의 일반 국립 종합대로 농생명·복지·공학이 강세.' },

  { id: 'gyeonggi_gachon', regionId: 'gyeonggi', name: '가천대학교 글로벌캠퍼스', shortName: '가천대', city: '성남시', type: '사립', minLevel: 5, tier: 4, baseValue: 5600, accent: '#0284c7', secondary: '#bae6fd', motif: 'tower', desc: '가천대역 직결 초역세권과 급성장 중인 AI·반도체 특성화 대학.' },
  { id: 'gyeonggi_mju_nat', regionId: 'gyeonggi', name: '명지대학교 자연캠퍼스', shortName: '명지대(자연)', city: '용인시', type: '사립', minLevel: 5, tier: 4, baseValue: 5850, accent: '#003876', secondary: '#38bdf8', motif: 'gear', desc: '건축·공학·스포츠 특성화가 집약된 용인 처인구 자연캠퍼스.' },
  { id: 'gyeonggi_cuk', regionId: 'gyeonggi', name: '가톨릭대학교 성심교정', shortName: '가톨릭대', city: '부천시', type: '사립', minLevel: 5, tier: 4, baseValue: 6100, accent: '#1e3a8a', secondary: '#e2e8f0', motif: 'shield', desc: '약학·생명공학·심리학으로 유명한 부천 역곡의 명문 본교.' },
  { id: 'gyeonggi_eulji_sn', regionId: 'gyeonggi', name: '을지대학교 성남캠퍼스', shortName: '을지대(성남)', city: '성남시', type: '사립', minLevel: 5, tier: 4, baseValue: 6350, accent: '#0f766e', secondary: '#fde047', motif: 'laurel', desc: '간호·보건의료 특성화와 최상위권 취업률로 이름난 성남 캠퍼스.' },

  { id: 'gyeonggi_dankook', regionId: 'gyeonggi', name: '단국대학교 죽전캠퍼스', shortName: '단국대(죽전)', city: '용인시', type: '사립', minLevel: 6, tier: 4, baseValue: 8400, accent: '#003876', secondary: '#93c5fd', motif: 'shield', desc: '용인 죽전의 쾌적한 캠퍼스에서 인문·IT·경영을 이끄는 사립 명문.' },
  { id: 'gyeonggi_dongguk_bmc', regionId: 'gyeonggi', name: '동국대학교 바이오메디캠퍼스', shortName: '동국대(BMC)', city: '고양시', type: '사립', minLevel: 6, tier: 4, baseValue: 8700, accent: '#ea580c', secondary: '#fed7aa', motif: 'laurel', desc: '의학·한의학·약학·바이오가 집약된 고양시 일산동구 캠퍼스.' },
  { id: 'gyeonggi_cau_davinci', regionId: 'gyeonggi', name: '중앙대학교 다빈치캠퍼스', shortName: '중앙대(안성)', city: '안성시', type: '사립', minLevel: 6, tier: 4, baseValue: 8950, accent: '#1d4ed8', secondary: '#93c5fd', motif: 'star', desc: '예술·스포츠·생명공학 특성화로 명성을 떨치는 안성 캠퍼스.' },
  { id: 'gyeonggi_hufs_global', regionId: 'gyeonggi', name: '한국외국어대학교 글로벌캠퍼스', shortName: '한국외대(글로벌)', city: '용인시', type: '사립', minLevel: 6, tier: 4, baseValue: 9250, accent: '#0f766e', secondary: '#5eead4', motif: 'book', desc: '글로벌 융합인재와 통번역·공학이 공존하는 용인 모현 캠퍼스.' },

  { id: 'gyeonggi_kau', regionId: 'gyeonggi', name: '한국항공대학교', shortName: '한국항공대', city: '고양시', type: '사립', minLevel: 7, tier: 4, baseValue: 12500, accent: '#1d4ed8', secondary: '#38bdf8', motif: 'star', desc: '항공운항·항공우주공학 분야의 독보적 명문 특성화 대학.' },
  { id: 'gyeonggi_ginue_gg', regionId: 'gyeonggi', name: '경인교육대학교 경기캠퍼스', shortName: '경인교대(경기)', city: '안양시', type: '교육대학', minLevel: 7, tier: 4, baseValue: 13000, accent: '#047857', secondary: '#fde047', motif: 'book', desc: '경기도 초등교원 양성을 책임지는 안양시 석수동 캠퍼스.' },
  { id: 'gyeonggi_cha', regionId: 'gyeonggi', name: '차의과학대학교', shortName: '차의과학대', city: '포천시', type: '사립', minLevel: 7, tier: 4, baseValue: 13000, accent: '#4338ca', secondary: '#c4b5fd', motif: 'laurel', desc: '줄기세포·바이오·약학·의생명 연구로 세계적 명성을 지닌 특화 대학.' },

  { id: 'gyeonggi_ajou', regionId: 'gyeonggi', name: '아주대학교', shortName: '아주대', city: '수원시', type: '사립', minLevel: 8, tier: 5, baseValue: 19000, accent: '#004c97', secondary: '#fbbf24', motif: 'laurel', desc: '공과대학과 의과대학의 탄탄한 경쟁력으로 손꼽히는 경기권 강자.' },
  { id: 'gyeonggi_hanyang_erica', regionId: 'gyeonggi', name: '한양대학교 ERICA', shortName: '한양대(ERICA)', city: '안산시', type: '사립', minLevel: 8, tier: 5, baseValue: 20000, accent: '#0f2d5e', secondary: '#38bdf8', motif: 'gear', desc: '산학협력의 롤모델로 약학·반도체·로봇 분야를 선도하는 캠퍼스.' },
  { id: 'gyeonggi_khu_global', regionId: 'gyeonggi', name: '경희대학교 국제캠퍼스', shortName: '경희대(국제)', city: '용인시', type: '사립', minLevel: 9, tier: 5, baseValue: 27000, accent: '#991b1b', secondary: '#fca5a5', motif: 'crown', desc: '공과대학·전자정보·외국어·체육이 집중된 경희대 이원화 캠퍼스.' },
  { id: 'gyeonggi_skku_nsc', regionId: 'gyeonggi', name: '성균관대학교 자연과학캠퍼스', shortName: '성균관대(자과)', city: '수원시', type: '사립', minLevel: 10, tier: 5, baseValue: 39000, accent: '#166534', secondary: '#facc15', motif: 'crown', desc: '반도체·약학·공학 연구가 세계적 수준으로 집약된 최상위 캠퍼스.' },

  // ===================== 3. 부산광역시 (busan, 20개) =====================
  { id: 'busan_silla', regionId: 'busan', name: '신라대학교', shortName: '신라대', city: '사상구', type: '사립', minLevel: 1, tier: 1, baseValue: 900, accent: '#2563eb', secondary: '#93c5fd', motif: 'book', desc: '백양산 전경을 내려다보는 사상구의 교육 중심 대학.' },
  { id: 'busan_bwc', regionId: 'busan', name: '부산여자대학교', shortName: '부산여대', city: '부산진구', type: '전문대학', minLevel: 1, tier: 1, baseValue: 940, accent: '#be123c', secondary: '#fda4af', motif: 'laurel', desc: '항공·간호·유아교육 특성화가 돋보이는 부산진구 여자 전문대학.' },
  { id: 'busan_bsks', regionId: 'busan', name: '부산경상대학교', shortName: '부산경상대', city: '연제구', type: '전문대학', minLevel: 1, tier: 1, baseValue: 980, accent: '#0284c7', secondary: '#7dd3fc', motif: 'book', desc: '연제구 연산동에 자리한 경영·IT·웹툰 실무 중심 전문대학.' },
  { id: 'busan_ysu_hd', regionId: 'busan', name: '영산대학교 해운대캠퍼스', shortName: '영산대(해운대)', city: '해운대구', type: '사립', minLevel: 1, tier: 1, baseValue: 1000, accent: '#0369a1', secondary: '#7dd3fc', motif: 'star', desc: '해운대 관광·호텔·조리·웹툰 특성화가 빛나는 캠퍼스.' },
  { id: 'busan_bist', regionId: 'busan', name: '부산과학기술대학교', shortName: '부산과기대', city: '북구', type: '전문대학', minLevel: 1, tier: 1, baseValue: 1050, accent: '#0f766e', secondary: '#5eead4', motif: 'gear', desc: '실무 기술과 산학협력 중심으로 성장한 부산 북구의 전문대학.' },

  { id: 'busan_deu', regionId: 'busan', name: '동의대학교', shortName: '동의대', city: '부산진구', type: '사립', minLevel: 2, tier: 2, baseValue: 1500, accent: '#0e7490', secondary: '#67e8f9', motif: 'shield', desc: '가야동에 자리한 부산 대표 종합 사립대로 한의학과 보건계열이 강세.' },
  { id: 'busan_kit', regionId: 'busan', name: '경남정보대학교', shortName: '경남정보대', city: '사상구', type: '전문대학', minLevel: 2, tier: 2, baseValue: 1560, accent: '#1d4ed8', secondary: '#93c5fd', motif: 'gear', desc: '반도체·AI·간호 실무 교육으로 부산 최상위권 규모의 대표 전문대.' },
  { id: 'busan_tu', regionId: 'busan', name: '동명대학교', shortName: '동명대', city: '남구', type: '사립', minLevel: 2, tier: 2, baseValue: 1600, accent: '#1d4ed8', secondary: '#93c5fd', motif: 'gear', desc: '실용·창업·AI 교육 혁신을 추진하는 부산 남구의 사립대.' },
  { id: 'busan_dit', regionId: 'busan', name: '동의과학대학교', shortName: '동의과학대', city: '부산진구', type: '전문대학', minLevel: 2, tier: 2, baseValue: 1680, accent: '#0f766e', secondary: '#5eead4', motif: 'laurel', desc: '간호·물리치료·자동차 공학 산학협력으로 유명한 부산진구 전문대.' },
  { id: 'busan_kosin', regionId: 'busan', name: '고신대학교', shortName: '고신대', city: '영도구', type: '사립', minLevel: 2, tier: 2, baseValue: 1750, accent: '#4338ca', secondary: '#c4b5fd', motif: 'laurel', desc: '의과대학과 복음병원을 보유한 영도구의 보건의료 강점 대학.' },

  { id: 'busan_kyungsung', regionId: 'busan', name: '경성대학교', shortName: '경성대', city: '남구', type: '사립', minLevel: 3, tier: 3, baseValue: 2400, accent: '#0369a1', secondary: '#bae6fd', motif: 'star', desc: '활기찬 대학가와 약학·예술·디지털미디어로 이름난 남구의 대학.' },
  { id: 'busan_bhu', regionId: 'busan', name: '부산보건대학교', shortName: '부산보건대', city: '사하구', type: '전문대학', minLevel: 3, tier: 3, baseValue: 2460, accent: '#15803d', secondary: '#86efac', motif: 'laurel', desc: '서부산권 간호·보건의료·웰니스 특화 교육의 거점 전문대학.' },
  { id: 'busan_dsu', regionId: 'busan', name: '동서대학교', shortName: '동서대', city: '사상구', type: '사립', minLevel: 3, tier: 3, baseValue: 2500, accent: '#b91c1c', secondary: '#fca5a5', motif: 'tower', desc: '영화·영상·디자인·콘텐츠 분야의 아시아 대표 특성화 사립대.' },
  { id: 'busan_cup', regionId: 'busan', name: '부산가톨릭대학교', shortName: '부산가톨릭대', city: '금정구', type: '사립', minLevel: 3, tier: 3, baseValue: 2650, accent: '#1e3a8a', secondary: '#93c5fd', motif: 'book', desc: '간호·보건·환경 분야의 탄탄한 교육 역량을 갖춘 금정구 대학.' },
  { id: 'busan_bufs', regionId: 'busan', name: '부산외국어대학교', shortName: '부산외대', city: '금정구', type: '사립', minLevel: 3, tier: 3, baseValue: 2800, accent: '#0f766e', secondary: '#5eead4', motif: 'book', desc: '남산동 캠퍼스에서 다국어·글로벌 비즈니스 인재를 길러내는 대학.' },

  { id: 'busan_donga', regionId: 'busan', name: '동아대학교', shortName: '동아대', city: '사하구', type: '사립', minLevel: 4, tier: 3, baseValue: 3800, accent: '#1e3a8a', secondary: '#f59e0b', motif: 'laurel', desc: '오랜 역사와 두터운 동문 네트워크를 지닌 부산 대표 명문 사립.' },
  { id: 'busan_kmou', regionId: 'busan', name: '국립한국해양대학교', shortName: '한국해양대', city: '영도구', type: '국립', minLevel: 5, tier: 4, baseValue: 5750, accent: '#0c4a6e', secondary: '#38bdf8', motif: 'tower', desc: '아치섬 캠퍼스에서 대한민국 해운·해양공학 인재를 길러내는 국립대.' },
  { id: 'busan_pknu', regionId: 'busan', name: '국립부경대학교', shortName: '부경대', city: '남구', type: '국립', minLevel: 6, tier: 4, baseValue: 8750, accent: '#1d4ed8', secondary: '#34d399', motif: 'gear', desc: '광안리 인근 평지 캠퍼스로 유명한 수산·해양·공학 강점 국립대.' },
  { id: 'busan_bnue', regionId: 'busan', name: '부산교육대학교', shortName: '부산교대', city: '연제구', type: '교육대학', minLevel: 7, tier: 5, baseValue: 13000, accent: '#0f766e', secondary: '#fde047', motif: 'book', desc: '동남권 초등교육 인재 양성의 산실로 높은 선호도를 유지.' },
  { id: 'busan_pusan', regionId: 'busan', name: '부산대학교', shortName: '부산대', city: '금정구', type: '국립', minLevel: 8, tier: 5, baseValue: 22000, accent: '#003876', secondary: '#93c5fd', motif: 'crown', desc: '금정산 아래 동남권 최고의 거점 국립대학교.' },

  // ===================== 4. 대구광역시 (daegu, 14개 — 경산시 소재 대학 절대 제외) =====================
  { id: 'daegu_ttc', regionId: 'daegu', name: '대구공업대학교', shortName: '대구공대', city: '달서구', type: '전문대학', minLevel: 1, tier: 1, baseValue: 900, accent: '#ea580c', secondary: '#fdba74', motif: 'gear', desc: '대구 달서구에서 실무 중심 기술 인재를 양성하는 전문대학.' },
  { id: 'daegu_kopo', regionId: 'daegu', name: '한국폴리텍VI대학 대구캠퍼스', shortName: '폴리텍(대구)', city: '서구', type: '기능대학', minLevel: 1, tier: 1, baseValue: 950, accent: '#0369a1', secondary: '#7dd3fc', motif: 'gear', desc: '대구 서구에서 스마트제조·기계·전기 실무 기술인을 양성하는 기능대학.' },
  { id: 'daegu_sc', regionId: 'daegu', name: '수성대학교', shortName: '수성대', city: '수성구', type: '전문대학', minLevel: 1, tier: 1, baseValue: 1000, accent: '#0284c7', secondary: '#7dd3fc', motif: 'book', desc: '수성구 만촌동에 자리한 간호·보건·뷰티 특성화 전문대학.' },

  { id: 'daegu_tsu', regionId: 'daegu', name: '대구과학대학교', shortName: '대구과학대', city: '북구', type: '전문대학', minLevel: 2, tier: 2, baseValue: 1500, accent: '#0e7490', secondary: '#67e8f9', motif: 'star', desc: '간호·치위생·식품 등 보건실무 교육에 강한 대구 북구 대학.' },
  { id: 'daegu_knou', regionId: 'daegu', name: '한국방송통신대학교 대구·경북지역대학', shortName: '방통대(대구)', city: '달서구', type: '방송통신대', minLevel: 2, tier: 2, baseValue: 1550, accent: '#1d4ed8', secondary: '#fde047', motif: 'book', desc: '대구 달서구 두류동에서 영남권 평생교육을 지원하는 국립 원격캠퍼스.' },
  { id: 'daegu_kmcu', regionId: 'daegu', name: '계명문화대학교', shortName: '계명문화대', city: '달서구', type: '전문대학', minLevel: 2, tier: 2, baseValue: 1600, accent: '#1e3a8a', secondary: '#93c5fd', motif: 'laurel', desc: '문화·예술·보건·조리 분야에서 오랜 전통을 지닌 전문대학.' },
  { id: 'daegu_ync', regionId: 'daegu', name: '영남이공대학교', shortName: '영남이공대', city: '남구', type: '전문대학', minLevel: 2, tier: 2, baseValue: 1750, accent: '#0284c7', secondary: '#bae6fd', motif: 'gear', desc: '높은 취업률과 산학협력으로 인정받는 대구 남구의 실무 명문.' },

  { id: 'daegu_yjc', regionId: 'daegu', name: '영진전문대학교', shortName: '영진전문대', city: '북구', type: '전문대학', minLevel: 3, tier: 3, baseValue: 2600, accent: '#0f766e', secondary: '#5eead4', motif: 'star', desc: '주문식 교육으로 국내 최고 수준의 해외·대기업 취업 성과를 기록.' },
  { id: 'daegu_dhc', regionId: 'daegu', name: '대구보건대학교', shortName: '대구보건대', city: '북구', type: '전문대학', minLevel: 3, tier: 3, baseValue: 2750, accent: '#15803d', secondary: '#86efac', motif: 'laurel', desc: '보건의료 특성화로 전국 최상위권 취업 성과를 내는 전문대학.' },

  { id: 'daegu_kmu', regionId: 'daegu', name: '계명대학교', shortName: '계명대', city: '달서구', type: '사립', minLevel: 4, tier: 3, baseValue: 4400, accent: '#1e3a8a', secondary: '#fca5a5', motif: 'tower', desc: '아름다운 붉은 벽돌 캠퍼스와 의과·약학·예술 분야가 빛나는 대구 사립대.' },
  { id: 'daegu_dnue', regionId: 'daegu', name: '대구교육대학교', shortName: '대구교대', city: '남구', type: '교육대학', minLevel: 6, tier: 4, baseValue: 9250, accent: '#047857', secondary: '#fcd34d', motif: 'book', desc: '대구·경북 초등교원 양성의 전통 명문 교육대학교.' },
  { id: 'daegu_knu_dongin', regionId: 'daegu', name: '경북대학교 동인동캠퍼스', shortName: '경북대(의치)', city: '중구', type: '국립', minLevel: 7, tier: 5, baseValue: 13500, accent: '#b91c1c', secondary: '#fda4af', motif: 'laurel', desc: '대구 중구 경북대병원과 맞닿아 의과·치과·간호 인재를 기르는 메디컬 캠퍼스.' },
  { id: 'daegu_knu', regionId: 'daegu', name: '경북대학교 대구캠퍼스', shortName: '경북대', city: '북구', type: '국립', minLevel: 8, tier: 5, baseValue: 20500, accent: '#b91c1c', secondary: '#f59e0b', motif: 'laurel', desc: '전자공학·IT·의치학 분야에서 명성이 높은 대구·경북 거점 국립대.' },
  { id: 'daegu_dgist', regionId: 'daegu', name: '대구경북과학기술원', shortName: 'DGIST', city: '달성군', type: '과학기술원', minLevel: 10, tier: 6, baseValue: 52500, accent: '#1e40af', secondary: '#38bdf8', motif: 'crown', desc: '융복합 과학기술 연구로 세계를 선도하는 대구의 특별법 과기원.' },

  // ===================== 5. 인천광역시 (incheon, 17개) =====================
  { id: 'incheon_anyang', regionId: 'incheon', name: '안양대학교 강화캠퍼스', shortName: '안양대(강화)', city: '강화군', type: '사립', minLevel: 1, tier: 1, baseValue: 900, accent: '#0369a1', secondary: '#7dd3fc', motif: 'book', desc: '강화도의 맑은 공기 속에서 학문을 닦는 특성화 캠퍼스.' },
  { id: 'incheon_kopo', regionId: 'incheon', name: '한국폴리텍II대학 인천캠퍼스', shortName: '폴리텍(인천)', city: '부평구', type: '기능대학', minLevel: 1, tier: 1, baseValue: 950, accent: '#1d4ed8', secondary: '#93c5fd', motif: 'gear', desc: '부평구에서 스마트팩토리·반도체·전기 실무를 선도하는 기능대학.' },
  { id: 'incheon_jeiu', regionId: 'incheon', name: '재능대학교', shortName: '재능대', city: '동구', type: '전문대학', minLevel: 1, tier: 1, baseValue: 1000, accent: '#0e7490', secondary: '#67e8f9', motif: 'gear', desc: 'AI·송도 바이오 실무 인력을 양성하는 인천 대표 전문대학.' },

  { id: 'incheon_iccu', regionId: 'incheon', name: '인천가톨릭대학교', shortName: '인천가톨릭대', city: '연수구', type: '사립', minLevel: 2, tier: 2, baseValue: 1500, accent: '#4338ca', secondary: '#c4b5fd', motif: 'shield', desc: '조형예술과 신학 교육에 특화된 인천 소재 가톨릭 대학.' },
  { id: 'incheon_chungwoon_ic', regionId: 'incheon', name: '청운대학교 인천캠퍼스', shortName: '청운대(인천)', city: '미추홀구', type: '산업대학', minLevel: 2, tier: 2, baseValue: 1600, accent: '#1d4ed8', secondary: '#93c5fd', motif: 'tower', desc: '미추홀구에 자리해 공학·경영 실무 교육을 운영하는 캠퍼스.' },
  { id: 'incheon_kiwu', regionId: 'incheon', name: '경인여자대학교', shortName: '경인여대', city: '계양구', type: '전문대학', minLevel: 2, tier: 2, baseValue: 1750, accent: '#be123c', secondary: '#fda4af', motif: 'laurel', desc: '간호·항공·보건 분야로 이름이 높은 계양구 여자 전문대학.' },

  { id: 'incheon_gachon_med', regionId: 'incheon', name: '가천대학교 메디컬캠퍼스', shortName: '가천대(메디컬)', city: '연수구', type: '사립', minLevel: 3, tier: 3, baseValue: 2650, accent: '#0284c7', secondary: '#38bdf8', motif: 'star', desc: '약학·간호·보건의료 인재를 집중 양성하는 인천 메디컬 캠퍼스.' },
  { id: 'incheon_inhatc', regionId: 'incheon', name: '인하공업전문대학', shortName: '인하공전', city: '미추홀구', type: '전문대학', minLevel: 3, tier: 3, baseValue: 2850, accent: '#00498c', secondary: '#7dd3fc', motif: 'gear', desc: '항공운항과·공학계열로 전국 최상위권 인기를 누리는 전문대학.' },

  { id: 'incheon_sunykorea', regionId: 'incheon', name: '한국뉴욕주립대학교', shortName: '뉴욕주립대(송도)', city: '연수구', type: '외국대학', minLevel: 4, tier: 3, baseValue: 3850, accent: '#991b1b', secondary: '#fca5a5', motif: 'globe', desc: '송도 인천글로벌캠퍼스(IGC)에 개교한 미국 스토니브룩대 확장 캠퍼스.' },
  { id: 'incheon_gmukorea', regionId: 'incheon', name: '한국조지메이슨대학교', shortName: '조지메이슨(송도)', city: '연수구', type: '외국대학', minLevel: 4, tier: 3, baseValue: 3950, accent: '#15803d', secondary: '#fde047', motif: 'book', desc: '경제·국제학·분쟁분석·데이터과학을 미국 본교 학위로 수여하는 IGC 캠퍼스.' },
  { id: 'incheon_ghent', regionId: 'incheon', name: '겐트대학교 글로벌캠퍼스', shortName: '겐트대(송도)', city: '연수구', type: '외국대학', minLevel: 4, tier: 3, baseValue: 4050, accent: '#1d4ed8', secondary: '#fde047', motif: 'laurel', desc: '벨기에 생명공학·식품·환경 명문 겐트대의 아시아 유일 글로벌 캠퍼스.' },
  { id: 'incheon_utah', regionId: 'incheon', name: '유타대학교 아시아캠퍼스', shortName: '유타대(송도)', city: '연수구', type: '외국대학', minLevel: 4, tier: 3, baseValue: 4150, accent: '#b91c1c', secondary: '#e2e8f0', motif: 'star', desc: '영화영상·게임·심리·도시계획 분야 미국 유타대 송도 아시아 캠퍼스.' },
  { id: 'incheon_fitkorea', regionId: 'incheon', name: '한국뉴욕주립대학교 FIT', shortName: 'FIT(송도)', city: '연수구', type: '외국대학', minLevel: 4, tier: 3, baseValue: 4250, accent: '#7c3aed', secondary: '#f0abfc', motif: 'star', desc: '세계 패션·디자인 명문 뉴욕 FIT의 송도 글로벌 캠퍼스.' },

  { id: 'incheon_inu', regionId: 'incheon', name: '인천대학교', shortName: '인천대', city: '연수구', type: '국립대학법인', minLevel: 5, tier: 4, baseValue: 5950, accent: '#00498c', secondary: '#f59e0b', motif: 'tower', desc: '송도국제도시에 자리한 인천 대표 국립대학법인.' },
  { id: 'incheon_ginue', regionId: 'incheon', name: '경인교육대학교 인천캠퍼스', shortName: '경인교대', city: '계양구', type: '교육대학', minLevel: 6, tier: 4, baseValue: 9250, accent: '#0f766e', secondary: '#fde047', motif: 'book', desc: '수도권 초등교원 양성의 핵심 거점인 인천 계양구 캠퍼스.' },
  { id: 'incheon_inha', regionId: 'incheon', name: '인하대학교', shortName: '인하대', city: '미추홀구', type: '사립', minLevel: 8, tier: 5, baseValue: 18500, accent: '#005baa', secondary: '#93c5fd', motif: 'gear', desc: '기계·항공우주·물류·의학 분야에서 빛나는 인천 전통 명문.' },
  { id: 'incheon_yonsei_intl', regionId: 'incheon', name: '연세대학교 국제캠퍼스', shortName: '연세대(송도)', city: '연수구', type: '사립', minLevel: 9, tier: 5, baseValue: 30000, accent: '#1e3a8a', secondary: '#cbd5e1', motif: 'crown', desc: '글로벌 융합교육과 레지덴셜 칼리지(RC)가 펼쳐지는 송도 캠퍼스.' },

  // ===================== 6. 광주광역시 (gwangju, 15개) =====================
  { id: 'gwangju_songwon', regionId: 'gwangju', name: '송원대학교', shortName: '송원대', city: '남구', type: '사립', minLevel: 1, tier: 1, baseValue: 900, accent: '#16a34a', secondary: '#86efac', motif: 'book', desc: '철도·항공·보건 등 실용 학과를 중심으로 성장한 광주 사립대.' },
  { id: 'gwangju_donggang', regionId: 'gwangju', name: '동강대학교', shortName: '동강대', city: '북구', type: '전문대학', minLevel: 1, tier: 1, baseValue: 950, accent: '#0f766e', secondary: '#5eead4', motif: 'gear', desc: '광주 북구에서 AI·간호·군사 실무 교육을 운영하는 전문대학.' },
  { id: 'gwangju_nambu', regionId: 'gwangju', name: '남부대학교', shortName: '남부대', city: '광산구', type: '사립', minLevel: 1, tier: 1, baseValue: 1000, accent: '#0284c7', secondary: '#7dd3fc', motif: 'star', desc: '수영·스포츠·보건의료 특성화가 돋보이는 광산구 소재 대학.' },
  { id: 'gwangju_kwangshin', regionId: 'gwangju', name: '광신대학교', shortName: '광신대', city: '북구', type: '사립', minLevel: 1, tier: 1, baseValue: 1050, accent: '#4338ca', secondary: '#a5b4fc', motif: 'shield', desc: '광주 북구 양산동에 자리한 신학·사회복지 중심 사립대학.' },

  { id: 'gwangju_gwangju', regionId: 'gwangju', name: '광주대학교', shortName: '광주대', city: '남구', type: '사립', minLevel: 2, tier: 2, baseValue: 1500, accent: '#0284c7', secondary: '#7dd3fc', motif: 'tower', desc: '창업·실무 역량 교육에 주력하는 광주 남구의 종합 사립대.' },
  { id: 'gwangju_seoyeong', regionId: 'gwangju', name: '서영대학교 광주캠퍼스', shortName: '서영대(광주)', city: '북구', type: '전문대학', minLevel: 2, tier: 2, baseValue: 1560, accent: '#1d4ed8', secondary: '#93c5fd', motif: 'gear', desc: '보건·자동차·항공·뷰티 실무 인재를 키우는 광주 북구 전문대.' },
  { id: 'gwangju_kwu', regionId: 'gwangju', name: '광주여자대학교', shortName: '광주여대', city: '광산구', type: '사립', minLevel: 2, tier: 2, baseValue: 1600, accent: '#be123c', secondary: '#fda4af', motif: 'laurel', desc: '항공서비스·미용·양궁으로 전국에 이름을 알린 여자대학.' },
  { id: 'gwangju_ccn', regionId: 'gwangju', name: '기독간호대학교', shortName: '기독간호대', city: '남구', type: '전문대학', minLevel: 2, tier: 2, baseValue: 1680, accent: '#15803d', secondary: '#86efac', motif: 'laurel', desc: '광주 남구 양림동에서 오랜 간호 전통을 이어가는 간호 특화 대학.' },
  { id: 'gwangju_cst', regionId: 'gwangju', name: '조선이공대학교', shortName: '조선이공대', city: '동구', type: '전문대학', minLevel: 2, tier: 2, baseValue: 1750, accent: '#0f766e', secondary: '#5eead4', motif: 'gear', desc: '호남 대표 이공계 실무·산학협력 중심 전문대학.' },

  { id: 'gwangju_honam', regionId: 'gwangju', name: '호남대학교', shortName: '호남대', city: '광산구', type: '사립', minLevel: 3, tier: 3, baseValue: 2550, accent: '#0f766e', secondary: '#5eead4', motif: 'gear', desc: 'AI 특성화 교육과 글로벌 교류로 주목받는 광산구 소재 대학.' },
  { id: 'gwangju_ghu', regionId: 'gwangju', name: '광주보건대학교', shortName: '광주보건대', city: '광산구', type: '전문대학', minLevel: 3, tier: 3, baseValue: 2700, accent: '#15803d', secondary: '#86efac', motif: 'laurel', desc: '간호·임상병리·물리치료 등 보건계열 명문 전문대학.' },

  { id: 'gwangju_chosun', regionId: 'gwangju', name: '조선대학교', shortName: '조선대', city: '동구', type: '사립', minLevel: 4, tier: 3, baseValue: 4100, accent: '#1d4ed8', secondary: '#fbbf24', motif: 'tower', desc: '시민의 뜻으로 설립된 호남 대표 사립 명문으로 의·치·약학이 강세.' },
  { id: 'gwangju_gnue', regionId: 'gwangju', name: '광주교육대학교', shortName: '광주교대', city: '북구', type: '교육대학', minLevel: 6, tier: 4, baseValue: 9000, accent: '#15803d', secondary: '#fde047', motif: 'book', desc: '호남 초등교육 발전을 이끌어 온 전통의 교육대학교.' },
  { id: 'gwangju_jnu', regionId: 'gwangju', name: '전남대학교 광주캠퍼스', shortName: '전남대', city: '북구', type: '국립', minLevel: 8, tier: 5, baseValue: 19500, accent: '#006a4e', secondary: '#86efac', motif: 'laurel', desc: '광주·전남을 대표하는 호남권 최고의 거점 국립대학교.' },
  { id: 'gwangju_gist', regionId: 'gwangju', name: '광주과학기술원', shortName: 'GIST', city: '북구', type: '과학기술원', minLevel: 10, tier: 6, baseValue: 52500, accent: '#be123c', secondary: '#fda4af', motif: 'crown', desc: '세계적 수준의 논문 인용력과 연구력을 보유한 소수정예 과기원.' },

  // ===================== 7. 대전광역시 (daejeon, 17개) =====================
  { id: 'daejeon_paichai', regionId: 'daejeon', name: '배재대학교', shortName: '배재대', city: '서구', type: '사립', minLevel: 1, tier: 1, baseValue: 900, accent: '#1d4ed8', secondary: '#93c5fd', motif: 'book', desc: '한국 근대 교육의 전통을 잇는 대전 서구의 유서 깊은 대학.' },
  { id: 'daejeon_ddit', regionId: 'daejeon', name: '대덕대학교', shortName: '대덕대', city: '유성구', type: '전문대학', minLevel: 1, tier: 1, baseValue: 940, accent: '#0369a1', secondary: '#7dd3fc', motif: 'gear', desc: '대덕특구 국방·반도체·모델 분야 실무 인재를 키우는 유성구 전문대.' },
  { id: 'daejeon_dst', regionId: 'daejeon', name: '대전과학기술대학교', shortName: '대전과기대', city: '서구', type: '전문대학', minLevel: 1, tier: 1, baseValue: 980, accent: '#0f766e', secondary: '#5eead4', motif: 'laurel', desc: '간호·보건·공학 실무 교육으로 오랜 역사를 자랑하는 대전 서구 전문대.' },
  { id: 'daejeon_kbtus', regionId: 'daejeon', name: '한국침례신학대학교', shortName: '침례신학대', city: '유성구', type: '사립', minLevel: 1, tier: 1, baseValue: 1000, accent: '#4338ca', secondary: '#a5b4fc', motif: 'shield', desc: '유성구 하기동에 자리한 유서 깊은 신학·상담 특성화 대학.' },

  { id: 'daejeon_mokwon', regionId: 'daejeon', name: '목원대학교', shortName: '목원대', city: '서구', type: '사립', minLevel: 2, tier: 2, baseValue: 1550, accent: '#991b1b', secondary: '#fca5a5', motif: 'shield', desc: '예술·음악·인문 분야에서 지역 사회와 호흡하는 종합대학.' },
  { id: 'daejeon_wsi', regionId: 'daejeon', name: '우송정보대학', shortName: '우송정보대', city: '동구', type: '전문대학', minLevel: 2, tier: 2, baseValue: 1620, accent: '#b45309', secondary: '#fcd34d', motif: 'star', desc: '제과제빵·조리·철도·반도체 명장 실무 교육의 대전 동구 전문대.' },
  { id: 'daejeon_hit', regionId: 'daejeon', name: '대전보건대학교', shortName: '대전보건대', city: '동구', type: '전문대학', minLevel: 2, tier: 2, baseValue: 1700, accent: '#0f766e', secondary: '#5eead4', motif: 'laurel', desc: '보건의료·간호 분야 높은 취업률을 자랑하는 대전 동구 전문대학.' },

  { id: 'daejeon_dju', regionId: 'daejeon', name: '대전대학교', shortName: '대전대', city: '동구', type: '사립', minLevel: 3, tier: 3, baseValue: 2450, accent: '#0f766e', secondary: '#5eead4', motif: 'star', desc: '한의과대학과 튼튼한 학풍으로 알려진 대전 동구의 대표 사립대.' },
  { id: 'daejeon_woosong', regionId: 'daejeon', name: '우송대학교', shortName: '우송대', city: '동구', type: '사립', minLevel: 3, tier: 3, baseValue: 2650, accent: '#7c2d12', secondary: '#fdba74', motif: 'tower', desc: '글로벌 솔브릿지와 철도·외식조리 분야 특성화로 주목받는 대학.' },

  { id: 'daejeon_konyang_med', regionId: 'daejeon', name: '건양대학교 대전메디컬캠퍼스', shortName: '건양대(메디컬)', city: '서구', type: '사립', minLevel: 4, tier: 3, baseValue: 3800, accent: '#0284c7', secondary: '#bae6fd', motif: 'laurel', desc: '의과대학·간호대학과 건양대병원이 결합된 메디컬 특화 캠퍼스.' },
  { id: 'daejeon_eulji_dj', regionId: 'daejeon', name: '을지대학교 대전캠퍼스', shortName: '을지대(대전)', city: '중구', type: '사립', minLevel: 4, tier: 3, baseValue: 4100, accent: '#1d4ed8', secondary: '#fde047', motif: 'star', desc: '의과대학을 중심으로 중부권 의료 인재를 양성하는 캠퍼스.' },

  { id: 'daejeon_hannam', regionId: 'daejeon', name: '한남대학교', shortName: '한남대', city: '대덕구', type: '사립', minLevel: 5, tier: 4, baseValue: 5600, accent: '#1e3a8a', secondary: '#93c5fd', motif: 'laurel', desc: '대덕특구와 인접해 창업·국제화 역량이 탄탄한 대전 대표 사립대.' },

  { id: 'daejeon_hanbat', regionId: 'daejeon', name: '국립한밭대학교', shortName: '한밭대', city: '유성구', type: '국립', minLevel: 6, tier: 4, baseValue: 8500, accent: '#0369a1', secondary: '#38bdf8', motif: 'gear', desc: '유성구 공학·산학협력 특성화로 전국적 명성을 지닌 국립대.' },
  { id: 'daejeon_afna', regionId: 'daejeon', name: '국군간호사관학교', shortName: '국군간호사관', city: '유성구', type: '사관학교', minLevel: 6, tier: 4, baseValue: 9100, accent: '#14532d', secondary: '#fbbf24', motif: 'shield', desc: '자운대에서 최정예 간호장교를 양성하는 대한민국 유일 사관학교.' },

  { id: 'daejeon_cnu', regionId: 'daejeon', name: '충남대학교', shortName: '충남대', city: '유성구', type: '국립', minLevel: 8, tier: 5, baseValue: 19500, accent: '#004c97', secondary: '#60a5fa', motif: 'shield', desc: '대전·충남권 최고의 거점 국립대로 대덕연구단지와 시너지 발휘.' },
  { id: 'daejeon_ust', regionId: 'daejeon', name: '과학기술연합대학원대학교', shortName: 'UST', city: '유성구', type: '대학원대학', minLevel: 9, tier: 5, baseValue: 28500, accent: '#0f2d5e', secondary: '#38bdf8', motif: 'gear', desc: 'ETRI·KIST·항우연 등 30여 정부출연연구기관이 연합한 국가연구소대학.' },
  { id: 'daejeon_kaist', regionId: 'daejeon', name: '한국과학기술원', shortName: 'KAIST', city: '유성구', type: '과학기술원', minLevel: 10, tier: 6, baseValue: 62000, accent: '#004191', secondary: '#38bdf8', motif: 'crown', desc: '대한민국 이공계 최정점, 세계가 주목하는 과학기술 혁신의 상징.' },

  // ===================== 8. 울산광역시 (ulsan, 6개) =====================
  { id: 'ulsan_choonhae', regionId: 'ulsan', name: '춘해보건대학교', shortName: '춘해보건대', city: '울주군', type: '전문대학', minLevel: 1, tier: 1, baseValue: 950, accent: '#0d9488', secondary: '#99f6e4', motif: 'book', desc: '간호·보건의료 인력 양성에 특화된 울산의 알짜 보건대학.' },
  { id: 'ulsan_kopo', regionId: 'ulsan', name: '한국폴리텍VII대학 울산캠퍼스', shortName: '폴리텍(울산)', city: '중구', type: '기능대학', minLevel: 1, tier: 1, baseValue: 1050, accent: '#0369a1', secondary: '#7dd3fc', motif: 'gear', desc: '자동차·석유화학·조선 산업 현장의 실무 기술 인재 양성소.' },
  { id: 'ulsan_knou', regionId: 'ulsan', name: '한국방송통신대학교 울산지역대학', shortName: '방통대(울산)', city: '중구', type: '방송통신대', minLevel: 2, tier: 2, baseValue: 1650, accent: '#1d4ed8', secondary: '#fde047', motif: 'book', desc: '울산 산업수도 직장인과 시민의 평생학위를 지원하는 국립 원격캠퍼스.' },
  { id: 'ulsan_uc', regionId: 'ulsan', name: '울산과학대학교', shortName: '울산과학대', city: '남구·동구', type: '전문대학', minLevel: 3, tier: 2, baseValue: 2400, accent: '#0369a1', secondary: '#7dd3fc', motif: 'gear', desc: '울산 산업 현장과 밀착해 최상위권 취업 경쟁력을 자랑하는 대학.' },
  { id: 'ulsan_uou', regionId: 'ulsan', name: '울산대학교', shortName: '울산대', city: '남구', type: '사립', minLevel: 5, tier: 4, baseValue: 5950, accent: '#15803d', secondary: '#fbbf24', motif: 'laurel', desc: '아산 의과대학과 탄탄한 산학협력으로 이름난 울산 대표 종합대학.' },
  { id: 'ulsan_unist', regionId: 'ulsan', name: '울산과학기술원', shortName: 'UNIST', city: '울주군', type: '과학기술원', minLevel: 10, tier: 6, baseValue: 54500, accent: '#003876', secondary: '#22d3ee', motif: 'crown', desc: '이차전지·에너지·인공지능 연구로 급부상한 대한민국 4대 과기원.' },

  // ===================== 9. 세종특별자치시 (sejong, 9개) =====================
  { id: 'sejong_kuma', regionId: 'sejong', name: '한국영상대학교', shortName: '한국영상대', city: '장군면', type: '전문대학', minLevel: 1, tier: 1, baseValue: 900, accent: '#7c3aed', secondary: '#c4b5fd', motif: 'star', desc: '방송·영상·콘텐츠 제작에 특화된 세종시의 문화예술 전문대학.' },
  { id: 'sejong_dcu_catholic', regionId: 'sejong', name: '대전가톨릭대학교', shortName: '대전가톨릭대', city: '전의면', type: '사립', minLevel: 2, tier: 2, baseValue: 1600, accent: '#4338ca', secondary: '#a5b4fc', motif: 'book', desc: '세종시 전의면에 위치한 조용하고 깊은 학풍의 사립 신학대학.' },
  { id: 'sejong_hongik', regionId: 'sejong', name: '홍익대학교 세종캠퍼스', shortName: '홍익대(세종)', city: '조치원읍', type: '사립', minLevel: 3, tier: 3, baseValue: 2700, accent: '#1d4ed8', secondary: '#93c5fd', motif: 'shield', desc: '게임·디자인·공학 특성화가 돋보이는 홍익대 세종캠퍼스.' },

  { id: 'sejong_korea', regionId: 'sejong', name: '고려대학교 세종캠퍼스', shortName: '고려대(세종)', city: '조치원읍', type: '사립', minLevel: 5, tier: 4, baseValue: 5750, accent: '#881337', secondary: '#fda4af', motif: 'laurel', desc: '행정수도와 맞닿아 약학·공공정책·첨단과학을 이끄는 캠퍼스.' },
  { id: 'sejong_hanbat_joint', regionId: 'sejong', name: '국립한밭대학교 세종공동캠퍼스', shortName: '한밭대(세종)', city: '집현동', type: '국립', minLevel: 5, tier: 4, baseValue: 6200, accent: '#0369a1', secondary: '#38bdf8', motif: 'gear', desc: '세종 공동캠퍼스에서 AI·ICT 융합 인재를 양성하는 국립대 캠퍼스.' },

  { id: 'sejong_cbnu_joint', regionId: 'sejong', name: '충북대학교 세종공동캠퍼스', shortName: '충북대(세종)', city: '집현동', type: '국립', minLevel: 7, tier: 5, baseValue: 13000, accent: '#7f1d1d', secondary: '#fbbf24', motif: 'laurel', desc: '수의과대학 및 바이오 연구가 입주한 세종 공동캠퍼스 거점.' },
  { id: 'sejong_cnu_joint', regionId: 'sejong', name: '충남대학교 세종공동캠퍼스', shortName: '충남대(세종)', city: '집현동', type: '국립', minLevel: 7, tier: 5, baseValue: 13500, accent: '#004c97', secondary: '#60a5fa', motif: 'tower', desc: '의과대학·AI/ICT 과정이 어우러진 세종 공동캠퍼스 거점.' },

  { id: 'sejong_kdis', regionId: 'sejong', name: '한국개발연구원국제정책대학원대학교', shortName: 'KDI대학원', city: '반곡동', type: '대학원대학', minLevel: 8, tier: 5, baseValue: 20500, accent: '#0f2d5e', secondary: '#f59e0b', motif: 'crown', desc: '대한민국 공공정책·개발경제 연구를 세계로 확산시키는 국책 대학원대학.' },
  { id: 'sejong_snu_gs', regionId: 'sejong', name: '서울대학교 행정대학원 세종공동캠퍼스', shortName: '서울대(세종)', city: '집현동', type: '대학원', minLevel: 9, tier: 5, baseValue: 29000, accent: '#0f1f5c', secondary: '#fbbf24', motif: 'crown', desc: '세종 집현동 공동캠퍼스에서 국가 행정·공공정책 석학을 양성하는 캠퍼스.' },

  // ===================== 10. 강원특별자치도 (gangwon, 15개) =====================
  { id: 'gangwon_kdu', regionId: 'gangwon', name: '경동대학교 설악캠퍼스', shortName: '경동대', city: '고성군', type: '사립', minLevel: 1, tier: 1, baseValue: 900, accent: '#059669', secondary: '#6ee7b7', motif: 'book', desc: '설악산과 동해가 어우러진 고성군 글로벌 교육 거점 캠퍼스.' },
  { id: 'gangwon_songho', regionId: 'gangwon', name: '송호대학교', shortName: '송호대', city: '횡성군', type: '전문대학', minLevel: 1, tier: 1, baseValue: 930, accent: '#15803d', secondary: '#86efac', motif: 'laurel', desc: '횡성군에서 간호·방사선·스포츠 실무 인재를 키우는 전문대학.' },
  { id: 'gangwon_kjc', regionId: 'gangwon', name: '강원도립대학교', shortName: '강원도립대', city: '강릉시', type: '공립', minLevel: 1, tier: 1, baseValue: 970, accent: '#0369a1', secondary: '#7dd3fc', motif: 'shield', desc: '강릉 주문진에서 해양·드론·관광 인재를 키우는 공립 전문대학.' },
  { id: 'gangwon_halla', regionId: 'gangwon', name: '한라대학교', shortName: '한라대', city: '원주시', type: '사립', minLevel: 1, tier: 1, baseValue: 1000, accent: '#0284c7', secondary: '#7dd3fc', motif: 'gear', desc: 'HL그룹 산학협력과 미래 모빌리티 공학이 강한 원주 소재 사립대.' },

  { id: 'gangwon_sangji', regionId: 'gangwon', name: '상지대학교', shortName: '상지대', city: '원주시', type: '사립', minLevel: 2, tier: 2, baseValue: 1550, accent: '#0284c7', secondary: '#7dd3fc', motif: 'shield', desc: '원주시에 위치한 한의과대학 보유 종합 사립대학교.' },
  { id: 'gangwon_gyc', regionId: 'gangwon', name: '강릉영동대학교', shortName: '강릉영동대', city: '강릉시', type: '전문대학', minLevel: 2, tier: 2, baseValue: 1620, accent: '#0d9488', secondary: '#5eead4', motif: 'laurel', desc: '60년 간호 전통과 동해안 관광·호텔 특성화를 지닌 강릉 전문대학.' },
  { id: 'gangwon_hsc', regionId: 'gangwon', name: '한림성심대학교', shortName: '한림성심대', city: '춘천시', type: '전문대학', minLevel: 2, tier: 2, baseValue: 1700, accent: '#0f766e', secondary: '#5eead4', motif: 'laurel', desc: '간호·방사선·치위생 등 보건 실무 교육으로 인정받는 전문대학.' },

  { id: 'gangwon_cku', regionId: 'gangwon', name: '가톨릭관동대학교', shortName: '가톨릭관동대', city: '강릉시', type: '사립', minLevel: 3, tier: 3, baseValue: 2500, accent: '#0f766e', secondary: '#5eead4', motif: 'star', desc: '강릉 동해안을 대표하며 의과대학·항공운항으로 유명한 대학.' },
  { id: 'gangwon_knu_sc', regionId: 'gangwon', name: '강원대학교 삼척캠퍼스', shortName: '강원대(삼척)', city: '삼척시', type: '국립', minLevel: 3, tier: 3, baseValue: 2700, accent: '#004c97', secondary: '#34d399', motif: 'gear', desc: '지·산·학 협력과 공학·보건 특성화를 맡는 통합 강원대 캠퍼스.' },

  { id: 'gangwon_hallym', regionId: 'gangwon', name: '한림대학교', shortName: '한림대', city: '춘천시', type: '사립', minLevel: 4, tier: 3, baseValue: 3900, accent: '#1e3a8a', secondary: '#93c5fd', motif: 'laurel', desc: '춘천의 명문 사립대로 의과대학·의료원과 글로컬 혁신으로 저명.' },
  { id: 'gangwon_knu_wonju', regionId: 'gangwon', name: '강원대학교 원주캠퍼스', shortName: '강원대(원주)', city: '원주시', type: '국립', minLevel: 4, tier: 3, baseValue: 4050, accent: '#004c97', secondary: '#6ee7b7', motif: 'gear', desc: '원주 의료기기·정보통신·공학 연구를 담당하는 통합 강원대 캠퍼스.' },
  { id: 'gangwon_knu_gn', regionId: 'gangwon', name: '강원대학교 강릉캠퍼스', shortName: '강원대(강릉)', city: '강릉시', type: '국립', minLevel: 4, tier: 3, baseValue: 4200, accent: '#004c97', secondary: '#6ee7b7', motif: 'tower', desc: '구 강릉원주대가 통합 출범한 영동권 핵심 국립 캠퍼스.' },

  { id: 'gangwon_yonsei_mirae', regionId: 'gangwon', name: '연세대학교 미래캠퍼스', shortName: '연세대(미래)', city: '원주시', type: '사립', minLevel: 5, tier: 4, baseValue: 5950, accent: '#1e3a8a', secondary: '#cbd5e1', motif: 'tower', desc: '매지호 주변의 아름다운 캠퍼스와 원주의과대학이 빛나는 대학.' },
  { id: 'gangwon_cnue', regionId: 'gangwon', name: '춘천교육대학교', shortName: '춘천교대', city: '춘천시', type: '교육대학', minLevel: 6, tier: 4, baseValue: 9000, accent: '#047857', secondary: '#fcd34d', motif: 'book', desc: '강원 초등교육을 책임지는 오랜 역사의 국립 교육대학교.' },
  { id: 'gangwon_knu', regionId: 'gangwon', name: '강원대학교 춘천캠퍼스', shortName: '강원대', city: '춘천시', type: '국립', minLevel: 7, tier: 5, baseValue: 14000, accent: '#004c97', secondary: '#34d399', motif: 'crown', desc: '강원 1도 1국립대 통합 체제의 중심인 거점 국립대학교.' },

  // ===================== 11. 충청북도 (chungbuk, 17개) =====================
  { id: 'chungbuk_jwu', regionId: 'chungbuk', name: '중원대학교', shortName: '중원대', city: '괴산군', type: '사립', minLevel: 1, tier: 1, baseValue: 900, accent: '#65a30d', secondary: '#bef264', motif: 'book', desc: '괴산군에 자리한 항공·의료보건 특성화 캠퍼스.' },
  { id: 'chungbuk_gangdong', regionId: 'chungbuk', name: '강동대학교', shortName: '강동대', city: '음성군', type: '전문대학', minLevel: 1, tier: 1, baseValue: 940, accent: '#0369a1', secondary: '#7dd3fc', motif: 'gear', desc: '음성군에서 간호·만화애니·반도체 실무를 가르치는 전문대학.' },
  { id: 'chungbuk_daewon', regionId: 'chungbuk', name: '대원대학교', shortName: '대원대', city: '제천시', type: '전문대학', minLevel: 1, tier: 1, baseValue: 980, accent: '#0f766e', secondary: '#5eead4', motif: 'laurel', desc: '제천시에서 간호·철도·물리치료 인재를 기르는 전문대학.' },
  { id: 'chungbuk_kdu', regionId: 'chungbuk', name: '극동대학교', shortName: '극동대', city: '음성군', type: '사립', minLevel: 1, tier: 1, baseValue: 1000, accent: '#0284c7', secondary: '#7dd3fc', motif: 'star', desc: '음성군에 위치해 항공운항·보건·디자인 분야를 키우는 사립대.' },
  { id: 'chungbuk_u1', regionId: 'chungbuk', name: '유원대학교 영동캠퍼스', shortName: '유원대', city: '영동군', type: '사립', minLevel: 1, tier: 1, baseValue: 1050, accent: '#0f766e', secondary: '#5eead4', motif: 'shield', desc: '와인·보건·사회복지 특성화로 알려진 충북 영동군 사립대.' },

  { id: 'chungbuk_semyung', regionId: 'chungbuk', name: '세명대학교', shortName: '세명대', city: '제천시', type: '사립', minLevel: 2, tier: 2, baseValue: 1500, accent: '#0369a1', secondary: '#7dd3fc', motif: 'shield', desc: '제천시에 위치해 한의과대학과 다양한 복지 인프라로 유명.' },
  { id: 'chungbuk_cpu', regionId: 'chungbuk', name: '충북도립대학교', shortName: '충북도립대', city: '옥천군', type: '공립', minLevel: 2, tier: 2, baseValue: 1560, accent: '#047857', secondary: '#86efac', motif: 'gear', desc: '옥천군에 위치한 반값 등록금·바이오·소방 실무 공립 전문대학.' },
  { id: 'chungbuk_kkot', regionId: 'chungbuk', name: '가톨릭꽃동네대학교', shortName: '꽃동네대', city: '청주시', type: '사립', minLevel: 2, tier: 2, baseValue: 1600, accent: '#be123c', secondary: '#fda4af', motif: 'laurel', desc: '사회복지·간호 분야에 특화된 청주시 현도면 사립대학.' },
  { id: 'chungbuk_ok', regionId: 'chungbuk', name: '충청대학교', shortName: '충청대', city: '청주시', type: '전문대학', minLevel: 2, tier: 2, baseValue: 1750, accent: '#1d4ed8', secondary: '#93c5fd', motif: 'gear', desc: '청주 오송·오창 산업벨트와 연계된 지역 대표 전문대학.' },

  { id: 'chungbuk_seowon', regionId: 'chungbuk', name: '서원대학교', shortName: '서원대', city: '청주시', type: '사립', minLevel: 3, tier: 3, baseValue: 2500, accent: '#15803d', secondary: '#86efac', motif: 'star', desc: '청주 도심에 위치한 사범·교육 분야 전통의 사립대학.' },

  { id: 'chungbuk_cju', regionId: 'chungbuk', name: '청주대학교', shortName: '청주대', city: '청주시', type: '사립', minLevel: 4, tier: 3, baseValue: 3700, accent: '#1d4ed8', secondary: '#93c5fd', motif: 'tower', desc: '오랜 역사를 지닌 청주의 대표 종합 사립대학교.' },
  { id: 'chungbuk_kku_glocal', regionId: 'chungbuk', name: '건국대학교 글로컬캠퍼스', shortName: '건국대(글로컬)', city: '충주시', type: '사립', minLevel: 4, tier: 3, baseValue: 3950, accent: '#15803d', secondary: '#86efac', motif: 'laurel', desc: '충주시 의과대학·디자인 특성화로 유명한 건국대 캠퍼스.' },

  { id: 'chungbuk_ut', regionId: 'chungbuk', name: '국립한국교통대학교', shortName: '한국교통대', city: '충주시', type: '국립', minLevel: 5, tier: 4, baseValue: 5600, accent: '#004c97', secondary: '#38bdf8', motif: 'gear', desc: '교통·철도·항공·공학 특성화로 전국적 인지도를 보유한 국립대.' },
  { id: 'chungbuk_cje', regionId: 'chungbuk', name: '청주교육대학교', shortName: '청주교대', city: '청주시', type: '교육대학', minLevel: 6, tier: 4, baseValue: 8750, accent: '#047857', secondary: '#fde047', motif: 'book', desc: '충북 초등교원 양성을 도맡아 온 알찬 국립 교육대학교.' },

  { id: 'chungbuk_cbnu', regionId: 'chungbuk', name: '충북대학교', shortName: '충북대', city: '청주시', type: '국립', minLevel: 7, tier: 5, baseValue: 14000, accent: '#7f1d1d', secondary: '#fbbf24', motif: 'laurel', desc: '오송 바이오·의약·수의학 연구를 이끄는 충북 거점 국립대.' },
  { id: 'chungbuk_afa', regionId: 'chungbuk', name: '공군사관학교', shortName: '공사', city: '청주시', type: '사관학교', minLevel: 7, tier: 5, baseValue: 14500, accent: '#0c4a6e', secondary: '#38bdf8', motif: 'shield', desc: '청주 성무대에서 대한민국 영공을 지킬 조종·장교를 양성.' },

  { id: 'chungbuk_knue', regionId: 'chungbuk', name: '한국교원대학교', shortName: '한국교원대', city: '청주시', type: '국립', minLevel: 8, tier: 5, baseValue: 22000, accent: '#0f2d5e', secondary: '#fcd34d', motif: 'crown', desc: '유·초·중등 교원 및 교육 전문가를 종합 양성하는 대한민국 유일 교원대.' },

  // ===================== 12. 충청남도 (chungnam, 23개) =====================
  { id: 'chungnam_joongbu', regionId: 'chungnam', name: '중부대학교 충청캠퍼스', shortName: '중부대(충청)', city: '금산군', type: '사립', minLevel: 1, tier: 1, baseValue: 900, accent: '#d97706', secondary: '#fcd34d', motif: 'book', desc: '금산군에 자리해 보건·경찰·항공 분야를 키우는 캠퍼스.' },
  { id: 'chungnam_hyejeon', regionId: 'chungnam', name: '혜전대학교', shortName: '혜전대', city: '홍성군', type: '전문대학', minLevel: 1, tier: 1, baseValue: 950, accent: '#ea580c', secondary: '#fdba74', motif: 'star', desc: '국내 최초 호텔조리·제과제빵과 간호 특성화로 이름난 홍성 전문대학.' },
  { id: 'chungnam_chungwoon', regionId: 'chungnam', name: '청운대학교 홍성캠퍼스', shortName: '청운대(홍성)', city: '홍성군', type: '산업대학', minLevel: 1, tier: 1, baseValue: 1000, accent: '#0284c7', secondary: '#7dd3fc', motif: 'star', desc: '방송연예·호텔조리·간호 분야가 탄탄한 홍성 본교 캠퍼스.' },
  { id: 'chungnam_ggu', regionId: 'chungnam', name: '금강대학교', shortName: '금강대', city: '논산시', type: '사립', minLevel: 1, tier: 1, baseValue: 1050, accent: '#b45309', secondary: '#fde68a', motif: 'laurel', desc: '소수정예 장학 제도와 공공행정·불교학 특성화로 알려진 대학.' },

  { id: 'chungnam_bu', regionId: 'chungnam', name: '백석대학교', shortName: '백석대', city: '천안시', type: '사립', minLevel: 2, tier: 2, baseValue: 1500, accent: '#1d4ed8', secondary: '#93c5fd', motif: 'shield', desc: '천안시 대규모 캠퍼스에서 기독교·보건·관광 인재를 양성.' },
  { id: 'chungnam_bscu', regionId: 'chungnam', name: '백석문화대학교', shortName: '백석문화대', city: '천안시', type: '전문대학', minLevel: 2, tier: 2, baseValue: 1550, accent: '#0369a1', secondary: '#7dd3fc', motif: 'book', desc: '천안시에서 웹툰·외식·간호 글로벌 실무를 키우는 전문대학.' },
  { id: 'chungnam_nsu', regionId: 'chungnam', name: '남서울대학교', shortName: '남서울대', city: '천안시', type: '사립', minLevel: 2, tier: 2, baseValue: 1600, accent: '#0e7490', secondary: '#67e8f9', motif: 'gear', desc: '유리조형·VR·보건계열로 이름난 천안 성환읍 소재 사립대.' },
  { id: 'chungnam_shinsung', regionId: 'chungnam', name: '신성대학교', shortName: '신성대', city: '당진시', type: '전문대학', minLevel: 2, tier: 2, baseValue: 1650, accent: '#0f766e', secondary: '#5eead4', motif: 'gear', desc: '당진 제철·에너지 산업벨트와 보건 실무에 강한 충남 대표 전문대.' },
  { id: 'chungnam_cnsu', regionId: 'chungnam', name: '충남도립대학교', shortName: '충남도립대', city: '청양군', type: '공립', minLevel: 2, tier: 2, baseValue: 1700, accent: '#15803d', secondary: '#86efac', motif: 'shield', desc: '청양군에서 자치행정·소방·건축 공직 인재를 양성하는 공립 전문대.' },
  { id: 'chungnam_kornu', regionId: 'chungnam', name: '나사렛대학교', shortName: '나사렛대', city: '천안시', type: '사립', minLevel: 2, tier: 2, baseValue: 1750, accent: '#991b1b', secondary: '#fca5a5', motif: 'book', desc: '재활복지·특수교육 분야에서 독보적 역량을 갖춘 천안 대학.' },

  { id: 'chungnam_hoseo', regionId: 'chungnam', name: '호서대학교', shortName: '호서대', city: '아산시', type: '사립', minLevel: 3, tier: 3, baseValue: 2500, accent: '#b91c1c', secondary: '#fca5a5', motif: 'star', desc: '벤처 정신을 내세워 아산·천안 지역 산업을 이끄는 사립대.' },
  { id: 'chungnam_sunmoon', regionId: 'chungnam', name: '선문대학교', shortName: '선문대', city: '아산시', type: '사립', minLevel: 3, tier: 3, baseValue: 2600, accent: '#1d4ed8', secondary: '#93c5fd', motif: 'tower', desc: '아산 탕정신도시 인근에 위치한 글로벌·SW 중심 대학.' },
  { id: 'chungnam_yonam', regionId: 'chungnam', name: '연암대학교', shortName: '연암대', city: '천안시', type: '전문대학', minLevel: 3, tier: 3, baseValue: 2680, accent: '#15803d', secondary: '#fde047', motif: 'laurel', desc: 'LG연암학원 지원으로 스마트팜·축산·반려동물 분야 국내 1위 특성화 대학.' },
  { id: 'chungnam_hanseo', regionId: 'chungnam', name: '한서대학교', shortName: '한서대', city: '서산시', type: '사립', minLevel: 3, tier: 3, baseValue: 2750, accent: '#0369a1', secondary: '#38bdf8', motif: 'star', desc: '자체 비행장을 보유한 항공운항·항공관광·디자인 특성화 명문.' },
  { id: 'chungnam_konyang', regionId: 'chungnam', name: '건양대학교 논산창의융합캠퍼스', shortName: '건양대(논산)', city: '논산시', type: '사립', minLevel: 3, tier: 3, baseValue: 2900, accent: '#0f766e', secondary: '#5eead4', motif: 'gear', desc: '국방경찰·AI·취업 명품 교육으로 이름난 논산 캠퍼스.' },

  { id: 'chungnam_sch', regionId: 'chungnam', name: '순천향대학교', shortName: '순천향대', city: '아산시', type: '사립', minLevel: 4, tier: 3, baseValue: 3900, accent: '#0369a1', secondary: '#38bdf8', motif: 'laurel', desc: '의과대학과 전국 병원 네트워크로 저력을 뽐내는 의료 명문.' },
  { id: 'chungnam_smu_ca', regionId: 'chungnam', name: '상명대학교 천안캠퍼스', shortName: '상명대(천안)', city: '천안시', type: '사립', minLevel: 4, tier: 3, baseValue: 4100, accent: '#1e3a8a', secondary: '#93c5fd', motif: 'book', desc: '디자인·만화·사진·공학 분야가 빛나는 상명대 천안 캠퍼스.' },

  { id: 'chungnam_dankook_ca', regionId: 'chungnam', name: '단국대학교 천안캠퍼스', shortName: '단국대(천안)', city: '천안시', type: '사립', minLevel: 5, tier: 4, baseValue: 5750, accent: '#003876', secondary: '#60a5fa', motif: 'tower', desc: '의·치·약학과 생명공학 특성화가 집약된 천안 캠퍼스.' },
  { id: 'chungnam_knuh', regionId: 'chungnam', name: '한국전통문화대학교', shortName: '전통문화대', city: '부여군', type: '국립', minLevel: 5, tier: 4, baseValue: 6200, accent: '#991b1b', secondary: '#fbbf24', motif: 'tower', desc: '국가유산청 산하, 대한민국 문화유산 보존·전통건축의 유일 국립대.' },

  { id: 'chungnam_kongju', regionId: 'chungnam', name: '국립공주대학교', shortName: '국립공주대', city: '공주시', type: '국립', minLevel: 6, tier: 4, baseValue: 8750, accent: '#0f766e', secondary: '#5eead4', motif: 'shield', desc: '사범대학의 깊은 전통을 자랑하는 충청남도 대표 국립 종합대.' },
  { id: 'chungnam_gjue', regionId: 'chungnam', name: '공주교육대학교', shortName: '공주교대', city: '공주시', type: '교육대학', minLevel: 7, tier: 5, baseValue: 13000, accent: '#15803d', secondary: '#fde047', motif: 'book', desc: '백제의 고도 공주에서 충남·대전·세종 초등교사를 길러내는 명문.' },

  { id: 'chungnam_koreatech', regionId: 'chungnam', name: '한국기술교육대학교', shortName: '코리아텍', city: '천안시', type: '사립', minLevel: 8, tier: 5, baseValue: 20500, accent: '#0f2d5e', secondary: '#f97316', motif: 'gear', desc: '최상위권 취업률과 실습 중심 공학 교육으로 유명한 특성화 대학.' },
  { id: 'chungnam_knpu', regionId: 'chungnam', name: '경찰대학', shortName: '경찰대', city: '아산시', type: '특별법법인', minLevel: 8, tier: 5, baseValue: 22000, accent: '#0f1f5c', secondary: '#fbbf24', motif: 'crown', desc: '아산에서 대한민국 치안과 법집행 리더를 배출하는 명문 특수대학.' },

  // ===================== 13. 전북특별자치도 (jeonbuk, 14개) =====================
  { id: 'jeonbuk_yewon', regionId: 'jeonbuk', name: '예원예술대학교', shortName: '예원예술대', city: '임실군', type: '사립', minLevel: 1, tier: 1, baseValue: 900, accent: '#9333ea', secondary: '#d8b4fe', motif: 'star', desc: '문화예술과 공연 분야에 집중하는 임실군의 예술 특성화 대학.' },
  { id: 'jeonbuk_gunsan_nurs', regionId: 'jeonbuk', name: '군산간호대학교', shortName: '군산간호대', city: '군산시', type: '전문대학', minLevel: 1, tier: 1, baseValue: 940, accent: '#15803d', secondary: '#86efac', motif: 'laurel', desc: '군산시에서 70년 넘는 전통으로 간호 인재를 양성하는 간호 특화 대학.' },
  { id: 'jeonbuk_baekje', regionId: 'jeonbuk', name: '백제예술대학교', shortName: '백제예술대', city: '완주군', type: '전문대학', minLevel: 1, tier: 1, baseValue: 980, accent: '#be123c', secondary: '#fda4af', motif: 'star', desc: '실용음악·방송연예·뮤지컬 스타를 다수 배출한 완주군 예술 전문대학.' },
  { id: 'jeonbuk_hanil', regionId: 'jeonbuk', name: '한일장신대학교', shortName: '한일장신대', city: '완주군', type: '사립', minLevel: 1, tier: 1, baseValue: 1000, accent: '#0369a1', secondary: '#7dd3fc', motif: 'book', desc: '완주군 상관면에 자리한 사회복지·간호·신학 중심 대학.' },

  { id: 'jeonbuk_woosuk', regionId: 'jeonbuk', name: '우석대학교', shortName: '우석대', city: '완주군', type: '사립', minLevel: 2, tier: 2, baseValue: 1550, accent: '#0369a1', secondary: '#7dd3fc', motif: 'shield', desc: '완주군 소재로 한의·약학·체육 분야에 강점을 갖춘 사립대.' },
  { id: 'jeonbuk_jbsc', regionId: 'jeonbuk', name: '전북과학대학교', shortName: '전북과학대', city: '정읍시', type: '전문대학', minLevel: 2, tier: 2, baseValue: 1620, accent: '#0f766e', secondary: '#5eead4', motif: 'gear', desc: '정읍시에서 간호·안경광학·스마트농생명 실무를 교육하는 전문대학.' },
  { id: 'jeonbuk_howon', regionId: 'jeonbuk', name: '호원대학교', shortName: '호원대', city: '군산시', type: '산업대학', minLevel: 2, tier: 2, baseValue: 1700, accent: '#7c3aed', secondary: '#c4b5fd', motif: 'star', desc: 'K-POP·실용음악·공연미디어 분야에서 전국적 위상을 지닌 대학.' },
  { id: 'jeonbuk_jvision', regionId: 'jeonbuk', name: '전주비전대학교', shortName: '전주비전대', city: '전주시', type: '전문대학', minLevel: 2, tier: 2, baseValue: 1800, accent: '#0f766e', secondary: '#5eead4', motif: 'gear', desc: '신재생에너지·간호·실무 기술 분야 취업률 최상위권 전문대학.' },

  { id: 'jeonbuk_jj', regionId: 'jeonbuk', name: '전주대학교', shortName: '전주대', city: '전주시', type: '사립', minLevel: 3, tier: 3, baseValue: 2550, accent: '#1d4ed8', secondary: '#93c5fd', motif: 'book', desc: '전주의 중심에서 인문·경영·문화콘텐츠 인재를 기르는 대학.' },
  { id: 'jeonbuk_wu', regionId: 'jeonbuk', name: '원광보건대학교', shortName: '원광보건대', city: '익산시', type: '전문대학', minLevel: 3, tier: 3, baseValue: 2700, accent: '#b45309', secondary: '#fde047', motif: 'laurel', desc: '익산시의 오랜 역사를 지닌 보건의료·간호 특화 전문대학.' },

  { id: 'jeonbuk_kunsan', regionId: 'jeonbuk', name: '국립군산대학교', shortName: '국립군산대', city: '군산시', type: '국립', minLevel: 4, tier: 3, baseValue: 3900, accent: '#0e7490', secondary: '#67e8f9', motif: 'gear', desc: '새만금·해양·신재생에너지 특성화로 도약하는 서해안 국립대.' },
  { id: 'jeonbuk_wku', regionId: 'jeonbuk', name: '원광대학교', shortName: '원광대', city: '익산시', type: '사립', minLevel: 5, tier: 4, baseValue: 5950, accent: '#b45309', secondary: '#fde047', motif: 'laurel', desc: '의·치·한·약학 4대 메디컬 계열을 모두 갖춘 호남의 사립 명문.' },
  { id: 'jeonbuk_jnue', regionId: 'jeonbuk', name: '전주교육대학교', shortName: '전주교대', city: '전주시', type: '교육대학', minLevel: 6, tier: 4, baseValue: 9250, accent: '#047857', secondary: '#fcd34d', motif: 'book', desc: '전북 초등교육을 대표하는 오랜 역사와 전통의 교육대학교.' },
  { id: 'jeonbuk_jbnu', regionId: 'jeonbuk', name: '전북대학교', shortName: '전북대', city: '전주시', type: '국립', minLevel: 7, tier: 5, baseValue: 15000, accent: '#581c87', secondary: '#d8b4fe', motif: 'crown', desc: '한옥 캠퍼스 정문이 상징인 전북특별자치도 최고 거점 국립대.' },

  // ===================== 14. 전라남도 (jeonnam, 14개) =====================
  { id: 'jeonnam_sehan', regionId: 'jeonnam', name: '세한대학교 영암캠퍼스', shortName: '세한대', city: '영암군', type: '사립', minLevel: 1, tier: 1, baseValue: 900, accent: '#0d9488', secondary: '#5eead4', motif: 'book', desc: '영암군에 위치해 보건·경찰·항공 분야 교육을 운영하는 대학.' },
  { id: 'jeonnam_cheongam', regionId: 'jeonnam', name: '청암대학교', shortName: '청암대', city: '순천시', type: '전문대학', minLevel: 1, tier: 1, baseValue: 940, accent: '#0369a1', secondary: '#7dd3fc', motif: 'laurel', desc: '순천시에서 간호·물리치료·치위생 보건 인재를 양성하는 전문대학.' },
  { id: 'jeonnam_suncheon_jeil', regionId: 'jeonnam', name: '순천제일대학교', shortName: '순천제일대', city: '순천시', type: '전문대학', minLevel: 1, tier: 1, baseValue: 980, accent: '#1d4ed8', secondary: '#93c5fd', motif: 'gear', desc: '광양만권 제철·화공·간호 현장 인재를 배출하는 순천 대표 전문대.' },
  { id: 'jeonnam_mcu', regionId: 'jeonnam', name: '목포가톨릭대학교', shortName: '목포가톨릭대', city: '목포시', type: '사립', minLevel: 1, tier: 1, baseValue: 1000, accent: '#1d4ed8', secondary: '#93c5fd', motif: 'laurel', desc: '간호·유아교육·사회복지에 집중하는 목포의 알찬 가톨릭 대학.' },
  { id: 'jeonnam_gjc', regionId: 'jeonnam', name: '광주가톨릭대학교', shortName: '광주가톨릭대', city: '나주시', type: '사립', minLevel: 1, tier: 1, baseValue: 1050, accent: '#4338ca', secondary: '#c4b5fd', motif: 'shield', desc: '전라남도 나주시 남평읍에 자리한 깊은 전통의 신학대학.' },

  { id: 'jeonnam_chodang', regionId: 'jeonnam', name: '초당대학교', shortName: '초당대', city: '무안군', type: '사립', minLevel: 2, tier: 2, baseValue: 1550, accent: '#0284c7', secondary: '#7dd3fc', motif: 'star', desc: '무안국제공항 인근에서 항공운항·간호 분야에 특화된 대학.' },
  { id: 'jeonnam_hanyeong', regionId: 'jeonnam', name: '한영대학교', shortName: '한영대', city: '여수시', type: '전문대학', minLevel: 2, tier: 2, baseValue: 1620, accent: '#0d9488', secondary: '#5eead4', motif: 'gear', desc: '여수 국가산단 화공플랜트·간호 특화 취업 명문 전문대학.' },
  { id: 'jeonnam_msu', regionId: 'jeonnam', name: '목포과학대학교', shortName: '목포과학대', city: '목포시', type: '전문대학', minLevel: 2, tier: 2, baseValue: 1700, accent: '#0f766e', secondary: '#5eead4', motif: 'gear', desc: '간호·보건·조선 실무 인재를 양성하는 목포 대표 전문대학.' },

  { id: 'jeonnam_dsu', regionId: 'jeonnam', name: '동신대학교', shortName: '동신대', city: '나주시', type: '사립', minLevel: 3, tier: 3, baseValue: 2550, accent: '#15803d', secondary: '#86efac', motif: 'shield', desc: '나주 혁신도시와 함께 성장하며 한의과대학을 보유한 사립대.' },
  { id: 'jeonnam_jnu_ys', regionId: 'jeonnam', name: '전남대학교 여수캠퍼스', shortName: '전남대(여수)', city: '여수시', type: '국립', minLevel: 3, tier: 3, baseValue: 2750, accent: '#006a4e', secondary: '#6ee7b7', motif: 'tower', desc: '남해안 수산해양·화공 특성화를 이끄는 전남대 여수 캠퍼스.' },

  { id: 'jeonnam_mmu', regionId: 'jeonnam', name: '국립목포해양대학교', shortName: '목포해양대', city: '목포시', type: '국립', minLevel: 4, tier: 3, baseValue: 4100, accent: '#0c4a6e', secondary: '#38bdf8', motif: 'tower', desc: '서남해안 해기사 및 해양공학 전문 인력을 배출하는 국립대.' },
  { id: 'jeonnam_scnu', regionId: 'jeonnam', name: '국립순천대학교', shortName: '국립순천대', city: '순천시', type: '국립', minLevel: 5, tier: 4, baseValue: 6100, accent: '#006a4e', secondary: '#86efac', motif: 'laurel', desc: '전남 동부권을 대표하며 그린스마트팜·애니메이션으로 도약 중.' },
  { id: 'jeonnam_mnu', regionId: 'jeonnam', name: '국립목포대학교', shortName: '국립목포대', city: '무안군', type: '국립', minLevel: 6, tier: 4, baseValue: 9350, accent: '#004c97', secondary: '#93c5fd', motif: 'gear', desc: '서남권 조선·해상풍력·반도체 혁신을 이끄는 통합 거점 국립대.' },
  { id: 'jeonnam_kentech', regionId: 'jeonnam', name: '한국에너지공과대학교', shortName: 'KENTECH', city: '나주시', type: '특별법법인', minLevel: 10, tier: 6, baseValue: 49500, accent: '#1d4ed8', secondary: '#22d3ee', motif: 'crown', desc: '미래 에너지 공학 인재를 집중 양성하는 세계 유일 에너지 특화대학.' },

  // ===================== 15. 경상북도 (gyeongbuk, 20개) =====================
  { id: 'gyeongbuk_gimcheon', regionId: 'gyeongbuk', name: '김천대학교', shortName: '김천대', city: '김천시', type: '사립', minLevel: 1, tier: 1, baseValue: 900, accent: '#b91c1c', secondary: '#fca5a5', motif: 'book', desc: '보건·의료·사회복지 특성화에 집중하는 경북 김천시의 사립대.' },
  { id: 'gyeongbuk_mungyeong', regionId: 'gyeongbuk', name: '문경대학교', shortName: '문경대', city: '문경시', type: '전문대학', minLevel: 1, tier: 1, baseValue: 940, accent: '#0f766e', secondary: '#5eead4', motif: 'laurel', desc: '문경시에서 간호·사회복지·군사 실무 인재를 키우는 전문대학.' },
  { id: 'gyeongbuk_gyeongbuk_sci', regionId: 'gyeongbuk', name: '경북과학대학교', shortName: '경북과학대', city: '칠곡군', type: '전문대학', minLevel: 1, tier: 1, baseValue: 980, accent: '#0284c7', secondary: '#7dd3fc', motif: 'gear', desc: '칠곡군에서 간호·뷰티·화장품 실무 교육을 운영하는 전문대학.' },
  { id: 'gyeongbuk_dau', regionId: 'gyeongbuk', name: '대구예술대학교', shortName: '대구예술대', city: '칠곡군', type: '사립', minLevel: 1, tier: 1, baseValue: 1000, accent: '#9333ea', secondary: '#d8b4fe', motif: 'star', desc: '칠곡군에 자리한 시각디자인·음악·영상 예술 특성화 대학.' },
  { id: 'gyeongbuk_ikw', regionId: 'gyeongbuk', name: '경운대학교', shortName: '경운대', city: '구미시', type: '사립', minLevel: 1, tier: 1, baseValue: 1050, accent: '#0369a1', secondary: '#7dd3fc', motif: 'gear', desc: '항공·간호·무인기 특성화가 돋보이는 구미시 소재 사립대.' },

  { id: 'gyeongbuk_uu', regionId: 'gyeongbuk', name: '위덕대학교', shortName: '위덕대', city: '경주시', type: '사립', minLevel: 2, tier: 2, baseValue: 1550, accent: '#d97706', secondary: '#fcd34d', motif: 'shield', desc: '천년 고도 경주와 포항 인근에서 실무 교육을 펼치는 대학.' },
  { id: 'gyeongbuk_pohang', regionId: 'gyeongbuk', name: '포항대학교', shortName: '포항대', city: '포항시', type: '전문대학', minLevel: 2, tier: 2, baseValue: 1600, accent: '#004c97', secondary: '#38bdf8', motif: 'gear', desc: '포항 제철·이차전지·간호 실무 인재를 양성하는 동해안 전문대학.' },
  { id: 'gyeongbuk_dyu', regionId: 'gyeongbuk', name: '동양대학교 영주캠퍼스', shortName: '동양대(영주)', city: '영주시', type: '사립', minLevel: 2, tier: 2, baseValue: 1650, accent: '#0f766e', secondary: '#5eead4', motif: 'book', desc: '철도 특성화와 공무원사관학교로 유명한 영주시 사립대학.' },
  { id: 'gyeongbuk_asc', regionId: 'gyeongbuk', name: '안동과학대학교', shortName: '안동과학대', city: '안동시', type: '전문대학', minLevel: 2, tier: 2, baseValue: 1700, accent: '#15803d', secondary: '#86efac', motif: 'laurel', desc: '경북 북부권 간호·바이오·스포츠 실무 강점 전문대학.' },
  { id: 'gyeongbuk_kbc', regionId: 'gyeongbuk', name: '경북전문대학교', shortName: '경북전문대', city: '영주시', type: '전문대학', minLevel: 2, tier: 2, baseValue: 1720, accent: '#0369a1', secondary: '#7dd3fc', motif: 'gear', desc: '철도기관사·항공·간호 분야 높은 취업률의 영주 대표 전문대학.' },
  { id: 'gyeongbuk_gumi', regionId: 'gyeongbuk', name: '구미대학교', shortName: '구미대', city: '구미시', type: '전문대학', minLevel: 2, tier: 2, baseValue: 1750, accent: '#1d4ed8', secondary: '#93c5fd', motif: 'gear', desc: '전국 최상위권 취업률과 산학협력 역량을 보유한 전문대학.' },

  { id: 'gyeongbuk_daegu_u', regionId: 'gyeongbuk', name: '대구대학교', shortName: '대구대', city: '경산시', type: '사립', minLevel: 3, tier: 3, baseValue: 2500, accent: '#0f766e', secondary: '#5eead4', motif: 'star', desc: '경산시 광활한 캠퍼스에서 특수교육·사회복지로 전국적 명성을 보유.' },
  { id: 'gyeongbuk_kiu', regionId: 'gyeongbuk', name: '경일대학교', shortName: '경일대', city: '경산시', type: '사립', minLevel: 3, tier: 3, baseValue: 2700, accent: '#b91c1c', secondary: '#fca5a5', motif: 'shield', desc: '소방방재·자율주행·사진영상 분야에서 강점을 보이는 경산 사립대.' },

  { id: 'gyeongbuk_dcu', regionId: 'gyeongbuk', name: '대구가톨릭대학교', shortName: '대구가톨릭대', city: '경산시', type: '사립', minLevel: 4, tier: 3, baseValue: 3750, accent: '#1e3a8a', secondary: '#93c5fd', motif: 'tower', desc: '100년 넘는 역사를 자랑하며 의과·약학·간호 계열이 탄탄한 경산 사립대.' },
  { id: 'gyeongbuk_dhu', regionId: 'gyeongbuk', name: '대구한의대학교', shortName: '대구한의대', city: '경산시', type: '사립', minLevel: 4, tier: 3, baseValue: 4000, accent: '#15803d', secondary: '#86efac', motif: 'laurel', desc: '한의과대학과 K-뷰티·화장품 특성화로 전국에 알려진 경산 대학.' },

  { id: 'gyeongbuk_gknu', regionId: 'gyeongbuk', name: '국립경국대학교', shortName: '국립경국대', city: '안동시', type: '국립', minLevel: 5, tier: 4, baseValue: 5600, accent: '#004c97', secondary: '#38bdf8', motif: 'laurel', desc: '국립안동대와 경북도립대가 통합해 출범한 경북 공공형 거점 국립대.' },
  { id: 'gyeongbuk_kumoh', regionId: 'gyeongbuk', name: '국립금오공과대학교', shortName: '금오공대', city: '구미시', type: '국립', minLevel: 6, tier: 4, baseValue: 8400, accent: '#1d4ed8', secondary: '#60a5fa', motif: 'gear', desc: '구미 국가산업단지와 연계된 전자·기계·소재 강점 공과 국립대.' },
  { id: 'gyeongbuk_yu', regionId: 'gyeongbuk', name: '영남대학교', shortName: '영남대', city: '경산시', type: '사립', minLevel: 7, tier: 4, baseValue: 13000, accent: '#003876', secondary: '#f59e0b', motif: 'shield', desc: '영남권을 대표하는 대규모 종합 사립 명문, 의·약학 및 공학 강세.' },
  { id: 'gyeongbuk_handong', regionId: 'gyeongbuk', name: '한동대학교', shortName: '한동대', city: '포항시', type: '사립', minLevel: 8, tier: 5, baseValue: 19500, accent: '#1e3a8a', secondary: '#38bdf8', motif: 'star', desc: '무전공 입학과 글로벌 융합교육으로 전국 수험생이 주목하는 포항 명문.' },
  { id: 'gyeongbuk_postech', regionId: 'gyeongbuk', name: '포항공과대학교', shortName: 'POSTECH', city: '포항시', type: '사립', minLevel: 10, tier: 6, baseValue: 58000, accent: '#c80150', secondary: '#fbbf24', motif: 'crown', desc: '세계 최고 수준의 연구중심대학, 포항의 자랑이자 이공계 최정상.' },

  // ===================== 16. 경상남도 (gyeongnam, 17개) =====================
  { id: 'gyeongnam_cs', regionId: 'gyeongnam', name: '창신대학교', shortName: '창신대', city: '창원시', type: '사립', minLevel: 1, tier: 1, baseValue: 900, accent: '#0284c7', secondary: '#7dd3fc', motif: 'book', desc: '부영그룹 지원 속에 간호·부동산·실무 교육으로 성장하는 대학.' },
  { id: 'gyeongnam_koje', regionId: 'gyeongnam', name: '거제대학교', shortName: '거제대', city: '거제시', type: '전문대학', minLevel: 1, tier: 1, baseValue: 940, accent: '#0c4a6e', secondary: '#38bdf8', motif: 'gear', desc: '세계 조선해양 중심지 거제에서 조선·기계·간호 인재를 기르는 전문대.' },
  { id: 'gyeongnam_jinju_health', regionId: 'gyeongnam', name: '진주보건대학교', shortName: '진주보건대', city: '진주시', type: '전문대학', minLevel: 1, tier: 1, baseValue: 980, accent: '#15803d', secondary: '#86efac', motif: 'laurel', desc: '서부경남 간호·치위생·임상병리 실무 명문 보건 전문대학.' },
  { id: 'gyeongnam_bpu', regionId: 'gyeongnam', name: '부산장신대학교', shortName: '부산장신대', city: '김해시', type: '사립', minLevel: 1, tier: 1, baseValue: 1000, accent: '#4338ca', secondary: '#c4b5fd', motif: 'shield', desc: '김해시에 위치한 신학·사회복지·상담 중심 사립대학.' },
  { id: 'gyeongnam_ysu', regionId: 'gyeongnam', name: '영산대학교 양산캠퍼스', shortName: '영산대(양산)', city: '양산시', type: '사립', minLevel: 1, tier: 1, baseValue: 1050, accent: '#0e7490', secondary: '#67e8f9', motif: 'star', desc: '간호·보건·법학·공학 중심의 영산대 양산 본교 캠퍼스.' },

  { id: 'gyeongnam_kaya', regionId: 'gyeongnam', name: '가야대학교 김해캠퍼스', shortName: '가야대', city: '김해시', type: '사립', minLevel: 2, tier: 2, baseValue: 1550, accent: '#0f766e', secondary: '#5eead4', motif: 'laurel', desc: '김해시에 위치해 간호·보건의료 분야에서 높은 취업률을 기록.' },
  { id: 'gyeongnam_masan', regionId: 'gyeongnam', name: '마산대학교', shortName: '마산대', city: '창원시', type: '전문대학', minLevel: 2, tier: 2, baseValue: 1620, accent: '#004c97', secondary: '#60a5fa', motif: 'laurel', desc: '전국 최대 규모급 보건의료·간호 학과군을 보유한 창원 대표 전문대.' },
  { id: 'gyeongnam_cm', regionId: 'gyeongnam', name: '창원문성대학교', shortName: '창원문성대', city: '창원시', type: '전문대학', minLevel: 2, tier: 2, baseValue: 1680, accent: '#1d4ed8', secondary: '#93c5fd', motif: 'gear', desc: '창원 국가산단과 연계된 기계·방산·간호 실무 중심 전문대학.' },
  { id: 'gyeongnam_yc', regionId: 'gyeongnam', name: '연암공과대학교', shortName: '연암공대', city: '진주시', type: '전문대학', minLevel: 2, tier: 2, baseValue: 1750, accent: '#be123c', secondary: '#fda4af', motif: 'gear', desc: 'LG그룹 지원으로 대기업 최상위 취업률을 기록하는 공학 전문대.' },

  { id: 'gyeongnam_kyungnam', regionId: 'gyeongnam', name: '경남대학교', shortName: '경남대', city: '창원시', type: '사립', minLevel: 3, tier: 3, baseValue: 2550, accent: '#1e3a8a', secondary: '#93c5fd', motif: 'tower', desc: '창원 마산합포구 월영동에 자리한 전통 깊은 경남 대표 사립대.' },
  { id: 'gyeongnam_pnu_my', regionId: 'gyeongnam', name: '부산대학교 밀양캠퍼스', shortName: '부산대(밀양)', city: '밀양시', type: '국립', minLevel: 3, tier: 3, baseValue: 2800, accent: '#003876', secondary: '#86efac', motif: 'laurel', desc: '나노과학기술과 생명자원과학이 집중된 부산대 밀양 캠퍼스.' },

  { id: 'gyeongnam_inje', regionId: 'gyeongnam', name: '인제대학교', shortName: '인제대', city: '김해시', type: '사립', minLevel: 4, tier: 3, baseValue: 4300, accent: '#005baa', secondary: '#38bdf8', motif: 'laurel', desc: '전국 백병원 네트워크와 의과·약학 계열로 명성이 드높은 사립 명문.' },
  { id: 'gyeongnam_cwnu', regionId: 'gyeongnam', name: '국립창원대학교', shortName: '국립창원대', city: '창원시', type: '국립', minLevel: 5, tier: 4, baseValue: 6550, accent: '#004c97', secondary: '#60a5fa', motif: 'gear', desc: '방산·원전·기계공학 산업수도를 뒷받침하는 통합 거점 국립대.' },

  { id: 'gyeongnam_cue', regionId: 'gyeongnam', name: '진주교육대학교', shortName: '진주교대', city: '진주시', type: '교육대학', minLevel: 6, tier: 4, baseValue: 9600, accent: '#047857', secondary: '#fde047', motif: 'book', desc: '100년 전통을 지닌 경상남도 초등교원 양성의 요람.' },
  { id: 'gyeongnam_pnu_ys', regionId: 'gyeongnam', name: '부산대학교 양산캠퍼스', shortName: '부산대(양산)', city: '양산시', type: '국립', minLevel: 6, tier: 4, baseValue: 10200, accent: '#003876', secondary: '#38bdf8', motif: 'laurel', desc: '의·치·한의학·간호 및 대형 병원이 집결한 동남권 메디컬 캠퍼스.' },

  { id: 'gyeongnam_gnu', regionId: 'gyeongnam', name: '경상국립대학교', shortName: '경상국립대', city: '진주시', type: '국립', minLevel: 7, tier: 5, baseValue: 14500, accent: '#003876', secondary: '#38bdf8', motif: 'crown', desc: '우주항공·생명과학·의학을 아우르는 경상남도 최고 거점 국립대.' },
  { id: 'gyeongnam_kna', regionId: 'gyeongnam', name: '해군사관학교', shortName: '해사', city: '창원시', type: '사관학교', minLevel: 7, tier: 5, baseValue: 15500, accent: '#0c4a6e', secondary: '#fbbf24', motif: 'shield', desc: '진해 옥포만에서 대한민국 바다를 수호할 해군 정예 장교 양성.' },

  // ===================== 17. 제주특별자치도 (jeju, 6개) =====================
  { id: 'jeju_kopo', regionId: 'jeju', name: '한국폴리텍I대학 제주캠퍼스', shortName: '폴리텍(제주)', city: '제주시', type: '기능대학', minLevel: 1, tier: 1, baseValue: 900, accent: '#a21caf', secondary: '#f0abfc', motif: 'gear', desc: '제주 지역 실무 기술과 미래 산업 인력을 길러내는 공공 기능대학.' },
  { id: 'jeju_knou', regionId: 'jeju', name: '한국방송통신대학교 제주지역대학', shortName: '방통대(제주)', city: '제주시', type: '방송통신대', minLevel: 1, tier: 1, baseValue: 980, accent: '#1d4ed8', secondary: '#fde047', motif: 'book', desc: '제주 도민의 평생고등교육을 책임지는 국립 방송통신 원격캠퍼스.' },
  { id: 'jeju_jtu', regionId: 'jeju', name: '제주관광대학교', shortName: '제주관광대', city: '제주시', type: '전문대학', minLevel: 2, tier: 2, baseValue: 1650, accent: '#0284c7', secondary: '#7dd3fc', motif: 'star', desc: '국제자유도시 제주의 관광·호텔·항공 서비스 특성화 대학.' },
  { id: 'jeju_chu', regionId: 'jeju', name: '제주한라대학교', shortName: '제주한라대', city: '제주시', type: '전문대학', minLevel: 3, tier: 3, baseValue: 2750, accent: '#0f766e', secondary: '#5eead4', motif: 'shield', desc: '간호·보건·호텔경영·인공지능 분야로 이름난 제주의 대표 사립대학.' },
  { id: 'jeju_jnu_sara', regionId: 'jeju', name: '제주대학교 사라캠퍼스', shortName: '제주대(사라)', city: '제주시', type: '국립', minLevel: 4, tier: 4, baseValue: 4300, accent: '#047857', secondary: '#fde047', motif: 'book', desc: '제주 초등교원 양성의 전통을 잇는 제주대학교 교육대학 캠퍼스.' },
  { id: 'jeju_jnu', regionId: 'jeju', name: '제주대학교 아라캠퍼스', shortName: '제주대', city: '제주시', type: '국립', minLevel: 5, tier: 4, baseValue: 6700, accent: '#004c97', secondary: '#fbbf24', motif: 'crown', desc: '한라산과 바다가 보이는 아라캠퍼스, 제주 유일의 거점 국립대학교.' }
];
