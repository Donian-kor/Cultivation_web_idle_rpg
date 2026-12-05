// 기술서(공법서·법술서) 시스템 스모크 테스트 — 임시 검증용
import test from 'node:test';
import assert from 'node:assert/strict';

import { createInitialState } from '../js/core/state.js';
import { GONGFA, SPELLS, TECH_ITEM_BASE, techUpgradeNeed, TECH_ITEM_DROP_RATE } from '../js/data/techniques.js';
import { itemImageFile, itemSellPrice } from '../js/data/items.js';
import {
  addItem,
  addTechItem,
  countTechItems,
  learnTechWithItems,
  grantKillRewards,
  techShopSelection,
  techShopInfo,
  buyTechItem,
} from '../js/systems/economy.js';

test('화염구는 신규 캐릭터에서 1단 습득 + 장착 상태다', () => {
  const state = createInitialState();
  assert.equal(state.player.spells.levels.yeomgu, 1);
  assert.deepEqual(state.player.spells.equipped, ['yeomgu']);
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

test('기술서 습득 → 1단, 승급은 필요 개수만큼 소모', () => {
  const state = createInitialState();
  const g = GONGFA.find((x) => x.id === 'yuyun'); // 미보유 공법
  addTechItem(state, 'gongfa', g.id, 100, 1);
  assert.equal(countTechItems(state, 'gongfa', g.id), 1);
  assert.equal(state.player.gongfa.levels[g.id], 0);

  const res1 = learnTechWithItems(state, 'gongfa', g.id);
  assert.equal(res1.ok, true);
  assert.equal(state.player.gongfa.levels[g.id], 1);
  assert.equal(countTechItems(state, 'gongfa', g.id), 0);

  // 2단 승급 — 10개 필요
  addTechItem(state, 'gongfa', g.id, 100, 9);
  const fail = learnTechWithItems(state, 'gongfa', g.id);
  assert.equal(fail.ok, false); // 9개로는 부족
  addTechItem(state, 'gongfa', g.id, 100, 1);
  const res2 = learnTechWithItems(state, 'gongfa', g.id);
  assert.equal(res2.ok, true);
  assert.equal(state.player.gongfa.levels[g.id], 2);
  assert.equal(countTechItems(state, 'gongfa', g.id), 0);
});

test('법술서 습득 시 빈 슬롯이 있으면 자동 장착된다', () => {
  const state = createInitialState();
  const s = SPELLS.find((x) => x.id === 'cheongpung');
  addTechItem(state, 'spell', s.id, 150, 1);
  const res = learnTechWithItems(state, 'spell', s.id);
  assert.equal(res.ok, true);
  assert.equal(state.player.spells.levels[s.id], 1);
  assert.ok(state.player.spells.equipped.includes(s.id));
});

test('몬스터 처치 드랍 — 강제 판정으로 공법서·법술서가 보관함에 쌓인다', () => {
  const state = createInitialState();
  const enemy = { regionId: 'r0', index: 0 };
  // Math.random 호출 순서: 법보 판정 → 단약 판정 → 공법서 판정 → 공법서 선택 → 법술서 판정 → 법술서 선택 → 재료 드랍…
  const randoms = [0.5, 0.5, 0.00009, 0.5, 0.00019, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5];
  let i = 0;
  const origRandom = Math.random;
  Math.random = () => randoms[Math.min(i++, randoms.length - 1)];
  try {
    const rewards = grantKillRewards(state, enemy, {});
    assert.equal(rewards.tech.length, 2);
    const techItems = state.inventory.filter((it) => it.type === 'gongfa' || it.type === 'spell');
    assert.equal(techItems.length, 2);
    // 미보유 종목 중에서 나왔는지 — 드랍은 아이템으로만 쌓이고 즉시 습득되지 않는다.
    for (const it of techItems) {
      const lv = it.type === 'gongfa'
        ? (state.player.gongfa.levels[it.techId] || 0)
        : (state.player.spells.levels[it.techId] || 0);
      assert.equal(lv, 0, '드랍 직후 습득되면 안 되고 아이템 상태로 있어야 한다');
    }
  } finally {
    Math.random = origRandom;
  }
});

test('같은 기술서는 보관함 한 칸에 포개진다', () => {
  const state = createInitialState();
  addTechItem(state, 'spell', 'yeomgu', 150, 1);
  addTechItem(state, 'spell', 'yeomgu', 150, 1);
  const stacks = state.inventory.filter((it) => it.type === 'spell' && it.techId === 'yeomgu');
  assert.equal(stacks.length, 1);
  assert.equal(stacks[0].qty, 2);
});

test('법보 도감 — 법보 획득이 codex.artifacts에 기록된다', () => {
  const state = createInitialState();
  assert.deepEqual(state.codex.artifacts, {});
  addItem(state, { uid: 'x1', type: 'artifact', slot: 'weapon', rarity: 1, tier: 1, level: 1, name: '청강검', hanja: '靑鋼劍', stats: { atk: 5 }, enhance: 0 });
  assert.equal(state.codex.artifacts['weapon:靑鋼劍'], 1);
});

test('기술서 상점 — 같은 날에는 같은 목록이 걸리고, 구매 시 재고가 줄어든다', () => {
  const state = createInitialState();
  const a = techShopSelection(state);
  const b = techShopSelection(state);
  assert.deepEqual(a.gongfa.map((g) => g.id), b.gongfa.map((g) => g.id));
  assert.deepEqual(a.spell.map((s) => s.id), b.spell.map((s) => s.id));
  assert.ok(a.gongfa.length > 0 && a.gongfa.length <= 3);
  assert.ok(a.spell.length > 0 && a.spell.length <= 3);
  const target = a.spell[0];
  const info = techShopInfo(state, 'spell', target.id);
  const stones = state.player.stones;
  state.player.stones = 1_000_000;
  const res = buyTechItem(state, 'spell', target.id);
  assert.equal(res.ok, true);
  assert.equal(countTechItems(state, 'spell', target.id), 1);
  assert.equal(techShopInfo(state, 'spell', target.id).stock, info.stock - 1);
  state.player.stones = stones;
});

test('기술서 이미지·판매가 경로', () => {
  const item = { type: 'gongfa', techId: 'cheongun', price: 100, qty: 1 };
  assert.equal(itemImageFile(item), 'img/technique/gongfa_cheongun.png');
  assert.equal(itemSellPrice(item), 25);
});
