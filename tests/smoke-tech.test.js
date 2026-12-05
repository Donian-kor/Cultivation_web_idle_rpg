// 기술서(공법서·법술서) 장비형 아이템 · 단별 드랍 시스템 스모크 테스트 — 임시 검증용
import test from 'node:test';
import assert from 'node:assert/strict';

import { createInitialState, computeStats } from '../js/core/state.js';
import {
  GONGFA, SPELLS, TECH_ITEM_BASE, techUpgradeNeed, TECH_ITEM_DROP_RATE, TECH_DROP_RARITY,
  techDropRate, equippedSpells, hasTechInstance, techInstances,
} from '../js/data/techniques.js';
import { itemImageFile, itemSellPrice, makeTechItem } from '../js/data/items.js';
import {
  addItem,
  acquireTechItem,
  equipTech,
  unequipTech,
  sellItem,
  grantKillRewards,
  techShopSelection,
  techShopInfo,
  buyTechItem,
  techItemPrice,
} from '../js/systems/economy.js';

test('화염구는 신규 캐릭터에서 1단 기술서가 장착된 상태로 시작한다', () => {
  const state = createInitialState();
  const eq = state.player.spells.equipped;
  assert.equal(eq.length, 1);
  assert.equal(eq[0].techId, 'yeomgu');
  assert.equal(eq[0].level, 1);
  assert.equal(state.player.gongfa.equipped?.techId, 'cheongun');
});

test('승급 필요 개수 — 1→2단 10개, 2→3단 30개 (×3)', () => {
  assert.equal(TECH_ITEM_BASE, 10);
  assert.equal(techUpgradeNeed(1), 10);
  assert.equal(techUpgradeNeed(2), 30);
  assert.equal(techUpgradeNeed(3), 90);
});

test('드랍율 — 1단이 기본(공법·법술 모두 0.2% = 500마리당 1개), 단말 ×0.5로 희귀해진다', () => {
  assert.equal(TECH_ITEM_DROP_RATE.gongfa, 0.002);
  assert.equal(TECH_ITEM_DROP_RATE.spell, 0.002);
  assert.equal(TECH_DROP_RARITY, 0.5);
  const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-12, `${a} ≈ ${b}`);
  close(techDropRate('gongfa', 1), 0.002);
  close(techDropRate('gongfa', 2), 0.001);
  close(techDropRate('gongfa', 3), 0.0005);
  close(techDropRate('spell', 1), 0.002);
  close(techDropRate('spell', 2), 0.001);
});

test('획득 — 장착 중인 같은 기술·같은 단에 승급 진행이 쌓이고, 가득 차면 자동 승급한다', () => {
  const state = createInitialState();
  const eq = state.player.spells.equipped[0]; // 화염구 1단 장착 중

  const first = acquireTechItem(state, 'spell', 'yeomgu', 1);
  assert.equal(first.ok, true);
  assert.equal(first.merged, true);
  assert.equal(eq.progress, 1); // 승급 갯수 1 추가 — 남은 승급 갯수 9
  assert.equal(eq.level, 1);

  for (let i = 0; i < 8; i += 1) acquireTechItem(state, 'spell', 'yeomgu', 1);
  const tenth = acquireTechItem(state, 'spell', 'yeomgu', 1);
  assert.equal(tenth.leveledUp, true);
  assert.equal(eq.level, 2);
  assert.equal(eq.progress, 0);
});

test('획득 — 단이 다르면 별도 아이템으로 존재한다', () => {
  const state = createInitialState();
  const eq = state.player.spells.equipped[0];
  eq.level = 2; // 장착 중 화염구 2단

  const res = acquireTechItem(state, 'spell', 'yeomgu', 1); // 1단 획득
  assert.equal(res.created, true);
  const invItem = state.inventory.find((it) => it.type === 'spell' && it.techId === 'yeomgu');
  assert.ok(invItem);
  assert.equal(invItem.level, 1);
  assert.equal(eq.progress, 0);
  assert.equal(techInstances(state, 'spell', 'yeomgu').length, 2);
});

test('획득 — 고단수 기술서는 그 단의 인스턴스로 바로 획득된다', () => {
  const state = createInitialState();
  // 미보유 공법에 3단 기술서 획득 — 3단 인스턴스로 생성
  const res = acquireTechItem(state, 'gongfa', 'yuyun', 3);
  assert.equal(res.created, true);
  assert.equal(res.level, 3);
  const inst = state.inventory.find((it) => it.type === 'gongfa' && it.techId === 'yuyun');
  assert.equal(inst.level, 3);
  assert.equal(inst.progress, 0);

  // 같은 단(3단) 기술서를 다시 획득하면 그 인스턴스의 승급 진행 +1 (3→4단 진행)
  const again = acquireTechItem(state, 'gongfa', 'yuyun', 3);
  assert.equal(again.merged, true);
  assert.equal(inst.progress, 1);
});

test('장착 — 보관함의 공법서를 주공법으로 장착하면 기존 주공법은 보관함으로 돌아간다', () => {
  const state = createInitialState();
  const prev = state.player.gongfa.equipped;
  const next = makeTechItem('gongfa', 'yuyun', 1, 0);
  addItem(state, next);

  const res = equipTech(state, next.uid);
  assert.equal(res.ok, true);
  assert.equal(state.player.gongfa.equipped.techId, 'yuyun');
  assert.ok(state.inventory.find((it) => it.uid === prev.uid), '기존 주공법이 보관함으로 돌아온다');
});

test('해제 — 슬롯의 기술서가 보관함으로 돌아온다', () => {
  const state = createInitialState();
  const eq = state.player.spells.equipped[0];

  const res = unequipTech(state, eq.uid);
  assert.equal(res.ok, true);
  assert.equal(state.player.spells.equipped.length, 0);
  assert.ok(state.inventory.find((it) => it.uid === eq.uid), '해제한 기술서가 보관함에 보인다');
  assert.deepEqual(equippedSpells(state), []);
});

test('판매(삭제) — 기술서를 팔면 해당 공법·법술이 사라진다', () => {
  const state = createInitialState();
  const eq = state.player.spells.equipped[0];
  unequipTech(state, eq.uid);
  const res = sellItem(state, eq.uid);
  assert.equal(res.ok, true);
  assert.equal(hasTechInstance(state, 'spell', 'yeomgu'), false);
});

test('공법 효과는 장착한 주공법만 적용한다 — 해제하면 스탯에서 사라진다', () => {
  const state = createInitialState();
  const withGongfa = computeStats(state).spiritRate;
  const item = state.player.gongfa.equipped;
  state.player.gongfa.equipped = null;
  const without = computeStats(state).spiritRate;
  assert.ok(without < withGongfa);
  state.player.gongfa.equipped = item;
  assert.equal(computeStats(state).spiritRate, withGongfa);
});

test('몬스터 처치 드랍 — 단별 판정으로 기술서가 획득된다', () => {
  const state = createInitialState();
  const enemy = { regionId: 'r0', index: 0 };
  // 호출 순서: 법보 → 단약 → 공법 1단 판정 → 풀 선택 → 공법 2~24단 판정 → 법술 1단 판정 → 풀 선택 → 법술 2~12단 판정
  const randoms = [
    0.5, 0.5,      // 법보 · 단약 미드랍
    0.00009, 0.5,  // 공법 1단 드랍 · 풀 선택
    ...Array.from({ length: 23 }, () => 0.5), // 공법 2~24단 미드랍
    0.00019, 0.5,  // 법술 1단 드랍 · 풀 선택
    ...Array.from({ length: 11 }, () => 0.5), // 법술 2~12단 미드랍
  ];
  let i = 0;
  const origRandom = Math.random;
  Math.random = () => randoms[Math.min(i++, randoms.length - 1)];
  let dropped = [];
  try {
    const rewards = grantKillRewards(state, enemy, {});
    assert.equal(rewards.tech.length, 2);
    dropped = rewards.tech;
  } finally {
    Math.random = origRandom;
  }
  // 드랍된 기술은 보유(장착 또는 보관함) 상태가 된다.
  for (const entry of dropped) {
    assert.equal(entry.level, 1);
    assert.equal(hasTechInstance(state, entry.kind, entry.id), true);
  }
});

test('몬스터 처치 드랍 — 2단 판정에 걸리면 고단수 기술서로 획득된다', () => {
  const state = createInitialState();
  const enemy = { regionId: 'r0', index: 0 };
  // 공법 1단 미드랍(0.5) → 공법 2단 히트(0.000009 < 0.00001) → 풀 선택 → 나머지 단·법술 미드랍
  const randoms = [
    0.5, 0.5,      // 법보 · 단약 미드랍
    0.5,           // 공법 1단 미드랍
    0.000009, 0.5, // 공법 2단 드랍 · 풀 선택
    ...Array.from({ length: 22 }, () => 0.5), // 공법 3~24단 미드랍
    ...Array.from({ length: 12 }, () => 0.5), // 법술 1~12단 미드랍
  ];
  let i = 0;
  const origRandom = Math.random;
  Math.random = () => randoms[Math.min(i++, randoms.length - 1)];
  try {
    const rewards = grantKillRewards(state, enemy, {});
    assert.equal(rewards.tech.length, 1);
    const entry = rewards.tech[0];
    assert.equal(entry.kind, 'gongfa');
    assert.equal(entry.level, 2);
    assert.equal(entry.label, '공법서 2단');
    // 미보유 기술이므로 2단 인스턴스로 보관함에 들어온다
    const inst = state.inventory.find((it) => it.type === 'gongfa' && it.techId === entry.id);
    assert.ok(inst);
    assert.equal(inst.level, 2);
  } finally {
    Math.random = origRandom;
  }
});

test('기술서 상점 — 같은 날에는 같은 (기술·단) 목록이 걸리고, 구매 시 재고가 줄어든다', () => {
  const state = createInitialState();
  const a = techShopSelection(state);
  const b = techShopSelection(state);
  assert.deepEqual(a.gongfa.map((e) => e.tech.id), b.gongfa.map((e) => e.tech.id));
  assert.deepEqual(a.gongfa.map((e) => e.level), b.gongfa.map((e) => e.level));
  assert.ok(a.gongfa.length > 0 && a.gongfa.length <= 3);
  assert.ok(a.spell.length > 0 && a.spell.length <= 3);

  // 슬롯 단은 각 기술 최대 단의 절반수준까지만 걸린다 (24단 공법 → 12단, 12단 법술 → 6단).
  for (const entry of a.gongfa) {
    assert.ok(entry.level >= 1 && entry.level <= Math.floor(entry.tech.maxLevel / 2),
      `${entry.tech.name} 슬롯 단 ${entry.level} — 상한 ${Math.floor(entry.tech.maxLevel / 2)}`);
  }
  for (const entry of a.spell) {
    assert.ok(entry.level >= 1 && entry.level <= 6, `법술 슬롯 단 ${entry.level} — 상한 6`);
  }

  // 시작 경지(연기 1성)에서 해금된 법술은 화염구뿐 — 슬롯 단은 결정적 난수로 정해진다.
  const entry = a.spell[0];
  assert.equal(entry.tech.id, 'yeomgu');
  const info = techShopInfo(state, 'spell', entry.tech.id, entry.level);
  const stones = state.player.stones;
  state.player.stones = 1e12;
  const res = buyTechItem(state, 'spell', entry.tech.id, entry.level);
  assert.equal(res.ok, true);
  assert.equal(res.level, entry.level);
  assert.equal(techShopInfo(state, 'spell', entry.tech.id, entry.level).stock, info.stock - 1);
  assert.equal(hasTechInstance(state, 'spell', 'yeomgu'), true);
  state.player.stones = stones;
});

test('상점 가격 — 1단 1500부터 시작해 단말 ×(1/희귀도)로 비싸진다', () => {
  const state = createInitialState();
  const tech = GONGFA.find((g) => g.id === 'yuyun');
  const lv1 = techItemPrice(state, 'gongfa', tech, 1);
  const lv2 = techItemPrice(state, 'gongfa', tech, 2);
  const lv3 = techItemPrice(state, 'gongfa', tech, 3);
  assert.equal(lv1, 1500);
  assert.equal(lv2, 3000);
  assert.equal(lv3, 6000);
  // 법술서도 같은 기준가를 쓴다
  const spell = SPELLS.find((s) => s.id === 'yeomgu');
  assert.equal(techItemPrice(state, 'spell', spell, 1), 1500);
});

test('목록에 없는 단 구매는 거절된다', () => {
  const state = createInitialState();
  const res = buyTechItem(state, 'spell', 'yeomgu', 5);
  assert.equal(res.ok, false);
});

test('기술서 이미지·판매가 경로 — 단이 오를수록 판매가가 오른다', () => {
  const lv1 = makeTechItem('gongfa', 'cheongun', 1, 0);
  const lv3 = makeTechItem('gongfa', 'cheongun', 3, 0);
  assert.equal(itemImageFile(lv1), 'img/technique/gongfa_cheongun.webp');
  assert.ok(itemSellPrice(lv3) > itemSellPrice(lv1));
});
