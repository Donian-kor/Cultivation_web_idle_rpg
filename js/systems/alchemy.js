// 연단(鍊丹) 시스템 — 재료 획득 · 약전 · 가마 · 제작 큐 · 판정
// 데이터는 data/content/*.json → content.generated.js 에서 관리한다. §연단재료시스템기획서 v1.0

import { MATERIALS, RECIPES, FURNACE, YAKJEON, PILLS } from '../data/content.generated.js';
import { pushLog } from '../core/log.js';
import { hooks } from '../core/runtime.js';
import { fmt } from '../core/util.js';
import { computeStats } from '../core/state.js';
import { nextUid } from '../data/items.js';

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

export const PITY_KILLS = MATERIALS.pityKills || 0;

// 해당 지역의 다음 Pity 보장까지 남은 킬 수
export function pityRemaining(state, regionId) {
  if (!PITY_KILLS) return 0;
  const count = state.alchemy?.pity?.[regionId] || 0;
  return Math.max(0, PITY_KILLS - count);
}

// 돌파단 레시피의 지역 특수재료 수집 진행 문구 (예: "청석 1/3 · 보장까지 87킬")
export function regionMaterialProgressText(state, recipeId) {
  const recipe = recipeById(recipeId);
  if (!recipe || recipe.kind !== 'breakthrough' || !recipe.regionMaterial) return '';
  const material = materialById(recipe.regionMaterial);
  const have = materialCount(state, recipe.regionMaterial);
  const left = pityRemaining(state, material?.region);
  return `${material?.name || recipe.regionMaterial} ${have}/${recipe.regionQty} · 보장까지 ${left}킬`;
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
  const first = !(state.alchemy.discovered[id] > 0);
  state.alchemy.materials[id] = materialCount(state, id) + amount;
  state.alchemy.discovered[id] = (state.alchemy.discovered[id] || 0) + amount;
  if (first) pushLog('loot', `도감 — ${MATERIALS.items[id].name}(${MATERIALS.items[id].hanja})을 처음 발견했다.`);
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
    const grade = rollGrade(rng);
    const material = pick(materialsOf(element, grade), rng);
    if (material) {
      // 저등급 오행 재료는 여러 개씩 — 지역 특수재료(1%)와 희소성 차이를 확실히 벌린다. §연단기획서 3
      const qty = MATERIALS.drop.quantityByGrade?.[grade] || 1;
      grantMaterial(state, material.id, qty);
      gains.push(material.id);
    }
  }
  const local = regionMaterialOf(regionId);
  // Pity — 같은 지역에서 pityKills 킬이면 무조건 1개. 자연 드랍 시 카운터 리셋. (평균 속도는 유지, 불운만 캡)
  state.alchemy.pity = state.alchemy.pity || {};
  const pityKills = MATERIALS.pityKills || 0;
  state.alchemy.pity[regionId] = (state.alchemy.pity[regionId] || 0) + 1;
  let localGained = false;
  if (local && rng() < MATERIALS.drop.region) {
    grantMaterial(state, local.id, 1);
    gains.push(local.id);
    pushLog('loot', `✦ ${local.name}(${local.hanja}) — ${region.name}의 희귀 재료를 발견했다.`);
    localGained = true;
  }
  if (local && !localGained && pityKills > 0 && state.alchemy.pity[regionId] >= pityKills) {
    grantMaterial(state, local.id, 1);
    gains.push(local.id);
    pushLog('loot', `보장 — 오랜 사냥 끝에 ${local.name}을 손에 넣었다.`);
    localGained = true;
  }
  if (local && localGained) state.alchemy.pity[regionId] = 0;
  const realm = Math.max(0, (region.tier || 1) - 1);
  const parts = MATERIAL_LIST.filter((m) => m.kind === 'furnace' && (m.realm || 0) <= realm);
  if (parts.length && rng() < MATERIALS.drop.furnacePart) {
    const part = pick(parts, rng);
    grantMaterial(state, part.id, 1);
    gains.push(part.id);
  }
  // 보스는 가마 부품을 한 번 더 판정한다 — 주간·정비 의뢰 보상은 후속 확장 슬롯. §연단기획서 4.3.5
  if (boss && parts.length && rng() < MATERIALS.drop.furnacePart) {
    const part = pick(parts, rng);
    grantMaterial(state, part.id, 1);
    gains.push(part.id);
  }
  void elite;
  if (gains.length) hooks.renderStats?.();
  return gains;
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

/* ── 제작 규칙 · 가마 보정 ─────────────────────────── */

export function recipeById(id) {
  return RECIPES.common[id] || RECIPES.breakthrough[id] || null;
}

// 현재 경지에서 다음 경지로 돌파할 때 필요한 돌파단과 지역 특수재료. §연단기획서 7.1
export function breakthroughRequirement(realm) {
  return RECIPES.realmMap.find((entry) => entry.from === realm) || null;
}

export function furnaceGradeData(state) {
  const grade = Math.min(FURNACE.grades.length, Math.max(1, Math.floor(state.alchemy?.furnace?.grade || 1)));
  return FURNACE.grades[grade - 1];
}

// 가마 조작 소모량 — 기본값의 10배를 기준으로 등급이 오를수록 1.5배씩 더 비싸진다.
// 1급 10배 · 2급 15배 · 3급 20배 · 4급 25배 · 5급 30배 · 6급 35배 · 7급 40배.
export function furnaceCostScale(state) {
  const grade = Math.min(FURNACE.grades.length, Math.max(1, Math.floor(state.alchemy?.furnace?.grade || 1)));
  return 10 * (1 + 0.5 * (grade - 1));
}

export function furnaceStones(state, base) {
  return Math.round(base * furnaceCostScale(state));
}

export function furnaceMaterial(state, base) {
  return Math.max(1, Math.ceil(base * furnaceCostScale(state)));
}

export function masteryLevel(state, element) {
  const count = state.alchemy?.furnace?.mastery?.[element] || 0;
  let level = 0;
  for (const step of FURNACE.masteryLevels) if (count >= step.count) level = step.level;
  return level;
}

export function furnaceMasteryTotal(state) {
  return ELEMENT_IDS.reduce((sum, element) => sum + masteryLevel(state, element), 0);
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

// 가마 등급·화력·숙련·시설·도인을 합산한 비용/시간 보정. §연단기획서 4.3·4.3.4
export function craftModifiers(state, element = null) {
  const grade = furnaceGradeData(state);
  const furnace = state.alchemy.furnace;
  const level = element ? masteryLevel(state, element) : 0;
  const heatBonus = Math.min(0.2, (furnace.heat / FURNACE.heat.max) * 0.2);
  const overheated = furnace.overheat >= FURNACE.heat.warnThreshold * 100;
  const timeReduction = clamp(
    grade.timeReduction + heatBonus + (level >= 1 ? 0.02 : 0),
    0,
    0.8,
  ) * (overheated ? 0.5 : 1);
  const yeondan = Math.floor(state.cave?.facilities?.yeondan || 0);
  const facilityDiscount = clamp((yeondan - 1) * 0.1, 0, 0.5);
  const daeinDiscount = state.daeins?.yeondan ? 0.1 : 0;
  return {
    timeReduction,
    stoneReduction: clamp(grade.stoneReduction + facilityDiscount + daeinDiscount + (level >= 4 ? 0.03 : 0), 0, 0.95),
    materialReduction: level >= 2 ? 0.01 : 0,
    failReduction: level >= 3 ? 0.01 : 0,
    overheated,
  };
}

// 가마 등급·정밀도·숙련·내구度的 실패율. 판정률은 큐 등록 시 확정한다. §연단기획서 4.3.3
export function failureRates(state, recipe) {
  const furnace = state.alchemy.furnace;
  const grade = furnaceGradeData(state);
  const element = recipe?.element && recipe.element !== '오행' ? recipe.element : null;
  const level = element ? masteryLevel(state, element) : 0;
  const lowDurability = furnace.durability < FURNACE.durability.lowThreshold * 100 ? FURNACE.durability.lowPenalty : 0;
  return {
    common: clamp(
      FURNACE.baseFailure.common - grade.commonFailReduction - (level >= 3 ? 0.01 : 0)
        - Math.min(furnace.precision, FURNACE.precision.commonMax) + lowDurability,
      FURNACE.failureFloor.common,
      1,
    ),
    breakthrough: clamp(
      FURNACE.baseFailure.breakthrough - grade.breakthroughFailReduction - (level >= 3 ? 0.01 : 0)
        - Math.min(furnace.precision, FURNACE.precision.breakthroughMax) + lowDurability,
      FURNACE.failureFloor.breakthrough,
      1,
    ),
  };
}

export function craftTimeMs(state, quantity, modifiers = craftModifiers(state)) {
  const realm = clamp(Math.floor(state.player.realm || 0), 0, RECIPES.stoneRealmMultiplier.length - 1);
  const base = (RECIPES.time.baseSeconds + realm * RECIPES.time.perRealmSeconds) * 1000 * quantity;
  const penalty = state.alchemy.furnace.durability <= 0 ? 1 + FURNACE.durability.timePenalty : 1;
  return Math.max(500, Math.round(base * (1 - modifiers.timeReduction) * penalty));
}

// 공정 비율 합계는 100%. 배합·수령은 최소 0.5초를 보장한다. §연단기획서 4.3.6
export function craftProcessBreakdown(totalMs) {
  return FURNACE.processes.map((process) => ({
    id: process.id,
    name: process.name,
    ms: Math.max(process.minMs || 0, Math.round(totalMs * process.ratio)),
  }));
}

// 제작 비용 미리보기 — 실제 등록 시에도 같은 함수를 사용해 금액을 확정한다.
export function craftCostPreview(state, recipeId, grade = 1, quantity = 1) {
  const recipe = recipeById(recipeId);
  if (!recipe) return { ok: false, msg: '알 수 없는 레시피다.' };
  if (!Number.isInteger(quantity) || quantity < 1) return { ok: false, msg: '수량은 1 이상의 정수여야 한다.' };
  const tier = recipe.materialsByGrade[String(grade)];
  if (!tier) return { ok: false, msg: '선택한 등급의 레시피가 없다.' };
  const element = recipe.element === '오행' ? null : recipe.element;
  const modifiers = craftModifiers(state, element);
  const materials = {};
  for (const [id, amount] of Object.entries(tier)) {
    materials[id] = Math.max(1, Math.ceil(amount * quantity * (1 - modifiers.materialReduction)));
  }
  if (recipe.kind === 'breakthrough' && recipe.regionMaterial) {
    const id = recipe.regionMaterial;
    const per = recipe.regionQty || 1;
    materials[id] = (materials[id] || 0) + Math.max(1, Math.ceil(per * quantity * (1 - modifiers.materialReduction)));
  }
  const realm = clamp(Math.floor(state.player.realm || 0), 0, RECIPES.stoneRealmMultiplier.length - 1);
  const stones = Math.round(recipe.stone * RECIPES.stoneRealmMultiplier[realm] * quantity * (1 - modifiers.stoneReduction));
  // 영력은 제작 시작 시점 현재 영력의 비율 — 수량과 무관하게 한 번 차감한다.
  const qiCost = Math.ceil(state.player.qi * recipe.qi);
  const rates = failureRates(state, recipe);
  const failureRate = recipe.kind === 'breakthrough' ? rates.breakthrough : rates.common;
  // 화면에는 실패가 아니라 "성공률"로 보여준다. 판정 자체는 아래 failureRate를 그대로 쓴다.
  const successRate = 1 - failureRate;
  const timeMs = craftTimeMs(state, quantity, modifiers);
  return {
    ok: true,
    recipe,
    grade,
    quantity,
    materials,
    stones,
    qiCost,
    failureRate,
    successRate,
    timeMs,
    processes: craftProcessBreakdown(timeMs),
    modifiers,
  };
}

// 제작 큐 등록 — 재료·영석·영력·화력을 선차감하고 판정률을 확정 저장한다.
export function startCraft(state, recipeId, grade = 1, quantity = 1) {
  const preview = craftCostPreview(state, recipeId, grade, quantity);
  if (!preview.ok) return preview;
  const furnace = state.alchemy.furnace;
  const gradeData = furnaceGradeData(state);
  if (furnace.overheat >= 100) return { ok: false, msg: '가마가 과열되어 제작할 수 없다.' };
  if (furnace.durability <= 0) return { ok: false, msg: '가마가 파손되어 제작할 수 없다.' };
  if (furnace.heat <= 0) return { ok: false, msg: '화력이 없다. 화력을 보충해야 한다.' };
  const queue = state.alchemy.craftQueue;
  const normalizedGrade = Number(grade);
  // 같은 단약·같은 등급이 이미 제작 중이면 새 큐를 만들지 않고 수량을 합친다.
  const mergeTarget = queue.find((job) => !job.ready && job.recipeId === recipeId && job.grade === normalizedGrade);
  if (mergeTarget && mergeTarget.quantity + quantity > 1000) {
    return { ok: false, msg: '한 제작에 담을 수 있는 수량을 넘었다.' };
  }
  if (!mergeTarget && queue.length >= gradeData.queueSlots) return { ok: false, msg: '제작 슬롯이 가득 찼다.' };
  if (state.player.stones < preview.stones) return { ok: false, msg: '영석이 부족하다.' };
  if (state.player.qi < preview.qiCost) return { ok: false, msg: '영력이 부족하다.' };
  for (const [id, amount] of Object.entries(preview.materials)) {
    if (materialCount(state, id) < amount) return { ok: false, msg: `${MATERIALS.items[id].name}이 부족하다.` };
  }

  for (const [id, amount] of Object.entries(preview.materials)) {
    state.alchemy.materials[id] = materialCount(state, id) - amount;
  }
  state.player.stones -= preview.stones;
  state.player.qi -= preview.qiCost;
  const heatCost = Math.min(20, 2 + quantity * 2);
  furnace.heat = Math.max(0, furnace.heat - heatCost);
  furnace.overheat = Math.min(100, furnace.overheat + heatCost);
  furnace.durability = Math.max(0, furnace.durability - FURNACE.durability.craftCost * 100);

  const now = Date.now();
  if (mergeTarget) {
    mergeTarget.quantity += quantity;
    mergeTarget.finishAt += preview.timeMs;
    mergeTarget.stones += preview.stones;
    mergeTarget.qiSpent += preview.qiCost;
    pushLog('cultivate', `${preview.recipe.name} ${quantity}개를 기존 제작에 추가 — 총 ${mergeTarget.quantity}개.`);
    hooks.render?.();
    return { ok: true, job: mergeTarget, preview, merged: true };
  }
  const job = {
    id: nextUid(),
    recipeId,
    pillId: preview.recipe.id,
    element: preview.recipe.element === '오행' ? '목' : preview.recipe.element,
    grade: Number(grade),
    quantity,
    startedAt: now,
    finishAt: now + preview.timeMs,
    failureRate: preview.failureRate,
    furnaceGrade: furnace.grade,
    stones: preview.stones,
    qiSpent: preview.qiCost,
    ready: false,
    result: null,
  };
  queue.push(job);
  pushLog('cultivate', `${preview.recipe.name} ${quantity}개 제작 시작 — 영석 ${fmt(preview.stones)} · 성공률 ${(preview.successRate * 100).toFixed(1)}%.`);
  hooks.render?.();
  return { ok: true, job, preview };
}

function chooseGreatSuccessAmount(rng) {
  let acc = 0;
  const roll = rng();
  for (const entry of FURNACE.greatSuccess.amounts) {
    acc += entry.chance;
    if (roll < acc) return entry.qty;
  }
  return FURNACE.greatSuccess.amounts.at(-1).qty;
}

// 판정은 3단계 — 실패 → 일반/대성공 → 대성공 내부 수량. 돌파단은 대성공 없음. §연단기획서 6
export function resolveCraftResult(job, rng = Math.random) {
  const recipe = recipeById(job.recipeId);
  if (rng() < job.failureRate) return { outcome: 'fail', qty: 0 };
  if (recipe?.kind === 'breakthrough') return { outcome: 'success', qty: job.quantity };
  if (rng() < FURNACE.successInternal.common) return { outcome: 'success', qty: job.quantity };
  return { outcome: 'great', qty: chooseGreatSuccessAmount(rng) * job.quantity };
}

export function settleCraftQueue(state, now = Date.now(), rng = Math.random) {
  const queue = state?.alchemy?.craftQueue;
  if (!Array.isArray(queue)) return [];
  const completed = [];
  for (const job of queue) {
    if (job.ready || now < job.finishAt) continue;
    job.result = resolveCraftResult(job, rng);
    job.ready = true;
    completed.push(job);
  }
  if (completed.length) hooks.render?.(); // 완료 즉시 수령 버튼이 보이도록 화면을 갱신한다
  return completed;
}

export function claimCraft(state, id) {
  const index = state.alchemy.craftQueue.findIndex((job) => job.id === id);
  if (index < 0) return { ok: false, msg: '제작 작업을 찾을 수 없다.' };
  const job = state.alchemy.craftQueue[index];
  if (!job.ready || !job.result) return { ok: false, msg: '아직 완료되지 않았다.' };
  const qty = Math.max(0, Math.floor(job.result.qty || 0));
  if (qty > 0) {
    const pillId = job.pillId;
    state.alchemy.pills[pillId] = Math.min(999999, pillCount(state, pillId) + qty);
    const grades = state.alchemy.pillGrades[pillId] || (state.alchemy.pillGrades[pillId] = {});
    const key = String(job.grade);
    grades[key] = Math.min(999999, (grades[key] || 0) + qty);
    const element = job.element;
    if (ELEMENT_IDS.includes(element)) {
      state.alchemy.furnace.mastery[element] = (state.alchemy.furnace.mastery[element] || 0) + job.quantity;
      // 숙련 5레벨 최초 달성 — 도감 칭호와 추가 영석 보상(1회). §연단기획서 4.3.4
      if (masteryLevel(state, element) >= 5 && !state.alchemy.furnace.masteryRewarded[element]) {
        state.alchemy.furnace.masteryRewarded[element] = true;
        state.player.stones += 5000;
        pushLog('system', `${element} 오행 연단 숙련 5레벨 달성 — 칭호 「${element}의 연단사」 · 영석 +5,000.`);
      }
    }
  }
  state.alchemy.furnace.overheat = Math.max(0, state.alchemy.furnace.overheat - 5);
  state.alchemy.furnace.durability = Math.max(0, state.alchemy.furnace.durability - FURNACE.durability.finishCost * 100);
  state.alchemy.craftQueue.splice(index, 1);
  const pill = PILLS[job.pillId];
  const pillName = pill?.name || '단약';
  // 판정 결과를 로그에서도 확실히 구분한다. §연단기획서 6
  if (job.result.outcome === 'fail') pushLog('loot', `${pillName} 제작 실패 — 단약을 얻지 못했다.`);
  else pushLog('loot', `${pillName} 수령 — ${qty}개${job.result.outcome === 'great' ? ' (대성공)' : ''}.`);
  hooks.render?.();
  return { ok: true, qty, outcome: job.result.outcome, pillName };
}

export function cancelCraft(state, id) {
  const index = state.alchemy.craftQueue.findIndex((job) => job.id === id);
  if (index < 0) return { ok: false, msg: '제작 작업을 찾을 수 없다.' };
  state.alchemy.craftQueue.splice(index, 1);
  pushLog('system', '제작을 취소했다. 투입한 재료는 돌아오지 않는다.');
  hooks.render?.();
  return { ok: true };
}

/* ── 단약 복용 · 가마 조작 ─────────────────────────── */

export function gradeScale(grade) {
  return 1 + 0.5 * (Math.max(1, Math.min(5, grade)) - 1);
}

function applyPillEffect(state, recipe, scale) {
  const stats = computeStats(state);
  const effect = recipe.effect || {};
  if (effect.kind === 'spirit') {
    const gain = Math.round(stats.spiritRate * effect.seconds * scale);
    state.player.spirit += gain;
    state.stats.totalSpirit += gain;
    return `영력 ${fmt(gain)} 획득`;
  }
  if (effect.kind === 'qiHp') {
    state.player.qi = 100;
    state.player.hp = Math.min(stats.maxHp, state.player.hp + stats.maxHp * effect.hpRatio * scale);
    return '기와 생명 회복';
  }
  if (effect.kind === 'buff') {
    const buffs = state.player.buffs;
    const key = effect.stat;
    const now = Date.now();
    const prev = buffs[`${key}Until`] || 0;
    const extended = prev > now;
    // 같은 버프를 다시 먹으면 남은 시간에 더해 지속시간을 연장한다. (만료됐으면 새로 시작)
    // 이미 더 강한 효과가 살아 있으면 수치를 낮추지 않고 시간만 늘린다.
    const value = effect.value * scale;
    buffs[key] = extended ? Math.max(buffs[key] || 0, value) : value;
    const until = Math.max(now, prev) + effect.minutes * 60 * 1000;
    buffs[`${key}Until`] = until;
    const minLeft = Math.ceil((until - now) / 60000);
    return extended ? `${effect.minutes}분 연장 · 총 ${minLeft}분 남음` : `${effect.minutes}분간 효과 지속`;
  }
  return '효과 없음';
}

export function useAlchemyPill(state, pillId, grade = null) {
  const recipe = recipeById(pillId);
  if (!recipe || recipe.kind !== 'common') return { ok: false, msg: '복용할 수 없는 단약이다.' };
  if (pillCount(state, pillId) < 1) return { ok: false, msg: '단약이 없다.' };
  const grades = state.alchemy.pillGrades[pillId] || {};
  let chosen = Number(grade);
  if (!Number.isInteger(chosen) || !(grades[chosen] > 0)) {
    const available = Object.entries(grades).filter(([, count]) => count > 0).sort((a, b) => Number(b[0]) - Number(a[0]));
    chosen = available.length ? Number(available[0][0]) : 1;
  }
  grades[chosen] = Math.max(0, (grades[chosen] || 0) - 1);
  state.alchemy.pills[pillId] = Math.max(0, pillCount(state, pillId) - 1);
  const text = applyPillEffect(state, recipe, gradeScale(chosen));
  pushLog('cultivate', `${recipe.name}(${chosen}급) 복용 — ${text}.`);
  hooks.renderStats?.();
  return { ok: true, text };
}

export function upgradeFurnace(state) {
  const furnace = state.alchemy.furnace;
  if (furnace.grade >= FURNACE.grades.length) return { ok: false, msg: '이미 최고 등급의 가마다.' };
  if (furnace.durability <= 0) return { ok: false, msg: '가마가 파손되어 승급할 수 없다. 먼저 정비해야 한다.' };
  const next = FURNACE.grades[furnace.grade]; // grade+1의 승급 비용
  const up = next.upgrade;
  if (!up) return { ok: false, msg: '승급 정보가 없다.' };
  const stones = furnaceStones(state, up.stones);
  const partQty = furnaceMaterial(state, up.partQty);
  const regionQty = furnaceMaterial(state, up.regionQty);
  if ((state.player.realm || 0) < up.realm) return { ok: false, msg: '경지가 아직 낮다.' };
  if (furnaceMasteryTotal(state) < up.mastery) return { ok: false, msg: '가마 숙련이 부족하다.' };
  if (state.player.stones < stones) return { ok: false, msg: '영석이 부족하다.' };
  if (materialCount(state, up.part) < partQty) return { ok: false, msg: `${MATERIALS.items[up.part].name}이 부족하다.` };
  if (materialCount(state, up.regionMaterial) < regionQty) return { ok: false, msg: `${MATERIALS.items[up.regionMaterial].name}이 부족하다.` };
  state.player.stones -= stones;
  state.alchemy.materials[up.part] -= partQty;
  state.alchemy.materials[up.regionMaterial] -= regionQty;
  furnace.grade += 1;
  furnace.overheat = 0;
  furnace.durability = 100;
  pushLog('system', `가마 승급 — ${next.name}(${next.hanja}) ${furnace.grade}급. ${up.process} 해금. 영석 ${fmt(stones)} 소모.`);
  hooks.render?.();
  return { ok: true, grade: furnace.grade };
}

export function coolFurnace(state) {
  const furnace = state.alchemy.furnace;
  const cost = furnaceStones(state, FURNACE.heat.coolCost);
  if (furnace.overheat <= 0) return { ok: false, msg: '이미 식어 있다.' };
  if (state.player.stones < cost) return { ok: false, msg: '영석이 부족하다.' };
  state.player.stones -= cost;
  furnace.overheat = Math.max(0, furnace.overheat - FURNACE.heat.coolAmount * 100);
  hooks.render?.();
  return { ok: true };
}

export function boostHeat(state) {
  const furnace = state.alchemy.furnace;
  const material = 'hwa_01';
  const qty = furnaceMaterial(state, 1);
  if (materialCount(state, material) < qty) return { ok: false, msg: '화속성 재료가 부족하다.' };
  if (furnace.heat >= FURNACE.heat.max) return { ok: false, msg: '화력이 이미 가득하다.' };
  state.alchemy.materials[material] -= qty;
  furnace.heat = Math.min(FURNACE.heat.max, furnace.heat + FURNACE.heat.boostCost);
  furnace.overheat = Math.min(100, furnace.overheat + 2);
  hooks.render?.();
  return { ok: true };
}

export function repairFurnace(state) {
  const furnace = state.alchemy.furnace;
  if (furnace.durability >= 100) return { ok: false, msg: '수리할 필요가 없다.' };
  const stones = furnaceStones(state, Math.round(50 + (100 - furnace.durability) * 3));
  const qty = furnaceMaterial(state, 2);
  if (state.player.stones < stones) return { ok: false, msg: '영석이 부족하다.' };
  if (materialCount(state, 'to_03') < qty) return { ok: false, msg: '정비 재료(토삼)가 부족하다.' };
  state.player.stones -= stones;
  state.alchemy.materials.to_03 -= qty;
  furnace.durability = 100;
  hooks.render?.();
  return { ok: true, stones };
}

export function trainPrecision(state) {
  const furnace = state.alchemy.furnace;
  const max = Math.max(FURNACE.precision.commonMax, FURNACE.precision.breakthroughMax);
  if (furnace.precision >= max) return { ok: false, msg: '정밀도가 이미 최대다.' };
  const stones = furnaceStones(state, FURNACE.precision.trainingStone);
  const qty = furnaceMaterial(state, 2);
  if (state.player.stones < stones) return { ok: false, msg: '영석이 부족하다.' };
  if (materialCount(state, 'geum_03') < qty) return { ok: false, msg: '정밀 부품(금련)이 부족하다.' };
  state.player.stones -= stones;
  state.alchemy.materials.geum_03 -= qty;
  furnace.precision = Math.min(max, Math.round((furnace.precision + 0.01) * 100) / 100);
  hooks.render?.();
  return { ok: true };
}

// 한 화면 판단용 상태 — 색상만으로 전달하지 않고 문구·수치를 함께 제공한다. §연단기획서 4.3.7
export function furnaceStatus(state, recipe = null) {
  const furnace = state.alchemy.furnace;
  const grade = furnaceGradeData(state);
  const rates = failureRates(state, recipe);
  const queueFull = state.alchemy.craftQueue.length >= grade.queueSlots;
  let status = 'normal';
  let label = '제작 가능';
  if (furnace.overheat >= 100) { status = 'overheatLock'; label = '가마가 과열되어 제작할 수 없습니다'; }
  else if (furnace.overheat >= FURNACE.heat.warnThreshold * 100) { status = 'overheatWarn'; label = '과열로 시간 단축 효과 50% 감소'; }
  else if (furnace.durability <= 0) { status = 'broken'; label = '가마가 파손되어 제작할 수 없습니다'; }
  else if (furnace.durability < FURNACE.durability.lowThreshold * 100) { status = 'durabilityWarn'; label = '내구도 부족 · 정비하면 성공률 +3%p'; }
  else if (queueFull) { status = 'queueFull'; label = '제작 슬롯이 가득 찼습니다'; }
  return {
    status,
    label,
    grade: furnace.grade,
    gradeName: grade.name,
    heat: furnace.heat,
    overheat: furnace.overheat,
    durability: furnace.durability,
    precision: furnace.precision,
    queue: state.alchemy.craftQueue.length,
    queueSlots: grade.queueSlots,
    commonFailure: rates.common,
    breakthroughFailure: rates.breakthrough,
    commonSuccess: 1 - rates.common,
    breakthroughSuccess: 1 - rates.breakthrough,
    canCraft: ['normal', 'overheatWarn', 'durabilityWarn'].includes(status),
  };
}
