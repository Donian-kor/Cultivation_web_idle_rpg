export const REALMS = [
  { id: 'yeongi',    name: '연기기', initialHP: 20,    fullHP: 150,    lifespanYears: 150 },
  { id: 'chugi',     name: '축기기', initialHP: 160,   fullHP: 320,    lifespanYears: 300 },
  { id: 'gyeoldan',  name: '결단기', initialHP: 480,   fullHP: 750,    lifespanYears: 800 },
  { id: 'wonyeong',  name: '원영기', initialHP: 960,   fullHP: 1500,   lifespanYears: 2000 },
  { id: 'hwashin',   name: '화신기', initialHP: 2400,  fullHP: 3600,   lifespanYears: 5000 },
  { id: 'yeonheo',   name: '연허기', initialHP: 4800,  fullHP: 7500,   lifespanYears: 12000 },
  { id: 'habche',    name: '합체기', initialHP: 10000, fullHP: 15000,  lifespanYears: 30000 },
  { id: 'daeseung',  name: '대승기', initialHP: 20000, fullHP: 30000,  lifespanYears: 80000 },
  { id: 'jinseon',   name: '진선',   initialHP: 34000, fullHP: 38000,  lifespanYears: 200000 },
  { id: 'geumseon',  name: '금선',   initialHP: 41000, fullHP: 44000,  lifespanYears: 500000 },
  { id: 'taeul',     name: '태을선', initialHP: 46000, fullHP: 48000,  lifespanYears: 1200000 },
  { id: 'daera',     name: '대라선', initialHP: 49000, fullHP: 50000,  lifespanYears: 3000000 },
  { id: 'dojo',      name: '도조',   initialHP: 50000, fullHP: 50000,  lifespanYears: Infinity }
];

export const MONSTER_NAMES = ['청목요수', '흑암토끼', '연허사', '철갑호', '혈련귀', '검영', '태허수호영', '화신요마', '대승수사'];

export function realmById(id) {
  return REALMS.find(r => r.id === id) || REALMS[0];
}

export function nextRealm(id) {
  const i = REALMS.findIndex(r => r.id === id);
  return i >= 0 && i < REALMS.length - 1 ? REALMS[i + 1] : null;
}

export function stageHP(realm, stage) {
  const s = Math.max(1, Math.min(12, stage));
  const limitHP = realm.initialHP + (realm.fullHP - realm.initialHP) * 0.6;
  if (s <= 9) return realm.initialHP + (limitHP - realm.initialHP) * ((s - 1) / 8);
  return limitHP + (realm.fullHP - limitHP) * ((s - 9) / 3);
}

export function baseSpiritPerSec(realm) {
  return realm.initialHP / 20;
}

export function stageCost(realm, stage) {
  return Math.round(realm.initialHP * 20 * Math.pow(1.5, stage - 1));
}

export function spiritCap(realmId, stage) {
  const realm = realmById(realmId);
  const next = nextRealm(realmId);
  const breakthroughCost = next ? next.initialHP * 100 * 1.2 : 0;
  return Math.max(100, stageCost(realm, stage) * 2, breakthroughCost);
}

export function monsterFor(realm) {
  const hp = Math.round(realm.initialHP * 0.8 * 10) / 10;
  return {
    name: MONSTER_NAMES[REALMS.indexOf(realm) % MONSTER_NAMES.length],
    hp, hpMax: hp,
    atk: Math.round(hp / 10 * 10) / 10,
    def: Math.round(hp / 100 * 100) / 100
  };
}

export const REGIONS = [
  { id: 'cheongun', name: '청운산 기슭', realm: 'yeongi', minStage: 1, monster: '청목요수', hpMult: 0.8, stoneMult: 1.0, icon: 'mountain', desc: '수련을 시작하는 평온한 산자락. 약한 요수가 서식한다.' },
  { id: 'giyeon', name: '기연동부', realm: 'yeongi', minStage: 5, monster: '동부 수호영', hpMult: 1.8, stoneMult: 1.3, icon: 'cave', desc: '기연이 자주 일어나는 동굴. 위험하지만 보상이 좋다.' },
  { id: 'nakpil', name: '낙필원', realm: 'yeongi', minStage: 9, monster: '낙필요정', hpMult: 3.2, stoneMult: 1.7, icon: 'leaf', desc: '떨어진 붓의 기운이 서린 원림. 요정이 길을 지킨다.' },
  { id: 'muyeong', name: '무영 필드', realm: 'chugi', minStage: 1, monster: '검영', hpMult: 1.2, stoneMult: 1.5, icon: 'moon', desc: '그림자가 없는 들판. 검영이 떠돈다.' },
  { id: 'hoeun', name: '회운곡', realm: 'chugi', minStage: 4, monster: '회운요수', hpMult: 2.4, stoneMult: 1.9, icon: 'cloud', desc: '구름이 골짜기에 감겨 사라지지 않는다.' },
  { id: 'handam', name: '한담 연못', realm: 'chugi', minStage: 8, monster: '한담수령', hpMult: 4.0, stoneMult: 2.4, icon: 'gem', desc: '얼음처럼 차가운 연못의 수령이 깨어난다.' },
  { id: 'hyeollyeon', name: '혈련 폐허', realm: 'gyeoldan', minStage: 1, monster: '혈련귀', hpMult: 1.5, stoneMult: 2.0, icon: 'flame', desc: '혈련교가 남긴 폐허. 강한 적과 귀한 재료가 있다.' },
  { id: 'geomnu', name: '검루 유적', realm: 'gyeoldan', minStage: 6, monster: '검루수사', hpMult: 2.6, stoneMult: 2.6, icon: 'sword', desc: '검을 갈던 누각의 유적. 수사의 검기가 아직 남았다.' },
  { id: 'jeokyeon', name: '적연 봉', realm: 'gyeoldan', minStage: 10, monster: '적연마', hpMult: 3.2, stoneMult: 3.2, icon: 'skull', desc: '붉은 불꽃이 쉬지 않는 봉우리. 마수가 진을 치고 있다.' },
  { id: 'taeheo', name: '태허 유적', realm: 'wonyeong', minStage: 1, monster: '태허 수호영', hpMult: 1.8, stoneMult: 2.5, icon: 'scroll', desc: '고대 수사가 남긴 유적. 법보의 조각이 나온다.' },
  { id: 'cheongmyeong', name: '청명 호', realm: 'wonyeong', minStage: 7, monster: '청명수령', hpMult: 2.8, stoneMult: 3.2, icon: 'gem', desc: '거울처럼 맑은 호수 아래 수령이 잠든다.' },
  { id: 'manri', name: '만리무', realm: 'wonyeong', minStage: 11, monster: '만리요마', hpMult: 3.2, stoneMult: 4.0, icon: 'cloud', desc: '안개가 만 리를 덮은 곳. 요마가 길을 잃게 한다.' },
  { id: 'seonhapji', name: '선협지', realm: 'hwashin', minStage: 1, monster: '화신요마', hpMult: 2.2, stoneMult: 3.0, icon: 'dragon', desc: '진짜 선협이 시작되는 땅. 최고 위험, 최고 보상.' },
  { id: 'hwashin', name: '화신 고원', realm: 'hwashin', minStage: 8, monster: '고원요수', hpMult: 2.8, stoneMult: 4.0, icon: 'mountain', desc: '화신의 기운이 스며든 고원. 요수가 영역을 지킨다.' },
  { id: 'dosim', name: '도심의 문', realm: 'hwashin', minStage: 12, monster: '도심수사', hpMult: 3.5, stoneMult: 5.0, icon: 'sun', desc: '도에 이르는 문 앞. 가장 강한 수사가 기다린다.' },
  { id: 'yeonheo1', name: '연허의 정원', realm: 'yeonheo', minStage: 1, monster: '연허 요정', hpMult: 1.2, stoneMult: 1.6, icon: 'leaf', desc: '연허기의 첫 관문. 요정이 길을 안내한다.' },
  { id: 'yeonheo2', name: '안개의 호수', realm: 'yeonheo', minStage: 6, monster: '안개 수령', hpMult: 1.6, stoneMult: 2.2, icon: 'cloud', desc: '안개가 걷히지 않는 호수. 수령이 잠들어 있다.' },
  { id: 'yeonheo3', name: '연허의 문', realm: 'yeonheo', minStage: 12, monster: '연허 문주', hpMult: 2.0, stoneMult: 3.0, icon: 'scroll', desc: '연허의 마지막 문. 문주가 시험한다.' },
  { id: 'habche1', name: '합체의 평원', realm: 'habche', minStage: 1, monster: '합체 수사', hpMult: 1.5, stoneMult: 2.0, icon: 'mountain', desc: '합체기의 첫 관문. 수사가 길을 막는다.' },
  { id: 'habche2', name: '심연의 골짜기', realm: 'habche', minStage: 6, monster: '심연 요마', hpMult: 2.0, stoneMult: 2.8, icon: 'moon', desc: '깊은 골짜기. 요마가 떠돈다.' },
  { id: 'habche3', name: '합체의 문', realm: 'habche', minStage: 12, monster: '합체 문주', hpMult: 2.6, stoneMult: 3.8, icon: 'sword', desc: '합체의 마지막 문. 문주가 시험한다.' },
  { id: 'daeseung1', name: '대승의 봉우리', realm: 'daeseung', minStage: 1, monster: '대승 수사', hpMult: 2.0, stoneMult: 2.6, icon: 'mountain', desc: '대승기의 첫 관문. 수사가 길을 막는다.' },
  { id: 'daeseung2', name: '성화의 제단', realm: 'daeseung', minStage: 6, monster: '성화 수호자', hpMult: 2.6, stoneMult: 3.6, icon: 'flame', desc: '성화가 타오르는 제단. 수호자가 시험한다.' },
  { id: 'daeseung3', name: '대승의 문', realm: 'daeseung', minStage: 12, monster: '대승 문주', hpMult: 3.2, stoneMult: 4.8, icon: 'dragon', desc: '대승의 마지막 문. 문주가 시험한다.' },
  { id: 'cheonun', name: '천운의 탑', realm: 'jinseon', minStage: 1, monster: '천운 수호영', hpMult: 2.5, stoneMult: 4.5, icon: 'mountain', desc: '진선의 기운이 도는 탑. 수호영이 층을 지킨다.' },
  { id: 'hwanggeum', name: '황금 사막', realm: 'jinseon', minStage: 6, monster: '황금 전갈', hpMult: 4.0, stoneMult: 6.0, icon: 'sun', desc: '모래 아래 황금이 반짝인다. 전갈이 영역을 지킨다.' },
  { id: 'myeonghwa', name: '명화의 정원', realm: 'jinseon', minStage: 10, monster: '명화 요정', hpMult: 5.0, stoneMult: 7.0, icon: 'leaf', desc: '꽃이 노래하는 정원. 요정이 길을 막는다.' },
  { id: 'geumseon', name: '금선의 문', realm: 'geumseon', minStage: 1, monster: '금선 수사', hpMult: 3.0, stoneMult: 5.5, icon: 'sword', desc: '금선의 문. 수사가 시험을 낸다.' },
  { id: 'baekseok', name: '백석 유적', realm: 'geumseon', minStage: 6, monster: '백석 석상', hpMult: 4.5, stoneMult: 7.0, icon: 'scroll', desc: '흰 돌로 만든 유적. 석상이 깨어난다.' },
  { id: 'cheonryeong', name: '천령의 호수', realm: 'geumseon', minStage: 10, monster: '천령수', hpMult: 5.5, stoneMult: 8.0, icon: 'gem', desc: '하늘의 영이 깃든 호수. 수령이 잠들어 있다.' },
  { id: 'taeul', name: '태을의 궁', realm: 'taeul', minStage: 1, monster: '태을 수호신', hpMult: 3.5, stoneMult: 6.5, icon: 'scroll', desc: '태을선의 궁. 수호신이 문을 지킨다.' },
  { id: 'wolbit', name: '월비의 계곡', realm: 'taeul', minStage: 6, monster: '월비 요마', hpMult: 5.0, stoneMult: 8.5, icon: 'moon', desc: '달그림자가 비치는 계곡. 요마가 떠돈다.' },
  { id: 'jikwang', name: '직광의 봉', realm: 'taeul', minStage: 10, monster: '직광 마인', hpMult: 6.0, stoneMult: 10.0, icon: 'flame', desc: '곧은 빛이 내리쬐는 봉우리. 마인이 기다린다.' },
  { id: 'daera', name: '대라의 문', realm: 'daera', minStage: 1, monster: '대라 문지기', hpMult: 4.0, stoneMult: 7.5, icon: 'sun', desc: '대라선의 문. 문지기가 마지막 시험을 낸다.' },
  { id: 'mujik', name: '무적의 평원', realm: 'daera', minStage: 6, monster: '무적 검수', hpMult: 5.5, stoneMult: 10.0, icon: 'sword', desc: '끝없는 평원. 검수가 길을 막는다.' },
  { id: 'seonghwa', name: '성화의 제단', realm: 'daera', minStage: 10, monster: '성화 수호자', hpMult: 6.5, stoneMult: 12.0, icon: 'flame', desc: '성화가 타오르는 제단. 수호자가 시험한다.' },
  { id: 'dojo', name: '도조의 문', realm: 'dojo', minStage: 1, monster: '도조 수사', hpMult: 5.0, stoneMult: 9.0, icon: 'dragon', desc: '도조의 문. 마지막 수사가 기다린다.' },
  { id: 'cheonha', name: '천하의 끝', realm: 'dojo', minStage: 6, monster: '천하 마신', hpMult: 7.0, stoneMult: 14.0, icon: 'cloud', desc: '천하의 끝. 마신이 모든 것을 시험한다.' },
  { id: 'jeonha', name: '전하의 문', realm: 'dojo', minStage: 10, monster: '전하 수사', hpMult: 8.0, stoneMult: 18.0, icon: 'moon', desc: '도조의 가장 깊은 곳. 모든 것이 끝나는 문.' }
];

const MONSTER_SETS = {
  cheongun: [
    { name: '청목요수', hpMult: 1.0 },
    { name: '흑암토끼', hpMult: 0.9 },
    { name: '청운산주', hpMult: 1.5, boss: true }
  ],
  giyeon: [
    { name: '동부 수호영', hpMult: 1.0 },
    { name: '이끼 도롱뇽', hpMult: 0.95 },
    { name: '동굴 군주', hpMult: 1.6, boss: true }
  ],
  nakpil: [
    { name: '낙필요정', hpMult: 1.0 },
    { name: '붓단지', hpMult: 0.9 },
    { name: '낙필선녀', hpMult: 1.7, boss: true }
  ],
  muyeong: [
    { name: '검영', hpMult: 1.0 },
    { name: '그림자 늑대', hpMult: 1.1 },
    { name: '무영검귀', hpMult: 1.6, boss: true }
  ],
  hoeun: [
    { name: '회운요수', hpMult: 1.0 },
    { name: '구름 사슴', hpMult: 0.9 },
    { name: '운곡주', hpMult: 1.7, boss: true }
  ],
  handam: [
    { name: '한담수령', hpMult: 1.0 },
    { name: '얼음 잉어', hpMult: 0.95 },
    { name: '담령', hpMult: 1.8, boss: true }
  ],
  hyeollyeon: [
    { name: '혈련귀', hpMult: 1.0 },
    { name: '폐허 도적', hpMult: 1.05 },
    { name: '혈련교주', hpMult: 1.8, boss: true }
  ],
  geomnu: [
    { name: '검루수사', hpMult: 1.0 },
    { name: '녹슨 검혼', hpMult: 1.1 },
    { name: '검루주', hpMult: 1.8, boss: true }
  ],
  jeokyeon: [
    { name: '적연마', hpMult: 1.0 },
    { name: '불꽃 까마귀', hpMult: 0.9 },
    { name: '적연대왕', hpMult: 1.9, boss: true }
  ],
  taeheo: [
    { name: '태허 수호영', hpMult: 1.0 },
    { name: '고대 석상', hpMult: 1.1 },
    { name: '태허 진인', hpMult: 1.8, boss: true }
  ],
  cheongmyeong: [
    { name: '청명수령', hpMult: 1.0 },
    { name: '거울 물고기', hpMult: 0.9 },
    { name: '호수 정령', hpMult: 1.8, boss: true }
  ],
  manri: [
    { name: '만리요마', hpMult: 1.0 },
    { name: '안개 유령', hpMult: 1.05 },
    { name: '만리마', hpMult: 1.9, boss: true }
  ],
  seonhapji: [
    { name: '화신요마', hpMult: 1.0 },
    { name: '선협 수사', hpMult: 1.1 },
    { name: '선협 노인', hpMult: 1.9, boss: true }
  ],
  hwashin: [
    { name: '고원요수', hpMult: 1.0 },
    { name: '바람 매', hpMult: 0.95 },
    { name: '고원 군주', hpMult: 1.9, boss: true }
  ],
  dosim: [
    { name: '도심수사', hpMult: 1.0 },
    { name: '문지기 석상', hpMult: 1.1 },
    { name: '도심 문주', hpMult: 2.0, boss: true }
  ],
  cheonun: [
    { name: '천운 수호영', hpMult: 1.0 },
    { name: '운기 요정', hpMult: 0.95 },
    { name: '천운 탑주', hpMult: 1.9, boss: true }
  ],
  hwanggeum: [
    { name: '황금 전갈', hpMult: 1.0 },
    { name: '모래 도마뱀', hpMult: 1.1 },
    { name: '황금 사막왕', hpMult: 2.0, boss: true }
  ],
  myeonghwa: [
    { name: '명화 요정', hpMult: 1.0 },
    { name: '꽃 수호벌', hpMult: 0.95 },
    { name: '정원 주인', hpMult: 1.9, boss: true }
  ],
  geumseon: [
    { name: '금선 수사', hpMult: 1.0 },
    { name: '금빛 검혼', hpMult: 1.1 },
    { name: '금선 문주', hpMult: 2.0, boss: true }
  ],
  baekseok: [
    { name: '백석 석상', hpMult: 1.0 },
    { name: '유적 파수꾼', hpMult: 1.05 },
    { name: '백석 거신', hpMult: 2.0, boss: true }
  ],
  cheonryeong: [
    { name: '천령수', hpMult: 1.0 },
    { name: '거울 물고기', hpMult: 0.9 },
    { name: '호수 정령왕', hpMult: 2.0, boss: true }
  ],
  taeul: [
    { name: '태을 수호신', hpMult: 1.0 },
    { name: '궁의 시종', hpMult: 1.1 },
    { name: '태을 궁주', hpMult: 2.1, boss: true }
  ],
  wolbit: [
    { name: '월비 요마', hpMult: 1.0 },
    { name: '그림자 늑대', hpMult: 1.1 },
    { name: '월비 마왕', hpMult: 2.1, boss: true }
  ],
  jikwang: [
    { name: '직광 마인', hpMult: 1.0 },
    { name: '빛기사', hpMult: 1.1 },
    { name: '직광 패왕', hpMult: 2.2, boss: true }
  ],
  daera: [
    { name: '대라 문지기', hpMult: 1.0 },
    { name: '성문 수호병', hpMult: 1.1 },
    { name: '대라 문주', hpMult: 2.2, boss: true }
  ],
  mujik: [
    { name: '무적 검수', hpMult: 1.0 },
    { name: '방랑 검객', hpMult: 1.1 },
    { name: '무적 검성', hpMult: 2.3, boss: true }
  ],
  seonghwa: [
    { name: '성화 수호자', hpMult: 1.0 },
    { name: '불꽃 사제', hpMult: 1.1 },
    { name: '성화 대제', hpMult: 2.3, boss: true }
  ],
  dojo: [
    { name: '도조 수사', hpMult: 1.0 },
    { name: '도심 검객', hpMult: 1.1 },
    { name: '도조 문주', hpMult: 2.3, boss: true }
  ],
  cheonha: [
    { name: '천하 마신', hpMult: 1.0 },
    { name: '마영', hpMult: 1.1 },
    { name: '천하 마제', hpMult: 2.5, boss: true }
  ],
  jeonha: [
    { name: '전하 수사', hpMult: 1.0 },
    { name: '전하 검객', hpMult: 1.1 },
    { name: '전하 문주', hpMult: 3.0, boss: true }
  ],
  yeonheo1: [{ name: '연허 요정', hpMult: 1.0 }, { name: '안개 정령', hpMult: 0.9 }, { name: '연허 정원주', hpMult: 1.8, boss: true }],
  yeonheo2: [{ name: '안개 수령', hpMult: 1.0 }, { name: '호수 요괴', hpMult: 1.05 }, { name: '안개 수왕', hpMult: 1.9, boss: true }],
  yeonheo3: [{ name: '연허 문주', hpMult: 1.0 }, { name: '봉인 수사', hpMult: 1.1 }, { name: '연허 대장로', hpMult: 2.0, boss: true }],
  habche1: [{ name: '합체 수사', hpMult: 1.0 }, { name: '평원 요수', hpMult: 1.05 }, { name: '합체 장로', hpMult: 1.9, boss: true }],
  habche2: [{ name: '심연 요마', hpMult: 1.0 }, { name: '골짜기 마수', hpMult: 1.1 }, { name: '심연 마왕', hpMult: 2.0, boss: true }],
  habche3: [{ name: '합체 문주', hpMult: 1.0 }, { name: '심연 수호병', hpMult: 1.1 }, { name: '합체 대장로', hpMult: 2.1, boss: true }],
  daeseung1: [{ name: '대승 수사', hpMult: 1.0 }, { name: '봉우리 요수', hpMult: 1.05 }, { name: '대승 장로', hpMult: 1.9, boss: true }],
  daeseung2: [{ name: '성화 수호자', hpMult: 1.0 }, { name: '불꽃 사제', hpMult: 1.1 }, { name: '성화 대제', hpMult: 2.1, boss: true }],
  daeseung3: [{ name: '대승 문주', hpMult: 1.0 }, { name: '문 수호병', hpMult: 1.1 }, { name: '대승 대장로', hpMult: 2.2, boss: true }]
};

for (const region of REGIONS) {
  const set = MONSTER_SETS[region.id] || [{ name: region.monster, hpMult: 1.0 }];
  region.monsters = set;
  region.monster = set[0].name;
}

export function regionById(id) {
  return REGIONS.find(r => r.id === id) || REGIONS[0];
}

export function regionUnlocked(player, region) {
  const pi = REALMS.findIndex(r => r.id === player.realm);
  const ri = REALMS.findIndex(r => r.id === region.realm);
  if (pi > ri) return true;
  if (pi === ri) return player.realmStage >= region.minStage;
  return false;
}

export function monsterForRegion(region, index = 0, boss = false) {
  const realm = realmById(region.realm);
  const list = Array.isArray(region.monsters) && region.monsters.length
    ? region.monsters
    : [{ name: region.monster, hpMult: 1.0 }];
  const chosen = boss
    ? (list.find(m => m.boss) || list[list.length - 1])
    : (list.filter(m => !m.boss)[index % Math.max(1, list.filter(m => !m.boss).length)] || list[0]);
  const hp = Math.round(realm.initialHP * region.hpMult * chosen.hpMult * 10) / 10;
  const atk = Math.round(realm.initialHP / 10 * (0.5 + region.hpMult * 0.1) * 10) / 10;
  return {
    name: chosen.name,
    hp, hpMax: hp,
    atk,
    def: Math.round(hp / 50 * 100) / 100,
    boss: !!chosen.boss
  };
}

