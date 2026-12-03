// 도인(道印) 트리 — 도행으로 구매하는 영구 인장. 환생 후에도 유지된다. §수명기획서 13
// 기존 도행 패시브(PASSIVES)를 영기·전투 라인으로 묶어 표시하고, 유틸 라인을 새로 더한다.
// 천관 라인(선계 관문)만 기억 조각을 화폐로 쓴다 — CELEST_GATES(§14.2).

// 유틸 라인 인장 — 1회성 구매, 도행을 소모한다.
export const UTIL_DAEINS = [
  {
    id: 'yeongmaek',
    name: '영맥 통달',
    hanja: '靈脈通達',
    cost: 300,
    desc: '동부 영맥의 영력 효과가 10% 더 커진다.',
  },
  {
    id: 'ungi',
    name: '운기 심화',
    hanja: '運氣深化',
    cost: 500,
    desc: '운기(運氣)의 쿨타임이 30% 짧아진다.',
  },
  {
    id: 'dogam',
    name: '도감 통달',
    hanja: '圖鑑通達',
    cost: 600,
    desc: '도감이 주는 도행이 두 배가 된다.',
  },
  {
    id: 'offline',
    name: '폐관 심화',
    hanja: '閉關深化',
    cost: 800,
    desc: '폐관수련(오프라인) 효율이 10%p 오른다.',
  },
  {
    id: 'yeonmyeong',
    name: '연명 심화',
    hanja: '延命深化',
    cost: 1200,
    desc: '연명단(延命丹)의 효과가 두 배가 된다. (연명단 도입 시 적용)',
  },
];

export function utilDaeinById(id) {
  return UTIL_DAEINS.find((d) => d.id === id) || null;
}
