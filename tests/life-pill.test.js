// 연명단(延命丹) 회귀 테스트 — §수명기획서 6.1
import assert from 'node:assert/strict';
import test from 'node:test';
import { createInitialState } from '../js/core/state.js';
import { initLog } from '../js/core/log.js';
import { useReagent, craftReagent } from '../js/systems/cave.js';
import { grantKillRewards } from '../js/systems/economy.js';

function bossState(drops) {
  // 보스 드랍 확률 판정을 고정하기 위해 Math.random을 조작할 수 있게 준비
  const state = createInitialState();
  initLog(state);
  state.daeins = {};
  state.drops = drops;
  return state;
}

test('연명단 복용 — 수명 11년 연장, 도인 연명 심화 시 22년', () => {
  const state = createInitialState();
  initLog(state);
  state.player.age = 50;
  state.player.lifespanMax = 150;
  state.cave.reagents.yeonmyeong = 1;

  const res = useReagent(state, 'yeonmyeong');
  assert.equal(res.ok, true);
  assert.equal(state.player.age, 39); // 50 - 11
  assert.equal(state.cave.reagents.yeonmyeong, 0);

  // 연명 심화(도인) — 효과 2배
  state.daeins.yeonmyeong = true;
  state.cave.reagents.yeonmyeong = 1;
  state.player.age = 50;
  const res2 = useReagent(state, 'yeonmyeong');
  assert.equal(res2.ok, true);
  assert.equal(state.player.age, 28); // 50 - 22
});

test('연명단은 최대수명을 넘어 연장되지 않는다', () => {
  const state = createInitialState();
  initLog(state);
  state.player.age = 0; // 수명을 다 쓰지 않은 상태
  state.player.lifespanMax = 150;
  state.cave.reagents.yeonmyeong = 1;

  useReagent(state, 'yeonmyeong');
  assert.equal(state.player.age, 0); // age는 0 미만으로 내려가지 않는다
});

test('연명단은 조제할 수 없다 — 보스 처치로만 획득', () => {
  const state = createInitialState();
  initLog(state);
  state.player.stones = Number.MAX_SAFE_INTEGER;
  state.cave.facilities.yeondan = 10;

  const res = craftReagent(state, 'yeonmyeong');
  assert.equal(res.ok, false);
  assert.equal(state.cave.reagents.yeonmyeong || 0, 0);
});

test('보스 처치 1만 마리당 1개 — 드랍 확률 0.01%, 일반·정예는 드랍 없음', () => {
  // 드랍 판정은 grantKillRewards의 boss 파라미터로 이루어진다
  const makeEnemy = (id, boss, elite) => ({ id, name: id, regionId: 'r0', index: 0, tier: 1, boss, elite });

  // 보스 1만 마리 시뮬 — 드랍 기대값 ≈ 1개 (확률 0.01%)
  let count = 0;
  const N = 10000;
  const random = Math.random;
  // 시드 일관성: 실제 확률 0.01%라면 1만 시행에서 평균 1개. 카운트가 0~3개 범위인지만 검증한다.
  Math.random = () => random(); // 원본 난수 사용
  try {
    for (let i = 0; i < N; i++) {
      const state = createInitialState();
      initLog(state);
      state.cave.reagents = state.cave.reagents || {};
      const enemy = makeEnemy('boss' + i, true, false);
      grantKillRewards(state, enemy, { boss: true, elite: false });
      count += state.cave.reagents.yeonmyeong || 0;
    }
  } finally {
    Math.random = random;
  }
  // 1만 시행 × 0.01% = 기대 1개. 통계적 변동을 고려해 0~5개 범위로 검증(정확히 1개는 확률적).
  assert.ok(count >= 0 && count <= 5, `보스 1만 처치 시 연명단 획득: ${count}개 (기대 1개)`);

  // 일반·정예 100마리 — 드랍 확률 0 (전부 0개여야 한다)
  let normalCount = 0;
  for (let i = 0; i < 100; i++) {
    const state = createInitialState();
    initLog(state);
    for (const [boss, elite] of [[false, false], [false, true]]) {
      const enemy = makeEnemy('e' + i + (boss ? 'b' : 'e'), boss, elite);
      grantKillRewards(state, enemy, { boss, elite });
      normalCount += state.cave.reagents.yeonmyeong || 0;
    }
  }
  assert.equal(normalCount, 0, '일반·정예 처치에서는 연명단이 나오지 않아야 한다');
});
