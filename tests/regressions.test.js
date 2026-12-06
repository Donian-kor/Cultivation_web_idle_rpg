import assert from 'node:assert/strict';
import test from 'node:test';
import { createInitialState, computeStats, spiritNeed, spiritNeedFor, breakthroughStoneCost } from '../js/core/state.js';
import { importSave, isImportFileSizeAllowed, MAX_IMPORT_FILE_SIZE_BYTES } from '../js/core/save.js';
import { initLog } from '../js/core/log.js';
import { MAX_STAR, REINCARNATE_REALM } from '../js/data/realms.js';
import { REGIONS, monsterStarOf } from '../js/data/regions.js';
import { challengeBoss, enemyStatsForRegion, getCombatState, updateCombat } from '../js/systems/combat.js';
import { resolveEvent, eventStoneReward } from '../js/systems/events.js';
import { cultivateClick, doBreakthrough, reincarnate, buyCelestGate } from '../js/systems/progression.js';
import { buildStrikeSchedule, getCloudStopY, getLightningStartY } from '../js/tribulation-fx.js';
import { breakthroughRequirement } from '../js/systems/alchemy.js';
import { equippedSpells, SPELL_EQUIP_MAX } from '../js/data/techniques.js';
import { SPELLS, GONGFA } from '../js/data/techniques.js';
import { ELEMENTS } from '../js/data/realms.js';

test('tribulation cloud stop height uses its image aspect ratio at each viewport', () => {
  const cloudHeight = (width, height) => Math.min(height * 0.48, width * 362 / 2172);
  for (const [width, height] of [[1920, 1080], [390, 844]]) {
    const stopY = getCloudStopY(width, height);
    const lightningY = getLightningStartY(width, height);
    assert.ok(Math.abs(stopY - cloudHeight(width, height) * 0.68) < 0.001);
    assert.ok(Math.abs(lightningY - cloudHeight(width, height) * 0.42) < 0.001);
    assert.ok(lightningY < stopY);
  }
  assert.equal(getCloudStopY(1920, 1080, 0, 0), getCloudStopY(1920, 1080));
});

test('save import size limit accepts up to two MiB and rejects larger/invalid sizes', () => {
  assert.equal(isImportFileSizeAllowed(0), true);
  assert.equal(isImportFileSizeAllowed(MAX_IMPORT_FILE_SIZE_BYTES), true);
  assert.equal(isImportFileSizeAllowed(MAX_IMPORT_FILE_SIZE_BYTES + 1), false);
  assert.equal(isImportFileSizeAllowed(-1), false);
  assert.equal(isImportFileSizeAllowed(Number.POSITIVE_INFINITY), false);
});

test('importSave sanitizes untrusted strings and values while preserving zero qi', () => {
  const raw = createInitialState();
  raw.player.name = '<svg onload=1>';
  raw.player.realm = 'invalid';
  raw.player.qi = 0;
  raw.player.buffs.atkUntil = 'invalid';
  raw.player.inheritances = [{ kind: 'equipment', slot: '__proto__' }];
  raw.settings.fireColor = 'red" onfocus=1';
  raw.progress.kills = 'invalid';
  raw.progress.regionKills = { r0: 'invalid', attacker: 999 };
  raw.stats.totalSpirit = 'not-a-number';
  raw.characters = [{ name: '<img src=x>', avatar: 'javascript:alert(1)' }];
  raw.inventory = [
    { type: 'artifact', slot: 'weapon', rarity: 99, tier: 999, stats: null },
    { type: 'unknown' },
  ];

  const safe = importSave(JSON.stringify(raw));

  assert.ok(!safe.player.name.includes('<'));
  assert.equal(safe.player.realm, 0);
  assert.equal(safe.player.qi, 0);
  assert.equal(safe.player.buffs.atkUntil, 0);
  assert.deepEqual(safe.player.inheritances, []);
  assert.equal(safe.settings.fireColor, '#ff8c1a');
  assert.equal(safe.progress.kills, 0);
  assert.deepEqual(safe.progress.regionKills.r0, 0);
  assert.ok(!Object.hasOwn(safe.progress.regionKills, 'attacker'));
  assert.equal(safe.stats.totalSpirit, 0);
  assert.ok(!safe.characters[0].name.includes('<'));
  assert.equal(safe.characters[0].avatar, 'male');
  assert.equal(safe.inventory.length, 1);
  assert.equal(safe.inventory[0].rarity, 4);
  assert.deepEqual(safe.inventory[0].stats, {});
});

test('reincarnation resets equipment and restores only the selected item', () => {
  const state = createInitialState();
  initLog(state);
  state.player.realm = REINCARNATE_REALM;
  state.player.star = MAX_STAR;
  state.stats.bossKills = 1;
  const inherited = { type: 'artifact', slot: 'weapon', stats: { atk: 100 } };
  state.equipment.weapon = inherited;
  state.equipment.armor = { type: 'artifact', slot: 'armor', stats: { def: 20 } };
  state.player.equipment = { weapon: null };
  state.player.inheritances = [{ kind: 'equipment', slot: 'weapon' }];
  // 도행 패시브는 환생 후에도 유지되어야 한다 (영구 · 환생 후에도 유지)
  state.player.passives.spirit = 3;

  const result = reincarnate(state);

  assert.equal(result.ok, true);
  assert.equal(state.equipment.weapon, inherited);
  assert.equal(state.equipment.armor, null);
  assert.equal('equipment' in state.player, false);
  assert.equal(state.player.passives.spirit, 3);
  assert.deepEqual(state.player.inheritances, []);
});

test('spirit requirement includes reincarnations and cultivate advances sect mission', () => {
  const state = createInitialState();
  initLog(state);
  state.player.realm = 2;
  state.player.star = 4;
  state.player.reincarnations = 3;
  assert.equal(spiritNeedFor(state), spiritNeed(2, 4, 3));

  state.sect.id = 'test';
  state.sect.missions = [{ id: 'm1', type: 'cultivate', progress: 0, need: 1, claimed: false }];
  state.progress.cultivateCooldownUntil = 0;

  assert.equal(cultivateClick(state).ok, true);
  assert.equal(state.sect.missions[0].progress, 1);
});

test('curse reduces the player attack damage by fifteen percent', () => {
  const state = createInitialState();
  state.player.hp = computeStats(state).maxHp;
  state.player.spells.equipped = []; // 법술 없이 순수 공격만 쓰도록 한다

  const combat = getCombatState();
  Object.assign(combat, {
    enemy: { name: '수련용 허수아비', def: 0, element: '화', spd: 0 },
    enemyHp: 100000,
    enemyMaxHp: 100000,
    boss: true,
    elite: false,
    playerTimer: 1,
    enemyTimer: 0,
    spellTimer: 100,
    reviveAt: 0,
    trait: '저주',
    dots: [],
    feed: [],
    buffs: { def: 0, defUntil: 0, spd: 0, spdUntil: 0 },
  });
  const random = Math.random;
  const randomValues = [0.99, 0.5];
  Math.random = () => randomValues.shift() ?? 0.5;
  try {
    updateCombat(state, 0);
  } finally {
    Math.random = random;
  }

  const expectedDamage = Math.max(1, Math.round(computeStats(state).atk * 0.85));
  assert.equal(combat.enemyHp, 100000 - expectedDamage);
});

test('boss kill advances both kill and boss sect missions', () => {
  const state = createInitialState();
  initLog(state);
  state.player.hp = computeStats(state).maxHp;
  state.sect.id = 'test';
  state.sect.missions = [
    { id: 'kills', type: 'kills', progress: 0, need: 1, claimed: false },
    { id: 'boss', type: 'boss', progress: 0, need: 1, claimed: false },
  ];
  state.player.spells.equipped = [];

  challengeBoss(state);
  const combat = getCombatState();
  combat.enemyHp = 1;
  combat.playerTimer = 1;
  combat.spellTimer = 100;
  const random = Math.random;
  const randomValues = [0.99, 0.5];
  Math.random = () => randomValues.shift() ?? 0.5;
  try {
    updateCombat(state, 0);
  } finally {
    Math.random = random;
  }

  assert.equal(state.sect.missions[0].progress, 1);
  assert.equal(state.sect.missions[1].progress, 1);
});

test('celest gate blocks breakthrough to advanced realms until the gate is bought', () => {
  const state = createInitialState();
  initLog(state);
  state.player.realm = REINCARNATE_REALM; // 대승
  state.player.star = MAX_STAR;
  state.player.spirit = spiritNeed(7, 12, 0) + 1;
  state.player.stones = breakthroughStoneCost(7) + 1;
  const need = breakthroughRequirement(7);
  state.alchemy.pills[need.pill] = need.qty;
  state.progress.tribulationFailStreak = 5; // (5연속 100% 확정은 제거됨 — 실패당 +1%p)

  // 진선의 문 미보유 → 비승(진선 진입) 차단
  const blocked = doBreakthrough(state);
  assert.equal(blocked.ok, false);
  assert.equal(blocked.celestGate, true);
  assert.ok(blocked.msg.includes('닫혀 있다'));
  assert.equal(state.player.realm, REINCARNATE_REALM);

  // 진선의 문 구매(기억 조각 1,000) → 통과
  state.stats.fragments = 1000;
  state.progress.lifeStartCleared = 0;
  const res = buyCelestGate(state, 'jinsun');
  assert.equal(res.ok, true);
  // 성공 확정(roll 0) — 5연속 100% 제거로 확률이 40%+5%p가 되었으므로.
  const random = Math.random;
  Math.random = () => 0;
  let allowed;
  try {
    allowed = doBreakthrough(state);
  } finally {
    Math.random = random;
  }
  assert.equal(allowed.ok, true);
  assert.equal(state.player.realm, 8); // 진선 — 비승
});

test('tribulation first bolt starts before cloud descent finishes and waves accelerate', () => {
  const duration = 8000;
  const cloudDuration = duration * 0.22;
  const schedule = buildStrikeSchedule(duration, [1, 1, 2, 3, 4, 5, 6, 8]);
  const gaps = schedule.slice(1).map((wave, index) => wave.t - schedule[index].t);

  assert.ok(schedule[0].t < cloudDuration);
  assert.ok(gaps.every((gap, index) => index === 0 || gap < gaps[index - 1]));
  assert.equal(schedule[0].progress, 0);
  assert.equal(schedule.at(-1).progress, 1);
});

test('forced reincarnation does not consume the daily reincarnation count', () => {
  const state = createInitialState();
  initLog(state);
  state.player.realm = REINCARNATE_REALM;
  state.player.star = MAX_STAR;
  state.player.age = state.player.lifespanMax;
  state.player.reincarnationDaily = { date: '2026-01-01', count: 0 };
  state.events.pending = { id: 'old_cave', since: Date.now() };

  const result = reincarnate(state, true);

  assert.equal(result.ok, true);
  assert.equal(state.player.reincarnationDaily.count, 0);
  assert.equal(state.events.pending, null, '진행 중인 기연은 다음 생으로 넘어가지 않아야 한다');
});

test('save keeps the full daily reincarnation count and drops malformed event/offline state', () => {
  const raw = createInitialState();
  raw.player.reincarnationDaily = { date: '2026-01-01', count: 12 };
  raw.events.pending = { id: 'not-a-real-event', since: Date.now() };
  raw.flags.offlineReport = { ms: 'broken', gain: 1, rate: 1, lifeDrained: 'boom' };

  const safe = importSave(JSON.stringify(raw));

  assert.equal(safe.player.reincarnationDaily.count, 12);
  assert.equal(safe.events.pending, null);
  assert.equal(safe.flags.offlineReport, null);
});

test('monster star comes from its region position (1→12) and stats grow with it', () => {
  const first = REGIONS[0];
  assert.equal(monsterStarOf(first, first.monsters[0]), 1);
  assert.equal(monsterStarOf(first, first.monsters[2]), 3);
  assert.equal(monsterStarOf(first, first.boss), 4);

  const second = REGIONS[1];
  assert.equal(monsterStarOf(second, second.monsters[0]), 5);

  const third = REGIONS[2];
  assert.equal(monsterStarOf(third, third.monsters[2]), 11);
  assert.equal(monsterStarOf(third, third.boss), 12);

  const low = enemyStatsForRegion(first.monsters[0], first, {});
  const high = enemyStatsForRegion(third.boss, third, { boss: true });
  assert.ok(high.maxHp > low.maxHp, '소경계가 높을수록 생명이 커야 한다');
  assert.ok(high.atk > low.atk, '소경계가 높을수록 공격이 커야 한다');

  // 같은 몬스터·같은 인자면 도감과 전투 계산이 동일하다 (환생 배수 포함)
  const combatStats = enemyStatsForRegion(first.monsters[1], first, { reincarnations: 3 });
  const codexStats = enemyStatsForRegion(first.monsters[1], first, { boss: false, reincarnations: 3 });
  assert.deepEqual(codexStats, combatStats);
});

test('event stone rewards scale to the current realm instead of paying the fixed maximum', () => {
  const highEvent = { minRealm: 12 };
  assert.equal(eventStoneReward(highEvent, 80000, 12), 80000);
  assert.ok(eventStoneReward(highEvent, 80000, 0) <= 2, '연기 경지에서는 8만 영석이 그대로 나오면 안 된다');
  assert.equal(eventStoneReward({ minRealm: 0 }, 160, 0), 160);

  // 실제 해결 경로에서도 고경지 기연이 저경지에서 최대치를 주지 않는다
  const low = createInitialState();
  initLog(low);
  low.events.pending = { id: 'dao_origin', since: Date.now() };
  const before = low.player.stones;
  assert.equal(resolveEvent(low, 1).ok, true); // '이름을 끝까지 쥔다' → 원래 영석 80,000
  assert.ok(low.player.stones - before <= 2);

  const high = createInitialState();
  initLog(high);
  high.player.realm = 12;
  high.events.pending = { id: 'dao_origin', since: Date.now() };
  const highBefore = high.player.stones;
  assert.equal(resolveEvent(high, 1).ok, true);
  assert.equal(high.player.stones - highBefore, 80000);
});

test('오행 확장 — 법술 25종·공법 25종이 유효한 데이터로 로드된다', () => {
  assert.equal(SPELLS.length, 25);
  assert.equal(GONGFA.length, 25);

  for (const el of Object.keys(ELEMENTS)) {
    assert.equal(SPELLS.filter((s) => s.element === el).length, 5, el + ' 법술 5종');
    assert.equal(GONGFA.filter((g) => g.element === el).length, 5, el + ' 공법 5종');
  }
  for (const s of SPELLS) {
    assert.ok(['strike', 'multi', 'heal', 'buff', 'dot'].includes(s.type), s.id + ' 유형');
    assert.ok(s.qi > 0 && s.cd > 0, s.id + ' 기·쿨타임');
  }
  const stats = new Set(['spiritRate', 'maxHp', 'def', 'spd', 'elementDmg', 'atk', 'crit', 'stoneGain']);
  for (const g of GONGFA) {
    assert.ok(stats.has(g.stat), g.id + ' 스탯');
    assert.ok(g.per > 0 && g.maxLevel > 0, g.id + ' 수치');
  }
});

test('지속 회복 법술(만목회춘)은 regen 수치를 가지고 둔화는 지속시간을 존중한다', () => {
  const hoechun = SPELLS.find((s) => s.id === 'hoechun');
  assert.ok(hoechun && hoechun.regen > 0 && hoechun.duration === 8);

  const bingbaek = SPELLS.find((s) => s.id === 'bingbaek');
  assert.ok(bingbaek && bingbaek.slow > 0 && bingbaek.slowDur === 4);

  const binggyeol = SPELLS.find((s) => s.id === 'binggyeol');
  assert.ok(binggyeol && binggyeol.slow > 0 && !binggyeol.slowDur);
});

test('법술 장착 슬롯은 상한 6개로 제한되고 유효한 기술서만 남는다', () => {
  const raw = createInitialState();
  const item = (uid, techId) => ({ uid, type: 'spell', techId, level: 1, progress: 0 });
  raw.player.spells.equipped = [
    item('a', 'yeomgu'), item('a', 'yeomgu'), item('b', 'not-a-spell'),
    item('c', 'binggyeol'), item('d', 'geumgang'), item('e', 'nakseok'),
    item('f', 'noejeon'), item('g', 'chiyu'), item('h', 'pokyeol'),
  ];

  const safe = importSave(JSON.stringify(raw));

  assert.ok(safe.player.spells.equipped.length <= SPELL_EQUIP_MAX);
  assert.ok(safe.player.spells.equipped.every((it) => it.type === 'spell' && it.techId !== 'not-a-spell'));
  assert.ok(safe.player.spells.equipped.every((it, i, list) => list.findIndex((x) => x.uid === it.uid) === i));
});

test('구버전 세이브(단 맵 + 문자열 장착)는 기술서 아이템으로 변환된다', () => {
  const raw = createInitialState();
  raw.player.gongfa.levels = { cheongun: 3, yuyun: 2, yeonwon: 0 };
  raw.player.gongfa.main = 'yuyun';
  raw.player.spells.levels = {
    yeomgu: 1, cheongpung: 1, binggyeol: 1, geumgang: 1, nakseok: 1, noejeon: 1,
    chiyu: 1, pokyeol: 1, yusu: 0, mangeom: 0, taeeul: 0, muyeong: 0,
  };
  raw.player.spells.equipped = ['yeomgu', 'cheongpung', 'binggyeol', 'geumgang', 'nakseok', 'noejeon'];
  delete raw.player.gongfa.equipped;

  const safe = importSave(JSON.stringify(raw));

  // 공법 — 주공법(yuyun 2단)이 장착되고 나머지는 보관함으로 옮겨진다.
  assert.equal(safe.player.gongfa.equipped?.techId, 'yuyun');
  assert.equal(safe.player.gongfa.equipped?.level, 2);
  const gongfaInInv = safe.inventory.filter((it) => it.type === 'gongfa');
  assert.deepEqual(gongfaInInv.map((it) => it.techId).sort(), ['cheongun']);

  // 법술 — 문자열 장착 목록 순서대로 상한(5개)까지 인스턴스가 되고, 넘는 것은 보관함으로.
  assert.equal(safe.player.spells.equipped.length, SPELL_EQUIP_MAX);
  assert.deepEqual(safe.player.spells.equipped.map((it) => it.techId),
    ['yeomgu', 'cheongpung', 'binggyeol', 'geumgang', 'nakseok']);
  const spellsInInv = safe.inventory.filter((it) => it.type === 'spell');
  assert.deepEqual(spellsInInv.map((it) => it.techId).sort(), ['chiyu', 'noejeon', 'pokyeol']);
});

test('사용자가 비운 장착 목록은 저장 후에도 유지된다', () => {
  const raw = createInitialState();
  raw.player.spells.levels = { yeomgu: 1 };
  raw.player.spells.equipped = [];

  const safe = importSave(JSON.stringify(raw));

  assert.deepEqual(safe.player.spells.equipped, []);
  assert.ok(safe.inventory.some((it) => it.type === 'spell' && it.techId === 'yeomgu'));
});

test('equippedSpells는 장착한 기술서 아이템만 정의와 단으로 돌려준다', () => {
  const state = createInitialState();
  state.player.spells.equipped = [
    { uid: 'x1', type: 'spell', techId: 'yeomgu', level: 3, progress: 0 },
    { uid: 'x2', type: 'spell', techId: 'binggyeol', level: 1, progress: 0 },
  ];

  assert.deepEqual(equippedSpells(state).map((e) => e.spell.id), ['yeomgu', 'binggyeol']);
  assert.deepEqual(equippedSpells(state).map((e) => e.level), [3, 1]);
});

test('기술서 단은 상한으로, 승급 진행은 필요 개수 이하로 고정된다', () => {
  const raw = createInitialState();
  raw.inventory = [
    { uid: 't1', type: 'spell', techId: 'yeomgu', level: 999, progress: 999 },
  ];

  const safe = importSave(JSON.stringify(raw));

  assert.equal(safe.inventory[0].level, 12);
  // 12단은 완성 — 진행은 0으로 정리된다.
  assert.equal(safe.inventory[0].progress, 0);
});