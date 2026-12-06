// 유산 계승 슬롯 확장 회귀 테스트 — 도행 구매·환생 횟수 자격·다중 계승
import assert from 'node:assert/strict';
import test from 'node:test';
import { createInitialState } from '../js/core/state.js';
import { initLog } from '../js/core/log.js';
import { MAX_STAR, REINCARNATE_REALM } from '../js/data/realms.js';
import { FACILITIES } from '../js/data/cave.js';
import {
  reincarnate, buyLegacySlot, legacySlotInfo, setInheritance,
  LEGACY_SLOT_COSTS, LEGACY_SLOT_THRESHOLDS,
} from '../js/systems/progression.js';

function readyState() {
  const state = createInitialState();
  initLog(state);
  state.player.realm = REINCARNATE_REALM;
  state.player.star = MAX_STAR;
  state.stats.bossKills = 1;
  return state;
}

test('초기에는 확장 슬롯이 없고, 환생 횟수가 부족해 구매할 수 없다', () => {
  const state = createInitialState();
  const info = legacySlotInfo(state);
  assert.equal(info.owned, 0);
  assert.equal(info.total, 1);
  assert.equal(info.canBuy, false);
  assert.equal(info.needReincarnations, LEGACY_SLOT_THRESHOLDS[0]);
  assert.equal(buyLegacySlot(state).ok, false);
});

test('비용은 2배수로 늘고, 환생 횟수 자격을 갖추면 구매할 수 있다', () => {
  const state = readyState();
  assert.equal(LEGACY_SLOT_COSTS[0], 2000);
  assert.equal(LEGACY_SLOT_COSTS[1], 4000);
  state.player.reincarnations = LEGACY_SLOT_THRESHOLDS[0];
  state.player.dao = 2000;
  assert.equal(legacySlotInfo(state).canBuy, true);
  assert.equal(buyLegacySlot(state).ok, true);
  assert.equal(state.player.dao, 0);
  assert.equal(state.player.legacySlots, 1);
  state.player.reincarnations = LEGACY_SLOT_THRESHOLDS[1];
  state.player.dao = 4000;
  assert.equal(buyLegacySlot(state).ok, true);
  assert.equal(state.player.dao, 0);
  assert.equal(state.player.legacySlots, 2);
});

test('환생 횟수·도행이 부족하면 구매가 막힌다', () => {
  const state = readyState();
  state.player.reincarnations = LEGACY_SLOT_THRESHOLDS[0] - 1;
  state.player.dao = 2000;
  assert.equal(legacySlotInfo(state).canBuy, false);
  assert.equal(buyLegacySlot(state).ok, false);
  state.player.reincarnations = LEGACY_SLOT_THRESHOLDS[0];
  state.player.dao = 1999;
  assert.equal(legacySlotInfo(state).canBuy, false);
  assert.equal(state.player.dao, 1999);
});

test('확장 상한(추가 4개)에 이르면 더 구매할 수 없다', () => {
  const state = readyState();
  state.player.legacySlots = 4;
  const info = legacySlotInfo(state);
  assert.equal(info.maxed, true);
  assert.equal(info.total, 5);
  assert.equal(buyLegacySlot(state).ok, false);
});

test('계승 선택 — 용량은 기본 1칸이고, 같은 대상을 다시 고르면 해제된다', () => {
  const state = readyState();
  state.equipment.weapon = { type: 'artifact', slot: 'weapon', name: '시험검', rarity: 1, stats: {} };
  assert.equal(setInheritance(state, { kind: 'equipment', slot: 'weapon' }).ok, true);
  assert.equal(setInheritance(state, { kind: 'equipment', slot: 'armor' }).ok, false);
  assert.equal(state.player.inheritances.length, 1);
  assert.equal(setInheritance(state, { kind: 'equipment', slot: 'weapon' }).removed, true);
  assert.equal(state.player.inheritances.length, 0);
});

test('계승 안 함은 전체를 해제한다', () => {
  const state = readyState();
  state.player.legacySlots = 1;
  state.equipment.weapon = { type: 'artifact', slot: 'weapon', name: '시험검', rarity: 1, stats: {} };
  const fid = FACILITIES[0].id;
  state.cave.facilities[fid] = 2;
  assert.equal(setInheritance(state, { kind: 'equipment', slot: 'weapon' }).ok, true);
  assert.equal(setInheritance(state, { kind: 'facility', id: fid }).ok, true);
  assert.equal(state.player.inheritances.length, 2);
  const res = setInheritance(state, null);
  assert.equal(res.cleared, true);
  assert.equal(state.player.inheritances.length, 0);
});

test('확장된 슬롯만큼 여러 계승이 환생을 건너 유지된다', () => {
  const state = readyState();
  state.player.legacySlots = 1; // 총 2칸
  state.player.dao = 5000;
  const weapon = { type: 'artifact', slot: 'weapon', name: '시험검', rarity: 1, stats: {} };
  state.equipment.weapon = weapon;
  const fid = FACILITIES[0].id;
  state.cave.facilities[fid] = 3;
  assert.equal(setInheritance(state, { kind: 'equipment', slot: 'weapon' }).ok, true);
  assert.equal(setInheritance(state, { kind: 'facility', id: fid }).ok, true);

  const res = reincarnate(state);
  assert.equal(res.ok, true);
  assert.equal(state.equipment.weapon, weapon);   // 장비가 그대로 돌아온다
  assert.equal(state.cave.facilities[fid], 3);     // 동부 단계 복원
  assert.equal(state.player.legacySlots, 1);       // 구매한 슬롯은 환생 후에도 유지
  assert.deepEqual(state.player.inheritances, []); // 계승 목록은 소진
});
