// 연단(鍊丹) 시스템 — 재료 획득 · 약전 · 가마 · 제작 큐 · 판정
// 데이터는 data/content/*.json → content.generated.js 에서 관리한다. §연단재료시스템기획서 v1.0

import { MATERIALS, RECIPES, FURNACE, YAKJEON, PILLS } from '../data/content.generated.js';
import { pushLog } from '../core/log.js';
import { hooks } from '../core/runtime.js';
import { fmt } from '../core/util.js';

export const MATERIAL_IDS = Object.keys(MATERIALS.items);
export const ELEMENT_IDS = MATERIALS.elements.map((e) => e.id);
export const SHOP_PILL_IDS = Object.values(PILLS).filter((p) => p.kind === 'shop').map((p) => p.id);
export const LEGACY_PILL_IDS = Object.values(PILLS).filter((p) => p.kind === 'legacy').map((p) => p.id);

const MATERIAL_LIST = Object.values(MATERIALS.items);

export function materialById(id) {
  return MATERIALS.items[id] || null;
}

export function materialsOf(element, grade = null) {
  return MATERIAL_LIST.filter((m) => m.kind === 'element' && m.element === element && (grade === null || m.grade === grade));
}

export function regionMaterialOf(regionId) {
  return MATERIAL_LIST.find((m) => m.kind === 'region' && m.region === regionId) || null;
}

export function elementOfRegion(regionId) {
  const mapped = MATERIALS.regionElements[regionId];
  if (mapped) return mapped;
  return MATERIALS.neutralRegions.includes(regionId) ? null : null;
}

export function materialCount(state, id) {
  return Math.max(0, Math.floor(state.alchemy?.materials?.[id] || 0));
}

export function pillCount(state, id) {
  return Math.max(0, Math.floor(state.alchemy?.pills?.[id] || 0));
}

export function grantMaterial(state, id, qty = 1, reason = '') {
  if (!MATERIALS.items[id] || !Number.isFinite(qty) || qty <= 0) return 0;
  const amount = Math.floor(qty);
  state.alchemy = state.alchemy || {};
  state.alchemy.materials = state.alchemy.materials || {};
  state.alchemy.discovered = state.alchemy.discovered || {};
  state.alchemy.materials[id] = materialCount(state, id) + amount;
  state.alchemy.discovered[id] = (state.alchemy.discovered[id] || 0) + amount;
  if (reason) pushLog('loot', `${reason} — ${MATERIALS.items[id].name} ${amount}개 획득.`);
  return amount;
}

function rollGrade(rng) {
  const roll = rng();
  let acc = 0;
  for (const [grade, chance] of Object.entries(MATERIALS.gradeChances)) {
    acc += chance;
    if (roll < acc) return Number(grade);
  }
  return 5;
}

function pick(list, rng) {
  return list[Math.floor(rng() * list.length)] || null;
}

// 전투 처치 시 재료 드랍 — 오행 10%(해당 오행 지역) · 지역 특수 1% · 가마 부품 3%(해당 경지 이상)
export function dropMaterials(state, region, { boss = false, elite = false } = {}, rng = Math.random) {
  const gains = [];
  if (!region || !state?.alchemy) return gains;
  const regionId = region.id;
  let element = elementOfRegion(regionId);
  if (!element && MATERIALS.neutralRegions.includes(regionId)) {
    element = pick(ELEMENT_IDS, rng); // 중립 지역은 5속성 중 하나
  }
  if (element && rng() < MATERIALS.drop.element) {
    const material = pick(materialsOf(element, rollGrade(rng)), rng);
    if (material) {
      grantMaterial(state, material.id, 1);
      gains.push(material.id);
    }
  }
  const local = regionMaterialOf(regionId);
  if (local && rng() < MATERIALS.drop.region) {
    grantMaterial(state, local.id, 1);
    gains.push(local.id);
  }
  const realm = Math.max(0, (region.tier || 1) - 1);
  const parts = MATERIAL_LIST.filter((m) => m.kind === 'furnace' && (m.realm || 0) <= realm);
  if (parts.length && rng() < MATERIALS.drop.furnacePart) {
    const part = pick(parts, rng);
    grantMaterial(state, part.id, 1);
    gains.push(part.id);
  }
  void boss; void elite;
  if (gains.length) hooks.renderStats?.();
  return gains;
}

export function yakjeonCost(level) {
  return Math.round(YAKJEON.baseCost * Math.pow(YAKJEON.growth, level));
}

function randomYakjeonMaterial(element, rng) {
  const grades = YAKJEON.manual.grades;
  const grade = pick(grades, rng);
  return pick(materialsOf(element, grade), rng);
}

// 약전 수동 채집 — 1~4급. 5급 이상은 자동 채집만 가능.
export function collectYakjeon(state, element = state.alchemy?.yakjeon?.element || '목', rng = Math.random) {
  const level = Math.floor(state?.cave?.facilities?.yakjeon || 0);
  if (level < 1) return { ok: false, msg: '약전을 먼저 지어야 한다.' };
  if (level > YAKJEON.manualUntil) return { ok: false, msg: '약전이 자동 채집 단계다. 시간이 지나면 재료가 쌓인다.' };
  if (!ELEMENT_IDS.includes(element)) return { ok: false, msg: '오행을 선택해야 한다.' };
  const now = Date.now();
  const yakjeon = state.alchemy.yakjeon;
  if (now - (yakjeon.lastCollectAt || 0) < 1000) return { ok: false, msg: '아직 흙이 가라앉지 않았다.' };
  yakjeon.lastCollectAt = now;
  yakjeon.element = element;
  const gains = [];
  for (let i = 0; i < YAKJEON.manual.rolls; i += 1) {
    if (rng() >= YAKJEON.manual.chance) continue;
    const material = randomYakjeonMaterial(element, rng);
    if (material) {
      grantMaterial(state, material.id, 1);
      gains.push(material.id);
    }
  }
  hooks.render?.();
  return { ok: gains.length > 0, gains, msg: gains.length ? `${gains.length}개의 재료를 거두었다.` : '아직 재료가 나오지 않았다.' };
}

export function setYakjeonElement(state, element) {
  if (!ELEMENT_IDS.includes(element)) return { ok: false, msg: '알 수 없는 오행이다.' };
  state.alchemy.yakjeon.element = element;
  hooks.render?.();
  return { ok: true };
}

// 약전 자동 채집 정산 — 오프라인 효율을 적용한다.
export function settleYakjeon(state, elapsedMs, efficiency = 1, rng = Math.random) {
  const level = Math.floor(state?.cave?.facilities?.yakjeon || 0);
  if (level <= YAKJEON.manualUntil || elapsedMs <= 0) return 0;
  const perHour = YAKJEON.auto[Math.min(level, YAKJEON.max)] || 0;
  if (!perHour) return 0;
  const yakjeon = state.alchemy.yakjeon;
  const element = ELEMENT_IDS.includes(yakjeon.element) ? yakjeon.element : '목';
  const total = (yakjeon.progress || 0) + (perHour * elapsedMs / 3600000) * efficiency;
  const count = Math.floor(total);
  yakjeon.progress = total - count;
  for (let i = 0; i < count; i += 1) {
    const material = randomYakjeonMaterial(element, rng);
    if (material) grantMaterial(state, material.id, 1);
  }
  return count;
}

// 가마 화력·과열도 자연 정산 — 제작 중에는 과열도 감쇠가 절반.
export function settleFurnace(state, elapsedMs) {
  const furnace = state?.alchemy?.furnace;
  if (!furnace || elapsedMs <= 0) return;
  const seconds = elapsedMs / 1000;
  const heat = FURNACE.heat;
  furnace.heat = Math.min(heat.max, (furnace.heat || 0) + seconds * heat.regenPerSecond);
  const busy = (state.alchemy.craftQueue || []).some((job) => !job.ready);
  const decay = heat.overheatDecayPerSecond * (busy ? 0.5 : 1);
  furnace.overheat = Math.max(0, Math.min(100, (furnace.overheat || 0) - seconds * decay));
  furnace.lastTickAt = Date.now();
}

// 저장 로드/복귀 시 연단 관련 오프라인 정산 묶음.
export function settleAlchemyOffline(state, elapsedMs, efficiency = 1) {
  if (!state?.alchemy) return;
  settleFurnace(state, elapsedMs);
  settleYakjeon(state, elapsedMs, efficiency * YAKJEON.autoOfflineEfficiency);
  settleCraftQueue(state, Date.now());
}

// S2에서 구현되는 제작 큐 정산 자리 — 아직 큐가 없으면 아무 일도 하지 않는다.
export function settleCraftQueue() {}
