// 기억 조각(記憶) 정산 회귀 테스트 — §수명기획서 14.1
import assert from 'node:assert/strict';
import test from 'node:test';
import { createInitialState, spiritNeed, breakthroughStoneCost } from '../js/core/state.js';
import { initLog } from '../js/core/log.js';
import { MAX_STAR } from '../js/data/realms.js';
import { doBreakthrough, fragmentGain, settleFragments, reincarnate } from '../js/systems/progression.js';
import { breakthroughRequirement } from '../js/systems/alchemy.js';

test('fragmentGain counts new conquests, bosses, events, and breakthroughs', () => {
  const state = createInitialState();
  initLog(state);
  // 이번 생: 새 정복 1지역(보스 1마리 포함) + 재처치 보스 1 + 기연 1 + 돌파 성공 1
  state.progress.lifeStartCleared = 0; // 생 시작 시 정복 0 — 이번 생에 r0를 새로 정복
  state.player.reincarnations = 0;
  // clearedRegionCount는 bossKilled 기반 — 새 정복 1개를 흉내 낸다
  state.progress.bossKilled = { r0: true };
  state.progress.lifeBossKills = 2; // 새 정복 보스 1 + 재처치 보스 1
  state.progress.lifeEvents = 1;
  // 돌파 성공 1은 doBreakthrough로 실제 수행
  state.player.realm = 2;
  state.player.star = MAX_STAR;
  state.player.spirit = spiritNeed(2, 12, 0) + 1;
  state.player.stones = breakthroughStoneCost(2) + 1;
  const need = breakthroughRequirement(2);
  state.alchemy.pills[need.pill] = need.qty;
  state.progress.tribulationFailStreak = 5;
  const random = Math.random;
  Math.random = () => 0.1; // 천겁 확정 성공
  try {
    const result = doBreakthrough(state);
    assert.equal(result.ok, true);
  } finally {
    Math.random = random;
  }
  // 새 정복 1×6 + 보스 2×10 + 기연 1×3 + 돌파 1×6 = 35
  assert.equal(fragmentGain(state), 35);
});

test('settleFragments accumulates into stats.fragments and resets life counters', () => {
  const state = createInitialState();
  initLog(state);
  state.progress.lifeBossKills = 3;
  state.progress.lifeEvents = 2;
  state.progress.lifeBreakthroughs = 1;
  state.progress.lifeStartCleared = 0;
  state.progress.bossKilled = { a: true, b: true, c: true }; // 새 정복 3
  const gain = settleFragments(state);
  assert.equal(gain, 3 * 6 + 3 * 10 + 2 * 3 + 1 * 6); // 18+30+6+6 = 60
  assert.equal(state.stats.fragments, 60);
  assert.equal(state.progress.lifeBossKills, 0);
  assert.equal(state.progress.lifeEvents, 0);
  assert.equal(state.progress.lifeBreakthroughs, 0);
  assert.equal(state.progress.lifeStartCleared, 3); // 스냅샷 갱신 — 다음 생은 새 정복만 계산
});

test('reincarnation settles fragments and they persist across rebirth', () => {
  const state = createInitialState();
  initLog(state);
  state.player.realm = 7; // 대승
  state.player.star = 12;
  state.player.age = state.player.lifespanMax; // 천수 완료 → 강제 환생 경로
  state.progress.lifeBossKills = 5;
  state.progress.lifeEvents = 4;
  state.progress.lifeBreakthroughs = 2;
  state.progress.lifeStartCleared = 10;
  state.progress.bossKilled = Object.fromEntries(Array.from({ length: 24 }, (_, i) => [`r${i}`, true])); // 하계 정복 누적
  const expect = (24 - 10) * 6 + 5 * 10 + 4 * 3 + 2 * 6; // 84+50+12+12 = 158
  assert.equal(fragmentGain(state), expect);

  const result = reincarnate(state, true); // 수명 소진 강제 윤회
  assert.equal(result.ok, true);
  assert.equal(result.fragGain, expect);
  assert.equal(state.stats.fragments, expect); // 조각은 환생 후에도 유지
  assert.equal(state.progress.lifeBossKills, 0); // 이번 생 카운터는 비움
  assert.equal(state.progress.lifeStartCleared, 24); // 스냅샷 갱신
  assert.equal(state.player.realm, 0); // 하계(연기)부터 — §4.7 확정
});

test('fragmentGain never goes negative when progress was retro-migrated', () => {
  const state = createInitialState();
  initLog(state);
  state.progress.lifeStartCleared = 5; // 구세이브 마이그레이션 후 스냅샷이 앞서 있는 경우
  state.progress.bossKilled = { a: true }; // cleared = 1 < 스냅샷 5
  assert.equal(fragmentGain(state), 0);
});
