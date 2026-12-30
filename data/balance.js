/**
 * 《엄마의 대학교 강화》 밸런스·확률·보스·유물·소모품 설정
 * 이 파일만 수정해도 새로고침 즉시 게임 밸런스에 반영됩니다.
 */
window.UnivForge = window.UnivForge || {};

window.UnivForge.BALANCE = {
  MILITARY_START: {
    name: '신병훈련소 이병 휘장',
    shortName: '이병 휘장',
    baseValue: 500,
    tier: 0,
    desc: '전역 직후 손에 쥔 첫 군번줄과 부대 휘장. 첫 강화 시 17개 광역자치단체 중 하나가 영구 배정됩니다.'
  },

  TIERS: {
    0: { name: '군대 휘장', shortName: '휘장', color: '#84a98c', bg: '#203025', border: '#52796f' },
    1: { name: '하위권 대학', shortName: '하위권', color: '#94a3b8', bg: '#1e293b', border: '#475569' },
    2: { name: '중하위권 대학', shortName: '중하위권', color: '#38bdf8', bg: '#0c2740', border: '#0284c7' },
    3: { name: '중위권 대학', shortName: '중위권', color: '#4ade80', bg: '#0e2d1d', border: '#16a34a' },
    4: { name: '상위권 대학', shortName: '상위권', color: '#c084fc', bg: '#291544', border: '#9333ea' },
    5: { name: '최상위권 대학', shortName: '최상위권', color: '#fbbf24', bg: '#3b2408', border: '#d97706' },
    6: { name: '특별 등급 대학', shortName: '특별', color: '#fb7185', bg: '#451221', border: '#e11d48' },
    7: { name: '세계 초월 명문', shortName: '세계명문', color: '#7dd3fc', bg: '#0b1e3b', border: '#fde047' }
  },

  /**
   * 강화 단계별 기본 확률 (%)
   * 각 행의 합계는 정확히 100이어야 합니다.
   */
  ENHANCE_RATES: {
    0:  { greatSuccess: 8,  success: 92, keep: 0,  fail: 0,  break: 0  },
    1:  { greatSuccess: 7,  success: 58, keep: 20, fail: 12, break: 3  },
    2:  { greatSuccess: 6,  success: 48, keep: 20, fail: 18, break: 8  },
    3:  { greatSuccess: 5,  success: 40, keep: 18, fail: 22, break: 15 },
    4:  { greatSuccess: 5,  success: 33, keep: 16, fail: 24, break: 22 },
    5:  { greatSuccess: 4,  success: 28, keep: 14, fail: 25, break: 29 },
    6:  { greatSuccess: 4,  success: 24, keep: 12, fail: 25, break: 35 },
    7:  { greatSuccess: 3,  success: 21, keep: 10, fail: 25, break: 41 },
    8:  { greatSuccess: 3,  success: 18, keep: 9,  fail: 24, break: 46 },
    9:  { greatSuccess: 2,  success: 16, keep: 8,  fail: 23, break: 51 },
    10: { greatSuccess: 2,  success: 14, keep: 7,  fail: 21, break: 56 },
    11: { greatSuccess: 2,  success: 12, keep: 6,  fail: 20, break: 60 },
    12: { greatSuccess: 2,  success: 12, keep: 6,  fail: 18, break: 62 },
    13: { greatSuccess: 2,  success: 11, keep: 6,  fail: 17, break: 64 },
    14: { greatSuccess: 2,  success: 10, keep: 5,  fail: 16, break: 67 },
    15: { greatSuccess: 1,  success: 9,  keep: 5,  fail: 15, break: 70 },
    16: { greatSuccess: 1,  success: 8,  keep: 5,  fail: 14, break: 72 }
  },

  SUBSTEP_MULTIPLIER: 1.22,
  PROMOTION_MULTIPLIER: 1.36,

  SPECIAL_PROMOTIONS: {
    1: '★ 수석 입학',
    2: '★★ 전액 장학생',
    3: '★★★ 단과대 수석',
    4: '★★★★ 총장상 수여',
    5: '★★★★★ 지역 전설'
  },

  REGION_CODEX_COMPLETE_BONUS: 0.15,

  MOTHER: {
    BASE_DEMAND: 4500,
    GROWTH_RATE: 1.65,
    ACCEL_PER_DAY: 0.05,
    MAX_PATIENCE: 3,
    MAX_PATIENCE_CAP: 5,
    getDailyDemand: function (day) {
      const d = Math.max(0, day - 1);
      return Math.round(4500 * Math.pow(1.65, d) * (1 + 0.05 * d));
    },
    PHASES: [
      {
        id: 1,
        minDay: 1,
        maxDay: 2,
        title: '평범한 잔소리꾼',
        threatLabel: '위협도 ★☆☆☆☆',
        color: '#34d399',
        lines: {
          normal: [
            '전역했으면 슬슬 대학 준비해야지? 오늘 요구 가치부터 확실히 맞춰 와~',
            '옆집 철수는 벌써 원서 넣었단다. 엄마는 크게 안 바래, 기본만 해!'
          ],
          short: [
            '아직 기준에 좀 모자라네. 망치질 조금 더 해볼래?',
            '군대 휘장으로 엄마를 설득하려고? 얼른 강화해!'
          ],
          ready: [
            '오호, 제법 괜찮아 보이는데? 지금 바로 제출할래?',
            '그래, 이 정도면 오늘 하루는 통과시켜 줄 수 있겠구나.'
          ],
          clear: [
            '잘했다 우리 아들! 내일은 요구량이 훨씬 높아질 테니 각오해!',
            '오, 시작이 좋은데? 엄마 기분이 좋아졌어!'
          ],
          fail: [
            '첫날부터 이러면 엄마 실망이야… 다음엔 꼭 채워와.',
            '어휴, 속 터진다! 인내심 깎였으니까 정신 바짝 차려.'
          ]
        }
      },
      {
        id: 2,
        minDay: 3,
        maxDay: 4,
        title: '깐깐한 입시 감독관',
        threatLabel: '위협도 ★★☆☆☆',
        color: '#fbbf24',
        lines: {
          normal: [
            '매일 요구량이 70% 넘게 폭증하는 거 알지? 어설픈 대학으론 어림도 없다!',
            '슬슬 중위권 이상은 보여줘야 친척들한테 명함 내밀지!'
          ],
          short: [
            '부족한 가치 안 보이니? 계산기 두드려 보고 강화 더 해.',
            '지금 수준으론 어림도 없어. 보관함에 모아둔 거 합산해 봐!'
          ],
          ready: [
            '음, 기준은 넘었네. 욕심내다 깨뜨리지 말고 그냥 낼래?',
            '제출 가능하구나. 선택은 네 몫이야.'
          ],
          clear: [
            '후훗, 이제야 좀 대학생 티가 나는구나. 내일은 더 기대할게.',
            '좋아, 이 기세면 명문대도 멀지 않았어!'
          ],
          fail: [
            '입시 전쟁이 장난이니? 오늘치 못 채운 건 똑똑히 기억해 둔다.',
            '엄마 눈썹 올라간 거 보이지? 한 번만 더 미끄러지면 큰일 나!'
          ]
        }
      },
      {
        id: 3,
        minDay: 5,
        maxDay: 7,
        title: '서늘한 명절 보스',
        threatLabel: '위협도 ★★★☆☆',
        color: '#fb923c',
        lines: {
          normal: [
            '이모랑 고모가 벌써 물어본단다. 오늘 요구 가치, 절대 깎을 생각 마.',
            '파손이 무서우면 보험권이라도 챙겨. 엄마 인내심은 유한하다.'
          ],
          short: [
            '눈빛이 흔들리네? 이 숫자로는 문턱도 못 넘어.',
            '망치 쥐는 손이 떨리니? 그래도 내일까지 채워 와!'
          ],
          ready: [
            '아슬아슬하게 맞췄구나… 제출할 거면 지금 내.',
            '기준은 충족했어. 초과 가치는 코인으로 돌려줄 테니 얼른 올려놔.'
          ],
          clear: [
            '제법이네. 슬슬 친척들 단톡방에 자랑할 준비 해둘게.',
            '간신히 살아남았구나. 내일 요구량은 훨씬 무서울 거야!'
          ],
          fail: [
            '명절에 고개 숙이고 다닐 일 있어?! 정말 화가 난다!',
            '인내심이 얼마 안 남았다… 다음엔 진짜 봐주지 않아.'
          ]
        }
      },
      {
        id: 4,
        minDay: 8,
        maxDay: 11,
        title: '폭주 직전 교육 대군주',
        threatLabel: '위협도 ★★★★☆',
        color: '#f87171',
        lines: {
          normal: [
            '이제부터는 최상위권의 영역이다. 지역 끝판왕을 뽑아오너라.',
            '유물과 피버 모드를 총동원해! 어설픈 각오로는 오늘을 넘길 수 없다.'
          ],
          short: [
            '이 정도 대학으로 날 만족시키겠다고? 어림도 없는 소리!',
            '파손을 각오하고 두드려라! 그게 입시의 길이다.'
          ],
          ready: [
            '크윽… 네가 이 숫자를 만들어낼 줄이야. 당장 제출해라.',
            '요구량을 넘겼군. 초과분 코인은 챙겨 두마.'
          ],
          clear: [
            '대단하군! 정말로 상위권 신화를 쓰고 있구나.',
            '오늘도 버텨냈구나. 하지만 내일은 더 높은 산이 기다린다!'
          ],
          fail: [
            '안경이 빛나기 시작했다… 마지막 기회가 될지도 모른다!',
            '더는 봐줄 수 없어! 오늘의 실패를 뼈저리게 새겨라!'
          ]
        }
      },
      {
        id: 5,
        minDay: 12,
        maxDay: 999,
        title: '최종 보스: 진·어머니 대제',
        threatLabel: '위협도 ★★★★★',
        color: '#e11d48',
        lines: {
          normal: [
            '특별 진급과 도감 완성 보너스까지 끌어모아라! 전설의 날이다.',
            '온 우주가 지켜보고 있다. 대한민국 최고학부의 위엄을 바쳐라!'
          ],
          short: [
            '천문학적 요구량 앞에 무릎 꿇을 셈이냐?! 다시 두드려라!',
            '이 세계선에서 살아남고 싶다면 초월 명문을 만들어 와라!'
          ],
          ready: [
            '믿을 수 없군… 이 압도적 가치를 해냈단 말이냐!',
            '경의를 표한다. 지금 제출하면 오늘의 시련을 돌파한다.'
          ],
          clear: [
            '인정한다… 너는 진정한 입시 마스터다! 다음 날도 기대하지.',
            '전설로 남을 성적표구나! 내일의 요구량에 대비해라!'
          ],
          fail: [
            '최종 보스의 심판이다! 더 이상의 자비는 없다!',
            '어둠의 등짝 스매싱이 준비되었다…!'
          ]
        }
      }
    ]
  },

  ECONOMY: {
    START_COINS: 800,
    BASE_DAILY_LOGOS: 3,
    MAX_DAILY_EXTRA_LOGOS: 1,
    BASE_INVENTORY_SLOTS: 4,
    SELL_RATE: 0.6,
    BASE_SURPLUS_REFUND_RATE: 0.5,
    CLEAR_BONUS_BASE: 1000,
    CLEAR_BONUS_PER_DAY: 350
  },

  FEVER: {
    REQUIRED_STREAK: 10,
    DURATION_MS: 5000,
    COOLDOWN_MS: 1100
  },

  ENDINGS: {
    NOBEL_VAULT_TARGET: 1000000
  },

  FORGE: {
    NORMAL_COOLDOWN_MS: 1100,
    FEVER_COOLDOWN_MS: 1100
  },

  /**
   * 유물 카탈로그 (10종)
   */
  RELICS: [
    {
      id: 'red_pen',
      name: '빨간 펜',
      icon: '🖊️',
      price: 1800,
      desc: '일반 성공 확률 +5% (유지/실패 확률에서 차감)',
      effectType: 'success_bonus',
      value: 5
    },
    {
      id: 'shock_cushion',
      name: '충격 흡수 방석',
      icon: '🛡️',
      price: 2800,
      desc: '파손 확률 -5% (유지 확률로 전환)',
      effectType: 'break_reduce',
      value: 5
    },
    {
      id: 'sticky_rice',
      name: '수능 찹쌀떡',
      icon: '🍡',
      price: 3400,
      desc: '대성공 확률 +3% (유지/실패 확률에서 차감)',
      effectType: 'great_bonus',
      value: 3
    },
    {
      id: 'energy_drink',
      name: '밤샘 에너지 드링크',
      icon: '⚡',
      price: 3000,
      desc: '매일 강화 가능 로고 수 +1개 (기본 3개→4개)',
      effectType: 'daily_logos',
      value: 1
    },
    {
      id: 'stopwatch',
      name: '스톱워치 타이머',
      icon: '⏱️',
      price: 4000,
      desc: '열공 피버 모드 지속시간 +2초 (기본 5초→7초)',
      effectType: 'fever_duration',
      value: 2000
    },
    {
      id: 'scholarship_cert',
      name: '성적 우수 장학증서',
      icon: '📜',
      price: 4500,
      desc: '모든 대학교 아이템 가치 +15%',
      effectType: 'value_mult',
      value: 0.15
    },
    {
      id: 'univ_bag',
      name: '대학 보관 가방',
      icon: '🎒',
      price: 2400,
      desc: '대학교 보관함 슬롯 +2칸 확장',
      effectType: 'inv_slots',
      value: 2
    },
    {
      id: 'savings_bank',
      name: '용돈 적금 통장',
      icon: '🏦',
      price: 3800,
      desc: '어머니 제출 시 초과 가치 코인 환급률 +25%p',
      effectType: 'surplus_bonus',
      value: 0.25
    },
    {
      id: 'steel_anvil',
      name: '강철 모루 보강판',
      icon: '🔩',
      price: 5000,
      desc: '실패 시 강화 단계 하락 방어 확률 35%',
      effectType: 'fail_guard',
      value: 0.35
    },
    {
      id: 'golden_hammer',
      name: '황금 입시 망치',
      icon: '🔨',
      price: 6200,
      desc: '대성공 +3% · 파손 -4% 동시 적용',
      effectType: 'golden',
      greatValue: 3,
      breakValue: 4
    }
  ],

  /**
   * 소모품 카탈로그 (5종)
   */
  CONSUMABLES: [
    {
      id: 'insurance',
      name: '강화 파손 보험권',
      icon: '📄',
      price: 900,
      desc: '사용 시 다음 1회 강화의 파손 확률을 0%로 만듭니다. (파손이 나오지 않아도 1회 강화 후 소모)'
    },
    {
      id: 'recovery',
      name: '긴급 복구 신청서',
      icon: '🩹',
      price: 1800,
      desc: '가장 최근에 파손된 대학을 -1단계 상태로 복구합니다.'
    },
    {
      id: 'drink',
      name: '추가 단조 허가권',
      icon: '🎫',
      price: 1200,
      desc: '오늘 강화 가능한 로고 수 +1개 즉시 추가 (하루 최대 1회 구매).'
    },
    {
      id: 'clockwork',
      name: '시계 태엽',
      icon: '🕰️',
      price: 50000,
      desc: '강화 파손 후 사용 시 시간을 되돌려 파손 전 대학교와 강화 단계를 100% 그대로 복원합니다.'
    },
    {
      id: 'patience',
      name: '어머니 인내심 회복권',
      icon: '💝',
      price: 100000,
      desc: '어머니의 인내심을 즉시 +1 회복/추가합니다. (최대 5까지 보유 가능)'
    }
  ]
};
