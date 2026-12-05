// 법보(法寶) 등급·부위·생성 풀, 단약(丹藥)
// 데이터(등급·슬롯·이름풀·접두사·이미지ID·단약)는 data/content/*.json → content.generated.js 에서 관리한다.
// (JSON 편집 후 `npm run gen:content` 실행.)

import { RARITIES, SLOTS, NAME_POOL, RARITY_PREFIX, PILLS, ARTIFACT_IMAGE_ID, TECH_ITEM_SETTINGS } from './content.generated.js';
import { techItemImage, GONGFA, SPELLS } from './techniques.js';

export { RARITIES, SLOTS, PILLS };

export function itemImageFile(item) {
  if (!item) return '';
  if (item.type === 'pill') return `img/fabao/pill_${item.pillId}.png`;
  if (item.type === 'artifact') {
    const id = ARTIFACT_IMAGE_ID[`${item.slot}:${item.hanja}`];
    return id ? `img/fabao/${item.slot}_${id}.png` : '';
  }
  if (item.type === 'gongfa' || item.type === 'spell') return techItemImage(item.type, item.techId);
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

// 기술서(공법서·법술서) — 장비형 아이템 인스턴스. 단(level)과 승급 진행(progress)을 아이템 자체가 가진다.
// 같은 기술 + 같은 단은 하나만 존재하고, 단이 다르면 별도 아이템으로 존재한다.
export function makeTechItem(kind, techId, level = 1, progress = 0) {
  return { uid: nextUid(), type: kind, techId, level, progress };
}

export function itemSellPrice(item) {
  if (!item) return 0;
  if (item.type === 'pill') return Math.round((PILLS[item.pillId]?.price || 50) * 0.4);
  if (item.type === 'gongfa' || item.type === 'spell') {
    // 판매 = 해당 공법·법술의 삭제. 단이 오른 아이템일수록 비싸게 되돌려 받는다.
    const tech = (item.type === 'gongfa' ? GONGFA : SPELLS).find((x) => x.id === item.techId);
    const base = tech ? (item.type === 'gongfa' ? tech.baseCost : TECH_ITEM_SETTINGS.shop.spellPriceBase) : 60;
    return Math.round(base * 0.25 * Math.max(1, item.level || 1));
  }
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