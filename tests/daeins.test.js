// 도인(道印) 트리 — 유틸 라인 회귀 테스트 — §수명기획서 13
import assert from 'node:assert/strict';
import test from 'node:test';
import { createInitialState, computeStats, BASE_SPIRIT_RATE } from '../js/core/state.js';
import { initLog } from '../js/core/log.js';
import { cultivateClick, buyDaein, hasDaein, daoGainFor, codexCount } from '../js/systems/progression.js';

function stateWithDao(dao) {
  const state = createInitialState();
  initLog(state);
  state.player.dao = dao;
  return state;
}

test('buyDaein spends dao, marks ownership, and refuses duplicates', () => {
  const state = stateWithDao(3000); // 영맥 통달 도행 3,000 (10배 상향)
  const res = buyDaein(state, 'yeongmaek');
  assert.equal(res.ok, true);
  assert.equal(state.player.dao, 0);
  assert.equal(hasDaein(state, 'yeongmaek'), true);

  const again = buyDaein(state, 'yeongmaek');
  assert.equal(again.ok, false); // 중복 구매 거부
  assert.equal(state.player.dao, 0);
});

test('buyDaein rejects unknown seals and insufficient dao', () => {
  const state = stateWithDao(100);
  assert.equal(buyDaein(state, 'unknown').ok, false);
  assert.equal(buyDaein(state, 'yeonmyeong').ok, false); // 1,200 필요 — 100 부족
  assert.equal(hasDaein(state, 'yeonmyeong'), false);
});

test('영맥 통달 boosts the spirit-gate facility effect by 10%', () => {
  const plain = createInitialState();
  plain.cave.facilities.maek = 10;
  const boosted = createInitialState();
  boosted.cave.facilities.maek = 10;
  boosted.daeins.yeongmaek = true;

  const base = computeStats(plain).spiritRate;
  const withDaein = computeStats(boosted).spiritRate;
  // 영맥 보정분(+5%×10급 = +50%)이 통달로 +55%가 된다 — 증가분 = BASE × 0.05 × 10급 × 10%
  const expectedGain = BASE_SPIRIT_RATE * 0.05 * 10 * 0.1;
  assert.ok(Math.abs((withDaein - base) - expectedGain) < 0.001, `base ${base} → ${withDaein} (증가 ${withDaein - base})`);
});

test('운기 심화 shortens the cultivate cooldown by 30%', () => {
  const state = stateWithDao(0);
  state.progress.cultivateCooldownUntil = 0;
  const random = Math.random;
  Math.random = () => 0.5; // 쿨다운 최소·최대 사이 중앙값 고정
  try {
    const r1 = cultivateClick(state);
    assert.equal(r1.ok, true);
    const plain = r1.cooldownMs;
    // 도인 구매 후 다시 시도 — 쿨타임이 끝나야 하므로 강제로 해제
    state.progress.cultivateCooldownUntil = 0;
    buyDaein(state, 'ungi'); // 도행 부족 → 실패해야 정상
    assert.equal(hasDaein(state, 'ungi'), false); // 도행 0이라 구매 불가 확인
    // 도행을 채우고 구매
    state.player.dao = 10000; // 운기 심화 도행 5,000 (10배 상향)
    assert.equal(buyDaein(state, 'ungi').ok, true);
    state.progress.cultivateCooldownUntil = 0;
    const r2 = cultivateClick(state);
    assert.equal(r2.ok, true);
    assert.ok(Math.abs(r2.cooldownMs - plain * 0.7) < 1, `plain ${plain} → ${r2.cooldownMs}`);
  } finally {
    Math.random = random;
  }
});

test('도감 통달 doubles the codex dao bonus', () => {
  const state = stateWithDao(0);
  // 도감 40종 가정
  for (let i = 0; i < 40; i++) state.codex.monsters[`m${i}`] = { seen: true };
  assert.equal(codexCount(state), 40);
  const before = daoGainFor(state);
  state.daeins.dogam = true;
  const after = daoGainFor(state);
  // 도감분 = 40/4 = 10 → 통달 시 20 (차이 +10)
  assert.equal(after - before, 10);
});
