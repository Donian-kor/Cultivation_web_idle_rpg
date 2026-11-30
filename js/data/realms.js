// 경지(境界) 9단계와 도행(道行) 영구 패시브 정의

export const REALMS = [
  {
    name: '연기',
    hanja: '煉氣',
    epithet: '기를 다스리는 자',
    motto: '숨을 고르면 기가 흐른다.',
    desc: '몸 안의 잡기를 걷어내고 한 줄기의 기를 붙잡는 첫걸음. 아직 하늘을 알지 못하나, 땅의 기운은 읽을 수 있다.',
  },
  {
    name: '축기',
    hanja: '築基',
    epithet: '터를 다지는 자',
    motto: '모래 위에 탑을 세우지 않는다.',
    desc: '단전에 기둥을 세운다. 이때 세운 터가 무너지면 평생 다시 오르지 못한다 하여, 선인들은 이 경지를 가장 무섭다 말한다.',
  },
  {
    name: '금단',
    hanja: '金丹',
    epithet: '단을 맺은 자',
    motto: '쇠와 물이 한 덩어리로 익는다.',
    desc: '단전의 기가 응축되어 단(丹)이 된다. 이제 백 년을 살 수 있고, 병든 자의 숨을 돌려놓을 수 있다.',
  },
  {
    name: '원영',
    hanja: '元嬰',
    epithet: '갓난 영을 품은 자',
    motto: '몸 안에 또 하나의 내가 숨 쉰다.',
    desc: '단이 깨져 그 안에서 작은 영(嬰)이 나온다. 육신이 다쳐도 영이 남아 있으면 죽지 않는다.',
  },
  {
    name: '화신',
    hanja: '化神',
    epithet: '신으로 바뀌는 자',
    motto: '생각이 곧 바람이 된다.',
    desc: '영이 자라 정신과 하나 된다. 산천의 기운을 빌려 쓰며, 이름을 부르면 그 자리에 닿는다.',
  },
  {
    name: '연허',
    hanja: '煉虛',
    epithet: '허를 단련한 자',
    motto: '비어 있음이 가장 단단하다.',
    desc: '허공을 벗 삼아 몸을 비운다. 검을 쥐지 않아도 검이 되고, 땅을 딛지 않아도 서 있다.',
  },
  {
    name: '합체',
    hanja: '合體',
    epithet: '몸과 도가 합한 자',
    motto: '내가 곧 길이고, 길이 곧 나다.',
    desc: '육신과 영, 영과 도가 하나로 엮인다. 천지가 흔들려도 그 안의 한 점은 흔들리지 않는다.',
  },
  {
    name: '대승',
    hanja: '大乘',
    epithet: '큰 수레에 오른 자',
    motto: '홀로 가는 길은 길이 아니다.',
    desc: '한 사람의 깨달음이 백 사람의 길이 된다. 하늘의 뜻을 거스르지 않고도 하늘을 넘어선다.',
  },
  {
    name: '도겁',
    hanja: '渡劫',
    epithet: '겁을 건너는 자',
    motto: '마지막 문은 하늘이 직접 연다.',
    desc: '구천의 뇌겁이 내린다. 견디면 선(仙), 무너지면 재(灰). 이 문 앞에서 수많은 이가 이름조차 남기지 못했다.',
  },
];

export const MAX_REALM = REALMS.length - 1;
export const MAX_STAR = 12;

// 도행(道行) 영구 패시브 — 환생 후에도 유지되는 성장 축
export const PASSIVES = [
  {
    id: 'spirit',
    name: '영기순환',
    hanja: '靈氣循環',
    desc: '영력 획득량이 단계당 10% 증가한다.',
    stat: 'spiritRate',
    per: 0.1,
    max: 20,
    baseCost: 2,
    growth: 1.2,
    unit: '%',
  },
  {
    id: 'atk',
    name: '천근골',
    hanja: '千斤骨',
    desc: '공격력이 단계당 8% 증가한다.',
    stat: 'atk',
    per: 0.08,
    max: 20,
    baseCost: 2,
    growth: 1.2,
    unit: '%',
  },
  {
    id: 'def',
    name: '금강피',
    hanja: '金剛皮',
    desc: '방어력이 단계당 8% 증가한다.',
    stat: 'def',
    per: 0.08,
    max: 20,
    baseCost: 2,
    growth: 1.2,
    unit: '%',
  },
  {
    id: 'hp',
    name: '장생결',
    hanja: '長生訣',
    desc: '최대 생명이 단계당 10% 증가한다.',
    stat: 'maxHp',
    per: 0.1,
    max: 20,
    baseCost: 2,
    growth: 1.2,
    unit: '%',
  },
  {
    id: 'spd',
    name: '신행술',
    hanja: '神行術',
    desc: '공격 속도가 단계당 4% 증가한다.',
    stat: 'spd',
    per: 0.04,
    max: 15,
    baseCost: 3,
    growth: 1.22,
    unit: '%',
  },
  {
    id: 'stone',
    name: '복운',
    hanja: '福運',
    desc: '영석 획득량이 단계당 10% 증가한다.',
    stat: 'stoneGain',
    per: 0.1,
    max: 20,
    baseCost: 2,
    growth: 1.2,
    unit: '%',
  },
  {
    id: 'element',
    name: '오행통달',
    hanja: '五行通達',
    desc: '오행 상성 피해가 단계당 5% 증가한다.',
    stat: 'elementDmg',
    per: 0.05,
    max: 15,
    baseCost: 4,
    growth: 1.26,
    unit: '%',
  },
  {
    id: 'crit',
    name: '도안',
    hanja: '道眼',
    desc: '치명타 확률이 단계당 2% 증가한다.',
    stat: 'crit',
    per: 0.02,
    max: 15,
    baseCost: 4,
    growth: 1.26,
    unit: '%',
  },
];

// 오행 상성: key가 value를 이긴다
export const ELEMENTS = {
  금: { hanja: '金', color: '#b9a978', beats: '목', desc: '날카롭고 단단하다. 나무를 벤다.' },
  목: { hanja: '木', color: '#6f8f5e', beats: '토', desc: '자라고 뻗는다. 흙을 뚫는다.' },
  수: { hanja: '水', color: '#5d7f96', beats: '화', desc: '흐르고 스며든다. 불을 끈다.' },
  화: { hanja: '火', color: '#a8552f', beats: '금', desc: '타오르고 녹인다. 쇠를 녹인다.' },
  토: { hanja: '土', color: '#8a7350', beats: '수', desc: '쌓이고 막는다. 물을 가둔다.' },
};

export const ELEMENT_KEYS = Object.keys(ELEMENTS);

export function elementMultiplier(attacker, defender) {
  if (!attacker || !defender || attacker === defender) return 1;
  if (ELEMENTS[attacker].beats === defender) return 1.25;
  if (ELEMENTS[defender].beats === attacker) return 0.85;
  return 1;
}
