// 중학교 1학년 사회·지리 교육과정 기반 10개 지역 × 2문제 = 총 20문제 & 20개 특산물 데이터

const CATEGORY_LABELS = {
  rice: "밥·주식",
  soup: "국·찌개",
  main: "주반찬",
  side: "반찬·김치",
  dessert: "후식·차"
};

const REGIONS = [
  {
    id: "gyeonggi",
    name: "이천·서울",
    area: "수도권",
    x: 41,
    y: 27,
    desc: "한강이 흘러 비옥한 충적 평야가 넓게 펼쳐져 있으며, 우리나라 최대의 인구와 교통·산업의 중심지입니다.",
    quests: [
      {
        id: "q1",
        type: "지리",
        question: "경기도 이천 지역의 쌀이 예로부터 임금님께 진상될 만큼 품질이 뛰어난 지리적 이유로 가장 알맞은 것은?",
        options: [
          "한강 지류의 비옥한 충적 평야와 알맞은 일교차 덕분에",
          "연중 영하의 기온이 유지되는 고산 지대라서",
          "화산 활동으로 만들어진 현무암 지대라서",
          "조수 간만의 차가 매우 큰 갯벌 지역이라서"
        ],
        answer: 0,
        explain: "이천 분지는 하천이 운반한 흙이 쌓여 만들어진 비옥한 충적 평야와 내륙의 알맞은 일교차 덕분에 벼농사가 매우 잘 됩니다.",
        food: {
          id: "icheon_rice",
          name: "이천 임금님표 쌀밥",
          category: "rice",
          img: "assets/foods/icheon_rice.png",
          regionName: "이천·서울"
        }
      },
      {
        id: "q2",
        type: "사회·인문",
        question: "서울과 수도권 주변 농촌에서 채소·화훼·전통 먹거리 가공 산업이 발달한 가장 큰 이유는?",
        options: [
          "인구가 너무 적어 노동력이 부족해서",
          "외국과의 무역항이 전혀 없어서",
          "대도시 소비 시장과 가깝고 교통망이 잘 발달해 있어서",
          "경작지가 모두 사막으로 변해서"
        ],
        answer: 2,
        explain: "대도시 주변에서는 신선한 농산물을 빠르게 공급할 수 있어 근교 농업과 다양한 식품 문화가 발달합니다.",
        food: {
          id: "seoul_yakgwa",
          name: "서울 전통 약과·식혜",
          category: "dessert",
          img: "assets/foods/seoul_yakgwa.png",
          regionName: "이천·서울"
        }
      }
    ]
  },
  {
    id: "gangwon_west",
    name: "춘천·횡성",
    area: "강원 영서",
    x: 53,
    y: 23,
    desc: "태백산맥 서쪽의 영서 내륙 지역으로, 산지에 둘러싸인 침식 분지와 넓은 초지가 발달해 있습니다.",
    quests: [
      {
        id: "q3",
        type: "지리",
        question: "춘천처럼 사방이 높은 산으로 둘러싸이고 가운데가 평평한 지형을 무엇이라고 할까요?",
        options: [
          "석호",
          "침식 분지",
          "삼각주",
          "리아스식 해안"
        ],
        answer: 1,
        explain: "춘천은 북한강과 소양강이 만나 오랜 침식 작용을 거쳐 형성된 대표적인 '침식 분지' 지형입니다.",
        food: {
          id: "chuncheon_dakgalbi",
          name: "춘천 숯불 닭갈비",
          category: "main",
          img: "assets/foods/chuncheon_dakgalbi.png",
          regionName: "춘천·횡성"
        }
      },
      {
        id: "q4",
        type: "사회·인문",
        question: "횡성을 비롯한 강원 산간 지역에서 한우 목축업과 고랭지 농업이 발달한 자연·사회적 배경으로 옳은 것은?",
        options: [
          "지하철 노선이 가장 촘촘해서",
          "열대 우림 기후가 연중 나타나서",
          "바다와 맞닿아 있어 어업만 가능해서",
          "해발 고도가 높고 경사가 완만한 고원 지대와 깨끗한 물이 풍부해서"
        ],
        answer: 3,
        explain: "해발 고도가 높은 산간 지역은 여름철에도 서늘하고 초지를 가꾸기 좋아 목축업과 고랭지 채소 재배가 발달했습니다.",
        food: {
          id: "hoengseong_hanwoo",
          name: "횡성 한우 불고기",
          category: "main",
          img: "assets/foods/hoengseong_hanwoo.png",
          regionName: "춘천·횡성"
        }
      }
    ]
  },
  {
    id: "gangwon_east",
    name: "강릉·속초",
    area: "강원 영동",
    x: 66,
    y: 22,
    desc: "태백산맥 동쪽의 영동 지방으로, 단조로운 동해안 해안선과 석호, 한류와 난류가 만나는 바다가 특징입니다.",
    quests: [
      {
        id: "q5",
        type: "지리",
        question: "동해안의 강릉·속초 일대 해안선이 서해안에 비해 단조롭고 모래사장과 석호가 발달한 주된 이유는?",
        options: [
          "큰 강들이 모두 동해로만 흘러들어가서",
          "수심이 매우 얕고 갯벌이 넓게 펼쳐져 있어서",
          "태백산맥이 바다와 가깝고 조수 간만의 차가 작아 파랑의 작용이 활발해서",
          "섬이 수천 개나 흩어져 있어서"
        ],
        answer: 2,
        explain: "동해안은 경사가 급하고 조차가 작아 파랑과 연안류에 의해 사주가 형성되면서 경포호·청초호 같은 '석호'와 백사장이 발달했습니다.",
        food: {
          id: "gangneung_sundubu",
          name: "강릉 초당 순두부찌개",
          category: "soup",
          img: "assets/foods/gangneung_sundubu.png",
          regionName: "강릉·속초"
        }
      },
      {
        id: "q6",
        type: "사회·인문",
        question: "속초 앞바다를 포함한 동해안에서 오징어·명태 등 다양한 어종이 잡히는 어장이 형성되는 이유는?",
        options: [
          "차가운 한류와 따뜻한 난류가 만나는 조경 수역이 형성되기 때문에",
          "바닷물이 전혀 흐르지 않고 얼어 있어서",
          "민물만 가득한 거대한 호수라서",
          "대규모 갯벌 양식장이 있어서"
        ],
        answer: 0,
        explain: "북쪽의 한류(리만 해류)와 남쪽의 난류(동한 난류)가 만나는 동해안 조경 수역은 플랑크톤이 풍부해 좋은 어장이 됩니다.",
        food: {
          id: "sokcho_ojingeo",
          name: "속초 오징어순대",
          category: "main",
          img: "assets/foods/sokcho_ojingeo.png",
          regionName: "강릉·속초"
        }
      }
    ]
  },
  {
    id: "chungbuk",
    name: "충주·단양",
    area: "충청북부",
    x: 56,
    y: 36,
    desc: "남한강 상류와 소백산맥이 지나는 내륙 지역으로, 석회암 지형과 일교차가 큰 과수 농업이 발달했습니다.",
    quests: [
      {
        id: "q7",
        type: "지리",
        question: "단양의 고수동굴이나 도담삼봉처럼 석회암이 빗물이나 지하수에 녹아 만들어진 지형을 무엇이라 할까요?",
        options: [
          "화산 지형",
          "카르스트 지형",
          "빙하 지형",
          "해안 단구"
        ],
        answer: 1,
        explain: "석회암이 물에 녹는 용식 작용으로 석회 동굴과 돌리네 등이 형성되는 지형을 '카르스트 지형'이라고 합니다. 단양은 배수가 좋은 석회암 토양 덕분에 마늘도 유명합니다.",
        food: {
          id: "danyang_tteokgalbi",
          name: "단양 마늘 떡갈비",
          category: "main",
          img: "assets/foods/danyang_tteokgalbi.png",
          regionName: "충주·단양"
        }
      },
      {
        id: "q8",
        type: "사회·인문",
        question: "바다와 접하지 않은 충북 내륙(충주)에서 당도 높은 사과 재배가 활발한 기후적 특징은?",
        options: [
          "연중 장마가 계속되어서",
          "태풍이 매일 지나가서",
          "바닷바람이 강하게 불어서",
          "대륙의 영향을 받아 낮과 밤의 기온 차(일교차)가 크고 일조량이 풍부해서"
        ],
        answer: 3,
        explain: "내륙 지역은 해안보다 일교차가 크고 햇볕이 잘 들어 과일의 당도가 높아지는 데 매우 유리합니다.",
        food: {
          id: "chungju_apple",
          name: "충주 꿀사과 정과",
          category: "dessert",
          img: "assets/foods/chungju_apple.png",
          regionName: "충주·단양"
        }
      }
    ]
  },
  {
    id: "chungnam",
    name: "서천·금산",
    area: "충청남부",
    x: 38,
    y: 45,
    desc: "조수 간만의 차가 큰 서해안 갯벌과 금강 유역의 비옥한 토양이 어우러져 수산물과 특용 작물이 풍부합니다.",
    quests: [
      {
        id: "q9",
        type: "지리",
        question: "서천을 비롯한 서해안에 넓은 갯벌이 발달하게 된 가장 중요한 자연 조건은?",
        options: [
          "화산재가 바다를 메워서",
          "해안 절벽이 매우 가파르고 수심이 깊어서",
          "바닷물이 전혀 움직이지 않아서",
          "밀물과 썰물의 차이(조수 간만의 차)가 크고 수심이 얕아서"
        ],
        answer: 3,
        explain: "서해안은 수심이 얕고 조차가 커서 하천이 운반한 고운 흙(점토)이 쌓여 세계적으로도 손꼽히는 넓은 갯벌이 형성되었습니다.",
        food: {
          id: "seocheon_gejang",
          name: "서천 간장게장·김구이",
          category: "main",
          img: "assets/foods/seocheon_gejang.png",
          regionName: "서천·금산"
        }
      },
      {
        id: "q10",
        type: "사회·인문",
        question: "금산 지역이 우리나라 최대의 인삼 유통·재배 중심지로 성장할 수 있었던 까닭은?",
        options: [
          "인삼이 바닷물에서만 자라는 해조류라서",
          "배수가 잘되는 토양·서늘한 산간 기후와 전국 각지로 이어지는 전통 상업망 덕분에",
          "금산에 국제공항이 있어서",
          "인삼 외에는 다른 식물이 자랄 수 없어서"
        ],
        answer: 1,
        explain: "금산은 물 빠짐이 좋은 토양과 알맞은 기후, 그리고 오래전부터 형성된 약재 시장 덕분에 인삼 산업의 중심지가 되었습니다.",
        food: {
          id: "geumsan_samgyetang",
          name: "금산 인삼 삼계탕",
          category: "soup",
          img: "assets/foods/geumsan_samgyetang.png",
          regionName: "서천·금산"
        }
      }
    ]
  },
  {
    id: "jeonbuk",
    name: "전주·군산",
    area: "전라북도",
    x: 40,
    y: 53,
    desc: "만경강과 동진강이 만든 광활한 호남평야를 바탕으로 우리나라 대표 곡창 지대와 전통 음식 문화가 꽃피었습니다.",
    quests: [
      {
        id: "q11",
        type: "지리",
        question: "전주·김제·군산 일대에 걸쳐 펼쳐진 우리나라 최대 규모의 평야 지대는 어디일까요?",
        options: [
          "태백고원",
          "개마고원",
          "호남평야",
          "울릉분지"
        ],
        answer: 2,
        explain: "호남평야는 금강·만경강·동진강의 충적 작용으로 형성된 우리나라 최대의 곡창 지대로 예로부터 쌀 생산량이 매우 많습니다.",
        food: {
          id: "jeonju_kongnamul",
          name: "전주 콩나물국밥",
          category: "soup",
          img: "assets/foods/jeonju_kongnamul.png",
          regionName: "전주·군산"
        }
      },
      {
        id: "q12",
        type: "사회·인문",
        question: "전주 한옥마을과 전통 음식이 전국적인 관광 명소가 되어 지역 경제에 도움을 주는 현상을 무엇이라 할까요?",
        options: [
          "지역 문화 자원을 활용한 관광 산업(장소 마케팅)",
          "중화학 공업화",
          "이촌향도 현상",
          "원양 어업 발달"
        ],
        answer: 0,
        explain: "지역 고유의 한옥·음식·전통 문화를 매력적인 관광 상품으로 가꾸어 지역 경제를 살리는 것을 장소 마케팅 및 문화 관광 산업이라고 합니다.",
        food: {
          id: "jeonju_bibimbap",
          name: "전주 전통 비빔밥",
          category: "rice",
          img: "assets/foods/jeonju_bibimbap.png",
          regionName: "전주·군산"
        }
      }
    ]
  },
  {
    id: "jeonnam",
    name: "보성·여수",
    area: "전라남도",
    x: 43,
    y: 66,
    desc: "온난 다습한 남해안 기후와 수많은 섬들이 어우러진 다도해의 리아스식 해안이 아름다운 지역입니다.",
    quests: [
      {
        id: "q13",
        type: "지리",
        question: "전남 보성이 우리나라 최대의 녹차 재배지로 발달한 자연환경 조건으로 알맞은 것은?",
        options: [
          "평평한 갯벌 위에 차나무가 자라기 때문에",
          "일 년 내내 눈이 덮여 있기 때문에",
          "강수량이 거의 없는 사막 기후라서",
          "기온이 온난하고 비가 많으며, 산비탈이라 물 빠짐이 좋기 때문에"
        ],
        answer: 3,
        explain: "차나무는 따뜻하고 습한 기후와 배수가 잘되는 산지 경사면을 좋아하는데, 보성의 자연환경이 이에 딱 맞습니다.",
        food: {
          id: "boseong_nokcha",
          name: "보성 향긋한 녹차",
          category: "dessert",
          img: "assets/foods/boseong_nokcha.png",
          regionName: "보성·여수"
        }
      },
      {
        id: "q14",
        type: "사회·인문",
        question: "여수를 비롯한 남해안처럼 해안선이 매우 복잡하고 섬이 많은 '리아스식 해안'에서 유리한 산업은?",
        options: [
          "고산 지대 스키장 운영",
          "파도가 잔잔한 만(灣)을 이용한 수산 양식업과 해양 관광",
          "넓은 초원을 이용한 대규모 양 목축",
          "건조 기후를 이용한 대추야자 농사"
        ],
        answer: 1,
        explain: "남해안의 다도해는 섬들이 큰 파도를 막아주어 김·굴·전복 등의 양식업과 해양 관광 산업이 발달하기 좋습니다.",
        food: {
          id: "yeosu_gatkimchi",
          name: "여수 돌산 갓김치",
          category: "side",
          img: "assets/foods/yeosu_gatkimchi.png",
          regionName: "보성·여수"
        }
      }
    ]
  },
  {
    id: "gyeongbuk",
    name: "안동·영덕",
    area: "경상북도",
    x: 68,
    y: 43,
    desc: "낙동강 상류의 유교 문화 중심지 안동과, 동해안의 수심이 깊은 청정 해역 영덕이 이어지는 지역입니다.",
    quests: [
      {
        id: "q15",
        type: "지리",
        question: "바다가 없는 내륙 도시 안동에서 '간고등어'가 유명해진 지리·교통적 배경으로 옳은 것은?",
        options: [
          "동해안에서 잡은 고등어가 내륙 안동까지 운반되는 동안 상하지 않게 소금으로 절였기 때문에",
          "낙동강 상류 민물에서 고등어가 많이 잡혀서",
          "안동이 우리나라에서 가장 큰 무역항이라서",
          "고등어가 소나무 숲에서 자라는 특산물이라서"
        ],
        answer: 0,
        explain: "냉장 시설이 없던 시절, 영덕 등 동해안에서 잡은 고등어를 내륙의 큰 장터인 안동으로 옮기면서 부패를 막기 위해 소금을 친 데서 유래했습니다.",
        food: {
          id: "andong_godeungeo",
          name: "안동 간고등어구이",
          category: "main",
          img: "assets/foods/andong_godeungeo.png",
          regionName: "안동·영덕"
        }
      },
      {
        id: "q16",
        type: "사회·인문",
        question: "영덕 앞바다처럼 수심이 깊고 차가운 바닷물이 흐르는 동해안 어촌 주민들의 주된 겨울철 소득원은?",
        options: [
          "넓은 갯벌에서의 바지락 캐기",
          "열대 과일 바나나 대량 재배",
          "대게·오징어 등 심해성·한류성 어획과 수산물 직거래 관광",
          "사막 사파리 투어"
        ],
        answer: 2,
        explain: "동해안은 수심이 깊고 모래 바닥이 많아 대게 등이 서식하기 좋으며, 최근에는 지역 축제와 직거래 관광이 활성화되어 있습니다.",
        food: {
          id: "yeongdeok_daege",
          name: "영덕 붉은 대게찜",
          category: "main",
          img: "assets/foods/yeongdeok_daege.png",
          regionName: "안동·영덕"
        }
      }
    ]
  },
  {
    id: "gyeongnam",
    name: "부산·통영",
    area: "부산·경남",
    x: 66,
    y: 61,
    desc: "우리나라 최대의 무역항 부산과 한려해상국립공원의 아름다운 바다를 품은 통영이 자리하고 있습니다.",
    quests: [
      {
        id: "q17",
        type: "지리",
        question: "부산이 우리나라 최대의 국제 무역항이자 남동 임해 공업 지역의 중심지로 성장한 입지 조건은?",
        options: [
          "해발 2,000m가 넘는 고산 지대에 위치해서",
          "수심이 깊고 큰 배가 드나들기 쉬우며, 태평양과 대륙을 잇는 해상 교통의 요지라서",
          "사방이 육지로 막힌 내륙 분지라서",
          "겨울철마다 바다가 꽁꽁 얼어붙어서"
        ],
        answer: 1,
        explain: "부산은 천혜의 깊은 수심과 항만 조건을 갖추고 있어 해운 물류와 조선·기계·수산 가공업(어묵 등)이 크게 발달했습니다.",
        food: {
          id: "busan_eomuk",
          name: "부산 뜨끈한 어묵탕",
          category: "soup",
          img: "assets/foods/busan_eomuk.png",
          regionName: "부산·통영"
        }
      },
      {
        id: "q18",
        type: "사회·인문",
        question: "통영 앞바다에서 굴 양식업이 전국 최대 규모로 발달하고, 뱃사람들을 위한 '충무김밥'이 탄생한 배경은?",
        options: [
          "외국인 관광객이 김밥을 처음 만들어서",
          "통영에 물이 전혀 없어 농사를 지을 수 없어서",
          "고랭지 배추 농사만 짓는 지역이라서",
          "잔잔한 다도해 바다에서 어업이 활발하고, 바닷일 중에도 상하지 않고 간편히 먹기 위해서"
        ],
        answer: 3,
        explain: "통영은 잔잔한 바다 덕분에 굴 양식이 활발하며, 뱃사람들이 더운 날씨에도 김밥이 쉬지 않도록 밥과 반찬을 따로 담은 것이 충무김밥의 유래입니다.",
        food: {
          id: "tongyeong_guljeon",
          name: "통영 굴전·충무김밥",
          category: "side",
          img: "assets/foods/tongyeong_guljeon.png",
          regionName: "부산·통영"
        }
      }
    ]
  },
  {
    id: "jeju",
    name: "제주도",
    area: "제주",
    x: 32,
    y: 88,
    desc: "화산 폭발로 만들어진 우리나라 가장 큰 섬으로, 독특한 현무암 지형과 온화한 해양성 기후를 지녔습니다.",
    quests: [
      {
        id: "q19",
        type: "지리",
        question: "제주도에 구멍이 송송 뚫린 현무암이 많고, 논농사보다 밭농사(감자·보리 등)와 목축이 발달했던 지형적 이유는?",
        options: [
          "땅이 모두 점토질 갯벌로 이루어져서",
          "비가 전혀 내리지 않는 극지방이라서",
          "화산 활동으로 형성된 현무암 지대는 빗물이 땅속으로 빠르게 스며들어 물이 고이기 어려워서",
          "한라산이 평지보다 낮아서"
        ],
        answer: 2,
        explain: "제주도의 현무암은 투수성(물 빠짐)이 매우 커서 지표에 물이 고이기 어렵기 때문에 논농사 대신 밭농사와 말·돼지 사육이 발달했습니다.",
        food: {
          id: "jeju_heukdwaeji",
          name: "제주 흑돼지 구이",
          category: "main",
          img: "assets/foods/jeju_heukdwaeji.png",
          regionName: "제주도"
        }
      },
      {
        id: "q20",
        type: "사회·인문",
        question: "제주도가 우리나라에서 유일하게 감귤과 한라봉 등 난대성 과수 농업이 크게 발달할 수 있는 기후적 요인은?",
        options: [
          "위도가 가장 낮고 주변 바다의 영향을 받아 겨울에도 온화한 해양성 기후가 나타나기 때문에",
          "연교차가 우리나라에서 가장 크기 때문에",
          "북쪽 시베리아 기단의 영향을 가장 먼저 받기 때문에",
          "고도가 높아 만년설이 쌓여 있기 때문에"
        ],
        answer: 0,
        explain: "제주도는 우리나라 최남단에 위치하고 따뜻한 해류와 바다의 영향을 받아 겨울철 기온이 높아 난대성 과일 재배에 최적입니다.",
        food: {
          id: "jeju_hallabong",
          name: "제주 달콤한 한라봉",
          category: "dessert",
          img: "assets/foods/jeju_hallabong.png",
          regionName: "제주도"
        }
      }
    ]
  }
];
