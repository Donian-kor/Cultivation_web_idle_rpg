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
import { GONGFA, SPELLS, SPELL_MAX_LEVEL, SPELL_EQUIP_MAX, TECH_ITEM_DROP_RATE, TECH_DROP_RARITY, techDropRate, techUpgradeNeed, findTechInstance, hasTechInstance, techInstances } from '../data/techniques.js';
import { pushLog } from '../core/log.js';
import { hooks } from '../core/runtime.js';
import { fmt, dayKey } from '../core/util.js';
import { BALANCE, TECH_ITEM_SETTINGS } from '../data/content.generated.js';
import { dropMaterials, SHOP_PILL_IDS, LEGACY_PILL_IDS } from './alchemy.js';

export const SHOP_DAILY_STOCK = 5;
export const SHOP_COOLDOWN_MS = 30 * 1000;

// 기술서 상점 — 하루 무작위 몇 종만 판매한다. 재고는 종별로 하루에 채워진다.
// 수치(종수·재고·가격 기준·단 상한 배율)는 data/content/techitems.json 에서 관리한다. (JSON 편집 후 `npm run gen:content` 실행.)
export const TECH_SHOP_PICKS = TECH_ITEM_SETTINGS.shop.picks;              // 공법·법술 각각 하루에 걸리는 종수
export const TECH_SHOP_DAILY_STOCK = TECH_ITEM_SETTINGS.shop.dailyStock;   // 종별 하루 재고
const TECH_PRICE_BASE = TECH_ITEM_SETTINGS.shop.priceBase;                 // 1단 기술서 기준 가격 (공법·법술 공통)
// 상점에서 걸릴 수 있는 최대 단 — 각 기술 최대 단의 절반수준 (배율은 shop.levelRatio).
const TECH_SHOP_LEVEL_RATIO = TECH_ITEM_SETTINGS.shop.levelRatio ?? 0.5;
const techShopMaxLevel = (kind, tech) => {
  const maxLevel = kind === 'gongfa' ? tech.maxLevel : SPELL_MAX_LEVEL;
  return Math.max(1, Math.floor(maxLevel * TECH_SHOP_LEVEL_RATIO));
};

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

export function techItemPrice(state, kind, tech, level = 1) {
  // 상점 구매가 — 1단은 공법·법술 공통 기준가(priceBase), 단말 ×(1/희귀도)로 비싸진다.
  // 경지 인플레 배율(경지당 +0.9)은 단약 상점과 같은 기준을 쓴다.
  const levelMult = Math.pow(1 / TECH_DROP_RARITY, Math.max(0, (Math.floor(level) || 1) - 1));
  return Math.round(TECH_PRICE_BASE * (1 + state.player.realm * 0.9) * levelMult);
}

// 기술서 획득 — 같은 기술 + 같은 단 인스턴스가 있으면(장착 중 포함) 승급 진행 +1,
// 필요 개수가 가득 차면 자동으로 승급한다. 없으면 그 단의 새 인스턴스를 보관함에 넣는다(미장착).
export function acquireTechItem(state, kind, techId, level = 1) {
  const tech = (kind === 'gongfa' ? GONGFA : SPELLS).find((x) => x.id === techId);
  if (!tech) return null;
  const maxLevel = kind === 'gongfa' ? tech.maxLevel : SPELL_MAX_LEVEL;
  const lvl = Math.max(1, Math.min(Math.floor(level) || 1, maxLevel));
  const kindName = kind === 'gongfa' ? '공법' : '법술';
  const inst = findTechInstance(state, kind, techId, lvl);
  if (inst) {
    if (inst.level >= maxLevel) {
      pushLog('loot', `${kindName}서 『${tech.name}』 — 이미 완성한 공법·법술이라 중복 기술서를 정리했다.`);
      return { ok: true, completed: true, name: tech.name };
    }
    inst.progress = Math.floor(inst.progress || 0) + 1;
    const need = techUpgradeNeed(inst.level);
    if (inst.progress >= need) {
      inst.progress = 0;
      inst.level += 1;
      pushLog('cultivate', `${kindName} 「${tech.name}」 ${inst.level}단 승급 — ${inst.level - 1}단 기술서 ${fmt(need)}개가 모였다.`);
      hooks.render();
      return { ok: true, leveledUp: true, level: inst.level, name: tech.name };
    }
    hooks.renderStats();
    return { ok: true, merged: true, progress: inst.progress, need, name: tech.name };
  }
  addItem(state, makeTechItem(kind, techId, lvl, 0));
  pushLog('loot', `${lvl > 1 ? `${lvl}단 ` : ''}${kindName}서 『${tech.name}』 획득 — 보관함에서 장착하면 힘을 낸다.`);
  hooks.renderStats();
  return { ok: true, created: true, level: lvl, name: tech.name };
}

// 기술서 장착 — 보관함의 기술서를 슬롯으로 옮긴다. 주공법은 기존 장착분을 보관함으로 되돌리고 교체한다.
export function equipTech(state, uid) {
  const index = state.inventory.findIndex((it) => it.uid === uid);
  if (index < 0) return { ok: false, msg: '물건을 찾을 수 없다.' };
  const item = state.inventory[index];
  if (item.type !== 'gongfa' && item.type !== 'spell') return { ok: false, msg: '기술서가 아니다.' };
  const tech = (item.type === 'gongfa' ? GONGFA : SPELLS).find((x) => x.id === item.techId);
  if (item.type === 'gongfa') {
    state.inventory.splice(index, 1);
    const prev = state.player.gongfa.equipped;
    state.player.gongfa.equipped = item;
    if (prev) state.inventory.push(prev);
    pushLog('cultivate', `주공법을 「${tech?.name || item.techId}」 ${item.level}단으로 장착.`);
  } else {
    const equipped = state.player.spells.equipped || (state.player.spells.equipped = []);
    if (equipped.length >= SPELL_EQUIP_MAX) {
      return { ok: false, msg: `법술 장착은 최대 ${SPELL_EQUIP_MAX}개까지다 — 해제 후 다시 시도하라.` };
    }
    state.inventory.splice(index, 1);
    equipped.push(item);
    pushLog('cultivate', `법술 「${tech?.name || item.techId}」 ${item.level}단 장착.`);
  }
  hooks.render();
  return { ok: true, name: tech?.name, level: item.level };
}

// 기술서 해제 — 슬롯의 기술서를 보관함으로 되돌린다. 판매하면 해당 공법·법술이 사라진다.
export function unequipTech(state, uid) {
  const eq = state.player.gongfa.equipped;
  if (eq && eq.uid === uid) {
    state.player.gongfa.equipped = null;
    addItem(state, eq);
    const tech = GONGFA.find((x) => x.id === eq.techId);
    pushLog('cultivate', `주공법 「${tech?.name || eq.techId}」 해제 — 보관함으로 돌아왔다.`);
    hooks.render();
    return { ok: true, name: tech?.name };
  }
  const equipped = state.player.spells.equipped || [];
  const index = equipped.findIndex((it) => it && it.uid === uid);
  if (index < 0) return { ok: false, msg: '장착한 기술서가 아니다.' };
  const [item] = equipped.splice(index, 1);
  addItem(state, item);
  const tech = SPELLS.find((x) => x.id === item.techId);
  pushLog('cultivate', `법술 「${tech?.name || item.techId}」 해제 — 보관함으로 돌아왔다.`);
  hooks.render();
  return { ok: true, name: tech?.name };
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

  // 기술서 드랍 — 단별로 각각 판정한다. 1단이 기본(공법 0.01% · 법술 0.02%), 단이 오를수록 ×희귀도로 희귀해진다.
  // 몬스터 종류와 무관하며, 미보유 종목 중 무작위로 나온다(전부 보유한 뒤에는 중복 기술서가 승급 진행에 더해진다).
  const tech = [];
  for (const [kind, list] of [['gongfa', GONGFA], ['spell', SPELLS]]) {
    const maxOf = (x) => (kind === 'gongfa' ? x.maxLevel : SPELL_MAX_LEVEL);
    const droppableMax = Math.max(...list.map(maxOf));
    for (let level = 1; level <= droppableMax; level += 1) {
      if (Math.random() >= techDropRate(kind, level)) continue;
      const unowned = list.filter((x) => !hasTechInstance(state, kind, x.id));
      const basePool = unowned.length ? unowned : list;
      // 해당 단을 가질 수 있는 기술만(최대 단이 닿는 기술). 없으면 전체 풀에서 고르고 단을 기술 상한에 맞춘다.
      const pool = basePool.filter((x) => maxOf(x) >= level);
      const candidates = pool.length ? pool : basePool;
      const pick = candidates[Math.floor(Math.random() * candidates.length)];
      const dropLevel = Math.min(level, maxOf(pick));
      acquireTechItem(state, kind, pick.id, dropLevel);
      tech.push({
        kind,
        id: pick.id,
        name: pick.name,
        level: dropLevel,
        label: `${kind === 'gongfa' ? '공법서' : '법술서'}${dropLevel > 1 ? ` ${dropLevel}단` : ''}`,
      });
    }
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

// 오늘의 기술서 목록 — 현재 경지에서 배울 수 있는 기술 중 무작위 3종씩, 종마다 단도 함께 결정된다.
// 단은 1단이 기본이고 낮은 확률(×희귀도)로 한 단씩 오르되, 각 기술 최대 단의 절반수준까지만 걸린다.
// 같은 날에는 같은 목록이 걸린다(결정적 난수).
export function techShopSelection(state) {
  const rng = mulberry32(hashString(`${dayKey()}|tech|${state.player.realm}`));
  const pick = (kind, list, isOpen) => {
    const pool = list.filter(isOpen);
    const out = [];
    const rest = pool.slice();
    while (out.length < TECH_SHOP_PICKS && rest.length > 0) {
      const tech = rest.splice(Math.floor(rng() * rest.length), 1)[0];
      const maxLv = techShopMaxLevel(kind, tech);
      let level = 1;
      while (level < maxLv && rng() < TECH_DROP_RARITY) level += 1;
      out.push({ tech, level });
    }
    return out;
  };
  return {
    gongfa: pick('gongfa', GONGFA, () => true),
    spell: pick('spell', SPELLS, (s) => spellOpen(state, s)),
  };
}

// 상점 재고 키 — 기술 + 단 단위로 관리한다 (같은 기술이라도 단이 다르면 별도 재고).
const techShopKey = (kind, techId, level) => `${kind}:${techId}:${Math.max(1, Math.floor(level) || 1)}`;

export function techShopInfo(state, kind, techId, level = 1) {
  const shop = refreshShopStock(state);
  const tech = (kind === 'gongfa' ? GONGFA : SPELLS).find((x) => x.id === techId);
  const lv = Math.max(1, Math.floor(level) || 1);
  const now = Date.now();
  const key = techShopKey(kind, techId, lv);
  return {
    level: lv,
    price: tech ? techItemPrice(state, kind, tech, lv) : 0,
    stock: Math.max(0, TECH_SHOP_DAILY_STOCK - Math.floor(shop?.stock?.[key] || 0)),
    cooldown: Math.max(0, Math.floor(((shop?.cooldownUntil?.[key] || 0) - now) / 1000)),
  };
}

export function buyTechItem(state, kind, techId, level = 1) {
  const tech = (kind === 'gongfa' ? GONGFA : SPELLS).find((x) => x.id === techId);
  if (!tech) return { ok: false, msg: '알 수 없는 기술이다.' };
  // 법술(SPELLS)에는 maxLevel 필드가 없다 — 공법은 기술별 상한, 법술은 SPELL_MAX_LEVEL로 제한한다.
  const maxLevel = kind === 'gongfa' ? (tech.maxLevel ?? 1) : SPELL_MAX_LEVEL;
  const lv = Math.max(1, Math.min(Math.floor(level) || 1, maxLevel));
  const selection = techShopSelection(state);
  if (!selection[kind]?.some((entry) => entry.tech.id === techId && entry.level === lv)) {
    return { ok: false, msg: '오늘의 목록에 없는 기술서다 — 날이 바뀌면 다시 걸린다.' };
  }
  const shop = refreshShopStock(state);
  const now = Date.now();
  const key = techShopKey(kind, techId, lv);
  if ((shop.cooldownUntil[key] || 0) > now) {
    return { ok: false, msg: `잠시 후 다시 살 수 있다. ${Math.ceil((shop.cooldownUntil[key] - now) / 1000)}초` };
  }
  if (Math.floor(shop.stock[key] || 0) >= TECH_SHOP_DAILY_STOCK) {
    return { ok: false, msg: '오늘의 재고가 모두 팔렸다.' };
  }
  const { price } = techShopInfo(state, kind, techId, lv);
  if (state.player.stones < price) return { ok: false, msg: '영석이 부족하다.' };
  state.player.stones -= price;
  shop.stock[key] = Math.floor(shop.stock[key] || 0) + 1;
  shop.cooldownUntil[key] = now + SHOP_COOLDOWN_MS;
  acquireTechItem(state, kind, techId, lv);
  pushLog('loot', `${lv > 1 ? `${lv}단 ` : ''}${kind === 'gongfa' ? '공법서' : '법술서'} 『${tech.name}』 구매 — 영석 ${fmt(price)}.`);
  hooks.render();
  return { ok: true, price, level: lv };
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

/* ── 등급 정리 — 등급 낮은 법보 · 단약 · 기술서를 골라 한 번에 판매 ── */

// 등급 정리 대상 판정. opts — maxRarity: 법보 판매 등급 상한(-1이면 팔지 않음),
// pills: 단약 포함, tech: 기술서 모드('none' | 'lower' | 'all').
// 'lower'는 같은 기술을 더 높은 단으로 보유(장착 포함)한 낮은 단 기술서만 판매 대상으로 삼는다.
function cleanupTargetOf(state, item, opts) {
  if (item.type === 'artifact') return item.rarity <= opts.maxRarity;
  if (item.type === 'pill') return !!opts.pills;
  if (item.type === 'gongfa' || item.type === 'spell') {
    if (opts.tech === 'all') return true;
    if (opts.tech === 'lower') {
      return techInstances(state, item.type, item.techId)
        .some((it) => it.uid !== item.uid && (it.level || 1) > (item.level || 1));
    }
    return false;
  }
  return false;
}

// 판매 금액 — 단약은 개수만큼 곱해 받는다(보관함 칸 하나가 곧 한 묶음).
export function cleanupPrice(item) {
  const qty = item.type === 'pill' ? Math.max(1, Math.floor(item.qty || 1)) : 1;
  return itemSellPrice(item) * qty;
}

// 등급 정리 미리보기 — 실제 판매 없이 판매 개수·영석 합계를 돌려준다.
export function gradeCleanupPreview(state, opts = {}) {
  const norm = normalizeCleanupOpts(opts);
  let sold = 0;
  let stones = 0;
  for (const item of state.inventory) {
    if (!cleanupTargetOf(state, item, norm)) continue;
    sold += item.type === 'pill' ? Math.max(1, Math.floor(item.qty || 1)) : 1;
    stones += cleanupPrice(item);
  }
  return { sold, stones };
}

// 등급 정리 실행 — 대상을 판매하고 영석을 지급한다. 판매한 것이 없으면 저장을 건드리지 않는다.
export function gradeCleanup(state, opts = {}) {
  const norm = normalizeCleanupOpts(opts);
  const keep = [];
  let sold = 0;
  let stones = 0;
  for (const item of state.inventory) {
    if (!cleanupTargetOf(state, item, norm)) {
      keep.push(item);
      continue;
    }
    sold += item.type === 'pill' ? Math.max(1, Math.floor(item.qty || 1)) : 1;
    stones += cleanupPrice(item);
  }
  if (sold === 0) return { sold: 0, stones: 0 };
  state.inventory = keep;
  state.player.stones += stones;
  pushLog('loot', `등급 정리 — 물건 ${fmt(sold)}개를 팔아 영석 ${fmt(stones)}을 얻었다.`);
  hooks.render();
  return { sold, stones };
}

function normalizeCleanupOpts(opts) {
  return {
    maxRarity: Number.isFinite(opts?.maxRarity) ? opts.maxRarity : -1,
    pills: !!opts?.pills,
    tech: opts?.tech || 'none',
  };
}

export { RARITIES, PILLS, SLOTS, itemSellPrice, enhanceCost, itemStatsTotal };
