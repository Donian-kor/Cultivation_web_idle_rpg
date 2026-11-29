import test from 'node:test';
import assert from 'node:assert/strict';
import { importJSON } from '../js/core/save.js';
import { createPlayer } from '../js/core/state.js';

test('이전 버전 저장값도 기본 필드로 보정된다', () => {
  const old = {
    version: 5,
    activeSlotId: 'a',
    slots: [{ id: 'a', player: createPlayer('청운') }]
  };
  const data = importJSON(JSON.stringify(old));
  const p = data.slots[0].player;
  assert.equal(p.technique, 'cheongun');
  assert.ok(Array.isArray(p.techniques));
  assert.equal(p.bloodElixir, 0);
  assert.ok(Array.isArray(data.slots[0].history));
});

test('잘못된 버전은 거부된다', () => {
  assert.throws(() => importJSON(JSON.stringify({ version: 1, slots: [] })));
});
