// 기술서(공법서·법술서) 장비형 아이템 시스템 스모크 테스트 — 임시 검증용
import test from 'node:test';
import assert from 'node:assert/strict';

import { createInitialState, computeStats } from '../js/core/state.js';
import { GONGFA, SPELLS, TECH_ITEM_BASE, techUpgradeNeed, TECH_ITEM_DROP_RATE, equippedSpells, hasTechInstance, techInstances } from '../js/data/techniques.js';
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
} from '../js/systems/economy.js';

test('화염구는 신규 캐릭터에서 1단 기술서가 장착된 상태로 시작한다', () => {
  const state = createInitialState();
  const eq = state.player.spells.equipped;
  assert.equal(eq.length, 1);
  assert.equal(eq[0].techId, 'yeomgu');
  assert.equal(eq[0].level, 1);
  // 주공법도 청운심법 1단이 장착된다
  assert.equal(state.player.gongfa.equipped?.techId, 'cheongun');
});

test('승급 필요 개수 — 1→2단 10개, 2→3단 30개 (×3)', () => {
  assert.equal(TECH_ITEM_BASE, 10);
  assert.equal(techUpgradeNeed(1), 10);
  assert.equal(techUpgradeNeed(2), 30);
  assert.equal(techUpgradeNeed(3), 90);
});

test('드랍율 상수 — 공법 0.01% · 법술 0.02%', () => {
  assert.equal(TECH_ITEM_DROP_RATE.gongfa, 0.0001);
  assert.equal(TECH_ITEM_DROP_RATE.spell, 0.0002);
});

test('획득 — 장착 중인 같은 기술·같은 단에 승급 진행이 쌓이고, 가득 차면 자동 승급한다', () => {
  const state = createInitialState();
  const eq = state.player.spells.equipped[0]; // 화염구 1단 장착 중

  const first = acquireTechItem(state, 'spell', 'yeomgu');
  assert.equal(first.ok, true);
  assert.equal(first.merged, true);
  assert.equal(eq.progress, 1); // 승급 갯수 1 추가 — 남은 승급 갯수 9
  assert.equal(eq.level, 1);

  // 9개를 더 획득하면 진행 10/10 — 2단으로 자동 승급
  for (let i = 0; i < 8; i += 1) acquireTechItem(state, 'spell', 'yeomgu');
  const tenth = acquireTechItem(state, 'spell', 'yeomgu');
  assert.equal(tenth.leveledUp, true);
  assert.equal(eq.level, 2);
  assert.equal(eq.progress, 0);
});

test('획득 — 단이 다르면 별도 아이템으로 존재한다', () => {
  const state = createInitialState();
  const eq = state.player.spells.equipped[0];
  eq.level = 2; // 장착 중 화염구 2단

  const res = acquireTechItem(state, 'spell', 'yeomgu'); // 1단 획득
  assert.equal(res.created, true);
  // 새 1단 인스턴스는 보관함에 들어가고, 장착 중 2단의 진행은 그대로다.
  const invItem = state.inventory.find((it) => it.type === 'spell' && it.techId === 'yeomgu');
  assert.ok(invItem);
  assert.equal(invItem.level, 1);
  assert.equal(invItem.progress, 0);
  assert.equal(eq.progress, 0);
  assert.equal(techInstances(state, 'spell', 'yeomgu').length, 2);
});

test('장착 — 보관함의 공법서를 주공법으로 장착하면 기존 주공법은 보관함으로 돌아간다', () => {
  const state = createInitialState();
  const prev = state.player.gongfa.equipped; // 청운심법 1단 장착 중
  const next = makeTechItem('gongfa', 'yuyun', 1, 0);
  addItem(state, next);

  const res = equipTech(state, next.uid);
  assert.equal(res.ok, true);
  assert.equal(state.player.gongfa.equipped.techId, 'yuyun');
  const back = state.inventory.find((it) => it.uid === prev.uid);
  assert.ok(back, '기존 주공법이 보관함으로 돌아온다');
  assert.ok(!hasTechInstance(state, 'gongfa', 'yuyun') === false);
});

test('해제 — 슬롯의 기술서가 보관함으로 돌아온다', () => {
  const state = createInitialState();
  const eq = state.player.spells.equipped[0]; // 화염구 1단

  const res = unequipTech(state, eq.uid);
  assert.equal(res.ok, true);
  assert.equal(state.player.spells.equipped.length, 0);
  const back = state.inventory.find((it) => it.uid === eq.uid);
  assert.ok(back, '해제한 기술서가 보관함에 보인다');
  assert.equal(back.level, 1);
  // 장착한 법술이 없으면 전투에서 발동하지 않는다
  assert.deepEqual(equippedSpells(state), []);
});

test('판매(삭제) — 기술서를 팔면 해당 공법·법술이 사라진다', () => {
  const state = createInitialState();
  const eq = state.player.spells.equipped[0];
  unequipTech(state, eq.uid); // 보관함으로
  const price = itemSellPrice(eq);
  assert.ok(price > 0);

  const res = sellItem(state, eq.uid);
  assert.equal(res.ok, true);
  assert.equal(hasTechInstance(state, 'spell', 'yeomgu'), false);
  assert.ok(!state.inventory.some((it) => it.uid === eq.uid));
});

test('공법 효과는 장착한 주공법만 적용한다 — 해제하면 스탯에서 사라진다', () => {
  const state = createInitialState();
  const withGongfa = computeStats(state).spiritRate;
  // 장착 해제 — 공법 효과가 사라진다 (기존 비주공법 30% 규칙은 없다)
  const item = state.player.gongfa.equipped;
  state.player.gongfa.equipped = null;
  const without = computeStats(state).spiritRate;
  assert.ok(without < withGongfa);

  // 다시 장착하면 같은 값으로 돌아온다
  state.player.gongfa.equipped = item;
  assert.equal(computeStats(state).spiritRate, withGongfa);
});

test('몬스터 처치 드랍 — 강제 판정으로 기술서가 획득된다(보유분은 승급 진행에 합쳐진다)', () => {
  const state = createInitialState();
  const enemy = { regionId: 'r0', index: 0 };
  // Math.random 호출 순서: 법보 판정 → 단약 판정 → 공법서 판정 → 공법서 선택 → 법술서 판정 → 법술서 선택 → 재료 드랍…
  const randoms = [0.5, 0.5, 0.00009, 0.5, 0.00019, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5];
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
  // 드랍된 기술은 보유(장착 또는 보관함) 상태가 된다 — 이미 보유했던 화염구·청운심법은 진행이 1 늘어난다.
  for (const entry of dropped) {
    assert.equal(hasTechInstance(state, entry.kind, entry.id), true);
  }
  const gongfaEntry = dropped.find((e) => e.kind === 'gongfa');
  const spellEntry = dropped.find((e) => e.kind === 'spell');
  if (gongfaEntry.id === 'cheongun') assert.equal(state.player.gongfa.equipped.progress, 1);
  if (spellEntry.id === 'yeomgu') assert.equal(state.player.spells.equipped[0].progress, 1);
});

test('기술서 상점 — 같은 날에는 같은 목록이 걸리고, 구매 시 재고가 줄어든다', () => {
  const state = createInitialState();
  const a = techShopSelection(state);
  const b = techShopSelection(state);
  assert.deepEqual(a.gongfa.map((g) => g.id), b.gongfa.map((g) => g.id));
  assert.deepEqual(a.spell.map((s) => s.id), b.spell.map((s) => s.id));
  assert.ok(a.gongfa.length > 0 && a.gongfa.length <= 3);
  assert.ok(a.spell.length > 0 && a.spell.length <= 3);
  // 시작 경지(연기 1성)에서 해금된 법술은 화염구뿐이다 — 구매하면 장착 중 화염구 1단의 승급 진행이 오른다.
  const target = a.spell[0];
  assert.equal(target.id, 'yeomgu');
  const info = techShopInfo(state, 'spell', target.id);
  const stones = state.player.stones;
  state.player.stones = 1_000_000;
  const res = buyTechItem(state, 'spell', target.id);
  assert.equal(res.ok, true);
  assert.equal(techShopInfo(state, 'spell', target.id).stock, info.stock - 1);
  assert.equal(state.player.spells.equipped[0].progress, 1);
  state.player.stones = stones;
});

test('기술서 이미지·판매가 경로 — 단이 오를수록 판매가가 오른다', () => {
  const lv1 = makeTechItem('gongfa', 'cheongun', 1, 0);
  const lv3 = makeTechItem('gongfa', 'cheongun', 3, 0);
  assert.equal(itemImageFile(lv1), 'img/technique/gongfa_cheongun.png');
  assert.ok(itemSellPrice(lv3) > itemSellPrice(lv1));
});
