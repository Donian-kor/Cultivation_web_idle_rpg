// 연단·재료 시스템 검증 — §연단재료시스템기획서 v1.0
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createInitialState, SAVE_VERSION } from '../js/core/state.js';
import { importSave } from '../js/core/save.js';
import { initLog } from '../js/core/log.js';
import { MATERIALS } from '../js/data/content.generated.js';
import {
  dropMaterials,
  collectYakjeon,
  settleYakjeon,
  settleAlchemyOffline,
  settleFurnace,
  materialCount,
  pillCount,
  elementOfRegion,
  craftProcessBreakdown,
  craftCostPreview,
  craftModifiers,
  craftTimeMs,
  startCraft,
  settleCraftQueue,
  claimCraft,
  resolveCraftResult,
  useAlchemyPill,
  failureRates,
  upgradeFurnace,
  furnaceStatus,
  recipeById,
  breakthroughRequirement,
  pityRemaining,
  trainPrecision,
  furnaceCostScale,
  furnaceStones,
  furnaceMaterial,
  coolFurnace,
} from '../js/systems/alchemy.js';
import { breakthroughInfo, doBreakthrough } from '../js/systems/progression.js';
import { spiritNeed, breakthroughStoneCost } from '../js/core/state.js';
import { MAX_STAR, MAX_REALM } from '../js/data/realms.js';
import { FURNACE, RECIPES } from '../js/data/content.generated.js';
import { computeStats } from '../js/core/state.js';
import { buyPill, shopInfo, SHOP_DAILY_STOCK } from '../js/systems/economy.js';

function rngOf(values) {
  let i = 0;
  return () => values[i++] ?? 0.99;
}

test('재료 데이터는 오행 50종 + 지역 12종 + 가마 부품 6종이다', () => {
  const kinds = Object.values(MATERIALS.items).reduce((acc, m) => {
    acc[m.kind] = (acc[m.kind] || 0) + 1;
    return acc;
  }, {});
  assert.equal(kinds.element, 50);
  assert.equal(kinds.region, 12);
  assert.equal(kinds.furnace, 6);
  assert.equal(Object.keys(MATERIALS.regionElements).length, 35);
  assert.equal(MATERIALS.neutralRegions.length, 4);
  assert.equal(SAVE_VERSION, 5);
});

test('지역-오행 매핑은 기획서의 확정표를 따른다', () => {
  assert.equal(elementOfRegion('r0'), '목');
  assert.equal(elementOfRegion('r3'), '토');
  assert.equal(elementOfRegion('r12'), '수');
  assert.equal(elementOfRegion('r28'), null); // 중립
  assert.equal(MATERIALS.neutralRegions.includes('r38'), true);
});

test('전투 드랍은 오행 10%, 지역 특수 1% 확률로 재료를 준다', () => {
  const state = createInitialState();
  initLog(state);
  const region = { id: 'r0', tier: 1 };

  // 오행 성공(0.05 < 0.1) · 등급 1(3개 지급) · 첫 재료 · 지역 실패 · 부품 실패
  const gains = dropMaterials(state, region, {}, rngOf([0.05, 0, 0, 0.99, 0.99]));
  assert.equal(gains.length, 1);
  assert.equal(MATERIALS.items[gains[0]].element, '목');
  assert.equal(MATERIALS.items[gains[0]].grade, 1);
  assert.equal(materialCount(state, gains[0]), 3);

  // 오행 실패 · 지역 특수 성공(0.005 < 0.01)
  const localState = createInitialState();
  const local = dropMaterials(localState, region, {}, rngOf([0.99, 0.005, 0.99]));
  assert.deepEqual(local, ['azure_stone']);
  assert.equal(materialCount(localState, 'azure_stone'), 1);
});

test('약전은 1~4급 수동, 5급 이상 자동 채집이다', () => {
  const state = createInitialState();
  initLog(state);
  state.cave.facilities.yakjeon = 2;
  state.alchemy.yakjeon.element = '목';
  state.alchemy.yakjeon.lastCollectAt = 0;
  const res = collectYakjeon(state, '목', rngOf([0.05, 0, 0, 0.99, 0.99, 0.99]));
  assert.equal(res.ok, true);
  assert.equal(res.gains.length, 1);

  const auto = createInitialState();
  auto.cave.facilities.yakjeon = 5;
  const count = settleYakjeon(auto, 3600000, 1, rngOf([0, 0, 0, 0, 0, 0]));
  assert.equal(count, 6); // 5급 = 시간당 6개
  const second = settleYakjeon(auto, 1800000, 1, rngOf([0, 0, 0]));
  assert.equal(second, 3);
});

test('SAVE 4→5 마이그레이션은 기존 재료를 이관하고 멱등하다', () => {
  const raw = createInitialState();
  raw.version = 4;
  raw.cave.reagents.condense = 3;
  raw.cave.reagents.yeonmyeong = 1;
  raw.inventory.push({ uid: 'legacy1', type: 'pill', pillId: 'hoegi', qty: 2 });

  const migrated = importSave(JSON.stringify(raw));
  assert.equal(migrated.version, 5);
  assert.equal(migrated.alchemy.pills.eumchuk, 3);
  assert.equal(migrated.alchemy.pills.yeonmyeong, 1);
  assert.equal(migrated.alchemy.pagesUnlocked, 2); // 기본 2페이지
  // 기존 보유 인벤토리 단약은 그대로 남아 복용 가능하다.
  assert.equal(migrated.inventory.length, 1);
  assert.equal(migrated.inventory[0].qty, 2);

  const twice = importSave(JSON.stringify(migrated));
  assert.equal(twice.alchemy.pills.eumchuk, 3);
  assert.equal(twice.alchemy.pills.yeonmyeong, 1);
});

test('일반 단약 판정 확률 합은 100%이고 기대 생산량은 0.98개다', () => {
  const internal = FURNACE.greatSuccess.amounts.reduce((sum, entry) => sum + entry.chance * entry.qty, 0);
  const expected = 0.2 * 0 + 0.8 * (FURNACE.successInternal.common * 1 + FURNACE.greatSuccess.chance * internal);
  assert.ok(Math.abs(expected - 0.98) < 1e-12);
  const chanceSum = FURNACE.greatSuccess.amounts.reduce((sum, entry) => sum + entry.chance, 0);
  assert.ok(Math.abs(chanceSum - 1) < 1e-12);
  const processSum = FURNACE.processes.reduce((sum, p) => sum + p.ratio, 0);
  assert.ok(Math.abs(processSum - 1) < 1e-9);

  const job = { recipeId: 'eumchuk', quantity: 1, failureRate: 0.1 };
  assert.deepEqual(resolveCraftResult(job, rngOf([0.05])), { outcome: 'fail', qty: 0 });
  assert.deepEqual(resolveCraftResult(job, rngOf([0.99, 0.05])), { outcome: 'success', qty: 1 });
  assert.deepEqual(resolveCraftResult(job, rngOf([0.99, 0.99, 0.05])), { outcome: 'great', qty: 3 });
  assert.deepEqual(resolveCraftResult(job, rngOf([0.99, 0.99, 0.99])), { outcome: 'great', qty: 5 });
  const pillJob = { recipeId: 'foundation_pill', quantity: 2, failureRate: 0.35 };
  assert.deepEqual(resolveCraftResult(pillJob, rngOf([0.99])), { outcome: 'success', qty: 2 });
});

test('제작 등록 시 자원을 선차감하고 판정률을 확정 저장한다', () => {
  const state = createInitialState();
  initLog(state);
  state.player.qi = 1000;
  state.player.stones = 100000;
  state.alchemy.materials.mok_01 = 50;
  const preview = craftCostPreview(state, 'eumchuk', 1, 1);
  assert.equal(preview.ok, true);
  assert.equal(preview.stones, 90);
  assert.equal(preview.qiCost, 100);
  assert.ok(Math.abs(preview.successRate + preview.failureRate - 1) < 1e-12); // 화면용 성공률과 판정용 실패율은 합이 1
  assert.equal(Math.abs(preview.timeMs - 3000) < 500, true); // 화력 보정으로 약간 단축

  const res = startCraft(state, 'eumchuk', 1, 1);
  assert.equal(res.ok, true);
  assert.equal(state.alchemy.materials.mok_01, 46); // 등급표 1급 = 재료 4개
  assert.equal(state.player.stones, 100000 - preview.stones);
  assert.equal(state.player.qi, 900);
  assert.equal(state.alchemy.craftQueue.length, 1);
  const storedRate = state.alchemy.craftQueue[0].failureRate;
  state.alchemy.furnace.grade = 7;
  assert.equal(state.alchemy.craftQueue[0].failureRate, storedRate); // 등록 후 승급해도 불변

  // 수량은 1 이상 정수만 허용
  assert.equal(startCraft(state, 'eumchuk', 1, 0).ok, false);
  assert.equal(startCraft(state, 'eumchuk', 1, 1.5).ok, false);
});

test('같은 단약을 다시 제작하면 새 큐 대신 기존 제작 수량이 늘어난다', () => {
  const state = createInitialState();
  initLog(state);
  state.player.qi = 1000;
  state.player.stones = 100000;
  for (const id of Object.keys(state.alchemy.materials)) state.alchemy.materials[id] = 999;

  const first = startCraft(state, 'eumchuk', 1, 1);
  assert.equal(first.ok, true);
  const finishAt = first.job.finishAt;

  const second = startCraft(state, 'eumchuk', 1, 3);
  assert.equal(second.ok, true);
  assert.equal(second.merged, true);
  assert.equal(state.alchemy.craftQueue.length, 1);
  assert.equal(state.alchemy.craftQueue[0].quantity, 4);
  assert.ok(state.alchemy.craftQueue[0].finishAt > finishAt, '추가한 수량만큼 완료 시각이 늘어난다');

  // 등급이 다르면 별도 제작으로 쌓인다 (2급 가마 = 큐 2칸)
  state.alchemy.furnace.grade = 2;
  const third = startCraft(state, 'eumchuk', 2, 1);
  assert.equal(third.ok, true);
  assert.equal(state.alchemy.craftQueue.length, 2);
});

test('가마 등급·정밀도 보정의 하한은 일반 0%, 돌파단 10%다', () => {
  const state = createInitialState();
  initLog(state);
  const recipe = recipeById('eumchuk');
  const pill = recipeById('foundation_pill');
  assert.equal(failureRates(state, recipe).common, 0.2);
  assert.equal(failureRates(state, pill).breakthrough, 0.35);
  assert.equal(FURNACE.baseFailure.common, 0.2); // 일반 기본 성공률 80%
  assert.equal(FURNACE.precision.commonMax, 0.05);
  assert.equal(FURNACE.precision.breakthroughMax, 0.1);
  // 정밀도는 1%p씩 최대 10%까지 수련할 수 있다
  state.player.stones = 100000;
  state.alchemy.materials.geum_03 = 300;
  for (let i = 0; i < 12; i += 1) trainPrecision(state);
  assert.equal(state.alchemy.furnace.precision, 0.1);
  assert.equal(trainPrecision(state).ok, false);
  assert.ok(Math.abs(failureRates(state, recipe).common - 0.15) < 1e-12); // 기본 20% - 정밀도 5%p
  assert.ok(failureRates(state, pill).breakthrough < 0.35); // 돌파단은 10%p까지 반영
  state.alchemy.furnace.grade = 7;
  const rates = failureRates(state, recipe);
  assert.ok(Math.abs(rates.common - 0.05) < 1e-12); // 기본 20% - 가마 10%p - 정밀도 5%p
  assert.equal(failureRates(state, pill).breakthrough, 0.1);
  assert.equal(furnaceStatus(state).label.includes('제작 가능'), true);
});

test('완료된 제작을 수령하면 단약이 쌓이고 복용 시 버프가 적용된다', () => {
  const state = createInitialState();
  initLog(state);
  state.player.qi = 1000;
  state.player.stones = 100000;
  state.alchemy.materials.to_01 = 10;
  startCraft(state, 'ganggol', 1, 1);
  const job = state.alchemy.craftQueue[0];
  job.finishAt = Date.now() - 1;
  const completed = settleCraftQueue(state, Date.now(), rngOf([0.99, 0.05]));
  assert.equal(completed.length, 1);
  assert.equal(job.result.qty, 1);
  assert.equal(pillCount(state, 'ganggol'), 0); // 수령 전에는 미지급
  const before = computeStats(state).def;
  const claimed = claimCraft(state, job.id);
  assert.equal(claimed.ok, true);
  assert.equal(pillCount(state, 'ganggol'), 1);
  const used = useAlchemyPill(state, 'ganggol');
  assert.equal(used.ok, true);
  assert.equal(pillCount(state, 'ganggol'), 0);
  assert.ok(computeStats(state).def > before);
  assert.equal(state.player.buffs.def, 0.09);
});

test('가마 승급은 재료와 영석을 차감하고 과열도·내구도를 초기화한다', () => {
  const state = createInitialState();
  initLog(state);
  state.player.stones = 100000;
  state.alchemy.materials.cheongdong_pyeon = 100;
  state.alchemy.materials.azure_stone = 20;
  state.alchemy.furnace.overheat = 80;
  state.alchemy.furnace.durability = 30;
  const res = upgradeFurnace(state);
  assert.equal(res.ok, true);
  assert.equal(state.alchemy.furnace.grade, 2);
  assert.equal(state.player.stones, 80000); // 승급 2,000 × 10배 = 20,000 소모
  assert.equal(state.alchemy.materials.cheongdong_pyeon, 0);
  assert.equal(state.alchemy.furnace.overheat, 0);
  assert.equal(state.alchemy.furnace.durability, 100);
  assert.equal(RECIPES.realmMap.length, 12);
});

test('상점은 회기단·강공단 2종만 팔고 재고와 쿨타임을 적용한다', () => {
  const state = createInitialState();
  initLog(state);
  state.player.stones = 100000;
  assert.equal(buyPill(state, 'chukgi').ok, false); // 구 축기단은 판매하지 않는다
  assert.equal(buyPill(state, 'eumchuk').ok, false);
  assert.equal(buyPill(state, 'hoegi').ok, true);
  assert.equal(shopInfo(state, 'hoegi').stock, SHOP_DAILY_STOCK - 1);
  assert.equal(buyPill(state, 'hoegi').ok, false); // 30초 쿨타임

  for (let i = 1; i < SHOP_DAILY_STOCK; i += 1) {
    state.alchemy.shop.cooldownUntil.hoegi = 0;
    assert.equal(buyPill(state, 'hoegi').ok, true);
  }
  state.alchemy.shop.cooldownUntil.hoegi = 0;
  assert.equal(buyPill(state, 'hoegi').ok, false); // 오늘 재고 소진
  assert.equal(shopInfo(state, 'hoegi').stock, 0);
});

test('지역 특수재료는 Pity 보장(300킬)이 있고 자연 드랍 시 카운터가 초기화된다', () => {
  const state = createInitialState();
  initLog(state);
  const region = { id: 'r0', tier: 1 };
  // 299킬 — 전부 미드랍(rng 0.99)
  for (let i = 0; i < 299; i += 1) dropMaterials(state, region, {}, () => 0.99);
  assert.equal(materialCount(state, 'azure_stone'), 0);
  assert.equal(pityRemaining(state, 'r0'), 1);

  // 300킬째 — Pity 보장 드랍
  dropMaterials(state, region, {}, () => 0.99);
  assert.equal(materialCount(state, 'azure_stone'), 1);
  assert.equal(pityRemaining(state, 'r0'), 300); // 카운터 리셋

  // 자연 드랍(rng 0.005 < 1%)이 나오면 카운터도 초기화
  dropMaterials(state, region, {}, rngOf([0.99, 0.005, 0.99, 0.99]));
  assert.equal(materialCount(state, 'azure_stone'), 2);
  assert.equal(pityRemaining(state, 'r0'), 300);
});

test('경지 돌파는 돌파단 N개를 요구하고 성공 시 원자적으로 소모한다', () => {
  const state = createInitialState();
  initLog(state);
  state.player.star = MAX_STAR;
  state.player.spirit = spiritNeed(0, MAX_STAR, 0) + 1;
  state.player.stones = breakthroughStoneCost(0) + 1;
  const need = breakthroughRequirement(0);
  assert.equal(need.pill, 'foundation_pill');
  assert.equal(need.qty, 1);

  assert.equal(breakthroughInfo(state).pillOk, false);
  assert.equal(doBreakthrough(state).ok, false); // 돌파단 없이는 거부

  state.alchemy.pills[need.pill] = 1;
  assert.equal(breakthroughInfo(state).pillOk, true);
  const random = Math.random;
  Math.random = () => 0; // 천겁 성공 확정(기존 규칙 유지)
  try {
    assert.equal(doBreakthrough(state).ok, true);
  } finally {
    Math.random = random;
  }
  assert.equal(state.player.realm, 1);
  assert.equal(pillCount(state, 'foundation_pill'), 0);
});

test('과열·내구도 임계값과 큐 오프라인 정산이 동작한다', () => {
  const state = createInitialState();
  initLog(state);
  state.player.qi = 1000;
  state.player.stones = 100000;
  state.alchemy.materials.mok_01 = 50;

  // 과열 주의(80%+) — 시간 감소 효과 절반
  state.alchemy.furnace.overheat = 85;
  const hot = craftModifiers(state);
  state.alchemy.furnace.overheat = 0;
  const cool = craftModifiers(state);
  assert.ok(Math.abs(hot.timeReduction - cool.timeReduction * 0.5) < 1e-12);
  assert.equal(furnaceStatus(state).status, 'normal');

  // 내구 주의(20% 미만) — 실패율 +3%p, 내구 0% — 제작 시간 +25%
  state.alchemy.furnace.durability = 10;
  const low = failureRates(state, recipeById('eumchuk'));
  state.alchemy.furnace.durability = 100;
  const ok = failureRates(state, recipeById('eumchuk'));
  assert.ok(Math.abs(low.common - (ok.common + 0.03)) < 1e-12);
  const penaltyTime = craftTimeMs(state, 1, craftModifiers(state));
  state.alchemy.furnace.durability = 0;
  assert.equal(craftTimeMs(state, 1, craftModifiers(state)), Math.round(penaltyTime * 1.25));

  // 큐는 오프라인 정산에서 완료된다
  state.alchemy.furnace.durability = 100;
  startCraft(state, 'eumchuk', 1, 1);
  const job = state.alchemy.craftQueue[0];
  job.finishAt = Date.now() - 1000;
  settleAlchemyOffline(state, 0);
  assert.equal(job.ready, true);
  assert.equal(state.alchemy.craftQueue.some((j) => j.id === job.id), true); // 수령 전까지 슬롯 유지
  assert.equal(pillCount(state, 'eumchuk'), 0);
  claimCraft(state, job.id);
  assert.equal(pillCount(state, 'eumchuk') > 0 || job.result.qty === 0, true);
});

test('과열 잠금·내구 0·큐 가득 상태를 구분해 표시한다', () => {
  const state = createInitialState();
  initLog(state);
  state.alchemy.furnace.overheat = 100;
  assert.equal(furnaceStatus(state).status, 'overheatLock');
  state.alchemy.furnace.overheat = 0;
  state.alchemy.furnace.durability = 0;
  assert.equal(furnaceStatus(state).status, 'broken');
  state.alchemy.furnace.durability = 100;
  state.alchemy.furnace.grade = 1;
  state.player.qi = 1000;
  state.player.stones = 100000;
  state.alchemy.materials.mok_01 = 10;
  startCraft(state, 'eumchuk', 1, 1);
  assert.equal(furnaceStatus(state).status, 'queueFull');
});

test('가마 조작 소모량은 10배 기준에 등급별 차등이 적용된다', () => {
  const low = createInitialState();
  assert.equal(furnaceCostScale(low), 10);
  assert.equal(furnaceStones(low, 50), 500); // 냉각 50 × 10
  assert.equal(furnaceMaterial(low, 2), 20); // 정비·정밀도 재료 2 × 10

  const high = createInitialState();
  high.alchemy.furnace.grade = 3;
  assert.equal(furnaceCostScale(high), 20);
  assert.equal(furnaceStones(high, 50), 1000);
  assert.equal(furnaceMaterial(high, 2), 40);

  // 실제 차감도 같은 배율을 쓴다
  high.alchemy.furnace.overheat = 50;
  high.player.stones = 100000;
  assert.equal(coolFurnace(high).ok, true);
  assert.equal(high.player.stones, 99000);
});

test('가마 상태는 실패율 대신 성공률로 설명한다 (판정 로직은 그대로)', () => {
  const state = createInitialState();
  initLog(state);
  assert.ok(Math.abs(furnaceStatus(state).commonSuccess - 0.8) < 1e-9);

  state.alchemy.furnace.durability = 10;
  const status = furnaceStatus(state);
  assert.equal(status.status, 'durabilityWarn');
  assert.ok(status.label.includes('성공률'));
  assert.ok(!status.label.includes('실패율'));

  // 정밀도를 올리면 화면 성공률도 오르고, 판정 실패율은 그만큼 내려간다.
  state.alchemy.furnace.durability = 100;
  const before = craftCostPreview(state, 'eumchuk', 1, 1);
  state.alchemy.furnace.precision = 0.05;
  state.player.qi = 1000;
  const after = craftCostPreview(state, 'eumchuk', 1, 1);
  assert.ok(Math.abs(after.successRate - before.successRate - 0.05) < 1e-9);
  assert.ok(Math.abs(after.failureRate - (before.failureRate - 0.05)) < 1e-9);
});

test('최고 경지(도조)에서는 더 이상 돌파할 수 없다', () => {
  const state = createInitialState();
  initLog(state);
  state.player.realm = MAX_REALM;
  state.player.star = MAX_STAR;
  const info = breakthroughInfo(state);
  assert.equal(info.isMax, true);
  assert.equal(info.canBreak, false);
  assert.equal(doBreakthrough(state).ok, false);
});

test('서비스워커 precache에 신규 연단 모듈이 포함되고 버전이 올라갔다', () => {
  const sw = readFileSync(fileURLToPath(new URL('../sw.js', import.meta.url)), 'utf8');
  assert.ok(sw.includes('./js/systems/alchemy.js'));
  assert.ok(sw.includes('./js/ui/views-alchemy.js'));
  // 캐시 버전은 package.json version 에서 자동으로 만든다(seonro-<version>).
  assert.ok(sw.includes('resolveCacheVersion'), '캐시 버전 자동 갱신 확인');
  assert.ok(sw.includes("CACHE_BASE = 'seonro'"), '캐시 버전 접두어 확인');
});

test('재접속 후에도 완료된 제작 큐를 수령할 수 있다 (result 보존)', () => {
  const raw = createInitialState();
  raw.alchemy.craftQueue = [
    {
      id: 'job-ready', recipeId: 'eumchuk', pillId: 'eumchuk', element: '목', quantity: 1, grade: 1,
      startedAt: Date.now() - 10000, finishAt: Date.now() - 5000, failureRate: 0.1, furnaceGrade: 1,
      stones: 90, qiSpent: 10, ready: true, result: { outcome: 'success', qty: 1 },
    },
    {
      id: 'job-no-result', recipeId: 'eumchuk', pillId: 'eumchuk', element: '목', quantity: 1, grade: 1,
      startedAt: Date.now() - 10000, finishAt: Date.now() - 5000, failureRate: 0, furnaceGrade: 1,
      stones: 90, qiSpent: 10, ready: true, result: null, // 과거 버그로 result가 유실된 세이브
    },
    {
      id: 'job-crafting', recipeId: 'eumchuk', pillId: 'eumchuk', element: '목', quantity: 1, grade: 1,
      startedAt: Date.now(), finishAt: Date.now() + 60000, failureRate: 0.1, furnaceGrade: 1,
      stones: 90, qiSpent: 10, ready: false, result: null,
    },
  ];

  const loaded = (() => {
    const random = Math.random;
    Math.random = () => 0.05; // 재판정 시 실패·대성공 없는 성공 고정
    try {
      return importSave(JSON.stringify(raw));
    } finally {
      Math.random = random;
    }
  })();
  assert.equal(loaded.alchemy.craftQueue.length, 3);
  const [ready, noResult, crafting] = loaded.alchemy.craftQueue;
  assert.deepEqual(ready.result, { outcome: 'success', qty: 1 });
  assert.equal(noResult.ready, true);
  assert.deepEqual(noResult.result, { outcome: 'success', qty: 1 }); // 실패율 0 → 재판정 성공
  assert.equal(crafting.result, null);

  // 재접속 직후 수령 — "아직 완료되지 않았다"로 거부되지 않아야 한다
  const claimed = claimCraft(loaded, ready.id);
  assert.equal(claimed.ok, true);
  assert.equal(claimed.qty, 1);
  assert.equal(pillCount(loaded, 'eumchuk'), 1);
  const claimed2 = claimCraft(loaded, noResult.id);
  assert.equal(claimed2.ok, true);
  assert.equal(claimed2.qty, 1);
});
