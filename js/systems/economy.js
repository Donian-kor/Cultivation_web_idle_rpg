// 드롭 · 인벤토리 · 장비 · 강화 · 단약

import { REGIONS } from '../data/regions.js';
import { computeStats } from '../core/state.js';
import {
  RARITIES,
  PILLS,
  SLOTS,
  makeArtifact,
  makePill,
  makeTechItem,
  rollRarity,
  itemSellPrice,
  enhanceCost,
  itemStatsTotal,
  itemCells,
  inventoryCellsUsed,
} from '../data/items.js';
import { GONGFA, SPELLS, SPELL_MAX_LEVEL, SPELL_EQUIP_MAX, TECH_ITEM_DROP_RATE, techUpgradeNeed } from '../data/techniques.js';
import { pushLog } from '../core/log.js';
import { hooks } from '../core/runtime.js';
import { fmt, dayKey } from '../core/util.js';
import { BALANCE } from '../data/content.generated.js';
import { dropMaterials, SHOP_PILL_IDS, LEGACY_PILL_IDS } from './alchemy.js';

export const SHOP_DAILY_STOCK = 5;
export const SHOP_COOLDOWN_MS = 30 * 1000;

// 기술서 상점 — 하루 무작위 몇 종만 판매한다. 재고는 종별로 하루에 채워진다.
export const TECH_SHOP_PICKS = 3;        // 공법·법술 각각 하루에 걸리는 종수
export const TECH_SHOP_DAILY_STOCK = 2;  // 종별 하루 재고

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

// 모든 전리품 드랍 확률에 곱하는 배율 (기존 대비 1/50)
export const DROP_RATE_SCALE = 1 / 50;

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
  // 법보 도감 — 부위×기본이름 기준으로 처음 획득한 법보를 기록한다. §도감
  if (item.type === 'artifact') {
    state.codex.artifacts = state.codex.artifacts || {};
    const key = `${item.slot}:${item.hanja}`;
    state.codex.artifacts[key] = (state.codex.artifacts[key] || 0) + 1;
  }
  hooks.renderStats();
  return item;
}

/* ── 기술서(공법서·법술서) ──────────────────────────── */

export function techItemPrice(state, kind, tech) {
  // 상점 구매가 — 기존 1단 습득 비용과 같은 기준(공법 baseCost·법술 150)에 경지 배율을 곱한다.
  const base = kind === 'gongfa' ? tech.baseCost : 150;
  return Math.round(base * (1 + state.player.realm * 0.9));
}

// 같은 기술서는 보관함 한 칸에 포개진다 — 승급에 여러 개가 필요하기 때문.
export function addTechItem(state, kind, techId, price, qty = 1) {
  const existing = state.inventory.find((it) => it.type === kind && it.techId === techId);
  if (existing) {
    existing.qty += qty;
    hooks.renderStats();
    return existing;
  }
  return addItem(state, makeTechItem(kind, techId, price, qty));
}

export function techItemName(kind, techId) {
  const tech = (kind === 'gongfa' ? GONGFA : SPELLS).find((x) => x.id === techId);
  return tech ? `${tech.name}서` : '기술서';
}

export function countTechItems(state, kind, techId) {
  return state.inventory.reduce(
    (sum, it) => sum + (it.type === kind && it.techId === techId ? Math.max(0, Math.floor(it.qty || 1)) : 0), 0);
}

function consumeTechItems(state, kind, techId, qty) {
  let left = qty;
  for (let i = state.inventory.length - 1; i >= 0 && left > 0; i -= 1) {
    const it = state.inventory[i];
    if (it.type !== kind || it.techId !== techId) continue;
    const take = Math.min(left, Math.max(0, Math.floor(it.qty || 1)));
    it.qty -= take;
    left -= take;
    if (it.qty <= 0) state.inventory.splice(i, 1);
  }
  return qty - left;
}

// 기술서로 습득·승급 — 미습득은 1개로 1단, 이후는 필요 개수(10, 30, 90…)만큼 소모해 한 단씩 오른다.
export function learnTechWithItems(state, kind, techId) {
  const tech = (kind === 'gongfa' ? GONGFA : SPELLS).find((x) => x.id === techId);
  if (!tech) return { ok: false, msg: '알 수 없는 기술이다.' };
  const levels = kind === 'gongfa' ? state.player.gongfa.levels : state.player.spells.levels;
  const lv = levels[techId] || 0;
  const maxLevel = kind === 'gongfa' ? tech.maxLevel : SPELL_MAX_LEVEL;
  if (lv >= maxLevel) return { ok: false, msg: '이미 완성한 기술이다.' };
  const need = lv === 0 ? 1 : techUpgradeNeed(lv);
  const owned = countTechItems(state, kind, techId);
  if (owned < need) {
    return { ok: false, msg: `${tech.name}서가 부족하다 — ${fmt(need - owned)}개 더 필요하다. (${owned}/${need})` };
  }
  consumeTechItems(state, kind, techId, need);
  levels[techId] = lv + 1;
  // 법술을 새로 습득하면 장착 칸이 남을 때 자동으로 장착한다 — 해제 후 다시 고를 수 있다.
  let autoEquipped = false;
  if (kind === 'spell' && lv === 0) {
    const equipped = state.player.spells.equipped || (state.player.spells.equipped = []);
    if (equipped.length < SPELL_EQUIP_MAX) {
      equipped.push(techId);
      autoEquipped = true;
    }
  }
  const kindName = kind === 'gongfa' ? '공법' : '법술';
  pushLog('cultivate', lv === 0
    ? `${kindName} 「${tech.name}」 습득.${autoEquipped ? ' 장착.' : ''}`
    : `${kindName} 「${tech.name}」 ${lv + 1}단 승급 — 기술서 ${fmt(need)}개 사용.`);
  hooks.render();
  return { ok: true, level: lv + 1, consumed: need, name: tech.name };
}

export function dropArtifact(state, tier, luck = 0) {
  const rarity = rollRarity(luck);
  const item = makeArtifact(tier, rarity);
  addItem(state, item);
  return item;
}

// 상점 단약 1종을 무작위로 지급하고 { id, name }을 돌려준다. (유적 보상용)
export function grantRandomShopPill(state) {
  const id = SHOP_PILL_IDS[Math.floor(Math.random() * SHOP_PILL_IDS.length)];
  addItem(state, makePill(id, 1));
  return { id, name: PILLs[id]?.name || '단약' };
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

  // 기술서 드랍 — 공법 0.01% · 법술 0.02%. 몬스터 종류와 무관하게 매 처치마다 한 번씩 판정하고,
  // 미보유 종목 중 무작위로 나온다(전부 보유한 뒤에는 중복 기술서가 나와 승급에 쓴다).
  const tech = [];
  for (const [kind, list, levels] of [
    ['gongfa', GONGFA, state.player.gongfa.levels],
    ['spell', SPELLS, state.player.spells.levels],
  ]) {
    if (Math.random() >= TECH_ITEM_DROP_RATE[kind]) continue;
    const unowned = list.filter((x) => !(levels[x.id] > 0));
    const pool = unowned.length ? unowned : list;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    addTechItem(state, kind, pick.id, techItemPrice(state, kind, pick), 1);
    tech.push({ kind, name: pick.name, label: kind === 'gongfa' ? '공법서' : '법술서' });
    pushLog('loot', `${kind === 'gongfa' ? '공법서' : '법술서'} 『${pick.name}』 획득.`);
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

  return { stones, item, pill, lifePill, tech, materials: materialGains };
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
  } else if (item.pillId === 'paegi') {
    // 강공단(구 ID paegi) — 공격 +10%/10분. 같은 버프를 다시 먹으면 지속시간이 연장된다.
    // 이미 더 강한 공격 버프가 살아 있으면 수치를 낮추지 않는다.
    const now = Date.now();
    const active = (state.player.buffs.atkUntil || 0) > now;
    state.player.buffs.atk = Math.max(active ? (state.player.buffs.atk || 0) : 0, 0.1);
    state.player.buffs.atkUntil = Math.max(now, state.player.buffs.atkUntil || 0) + 10 * 60 * 1000;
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
  const today = dayKey();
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

// 상점은 영석 즉석 소모품 2종(회기단·강공단)만 판매한다. §연단기획서 1·S3
export function buyPill(state, pillId) {
  const pill = PILLS[pillId];
  if (!pill) return { ok: false, msg: '알 수 없는 단약이다.' };
  if (!SHOP_PILL_IDS.includes(pillId)) {
    return { ok: false, msg: '상점에서 살 수 없는 단약이다.' };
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

/* ── 기술서 상점 — 하루 무작위 몇 종 ─────────────────── */

// 날짜·경지별 결정적 난수 — 새로고침해도 같은 하루에는 같은 목록이 걸린다.
function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return h >>> 0;
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const spellOpen = (state, spell) => {
  const { realm, star } = state.player;
  if (realm > spell.unlockRealm) return true;
  if (realm < spell.unlockRealm) return false;
  return star >= spell.unlockStar;
};

// 오늘의 기술서 목록 — 현재 경지에서 배울 수 있고 아직 완성하지 않은 기술 중 무작위 3종씩.
export function techShopSelection(state) {
  const rng = mulberry32(hashString(`${dayKey()}|tech|${state.player.realm}`));
  const pick = (list, isOpen, levels, maxOf) => {
    const pool = list.filter((x) => (levels[x.id] || 0) < maxOf(x) && isOpen(x));
    const out = [];
    const rest = pool.slice();
    while (out.length < TECH_SHOP_PICKS && rest.length > 0) {
      out.push(rest.splice(Math.floor(rng() * rest.length), 1)[0]);
    }
    return out;
  };
  return {
    gongfa: pick(GONGFA, () => true, state.player.gongfa.levels, (g) => g.maxLevel),
    spell: pick(SPELLS, (s) => spellOpen(state, s), state.player.spells.levels, () => SPELL_MAX_LEVEL),
  };
}

export function techShopInfo(state, kind, techId) {
  const shop = refreshShopStock(state);
  const tech = (kind === 'gongfa' ? GONGFA : SPELLS).find((x) => x.id === techId);
  const now = Date.now();
  const key = `${kind}:${techId}`;
  return {
    price: tech ? techItemPrice(state, kind, tech) : 0,
    stock: Math.max(0, TECH_SHOP_DAILY_STOCK - Math.floor(shop?.stock?.[key] || 0)),
    cooldown: Math.max(0, Math.floor(((shop?.cooldownUntil?.[key] || 0) - now) / 1000)),
  };
}

export function buyTechItem(state, kind, techId) {
  const tech = (kind === 'gongfa' ? GONGFA : SPELLS).find((x) => x.id === techId);
  if (!tech) return { ok: false, msg: '알 수 없는 기술이다.' };
  const selection = techShopSelection(state);
  if (!selection[kind]?.some((x) => x.id === techId)) {
    return { ok: false, msg: '오늘의 목록에 없는 기술서다 — 날이 바뀌면 다시 걸린다.' };
  }
  const shop = refreshShopStock(state);
  const now = Date.now();
  const key = `${kind}:${techId}`;
  if ((shop.cooldownUntil[key] || 0) > now) {
    return { ok: false, msg: `잠시 후 다시 살 수 있다. ${Math.ceil((shop.cooldownUntil[key] - now) / 1000)}초` };
  }
  if (Math.floor(shop.stock[key] || 0) >= TECH_SHOP_DAILY_STOCK) {
    return { ok: false, msg: '오늘의 재고가 모두 팔렸다.' };
  }
  const { price } = techShopInfo(state, kind, techId);
  if (state.player.stones < price) return { ok: false, msg: '영석이 부족하다.' };
  state.player.stones -= price;
  shop.stock[key] = Math.floor(shop.stock[key] || 0) + 1;
  shop.cooldownUntil[key] = now + SHOP_COOLDOWN_MS;
  addTechItem(state, kind, techId, price, 1);
  pushLog('loot', `${kind === 'gongfa' ? '공법서' : '법술서'} 『${tech.name}』 구매 — 영석 ${fmt(price)}.`);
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

export { RARITIES, PILLS, SLOTS, itemSellPrice, enhanceCost, itemStatsTotal };
