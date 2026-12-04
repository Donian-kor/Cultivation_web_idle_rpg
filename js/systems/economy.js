// 드롭 · 인벤토리 · 장비 · 강화 · 단약

import { REGIONS } from '../data/regions.js';
import { computeStats } from '../core/state.js';
import {
  RARITIES,
  PILLS,
  SLOTS,
  makeArtifact,
  makePill,
  rollRarity,
  itemSellPrice,
  enhanceCost,
  itemStatsTotal,
  itemCells,
  inventoryCellsUsed,
} from '../data/items.js';
import { pushLog } from '../core/log.js';
import { hooks } from '../core/runtime.js';
import { fmt } from '../core/util.js';
import { BALANCE } from '../data/content.generated.js';
import { dropMaterials, SHOP_PILL_IDS, LEGACY_PILL_IDS } from './alchemy.js';

export const SHOP_DAILY_STOCK = 5;
export const SHOP_COOLDOWN_MS = 30 * 1000;

export const INVENTORY_PAGE_SIZE = 40;
export const INVENTORY_MAX_PAGES = 10;
export const INVENTORY_DEFAULT_PAGES = 2;

export function inventoryUnlockedPages(state) {
  const n = Number(state?.inventoryPagesUnlocked);
  if (!Number.isFinite(n)) return INVENTORY_DEFAULT_PAGES;
  return Math.max(1, Math.min(INVENTORY_MAX_PAGES, Math.floor(n)));
}

export function inventoryCap(state) {
  return inventoryUnlockedPages(state) * INVENTORY_PAGE_SIZE;
}

// 하위 호환(기존 참조용). 실제 용량은 inventoryCap(state) 사용.
export const INVENTORY_CAP = INVENTORY_PAGE_SIZE * INVENTORY_DEFAULT_PAGES;

// 모든 전리품 드랍 확률에 곱하는 배율 (기존 대비 1/50)
export const DROP_RATE_SCALE = 1 / 50;

export function inventoryCount(state) {
  return inventoryCellsUsed(state.inventory);
}

export function addItem(state, item) {
  const cap = inventoryCap(state);
  const need = itemCells(item);
  while (inventoryCellsUsed(state.inventory) + need > cap && state.inventory.length > 0) {
    let cheapestIndex = -1;
    let cheapest = Infinity;
    state.inventory.forEach((it, i) => {
      const price = itemSellPrice(it);
      if (price < cheapest) {
        cheapest = price;
        cheapestIndex = i;
      }
    });
    if (cheapestIndex < 0) break;
    const sold = state.inventory.splice(cheapestIndex, 1)[0];
    state.player.stones += cheapest;
    pushLog('loot', `보관함이 가득 차 『${sold.name || PILLS[sold.pillId]?.name || '물건'}』 자동 판매 — 영석 ${fmt(cheapest)}.`);
  }
  state.inventory.push(item);
  hooks.renderStats();
  return item;
}

export function dropArtifact(state, tier, luck = 0) {
  const rarity = rollRarity(luck);
  const item = makeArtifact(tier, rarity);
  addItem(state, item);
  return item;
}

export function grantKillRewards(state, enemy, { boss = false, elite = false } = {}) {
  const region = REGIONS.find((r) => r.id === enemy.regionId) || REGIONS[0];
  const stats = computeStats(state);
  const base = 3.0 * Math.pow(2.5, region.tier - 1) * (1 + 0.3 * (enemy.index || 0));
  let stones = Math.round(base * (boss ? 6 : 1) * (elite ? 2.2 : 1) * stats.stoneGain);
  stones = Math.max(1, stones);
  state.player.stones += stones;

  // 인과(행운): 처치 시 조금씩 쌓인다 (상한 100)
  const karmaGain = boss ? 0.2 : elite ? 0.1 : 0.01;
  state.player.karma = Math.min(BALANCE.karma.max, (state.player.karma || 0) + karmaGain);

  let item = null;
  let pill = null;

  const karmaMult = 1 + Math.min(BALANCE.karma.dropMax, (state.player.karma || 0) * BALANCE.karma.dropPerPoint);
  const itemChance = (boss ? 1 : elite ? 0.5 : 0.16) * DROP_RATE_SCALE * karmaMult;
  if (Math.random() < itemChance) {
    const luck = boss ? 0.3 : elite ? 0.12 : 0;
    item = dropArtifact(state, region.tier, luck);
  }
  if (boss && Math.random() < 0.7 * DROP_RATE_SCALE) {
    dropArtifact(state, region.tier, 0.35);
  }

  const pillChance = (boss ? 0.6 : elite ? 0.18 : 0.06) * DROP_RATE_SCALE;
  if (Math.random() < pillChance) {
    // 연단 전용 단약은 전투 드랍 대상이 아니다(상점·레거시 단약만). §연단기획서 1
    const ids = [...SHOP_PILL_IDS, ...LEGACY_PILL_IDS];
    const id = ids[Math.floor(Math.random() * ids.length)];
    addItem(state, makePill(id, 1));
    pill = PILLS[id].name;
  }

  // 오행 재료 10% · 지역 특수 1% · 가마 부품 3% — 몬스터 종류와 무관. §연단기획서 3
  const materialGains = dropMaterials(state, region, { boss, elite });

  // 연명단(延命丹) — 보스 처치 1만 마리당 1개(0.01%). 일반·정예에서는 나오지 않는다. §수명기획서 6.1
  let lifePill = false;
  if (boss && Math.random() < 1 / 10000) {
    state.cave.reagents = state.cave.reagents || {};
    state.cave.reagents.yeonmyeong = (state.cave.reagents.yeonmyeong || 0) + 1;
    lifePill = true;
    pushLog('loot', '연명단(延命丹)을 얻었다 — 복용하면 수명이 11년 늘어난다.');
  }

  return { stones, item, pill, lifePill, materials: materialGains };
}

export function equipItem(state, uid) {
  const index = state.inventory.findIndex((it) => it.uid === uid);
  if (index < 0) return { ok: false, msg: '물건을 찾을 수 없다.' };
  const item = state.inventory[index];
  if (item.type !== 'artifact') return { ok: false, msg: '장착할 수 없는 물건이다.' };

  state.inventory.splice(index, 1);
  const prev = state.equipment[item.slot];
  state.equipment[item.slot] = item;
  if (prev) state.inventory.push(prev);

  const slotName = SLOTS.find((s) => s.id === item.slot)?.name || '부위';
  pushLog('loot', `${slotName}에 『${item.name}』 장착.`);
  hooks.render();
  return { ok: true };
}

export function unequipItem(state, slot) {
  const item = state.equipment[slot];
  if (!item) return { ok: false, msg: '장착된 물건이 없다.' };
  if (inventoryCellsUsed(state.inventory) + itemCells(item) > inventoryCap(state)) return { ok: false, msg: '보관함이 가득 찼다.' };
  state.equipment[slot] = null;
  state.inventory.push(item);
  pushLog('loot', `『${item.name}』 해제.`);
  hooks.render();
  return { ok: true };
}

export function sellItem(state, uid) {
  const index = state.inventory.findIndex((it) => it.uid === uid);
  if (index < 0) return { ok: false, msg: '물건을 찾을 수 없다.' };
  const item = state.inventory[index];
  const price = itemSellPrice(item);
  state.inventory.splice(index, 1);
  state.player.stones += price;
  const name = item.type === 'pill' ? PILLS[item.pillId]?.name : item.name;
  pushLog('loot', `『${name}』 판매 — 영석 ${fmt(price)}.`);
  hooks.render();
  return { ok: true, price };
}

export function enhanceItem(state, uid) {
  const item = state.inventory.find((it) => it.uid === uid) || Object.values(state.equipment).find((it) => it && it.uid === uid);
  if (!item || item.type !== 'artifact') return { ok: false, msg: '강화할 수 없는 물건이다.' };
  if (item.enhance >= 10) return { ok: false, msg: '더는 강화할 수 없다.' };
  const cost = enhanceCost(item);
  if (state.player.stones < cost) return { ok: false, msg: `영석이 부족하다. ${fmt(cost - state.player.stones)} 더 필요하다.` };
  state.player.stones -= cost;
  item.enhance += 1;
  pushLog('loot', `『${item.name}』 ${item.enhance}강 단련.`);
  hooks.render();
  return { ok: true, cost };
}

export function usePill(state, uid) {
  const index = state.inventory.findIndex((it) => it.uid === uid);
  if (index < 0) return { ok: false, msg: '단약이 없다.' };
  const item = state.inventory[index];
  if (item.type !== 'pill') return { ok: false, msg: '단약이 아니다.' };
  const pill = PILLS[item.pillId];
  const stats = computeStats(state);

  if (item.pillId === 'hoegi') {
    state.player.hp = Math.min(stats.maxHp, state.player.hp + stats.maxHp * 0.45);
  } else if (item.pillId === 'chukgi') {
    const gain = Math.round(stats.spiritRate * 90);
    state.player.spirit += gain;
    state.stats.totalSpirit += gain;
  } else if (item.pillId === 'paegi') {
    // 강공단(구 ID paegi) — 공격 +10%/10분. 동일 버프는 갱신형·비중첩.
    state.player.buffs.atk = 0.1;
    state.player.buffs.atkUntil = Date.now() + 10 * 60 * 1000;
  }

  item.qty -= 1;
  if (item.qty <= 0) state.inventory.splice(index, 1);
  pushLog('cultivate', `${pill.name} 복용.`);
  hooks.render();
  return { ok: true };
}

function refreshShopStock(state) {
  const shop = state.alchemy?.shop;
  if (!shop) return null;
  const today = new Date().toISOString().slice(0, 10);
  if (shop.stockDate !== today) {
    shop.stockDate = today;
    shop.stock = {};
    shop.cooldownUntil = {};
  }
  return shop;
}

export function shopInfo(state, pillId) {
  const shop = refreshShopStock(state);
  const price = Math.round((PILLS[pillId]?.price || 0) * (1 + state.player.realm * 0.9));
  const now = Date.now();
  return {
    price,
    stock: Math.max(0, SHOP_DAILY_STOCK - Math.floor(shop?.stock?.[pillId] || 0)),
    cooldown: Math.max(0, Math.floor(((shop?.cooldownUntil?.[pillId] || 0) - now) / 1000)),
  };
}

// 상점은 영석 즉석 소모품 2종(회기단·강공단)만 판매한다. 축기단(구)은 보유분 복용만 가능. §연단기획서 1·S3
export function buyPill(state, pillId) {
  const pill = PILLS[pillId];
  if (!pill) return { ok: false, msg: '알 수 없는 단약이다.' };
  if (!SHOP_PILL_IDS.includes(pillId)) {
    return { ok: false, msg: pill.kind === 'legacy' ? '축기단은 상점에서 판매하지 않는다. 보유분은 복용할 수 있다.' : '상점에서 살 수 없는 단약이다.' };
  }
  const shop = refreshShopStock(state);
  const now = Date.now();
  if ((shop.cooldownUntil[pillId] || 0) > now) {
    return { ok: false, msg: `잠시 후 다시 살 수 있다. ${Math.ceil((shop.cooldownUntil[pillId] - now) / 1000)}초` };
  }
  if (Math.floor(shop.stock[pillId] || 0) >= SHOP_DAILY_STOCK) {
    return { ok: false, msg: '오늘의 재고가 모두 팔렸다.' };
  }
  const { price } = shopInfo(state, pillId);
  if (state.player.stones < price) return { ok: false, msg: '영석이 부족하다.' };
  state.player.stones -= price;
  shop.stock[pillId] = Math.floor(shop.stock[pillId] || 0) + 1;
  shop.cooldownUntil[pillId] = now + SHOP_COOLDOWN_MS;
  addItem(state, makePill(pillId, 1));
  pushLog('loot', `${pill.name} 구매 — 영석 ${fmt(price)}.`);
  hooks.render();
  return { ok: true, price };
}

export function autoSellDuplicates(state) {
  const seen = new Map();
  let total = 0;
  const keep = [];
  for (const item of state.inventory) {
    if (item.type !== 'artifact') {
      keep.push(item);
      continue;
    }
    const key = `${item.slot}-${item.rarity}-${item.name}`;
    if (seen.has(key)) {
      total += itemSellPrice(item);
    } else {
      seen.set(key, true);
      keep.push(item);
    }
  }
  state.inventory = keep;
  state.player.stones += total;
  if (total > 0) pushLog('loot', `중복 법보를 정리해 ${fmt(total)} 영석을 얻었다.`);
  hooks.render();
  return total;
}

export function compareItem(item) {
  if (!item) return '';
  const st = itemStatsTotal(item);
  const labels = { atk: '공격', def: '방어', maxHp: '생명', crit: '치명', spiritRate: '영력', stoneGain: '영석', elementDmg: '오행' };
  return Object.entries(st)
    .map(([k, v]) => {
      if (k === 'crit' || k === 'spiritRate' || k === 'stoneGain' || k === 'elementDmg') {
        return `${labels[k]} +${(v * 100).toFixed(1)}%`;
      }
      return `${labels[k]} +${fmt(v)}`;
    })
    .join(' · ');
}

export { RARITIES, PILLS, SLOTS, itemSellPrice, enhanceCost, itemStatsTotal };
