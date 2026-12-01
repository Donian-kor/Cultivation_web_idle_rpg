// 법보(法寶) 등급·부위·생성 풀, 단약(丹藥)

export const RARITIES = [
  { id: 0, name: '범', hanja: '凡', label: '범품', color: '#8d8679', mult: 1.0 },
  { id: 1, name: '령', hanja: '靈', label: '영품', color: '#5b8763', mult: 1.32 },
  { id: 2, name: '보', hanja: '寶', label: '보품', color: '#4a7196', mult: 1.75 },
  { id: 3, name: '선', hanja: '仙', label: '선품', color: '#75598f', mult: 2.4 },
  { id: 4, name: '신', hanja: '神', label: '신품', color: '#a67f2c', mult: 3.5 },
];

export const SLOTS = [
  { id: 'weapon', name: '무기', hanja: '兵器', icon: '劍' },
  { id: 'armor', name: '법의', hanja: '法衣', icon: '衣' },
  { id: 'talisman', name: '부적', hanja: '符籍', icon: '符' },
  { id: 'jade', name: '옥패', hanja: '玉佩', icon: '玉' },
];

export const SLOT_MAP = Object.fromEntries(SLOTS.map((s) => [s.id, s]));

const NAME_POOL = {
  weapon: [
    ['청강검', '靑鋼劍'],
    ['유운도', '流雲刀'],
    ['혈아검', '血牙劍'],
    ['뇌명창', '雷鳴槍'],
    ['적소궁', '赤霄弓'],
    ['만검갑', '萬劍匣'],
    ['빙혼검', '氷魂劍'],
    ['흑린도', '黑鱗刀'],
  ],
  armor: [
    ['소림도포', '素林道袍'],
    ['금강갑', '金剛甲'],
    ['운무의', '雲霧衣'],
    ['흑린갑', '黑鱗甲'],
    ['설령옷', '雪嶺衣'],
    ['화운포', '火雲袍'],
    ['성흔의', '星痕衣'],
  ],
  talisman: [
    ['진화부', '鎭火符'],
    ['뇌격부', '雷擊符'],
    ['호신부', '護身符'],
    ['혈인부', '血印符'],
    ['빙결부', '氷結符'],
    ['천강부', '天罡符'],
  ],
  jade: [
    ['청옥패', '靑玉佩'],
    ['태을옥', '太乙玉'],
    ['혼원옥', '混元玉'],
    ['성흔옥', '星痕玉'],
    ['혈옥', '血玉'],
    ['선인옥', '仙人玉'],
  ],
};

const RARITY_PREFIX = ['낡은', '빛나는', '고대의', '선계의', '천외의'];

export const PILLS = {
  hoegi: {
    id: 'hoegi',
    name: '회기단',
    hanja: '回氣丹',
    desc: '생명의 45%를 즉시 회복한다.',
    color: '#5b8763',
    price: 120,
  },
  chukgi: {
    id: 'chukgi',
    name: '축기단',
    hanja: '築基丹',
    desc: '현재 초당 영력의 90초 분량을 즉시 얻는다.',
    color: '#4a7196',
    price: 200,
  },
  paegi: {
    id: 'paegi',
    name: '폐기단',
    hanja: '閉氣丹',
    desc: '10분간 공격력이 35% 상승한다.',
    color: '#a33327',
    price: 320,
  },
};

// 슬롯+한자(기본명) → 이미지 파일 ID
const ARTIFACT_IMAGE_ID = {
  'weapon:靑鋼劍': 'cheongganggeom',
  'weapon:流雲刀': 'yuundo',
  'weapon:血牙劍': 'hyeolageom',
  'weapon:雷鳴槍': 'noemyeongchang',
  'weapon:赤霄弓': 'jeoksogung',
  'weapon:萬劍匣': 'mangeomgap',
  'weapon:氷魂劍': 'binghongeom',
  'weapon:黑鱗刀': 'heukrindo',
  'armor:素林道袍': 'sorimdopo',
  'armor:金剛甲': 'geumganggap',
  'armor:雲霧衣': 'unmuui',
  'armor:黑鱗甲': 'heukringap',
  'armor:雪嶺衣': 'seollyeongot',
  'armor:火雲袍': 'hwaunpo',
  'armor:星痕衣': 'seongheunui',
  'talisman:鎭火符': 'jinhwabu',
  'talisman:雷擊符': 'noegyeokbu',
  'talisman:護身符': 'hosinbu',
  'talisman:血印符': 'hyeolinbu',
  'talisman:氷結符': 'binggyeolbu',
  'talisman:天罡符': 'cheongangbu',
  'jade:靑玉佩': 'cheongokpae',
  'jade:太乙玉': 'taeeulok',
  'jade:混元玉': 'honwonok',
  'jade:星痕玉': 'seongheunok',
  'jade:血玉': 'hyeolok',
  'jade:仙人玉': 'seoninok',
};

export function itemImageFile(item) {
  if (!item) return '';
  if (item.type === 'pill') return `img/fabao/pill_${item.pillId}.png`;
  if (item.type === 'artifact') {
    const id = ARTIFACT_IMAGE_ID[`${item.slot}:${item.hanja}`];
    return id ? `img/fabao/${item.slot}_${id}.png` : '';
  }
  return '';
}

// 안 C 혼합형: 무기 1×2(세로), 법의 2×1(가로), 나머지 1×1
export function itemSpan(item) {
  if (!item) return { col: 1, row: 1 };
  if (item.type === 'artifact') {
    if (item.slot === 'weapon') return { col: 1, row: 2 };
    if (item.slot === 'armor') return { col: 2, row: 1 };
  }
  return { col: 1, row: 1 };
}

export function itemCells(item) {
  const span = itemSpan(item);
  return span.col * span.row;
}

export function inventoryCellsUsed(inv = []) {
  return inv.reduce((sum, it) => sum + itemCells(it), 0);
}

let uidCounter = 1;

export function nextUid() {
  uidCounter += 1;
  return `i${Date.now().toString(36)}${uidCounter.toString(36)}`;
}

export function rollRarity(luck = 0) {
  const r = Math.random() * 100 - luck * 100;
  if (r < 1.2) return 4;
  if (r < 6) return 3;
  if (r < 18) return 2;
  if (r < 42) return 1;
  return 0;
}

export function makeArtifact(tier, rarityId, slotId) {
  const rarity = RARITIES[rarityId];
  const slot = slotId || SLOTS[Math.floor(Math.random() * SLOTS.length)].id;
  const pool = NAME_POOL[slot];
  const [base, baseHanja] = pool[Math.floor(Math.random() * pool.length)];
  const prefix = RARITY_PREFIX[rarityId];
  const level = Math.max(1, Math.round(tier));
  const t = Math.pow(1.68, tier - 1);
  const variance = 0.88 + Math.random() * 0.24;
  const m = rarity.mult * variance;

  const stats = {};
  if (slot === 'weapon') {
    stats.atk = Math.round(7 * t * m);
    if (rarityId >= 2) stats.crit = Math.round(rarityId * 0.6) / 100;
  } else if (slot === 'armor') {
    stats.def = Math.round(4.5 * t * m);
    stats.maxHp = Math.round(34 * t * m);
  } else if (slot === 'talisman') {
    stats.elementDmg = Math.round(rarityId * 1.6 + 2) / 100;
    stats.atk = Math.round(2.4 * t * m);
  } else {
    stats.spiritRate = Math.round(4 * m * 10) / 1000;
    stats.stoneGain = Math.round(4 * m * 10) / 1000;
  }

  return {
    uid: nextUid(),
    type: 'artifact',
    slot,
    rarity: rarityId,
    tier,
    level,
    name: `${prefix} ${base}`,
    hanja: baseHanja,
    stats,
    enhance: 0,
  };
}

export function makePill(id, qty = 1) {
  return { uid: nextUid(), type: 'pill', pillId: id, qty };
}

export function itemSellPrice(item) {
  if (!item) return 0;
  if (item.type === 'pill') return Math.round((PILLS[item.pillId]?.price || 50) * 0.4);
  const base = 40 * Math.pow(1.7, item.tier - 1) * (1 + item.rarity * 0.9);
  return Math.round(base * (1 + item.enhance * 0.1));
}

export function itemStatsTotal(item) {
  const out = {};
  if (!item || item.type !== 'artifact') return out;
  const mult = 1 + item.enhance * 0.16;
  for (const [k, v] of Object.entries(item.stats)) {
    out[k] = v * mult;
  }
  return out;
}

export function enhanceCost(item) {
  if (!item || item.type !== 'artifact') return 0;
  return Math.round(60 * Math.pow(1.62, item.tier - 1) * (1 + item.rarity * 0.7) * Math.pow(1.35, item.enhance));
}
