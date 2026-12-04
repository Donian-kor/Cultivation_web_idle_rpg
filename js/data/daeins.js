// 도인(道印) 트리 — 도행으로 구매하는 영구 인장. 환생 후에도 유지된다. §수명기획서 13
// 기존 도행 패시브(PASSIVES)를 영기·전투 라인으로 묶어 표시하고, 유틸 라인을 새로 더한다.
// 천관 라인(선계 관문)만 기억 조각을 화폐로 쓴다 — CELEST_GATES(§14.2).

// 유틸 라인 인장 — 1회성 구매, 도행을 소모한다.
export const UTIL_DAEINS = [
  {
    id: 'yeongmaek',
    name: '영맥 통달',
    hanja: '靈脈通達',
    cost: 3000,
    desc: '동부 영맥의 영력 효과가 10% 더 커진다.',
  },
  {
    id: 'ungi',
    name: '운기 심화',
    hanja: '運氣深化',
    cost: 5000,
    desc: '운기(運氣)의 쿨타임이 30% 짧아진다.',
  },
  {
    id: 'dogam',
    name: '도감 통달',
    hanja: '圖鑑通達',
    cost: 6000,
    desc: '도감이 주는 도행이 두 배가 된다.',
  },
  {
    id: 'offline',
    name: '폐관 심화',
    hanja: '閉關深化',
    cost: 8000,
    desc: '폐관수련(오프라인) 효율이 10%p 오른다.',
  },
  {
    id: 'yeonmyeong',
    name: '연명 심화',
    hanja: '延命深化',
    cost: 12000,
    desc: '연명단(延命丹)의 효과가 두 배가 된다. (연명단 도입 시 적용)',
  },
  {
    id: 'yeondan',
    name: '연단 심화',
    hanja: '鍊丹深化',
    cost: 9000,
    desc: '연단 제작의 영석 비용이 10%p 줄어든다.',
  },
];

export function utilDaeinById(id) {
  return UTIL_DAEINS.find((d) => d.id === id) || null;
}

// 천관(天關) 라인 — 선계 관문. **기억 조각**으로 구매하며, 해당 경지로의 돌파(비승 포함)를 허가한다. §수명기획서 14.2
// 가격은 "n환생차 + 영기순환 만렙" 리듬에 맞춘 초안(진선 5 / 금선 15 / 태을선 30 / 대라선 45 / 도조 60환생).
export const CELEST_GATES = [
  { id: 'jinsun', name: '진선의 문', hanja: '眞仙門', cost: 1000, realm: 8 },
  { id: 'geumseon', name: '금선의 문', hanja: '金仙門', cost: 6000, realm: 9 },
  { id: 'taeeul', name: '태을선의 문', hanja: '太乙仙門', cost: 12000, realm: 10 },
  { id: 'daeraseon', name: '대라선의 문', hanja: '大羅仙門', cost: 18000, realm: 11 },
  { id: 'dojo', name: '도조의 문', hanja: '道祖門', cost: 42000, realm: 12 },
];

export function celestGateById(id) {
  return CELEST_GATES.find((g) => g.id === id) || null;
}

export function celestGateForRealm(realm) {
  return CELEST_GATES.find((g) => g.realm === realm) || null;
}
