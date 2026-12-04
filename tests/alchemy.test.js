// 연단·재료 시스템 검증 — §연단재료시스템기획서 v1.0
import assert from 'node:assert/strict';
import test from 'node:test';
import { createInitialState, SAVE_VERSION } from '../js/core/state.js';
import { importSave } from '../js/core/save.js';
import { initLog } from '../js/core/log.js';
import { MATERIALS } from '../js/data/content.generated.js';
import {
  dropMaterials,
  collectYakjeon,
  settleYakjeon,
  materialCount,
  elementOfRegion,
} from '../js/systems/alchemy.js';

function rngOf(values) {
  let i = 0;
  return () => values[i++] ?? 0.99;
}

test('재료 데이터는 오행 50종 + 지역 12종 + 가마 부품 6종이다', () => {
  const kinds = Object.values(MATERIALS.items).reduce((acc, m) => {
    acc[m.kind] = (acc[m.kind] || 0) + 1;
    return acc;
  }, {});
  assert.equal(kinds.element, 50);
  assert.equal(kinds.region, 12);
  assert.equal(kinds.furnace, 6);
  assert.equal(Object.keys(MATERIALS.regionElements).length, 35);
  assert.equal(MATERIALS.neutralRegions.length, 4);
  assert.equal(SAVE_VERSION, 5);
});

test('지역-오행 매핑은 기획서의 확정표를 따른다', () => {
  assert.equal(elementOfRegion('r0'), '목');
  assert.equal(elementOfRegion('r3'), '토');
  assert.equal(elementOfRegion('r12'), '수');
  assert.equal(elementOfRegion('r28'), null); // 중립
  assert.equal(MATERIALS.neutralRegions.includes('r38'), true);
});

test('전투 드랍은 오행 10%, 지역 특수 1% 확률로 재료를 준다', () => {
  const state = createInitialState();
  initLog(state);
  const region = { id: 'r0', tier: 1 };

  // 오행 성공(0.05 < 0.1) · 등급 1 · 첫 재료 · 지역 실패 · 부품 실패
  const gains = dropMaterials(state, region, {}, rngOf([0.05, 0, 0, 0.99, 0.99]));
  assert.equal(gains.length, 1);
  assert.equal(MATERIALS.items[gains[0]].element, '목');
  assert.equal(MATERIALS.items[gains[0]].grade, 1);
  assert.equal(materialCount(state, gains[0]), 1);

  // 오행 실패 · 지역 특수 성공(0.005 < 0.01)
  const localState = createInitialState();
  const local = dropMaterials(localState, region, {}, rngOf([0.99, 0.005, 0.99]));
  assert.deepEqual(local, ['azure_stone']);
  assert.equal(materialCount(localState, 'azure_stone'), 1);
});

test('약전은 1~4급 수동, 5급 이상 자동 채집이다', () => {
  const state = createInitialState();
  initLog(state);
  state.cave.facilities.yakjeon = 2;
  state.alchemy.yakjeon.element = '목';
  state.alchemy.yakjeon.lastCollectAt = 0;
  const res = collectYakjeon(state, '목', rngOf([0.05, 0, 0, 0.99, 0.99, 0.99]));
  assert.equal(res.ok, true);
  assert.equal(res.gains.length, 1);

  const auto = createInitialState();
  auto.cave.facilities.yakjeon = 5;
  const count = settleYakjeon(auto, 3600000, 1, rngOf([0, 0, 0, 0, 0, 0]));
  assert.equal(count, 6); // 5급 = 시간당 6개
  const second = settleYakjeon(auto, 1800000, 1, rngOf([0, 0, 0]));
  assert.equal(second, 3);
});

test('SAVE 4→5 마이그레이션은 기존 재료를 이관하고 멱등하다', () => {
  const raw = createInitialState();
  raw.version = 4;
  raw.cave.reagents.condense = 3;
  raw.cave.reagents.yeonmyeong = 1;
  raw.inventory.push({ uid: 'legacy1', type: 'pill', pillId: 'hoegi', qty: 2 });

  const migrated = importSave(JSON.stringify(raw));
  assert.equal(migrated.version, 5);
  assert.equal(migrated.alchemy.pills.eumchuk, 3);
  assert.equal(migrated.alchemy.pills.yeonmyeong, 1);
  // 기존 보유 인벤토리 단약은 그대로 남아 복용 가능하다.
  assert.equal(migrated.inventory.length, 1);
  assert.equal(migrated.inventory[0].qty, 2);

  const twice = importSave(JSON.stringify(migrated));
  assert.equal(twice.alchemy.pills.eumchuk, 3);
  assert.equal(twice.alchemy.pills.yeonmyeong, 1);
});
