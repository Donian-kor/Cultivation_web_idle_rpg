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

export function monsterFor(realm) {
  const hp = Math.round(realm.initialHP * 0.8 * 10) / 10;
  return {
    name: MONSTER_NAMES[REALMS.indexOf(realm) % MONSTER_NAMES.length],
    hp, hpMax: hp,
    atk: Math.round(hp / 10 * 10) / 10,
    def: Math.round(hp / 100 * 100) / 100
  };
}
