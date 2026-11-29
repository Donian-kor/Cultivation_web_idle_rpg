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
  { id: 'cheongun', name: '청운산 기슭', realm: 'yeongi', minStage: 1, monster: '청목요수', hpMult: 0.8, stoneMult: 1.0, desc: '수련을 시작하는 평온한 산자락. 약한 요수가 서식한다.' },
  { id: 'giyeon', name: '기연동부', realm: 'yeongi', minStage: 5, monster: '동부 수호영', hpMult: 1.0, stoneMult: 1.3, desc: '기연이 자주 일어나는 동굴. 위험하지만 보상이 좋다.' },
  { id: 'muyeong', name: '무영 필드', realm: 'chugi', minStage: 1, monster: '검영', hpMult: 1.0, stoneMult: 1.5, desc: '그림자가 없는 들판. 검영이 떠돈다.' },
  { id: 'hyeollyeon', name: '혈련 폐허', realm: 'gyeoldan', minStage: 1, monster: '혈련귀', hpMult: 1.0, stoneMult: 2.0, desc: '혈련교가 남긴 폐허. 강한 적과 귀한 재료가 있다.' },
  { id: 'taeheo', name: '태허 유적', realm: 'wonyeong', minStage: 1, monster: '태허 수호영', hpMult: 1.0, stoneMult: 2.5, desc: '고대 수사가 남긴 유적. 법보의 조각이 나온다.' },
  { id: 'seonhapji', name: '선협지', realm: 'hwashin', minStage: 1, monster: '화신요마', hpMult: 1.0, stoneMult: 3.0, desc: '진짜 선협이 시작되는 땅. 최고 위험, 최고 보상.' }
];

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

export function monsterForRegion(region) {
  const realm = realmById(region.realm);
  const hp = Math.round(realm.initialHP * region.hpMult * 10) / 10;
  return {
    name: region.monster,
    hp, hpMax: hp,
    atk: Math.round(hp / 10 * 10) / 10,
    def: Math.round(hp / 100 * 100) / 100
  };
}
