// 세이브 복원 경로 스모크 — 기술서 아이템 · 법보 도감 · 상점 키 (임시 검증용)
import test from 'node:test';
import assert from 'node:assert/strict';

import { importSave } from '../js/core/save.js';
import { GONGFA, SPELLS } from '../js/data/techniques.js';
import { NAME_POOL, SLOTS } from '../js/data/content.generated.js';

test('세이브 불러오기 — 기술서 아이템이 살아남고 법보 도감이 소급 기록된다', () => {
  const base = {
    player: {
      name: '시험',
      realm: 0,
      star: 1,
      gongfa: { levels: { cheongun: 1 }, main: 'cheongun' },
      spells: { levels: { yeomgu: 1 }, equipped: ['yeomgu'] },
    },
    inventory: [
      { uid: 'a1', type: 'gongfa', techId: 'yuyun', price: 100, qty: 3 },
      { uid: 'a2', type: 'spell', techId: 'pokyeol', price: 200, qty: 12 },
      { uid: 'a3', type: 'gongfa', techId: 'not-a-tech', price: 100, qty: 1 }, // 제거되어야 함
      { uid: 'a4', type: 'artifact', slot: 'jade', rarity: 2, tier: 1, level: 1, name: '청옥패', hanja: '靑玉佩', stats: {}, enhance: 0 },
    ],
    codex: { artifacts: { 'bogus:key': 5 } },
    alchemy: { shop: { stock: { 'gongfa:yuyun': 1, 'bogus': 2 }, cooldownUntil: { 'spell:pokyeol': 12345 }, stockDate: '2026-01-01' } },
  };
  const state = importSave(JSON.stringify(base));

  // 기술서 아이템 보존 + 알 수 없는 기술 제거
  const gongfa = state.inventory.filter((it) => it.type === 'gongfa');
  const spell = state.inventory.filter((it) => it.type === 'spell');
  assert.equal(gongfa.length, 1);
  assert.equal(gongfa[0].techId, 'yuyun');
  assert.equal(gongfa[0].qty, 3);
  assert.equal(spell.length, 1);
  assert.equal(spell[0].techId, 'pokyeol');
  assert.equal(spell[0].qty, 12);

  // 법보 도감 — 보유 법보가 소급 기록되고 모르는 키는 버려진다
  assert.equal(state.codex.artifacts['jade:靑玉佩'], 1);
  assert.equal(state.codex.artifacts['bogus:key'], undefined);

  // 상점 키 — 기술서 재고 키가 인정되고, 모르는 키는 생성되지 않는다
  assert.equal(state.alchemy.shop.stock['gongfa:yuyun'], 1);
  assert.equal(state.alchemy.shop.stock['bogus'], undefined);
  assert.equal(state.alchemy.shop.cooldownUntil['spell:pokyeol'], 12345);
});

test('법보 도감 키는 실제 부위×한자명 조합 전부를 담는다', () => {
  // NAME_POOL 조합 수 = 27 (무기 8 · 법의 7 · 부적 6 · 옥패 6)
  const total = SLOTS.reduce((sum, slot) => sum + (NAME_POOL[slot.id]?.length || 0), 0);
  assert.equal(total, 27);
});

test('공법·법술 데이터는 25종씩이다', () => {
  assert.equal(GONGFA.length, 25);
  assert.equal(SPELLS.length, 25);
});
