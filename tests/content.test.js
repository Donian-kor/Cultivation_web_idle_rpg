import test from 'node:test';
import assert from 'node:assert/strict';
import { EVENTS } from '../js/features/events/data.js';
import { REGIONS } from '../js/data/game.js';
import { TECHNIQUES, SPELLS } from '../js/data/arts.js';
import { TREASURES } from '../js/data/treasures.js';
import { ITEMS } from '../js/data/items.js';

test('기연은 24종 이상이고 ID가 중복되지 않는다', () => {
  assert.ok(EVENTS.length >= 24, `events=${EVENTS.length}`);
  const ids = EVENTS.map(e => e.id);
  assert.equal(new Set(ids).size, ids.length);
});

test('모든 기연은 선택지 2개 이상과 지역 태그를 가진다', () => {
  for (const e of EVENTS) {
    assert.ok(e.choices.length >= 2, `${e.id} choices`);
    assert.ok(Array.isArray(e.regions) && e.regions.length > 0, `${e.id} regions`);
  }
});

test('지역마다 몬스터가 정의되어 있다', () => {
  assert.ok(REGIONS.length >= 15);
  for (const r of REGIONS) {
    assert.ok(Array.isArray(r.monsters) && r.monsters.length === 3, `${r.id} monsters`);
    const normal = r.monsters.filter(m => !m.boss);
    assert.equal(normal.length, 2, `${r.id} normal`);
    assert.equal(r.monsters.filter(m => m.boss).length, 1, `${r.id} boss`);
  }
});

test('공법 12종·법술/신통 24종과 고유 ID', () => {
  assert.ok(TECHNIQUES.length >= 12, `techniques=${TECHNIQUES.length}`);
  assert.ok(SPELLS.length >= 24, `spells=${SPELLS.length}`);
  const ids = [...TECHNIQUES, ...SPELLS].map(x => x.id);
  assert.equal(new Set(ids).size, ids.length);
});

test('법보 16종·아이템 24종과 고유 ID', () => {
  assert.ok(TREASURES.length >= 16, `treasures=${TREASURES.length}`);
  assert.ok(ITEMS.length >= 24, `items=${ITEMS.length}`);
  const ids = [...TREASURES, ...ITEMS].map(x => x.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const t of TREASURES) assert.ok(t.name && t.family && t.rarity && typeof t.atkPct === 'number', `treasure ${t.id}`);
  for (const i of ITEMS) assert.ok(i.name && i.category && i.rarity, `item ${i.id}`);
});

test('공법·법술은 표시/전투에 필요한 필드를 가진다', () => {
  for (const t of TECHNIQUES) {
    assert.ok(t.name && t.element && t.rarity && t.desc, `technique ${t.id}`);
    assert.equal(typeof t.training, 'number');
  }
  for (const s of SPELLS) {
    assert.ok(s.name && s.element && s.rarity && s.desc, `spell ${s.id}`);
    assert.ok(s.coeff > 0 && s.cost > 0 && s.cooldown > 0, `spell ${s.id}`);
  }
});
