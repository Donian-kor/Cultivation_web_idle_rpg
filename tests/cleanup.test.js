// 등급 정리 — 낮은 등급 법보 · 단약 · 기술서 일괄 판매 테스트
import test from 'node:test';
import assert from 'node:assert/strict';

import { createInitialState } from '../js/core/state.js';
import { makeArtifact, makePill, makeTechItem, itemSellPrice } from '../js/data/items.js';
import { GONGFA } from '../js/data/content.generated.js';
import { gradeCleanup, gradeCleanupPreview, cleanupPrice } from '../js/systems/economy.js';

// 법보를 지정한 등급으로 만들어 보관함에 넣는다.
function fillInventory(state, items) {
  for (const item of items) state.inventory.push(item);
}

test('등급 정리 — 범품 법보만 골라 팔고 나머지는 남는다', () => {
  const state = createInitialState();
  const stonesBefore = state.player.stones;
  const fan = makeArtifact(1, 0); // 범품
  const ryeong = makeArtifact(1, 1); // 영품
  fillInventory(state, [fan, ryeong]);

  const preview = gradeCleanupPreview(state, { maxRarity: 0 });
  assert.equal(preview.sold, 1);
  assert.equal(preview.stones, itemSellPrice(fan));

  const res = gradeCleanup(state, { maxRarity: 0 });
  assert.equal(res.sold, 1);
  assert.equal(res.stones, itemSellPrice(fan));
  assert.equal(state.inventory.length, 1);
  assert.equal(state.inventory[0].uid, ryeong.uid);
  assert.equal(state.player.stones, stonesBefore + itemSellPrice(fan));
});

test('등급 정리 — 영품 이하 기준은 범품·영품을 모두 판다', () => {
  const state = createInitialState();
  const fan = makeArtifact(1, 0);
  const ryeong = makeArtifact(1, 1);
  const bo = makeArtifact(1, 2);
  fillInventory(state, [fan, ryeong, bo]);

  const res = gradeCleanup(state, { maxRarity: 1 });
  assert.equal(res.sold, 2);
  assert.equal(state.inventory.length, 1);
  assert.equal(state.inventory[0].uid, bo.uid);
});

test('등급 정리 — maxRarity -1(안 팜)이면 법보를 팔지 않는다', () => {
  const state = createInitialState();
  fillInventory(state, [makeArtifact(1, 0), makeArtifact(1, 4)]);
  const res = gradeCleanup(state, { maxRarity: -1 });
  assert.equal(res.sold, 0);
  assert.equal(state.inventory.length, 2);
});

test('등급 정리 — 단약은 개수만큼 팔린다', () => {
  const state = createInitialState();
  const pill = makePill('hoegi', 7);
  fillInventory(state, [pill]);

  const preview = gradeCleanupPreview(state, { pills: true });
  assert.equal(preview.sold, 7);
  assert.equal(preview.stones, itemSellPrice(pill) * 7);
  assert.equal(cleanupPrice(pill), itemSellPrice(pill) * 7);

  const res = gradeCleanup(state, { pills: true });
  assert.equal(res.sold, 7);
  assert.equal(state.inventory.length, 0);
});

test('등급 정리 — 기술서 lower 모드는 더 높은 단을 보유한 기술서만 판다', () => {
  const state = createInitialState();
  const gongfa = GONGFA.find((x) => x.id !== state.player.gongfa.equipped.techId);
  const lowBook = makeTechItem('gongfa', gongfa.id, 1, 0);
  const highBook = makeTechItem('gongfa', gongfa.id, 3, 0);
  const otherBook = makeTechItem('gongfa', GONGFA.find((x) => x.id !== gongfa.id && x.id !== state.player.gongfa.equipped.techId).id, 1, 0);
  fillInventory(state, [lowBook, highBook, otherBook]);

  const res = gradeCleanup(state, { tech: 'lower' });
  assert.equal(res.sold, 1); // 3단을 보유한 1단 기술서만
  assert.equal(state.inventory.length, 2);
  assert.ok(state.inventory.some((it) => it.uid === highBook.uid));
  assert.ok(state.inventory.some((it) => it.uid === otherBook.uid));
  assert.ok(!state.inventory.some((it) => it.uid === lowBook.uid));
});

test('등급 정리 — 기술서 all 모드는 미장착 기술서를 전부 팔지만 장착 중인 것은 건드리지 않는다', () => {
  const state = createInitialState();
  const book = makeTechItem('spell', 'yeonhwan', 1, 0);
  fillInventory(state, [book]);
  const equippedUid = state.player.spells.equipped[0].uid;

  const res = gradeCleanup(state, { tech: 'all' });
  assert.equal(res.sold, 1);
  assert.equal(state.inventory.length, 0);
  assert.equal(state.player.spells.equipped[0].uid, equippedUid); // 장착분 보존
});

test('등급 정리 — 팔 것이 없으면 저장을 건드리지 않는다', () => {
  const state = createInitialState();
  const before = state.player.stones;
  const res = gradeCleanup(state, { maxRarity: 4 });
  assert.equal(res.sold, 0);
  assert.equal(res.stones, 0);
  assert.equal(state.player.stones, before);
});
