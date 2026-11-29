import test from 'node:test';
import assert from 'node:assert/strict';
import { isUnlocked } from '../js/features/unlock/logic.js';

test('경지가 바뀌어도 한 번 열린 메뉴는 다시 잠기지 않는다', () => {
  const player = { realm: 'chugi', realmStage: 1, maxStage: 9, fame: 0, reincarnationCount: 0 };
  assert.equal(isUnlocked(player, 'break'), true);
  assert.equal(isUnlocked(player, 'arts'), true);
  assert.equal(isUnlocked(player, 'cave'), true);
});

test('새 생에서는 다시 잠긴다', () => {
  const player = { realm: 'yeongi', realmStage: 1, maxStage: 1, fame: 0, reincarnationCount: 1 };
  assert.equal(isUnlocked(player, 'break'), false);
  assert.equal(isUnlocked(player, 'arts'), false);
});