// 동부 시설 급수 상한 회귀 테스트 — 영맥·수련실 10급, 연단실 5급
import assert from 'node:assert/strict';
import test from 'node:test';
import { createInitialState, computeStats, BASE_SPIRIT_RATE } from '../js/core/state.js';
import { initLog } from '../js/core/log.js';
import { upgradeFacility, facilityCost } from '../js/systems/cave.js';

test('시설 확장 비용은 1급부터 10배 기준으로 시작한다', () => {
  const state = createInitialState();
  assert.equal(facilityCost(state, 'maek'), 3000);
  assert.equal(facilityCost(state, 'suryeon'), 2500);
  assert.equal(facilityCost(state, 'yeondan'), 2000);
  assert.equal(facilityCost(state, 'yakjeon'), 6000);

  state.player.stones = Number.MAX_SAFE_INTEGER;
  let total = 0;
  for (let i = 0; i < 10; i += 1) total += upgradeFacility(state, 'maek').cost;
  assert.equal(total, 544756);

  const yeondan = createInitialState();
  yeondan.player.stones = Number.MAX_SAFE_INTEGER;
  let yeondanTotal = 0;
  for (let i = 0; i < 5; i += 1) yeondanTotal += upgradeFacility(yeondan, 'yeondan').cost;
  assert.equal(yeondanTotal, 128875); // 2,000 → 5,000 → 12,500 → 31,250 → 78,125
});

test('facility upgrade stops at its max level (영맥 10급)', () => {
  const state = createInitialState();
  initLog(state);
  state.player.stones = Number.MAX_SAFE_INTEGER;
  state.cave.facilities.maek = 10;
  const res = upgradeFacility(state, 'maek');
  assert.equal(res.ok, false);
  assert.equal(state.cave.facilities.maek, 10); // 11급으로 못 올림
  assert.ok(res.msg.includes('최고'));
});

test('연단실 caps at 5급 (제작 비용 할인 최대 50%)', () => {
  const state = createInitialState();
  initLog(state);
  state.player.stones = Number.MAX_SAFE_INTEGER;
  state.cave.facilities.yeondan = 5;
  const res = upgradeFacility(state, 'yeondan');
  assert.equal(res.ok, false);
  assert.equal(state.cave.facilities.yeondan, 5);
});

test('영력 보정 is capped: 영맥 10급 이상 올려도 +50%를 넘지 않는다', () => {
  const at10 = createInitialState();
  at10.cave.facilities.maek = 10;
  const spiritAt10 = computeStats(at10).spiritRate;

  // 10급을 넘는 급수는 불가능하므로, 같은 10급에서 보정이 일정한지만 확인
  const again = computeStats(at10).spiritRate;
  assert.equal(spiritAt10, again);

  // 10급 보정 = +50% — 청운심법 1단계(+1.2%, 스펙업 1/10 적용)와 합산: BASE × (1 + 0.012 + 0.50)
  const expected = BASE_SPIRIT_RATE * (1 + 0.012 + 0.5);
  assert.ok(Math.abs(spiritAt10 - expected) < expected * 0.001, `${spiritAt10} ≈ ${expected}`);
});

test('수련실 10급도 같은 상한을 따른다', () => {
  const state = createInitialState();
  initLog(state);
  state.player.stones = Number.MAX_SAFE_INTEGER;
  for (let i = 0; i < 15; i++) upgradeFacility(state, 'suryeon');
  assert.equal(state.cave.facilities.suryeon, 10);
});
