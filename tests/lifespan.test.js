// 수명(天數) 시스템 회귀 테스트 — §수명기획서 4.1~4.6
import assert from 'node:assert/strict';
import test from 'node:test';
import { createInitialState, YEAR_SECONDS, REALM_LIFESPAN, spiritNeed, breakthroughStoneCost } from '../js/core/state.js';
import { initLog } from '../js/core/log.js';
import { MAX_STAR, REINCARNATE_REALM } from '../js/data/realms.js';
import { tickCultivation, doBreakthrough, reincarnate, drainLifespan, forceReincarnate, lifespanExpired, specIndex } from '../js/systems/progression.js';
import { settleOffline, settleReturn } from '../js/core/save.js';
import { breakthroughRequirement } from '../js/systems/alchemy.js';

function readyState() {
  // 비승 직전 상태 — 대승 12성, 5환생 스펙(진선 게이트 통과). (5연속 100% 확정은 제거됨 — 실패당 +1%p)
  const state = createInitialState();
  initLog(state);
  state.player.realm = REINCARNATE_REALM;
  state.player.star = MAX_STAR;
  state.player.reincarnations = 5;
  state.player.passives.spirit = 15;
  state.player.age = 0;
  state.player.lifespanMax = REALM_LIFESPAN[7]; // 대승에 도달한 세이브는 대승의 천수를 가진다
  state.celestGates.jinsun = true; // 진선의 문 보유 — 비승 직전 상태(5환생 스펙)
  state.player.spirit = spiritNeed(7, 12, 5) + 1;
  state.player.stones = breakthroughStoneCost(7) + 1;
  const need = breakthroughRequirement(7);
  state.alchemy.pills[need.pill] = need.qty;
  state.progress.tribulationFailStreak = 5;
  return state;
}

test('online play drains lifespan at 10 real minutes per game year', () => {
  const state = createInitialState();
  tickCultivation(state, YEAR_SECONDS); // 1년 = 10분(600초) 경과
  assert.ok(Math.abs(state.player.age - 1) < 1e-9);
  tickCultivation(state, 300); // 5분 → 0.5년 추가
  assert.ok(Math.abs(state.player.age - 1.5) < 1e-9);
});

test('offline settle drains lifespan at 80% of real elapsed time', () => {
  const state = createInitialState();
  state.savedAt = Date.now() - 8 * 60 * 60 * 1000; // 8시간 방치
  const report = settleOffline(state);
  assert.ok(report, '오프라인 정산이 발생해야 한다');
  assert.ok(Math.abs(report.lifeDrained - 38.4) < 0.01, '8h × 0.8 = 6.4h = 38.4년');
  assert.ok(Math.abs(state.player.age - 38.4) < 0.01);
});

test('breakthrough raises lifespanMax of the new realm only (age unchanged)', () => {
  const state = readyState();
  const ageBefore = state.player.age;
  assert.equal(state.player.lifespanMax, REALM_LIFESPAN[7]); // 대승 한도

  // 5연속 100% 확정이 제거되고 실패당 +1%p(최+15%)로 바뀌어, 성공을 확정하려면 roll을 0으로 고정한다.
  const random = Math.random;
  Math.random = () => 0;
  let result;
  try {
    result = doBreakthrough(state);
  } finally {
    Math.random = random;
  }
  assert.equal(result.ok, true);
  assert.equal(state.player.realm, 8); // 진선
  assert.equal(state.player.lifespanMax, REALM_LIFESPAN[8]); // 진선 한도로 상승
  assert.equal(state.player.age, ageBefore); // 쓴 수명은 그대로
});

test('tribulation failure damages lifespan by 1–3% of lifespanMax', () => {
  const state = createInitialState();
  initLog(state);
  state.player.realm = 2; // 금단
  state.player.star = MAX_STAR;
  state.player.spirit = spiritNeed(2, 12, 0) + 1;
  state.player.stones = breakthroughStoneCost(2) + 1;
  const need = breakthroughRequirement(2);
  state.alchemy.pills[need.pill] = need.qty;
  state.progress.tribulationFailStreak = 0; // 금단 기본 65% — roll을 0.99로 고정해 실패 확정
  const maxL = state.player.lifespanMax;
  const ageBefore = state.player.age;

  const random = Math.random;
  Math.random = () => 0.99; // 성공 확률(금단 65%) 미달 → 실패 확정
  try {
    const result = doBreakthrough(state);
    assert.equal(result.ok, false);
    assert.equal(result.success, false);
  } finally {
    Math.random = random;
  }
  const damage = state.player.age - ageBefore;
  assert.ok(damage > 0, '수명이 깎여야 한다');
  assert.ok(damage >= maxL * 0.01 - 1e-9 && damage <= maxL * 0.03 + 1e-9, `1~3% 범위: ${damage}`);
});

test('age at lifespanMax triggers forced reincarnation back to the mortal realm', () => {
  const state = readyState();
  state.player.age = state.player.lifespanMax; // 천수 완료
  initLog(state);

  assert.equal(lifespanExpired(state), true);
  const result = forceReincarnate(state); // 게이트·일일 횟수를 우회하는 강제 윤회
  assert.equal(result.ok, true);
  assert.equal(state.player.realm, 0); // 연기부터
  assert.equal(state.player.age, 0); // 새 생
  assert.equal(state.player.lifespanMax, REALM_LIFESPAN[0]);
});

test('returning to the tab drains lifespan like offline time', () => {
  const state = createInitialState();
  const gain = settleReturn(state, 60 * 60 * 1000); // 탭을 1시간 숨김
  assert.ok(gain > 0, '복귀 정산으로 영력을 받아야 한다');
  assert.ok(Math.abs(state.player.age - (3600 / YEAR_SECONDS) * 0.8) < 1e-9, '숨긴 시간도 80% 속도로 수명이 줄어야 한다');

  const shortState = createInitialState();
  assert.equal(settleReturn(shortState, 10 * 1000), 0);
  assert.equal(shortState.player.age, 0);
});

test('drainLifespan and specIndex keep their contracts', () => {
  const state = createInitialState();
  drainLifespan(state, 30); // 30초 = 0.05년
  assert.ok(Math.abs(state.player.age - 0.05) < 1e-9);
  assert.equal(specIndex(state), 1.04 ** 0 * (1 + 0.005 * 0)); // 환생 0회·패시브 0단계
  state.player.reincarnations = 5;
  state.player.passives.spirit = 15;
  assert.ok(Math.abs(specIndex(state) - 1.04 ** 5 * 1.075) < 1e-9); // 영기순환 15단 = +7.5%
});
