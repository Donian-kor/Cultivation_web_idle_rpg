// 세이브 복원 경로 스모크 — 기술서 아이템(단·진행) · 법보 도감 · 상점 키 (임시 검증용)
import test from 'node:test';
import assert from 'node:assert/strict';

import { importSave } from '../js/core/save.js';
import { GONGFA, SPELLS } from '../js/data/techniques.js';
import { NAME_POOL, SLOTS } from '../js/data/content.generated.js';

test('세이브 불러오기 — 기술서 인스턴스가 살아남고 법보 도감이 소급 기록된다', () => {
  const base = {
    player: {
      name: '시험',
      realm: 0,
      star: 1,
      gongfa: { equipped: { uid: 'g1', type: 'gongfa', techId: 'cheongun', level: 3, progress: 4 } },
      spells: { equipped: [{ uid: 's1', type: 'spell', techId: 'yeomgu', level: 2, progress: 5 }] },
    },
    inventory: [
      { uid: 'a1', type: 'gongfa', techId: 'yuyun', level: 1, progress: 0 },
      { uid: 'a2', type: 'spell', techId: 'pokyeol', level: 4, progress: 3 },
      { uid: 'a3', type: 'gongfa', techId: 'not-a-tech', level: 1, progress: 0 }, // 제거되어야 함
      { uid: 'a4', type: 'artifact', slot: 'jade', rarity: 2, tier: 1, level: 1, name: '청옥패', hanja: '靑玉佩', stats: {}, enhance: 0 },
    ],
    codex: { artifacts: { 'bogus:key': 5 } },
    alchemy: { shop: { stock: { 'gongfa:yuyun:1': 1, 'bogus': 2 }, cooldownUntil: { 'spell:pokyeol:4': 12345 }, stockDate: '2026-01-01' } },
  };
  const state = importSave(JSON.stringify(base));

  // 기술서 인스턴스 보존 + 알 수 없는 기술 제거
  const gongfaInv = state.inventory.filter((it) => it.type === 'gongfa');
  const spellInv = state.inventory.filter((it) => it.type === 'spell');
  assert.deepEqual(gongfaInv.map((it) => [it.techId, it.level, it.progress]), [['yuyun', 1, 0]]);
  assert.deepEqual(spellInv.map((it) => [it.techId, it.level, it.progress]), [['pokyeol', 4, 3]]);
  assert.equal(state.player.gongfa.equipped.techId, 'cheongun');
  assert.equal(state.player.gongfa.equipped.level, 3);
  assert.equal(state.player.spells.equipped[0].techId, 'yeomgu');

  // 법보 도감 — 보유 법보가 소급 기록되고 모르는 키는 버려진다
  assert.equal(state.codex.artifacts['jade:靑玉佩'], 1);
  assert.equal(state.codex.artifacts['bogus:key'], undefined);

  // 상점 키 — 기술+단 단위 재고 키가 인정되고, 모르는 키는 생성되지 않는다
  assert.equal(state.alchemy.shop.stock['gongfa:yuyun:1'], 1);
  assert.equal(state.alchemy.shop.stock['bogus'], undefined);
  assert.equal(state.alchemy.shop.cooldownUntil['spell:pokyeol:4'], 12345);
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
