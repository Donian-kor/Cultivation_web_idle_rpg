// 저장 · 불러오기 · 오프라인 정산

import { createInitialState, computeStats, SAVE_VERSION, YEAR_SECONDS, REALM_LIFESPAN } from './state.js';
import { settleAlchemyOffline, MATERIAL_IDS, resolveCraftResult } from '../systems/alchemy.js';
import { REINCARNATE_DAILY_LIMIT } from '../systems/progression.js';
import { eventById } from '../data/events.js';
import { MAX_REALM, MAX_STAR, ELEMENTS, PASSIVES } from '../data/realms.js';
import { GONGFA, SPELLS, SPELL_MAX_LEVEL, SPELL_EQUIP_MAX, techUpgradeNeed } from '../data/techniques.js';
import { PILLS, RARITIES, SLOTS, nextUid } from '../data/items.js';
import { ALL_MONSTERS, REGIONS } from '../data/regions.js';
import { BONDS, SECTS, SECT_RANKS } from '../data/world.js';
import { FACILITIES, REAGENTS } from '../data/cave.js';
import { BALANCE, RECIPES, FURNACE, MATERIALS, NAME_POOL, PILLS as PILL_DATA } from '../data/content.generated.js';

export const SAVE_KEY = 'seonro.save.v3';
export const BACKUP_KEY = 'seonro.save.backup';
export const MAX_IMPORT_FILE_SIZE_BYTES = 2 * 1024 * 1024;
const OFFLINE_CAP_MS = BALANCE.offline.capMs;
const OFFLINE_EFFICIENCY = BALANCE.offline.efficiency;
const SAFE_TEXT_CHARS = { '&': '＆', '<': '‹', '>': '›', '"': '＂', "'": '＇', '`': '｀' };
const ITEM_STAT_KEYS = ['atk', 'def', 'maxHp', 'crit', 'spd', 'spiritRate', 'stoneGain', 'elementDmg'];

export function isImportFileSizeAllowed(size) {
  return Number.isSafeInteger(size) && size >= 0 && size <= MAX_IMPORT_FILE_SIZE_BYTES;
}

function isObject(v) {
  return v && typeof v === 'object' && !Array.isArray(v);
}

function sanitizeStrings(value, depth = 0) {
  if (typeof value === 'string') {
    return value.replace(/[\u0000-\u001f\u007f&<>"'`]/g, (char) => SAFE_TEXT_CHARS[char] || '').slice(0, 5000);
  }
  if (depth >= 32) return null;
  if (Array.isArray(value)) return value.slice(0, 1000).map((item) => sanitizeStrings(item, depth + 1));
  if (!isObject(value)) return value;

  const clean = {};
  for (const [key, child] of Object.entries(value).slice(0, 500)) {
    if (key === '__proto__' || key === 'constructor' || key === 'prototype') continue;
    clean[key] = sanitizeStrings(child, depth + 1);
  }
  return clean;
}

function finiteNumber(value, fallback, min = 0, max = Number.MAX_SAFE_INTEGER) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}

function sanitizeNumberFields(target, defaults) {
  for (const [key, value] of Object.entries(defaults)) {
    if (typeof value === 'number') target[key] = finiteNumber(target[key], value);
  }
  return target;
}

function sanitizeNumberMap(value, keys) {
  const source = isObject(value) ? value : {};
  return Object.fromEntries(keys.map((key) => [key, Math.floor(finiteNumber(source[key], 0, 0, Number.MAX_SAFE_INTEGER))]));
}

function sanitizeKnownTypes(value, defaults) {
  if (typeof defaults === 'number') return finiteNumber(value, defaults);
  if (typeof defaults === 'boolean') return typeof value === 'boolean' ? value : defaults;
  if (Array.isArray(defaults)) return Array.isArray(value) ? value : defaults;
  if (!isObject(defaults)) return value;

  const clean = isObject(value) ? { ...value } : {};
  for (const [key, defaultValue] of Object.entries(defaults)) {
    clean[key] = sanitizeKnownTypes(clean[key], defaultValue);
  }
  return clean;
}

function safeUid(value) {
  return typeof value === 'string' && /^[a-zA-Z0-9_-]{1,80}$/.test(value) ? value : nextUid();
}

function sanitizeItem(item) {
  if (!isObject(item)) return null;
  if (item.type === 'pill' && PILLS[item.pillId]) {
    return {
      uid: safeUid(item.uid),
      type: 'pill',
      pillId: item.pillId,
      qty: Math.floor(finiteNumber(item.qty, 1, 1, 9999)),
    };
  }
  // 기술서(공법서·법술서) — 장비형 아이템 인스턴스. 단·승급 진행을 함께 검증한다.
  if (item.type === 'gongfa' || item.type === 'spell') {
    const list = item.type === 'gongfa' ? GONGFA : SPELLS;
    const tech = list.find((t) => t.id === item.techId);
    if (!tech) return null;
    const maxLevel = item.type === 'gongfa' ? tech.maxLevel : SPELL_MAX_LEVEL;
    const level = Math.floor(finiteNumber(item.level, 1, 1, maxLevel));
    // 승급 진행은 필요 개수 - 1까지(가득 차면 이미 승급했어야 함). 완성 단은 진행이 없다.
    const capProgress = level >= maxLevel ? 0 : techUpgradeNeed(level) - 1;
    return {
      uid: safeUid(item.uid),
      type: item.type,
      techId: item.techId,
      level,
      progress: Math.floor(finiteNumber(item.progress, 0, 0, capProgress)),
    };
  }
  if (item.type !== 'artifact' || !SLOTS.some((slot) => slot.id === item.slot)) return null;

  const stats = {};
  if (isObject(item.stats)) {
    for (const key of ITEM_STAT_KEYS) {
      const value = item.stats[key];
      if (typeof value === 'number' && Number.isFinite(value)) stats[key] = Math.max(0, Math.min(value, 1e9));
    }
  }
  return {
    uid: safeUid(item.uid),
    type: 'artifact',
    slot: item.slot,
    rarity: Math.floor(finiteNumber(item.rarity, 0, 0, RARITIES.length - 1)),
    tier: Math.floor(finiteNumber(item.tier, 1, 1, MAX_REALM + 1)),
    level: Math.floor(finiteNumber(item.level, 1, 1, MAX_REALM + 1)),
    name: typeof item.name === 'string' ? item.name.slice(0, 80) : '이름 없는 법보',
    hanja: typeof item.hanja === 'string' ? item.hanja.slice(0, 40) : '',
    stats,
    enhance: Math.floor(finiteNumber(item.enhance, 0, 0, 10)),
  };
}

function sanitizeState(parsed) {
  const clean = sanitizeStrings(parsed);
  // 수명 시스템 이전 세이브 마이그레이션 — age/lifespanMax 필드가 없던 세이브는 현재 경지의 천수로 채운다. §수명기획서 9
  if (clean.player && clean.player.lifespanMax === undefined) {
    clean.player.age = 0;
    clean.player.lifespanMax = REALM_LIFESPAN[Math.min(REALM_LIFESPAN.length - 1, Math.max(0, Math.floor(clean.player.realm) || 0))];
  }
  // 영력 스케일 1/10 마이그레이션(v3 이하) — 요구량·획득량을 같은 비율로 줄였으므로 보유 영력도 1/10로 맞춘다.
  if (clean && (clean.version || 0) < 4) {
    if (clean.player && typeof clean.player.spirit === 'number') clean.player.spirit /= 10;
    if (clean.stats && typeof clean.stats.totalSpirit === 'number') clean.stats.totalSpirit /= 10;
  }
  // SAVE 4 → 5: 연단 상태 생성 + 기존 재료·단약 이관. 멱등 — 버전이 오른 뒤에는 다시 실행되지 않는다. §연단기획서 9
  if (clean && (clean.version || 0) < 5) {
    const savedAlchemy = isObject(clean.alchemy) ? clean.alchemy : {};
    const materials = isObject(savedAlchemy.materials) ? savedAlchemy.materials : {};
    const pills = isObject(savedAlchemy.pills) ? savedAlchemy.pills : {};
    const reagents = isObject(clean.cave?.reagents) ? clean.cave.reagents : {};
    const legacyReagentPills = { condense: 'eumchuk', purify: 'jeonghwa', perfect: 'yeonggi', yeonmyeong: 'yeonmyeong' };
    for (const [reagentId, pillId] of Object.entries(legacyReagentPills)) {
      const count = Math.floor(finiteNumber(reagents[reagentId], 0));
      if (count > 0) pills[pillId] = Math.floor(finiteNumber(pills[pillId], 0)) + count;
    }
    clean.alchemy = { ...savedAlchemy, materials, pills };
  }
  // 기술서 장비화 마이그레이션 — 구버전(단 맵 + 문자열 장착 목록)을 아이템 인스턴스로 변환한다. 멱등 —
  // 새 형태(levels 없음)의 세이브는 그대로 둔다. 장착 필드가 아예 없던 더 오래된 세이브는
  // 이전 동작(습득한 법술을 상한까지 자동 장착)을 유지하기 위해 배운 법술을 상한까지 장착한다.
  if (clean.player && isObject(clean.player.gongfa) && isObject(clean.player.gongfa.levels) && clean.player.gongfa.equipped === undefined) {
    const levels = clean.player.gongfa.levels;
    const items = [];
    for (const g of GONGFA) {
      const lv = Math.floor(finiteNumber(levels[g.id], 0, 0, g.maxLevel ?? g.max));
      if (lv > 0) items.push({ uid: nextUid(), type: 'gongfa', techId: g.id, level: lv, progress: 0 });
    }
    const mainItem = items.find((it) => it.techId === clean.player.gongfa.main) || null;
    clean.player.gongfa.equipped = mainItem;
    const rest = items.filter((it) => it !== mainItem);
    if (rest.length) clean.inventory = [...(Array.isArray(clean.inventory) ? clean.inventory : []), ...rest];
    delete clean.player.gongfa.levels;
    delete clean.player.gongfa.main;
  }
  if (clean.player && isObject(clean.player.spells) && isObject(clean.player.spells.levels)) {
    const levels = clean.player.spells.levels;
    const byId = {};
    for (const s of SPELLS) {
      const lv = Math.floor(finiteNumber(levels[s.id], 0, 0, SPELL_MAX_LEVEL));
      if (lv > 0) byId[s.id] = { uid: nextUid(), type: 'spell', techId: s.id, level: lv, progress: 0 };
    }
    const equippedItems = [];
    const seen = new Set();
    if (Array.isArray(clean.player.spells.equipped)) {
      // 문자열(또는 아이템) 장착 목록을 순서대로 인스턴스로 바꾼다 — 사용자가 비운 목록도 존중한다.
      for (const entry of clean.player.spells.equipped) {
        const key = typeof entry === 'string' ? entry : entry?.techId;
        if (!key || seen.has(key)) continue;
        const item = byId[key];
        // 상한을 넘는 장착 항목은 보관함으로 보낸다(삭제하지 않는다).
        if (item && equippedItems.length < SPELL_EQUIP_MAX) {
          equippedItems.push(item);
          seen.add(key);
          delete byId[key];
        }
      }
    } else {
      // 장착 필드가 없던 세이브 — 배운 법술을 상한까지 자동 장착(이전 동작 유지).
      for (const s of SPELLS) {
        if (!byId[s.id] || equippedItems.length >= SPELL_EQUIP_MAX) continue;
        equippedItems.push(byId[s.id]);
        seen.add(s.id);
        delete byId[s.id];
      }
    }
    clean.player.spells.equipped = equippedItems;
    const rest = Object.values(byId);
    if (rest.length) clean.inventory = [...(Array.isArray(clean.inventory) ? clean.inventory : []), ...rest];
    delete clean.player.spells.levels;
  }
  const state = mergeDefaults(clean, createInitialState());
  const player = state.player;
  const defaults = createInitialState();

  player.name = typeof player.name === 'string' && player.name ? player.name.slice(0, 12) : '무명';
  player.avatar = player.avatar === 'female' ? 'female' : 'male';
  player.realm = Math.floor(finiteNumber(player.realm, 0, 0, MAX_REALM));
  player.star = Math.floor(finiteNumber(player.star, 1, 1, MAX_STAR));
  // 수명 정합 — 비정상 세이브 방지. lifespanMax가 저장된 경우 그 값을 존중하고, 없거나 비정상이면 현 경지 한도를 쓴다.
  player.age = finiteNumber(player.age, 0, 0, Number.MAX_SAFE_INTEGER);
  player.lifespanMax = finiteNumber(player.lifespanMax, REALM_LIFESPAN[player.realm] || REALM_LIFESPAN[0], 1, Number.MAX_SAFE_INTEGER);
  player.element = Object.hasOwn(ELEMENTS, player.element) ? player.element : '화';
  const slots = SLOTS.map((slot) => slot.id);
  for (const key of ['spirit', 'stones', 'hp', 'dao', 'reincarnations', 'karma']) {
    player[key] = finiteNumber(player[key], defaults.player[key], 0, key === 'karma' ? BALANCE.karma.max : Number.MAX_SAFE_INTEGER);
  }
  player.qi = finiteNumber(player.qi, defaults.player.qi, 0, 100);

  // 기술서 장착 슬롯 — 검증된 기술서 아이템만 슬롯에 남는다. 같은 아이템(uid)이 두 번 장착되지 않게 한다.
  const equippedGongfa = sanitizeItem(player.gongfa.equipped);
  player.gongfa.equipped = equippedGongfa && equippedGongfa.type === 'gongfa' ? equippedGongfa : null;
  player.spells.equipped = (Array.isArray(player.spells.equipped) ? player.spells.equipped : [])
    .map(sanitizeItem)
    .filter((it) => it && it.type === 'spell')
    .filter((it, index, list) => list.findIndex((x) => x.uid === it.uid) === index)
    .slice(0, SPELL_EQUIP_MAX);
  player.passives = Object.fromEntries(PASSIVES.map((item) => [
    item.id,
    Math.floor(finiteNumber(player.passives?.[item.id], 0, 0, item.maxLevel ?? item.max)),
  ]));
  player.buffs = sanitizeNumberFields(player.buffs, defaults.player.buffs);
  const dailyReincarnation = isObject(player.reincarnationDaily) ? player.reincarnationDaily : {};
  player.reincarnationDaily = {
    date: typeof dailyReincarnation.date === 'string' ? dailyReincarnation.date.slice(0, 10) : '',
    // 일일 한도 상수와 같은 상한을 써야 저장/재접속으로 횟수가 깎이지 않는다.
    count: Math.floor(finiteNumber(dailyReincarnation.count, 0, 0, REINCARNATE_DAILY_LIMIT)),
  };
  // 유산 계승 확장 슬롯 — 도행으로 구매한 영구 슬롯 수(0~4). 환생으로 초기화되지 않는다.
  player.legacySlots = Math.floor(finiteNumber(player.legacySlots, 0, 0, 4));
  // 구 계약(단일 inheritance 객체) → 배열(inheritances) 마이그레이션.
  const legacyInheritance = player.inheritance;
  player.inheritances = Array.isArray(player.inheritances)
    ? player.inheritances
    : (isObject(legacyInheritance) ? [legacyInheritance] : []);
  delete player.inheritance;

  state.equipment = Object.fromEntries(slots.map((slot) => {
    const item = sanitizeItem(state.equipment?.[slot]);
    return [slot, item?.slot === slot ? item : null];
  }));
  state.inventory = (Array.isArray(state.inventory) ? state.inventory : []).slice(0, 500).map(sanitizeItem).filter(Boolean);
  // 계승 검증 — 실제 보유(장착 포함)한 것만 계승 대상으로 인정한다. 보관함 검증 뒤에 둔다.
  // 슬롯 상한(기본 1 + 확장 4)을 넘는 목록은 잘라낸다.
  player.inheritances = (Array.isArray(player.inheritances) ? player.inheritances : [])
    .filter((entry) => isObject(entry))
    .filter((entry) => entry.kind === 'equipment'
      ? slots.includes(entry.slot)
      : entry.kind === 'gongfa'
        ? (player.gongfa.equipped?.uid === entry.uid)
          || state.inventory.some((it) => it && it.type === 'gongfa' && it.uid === entry.uid)
        : entry.kind === 'facility'
          ? FACILITIES.some((item) => item.id === entry.id)
          : false)
    .slice(0, 5);
  state.characters = (Array.isArray(state.characters) ? state.characters : []).slice(0, 3).map((character) => {
    if (!isObject(character)) return null;
    return {
      ...character,
      name: typeof character.name === 'string' && character.name ? character.name.slice(0, 12) : '무명',
      avatar: character.avatar === 'female' ? 'female' : 'male',
    };
  });
  state.createdAt = finiteNumber(state.createdAt, defaults.createdAt);
  state.savedAt = finiteNumber(state.savedAt, Date.now());
  state.activeCharacter = Math.floor(finiteNumber(state.activeCharacter, -1, -1, 2));
  state.titleSeen = typeof state.titleSeen === 'boolean' ? state.titleSeen : defaults.titleSeen;
  state.inventoryPagesUnlocked = Math.floor(finiteNumber(state.inventoryPagesUnlocked, 2, 1, 10));

  const regionIds = REGIONS.map((region) => region.id);
  state.progress.region = Math.floor(finiteNumber(state.progress.region, 0, 0, REGIONS.length - 1));
  state.progress.unlocked = Math.floor(finiteNumber(state.progress.unlocked, 1, 1, REGIONS.length));
  sanitizeNumberFields(state.progress, defaults.progress);
  state.progress.regionKills = sanitizeNumberMap(state.progress.regionKills, regionIds);
  const bossKilled = isObject(state.progress.bossKilled) ? state.progress.bossKilled : {};
  state.progress.bossKilled = Object.fromEntries(regionIds.map((id) => [id, bossKilled[id] === true]));

  sanitizeNumberFields(state.stats, defaults.stats);
  state.stats.reincarnationHistory = (Array.isArray(state.stats.reincarnationHistory) ? state.stats.reincarnationHistory : [])
    .slice(-1000)
    .map((value) => finiteNumber(value, 0));
  state.log = (Array.isArray(state.log) ? state.log : []).slice(-80).filter(isObject);
  state.logbook.entries = (Array.isArray(state.logbook.entries) ? state.logbook.entries : []).slice(0, 200).filter(isObject);
  state.graph.points = (Array.isArray(state.graph.points) ? state.graph.points : []).slice(-180).filter(isObject);
  state.events.history = (Array.isArray(state.events.history) ? state.events.history : []).slice(0, 20).filter(isObject);
  // 진행 중인 기연은 실제로 존재하는 사건만 인정한다 — 조작되거나 깨진 id가 기연을 영구히 막지 않게.
  const pendingEvent = isObject(state.events.pending) ? state.events.pending : null;
  state.events.pending = pendingEvent && eventById(pendingEvent.id)
    ? { id: pendingEvent.id, since: finiteNumber(pendingEvent.since, Date.now()) }
    : null;
  state.ruins.history = (Array.isArray(state.ruins.history) ? state.ruins.history : []).slice(0, 8).filter(isObject);
  state.story.seen = (Array.isArray(state.story.seen) ? state.story.seen : []).slice(-500);
  // 오프라인 리포트는 숫자 필드만 인정한다 — 조작된 값이 부팅 중 예외를 만들지 않게.
  state.flags.intro = state.flags.intro === true;
  const offlineReport = state.flags.offlineReport;
  const reportFields = ['ms', 'gain', 'rate', 'lifeDrained'];
  state.flags.offlineReport = isObject(offlineReport)
    && reportFields.every((key) => typeof offlineReport[key] === 'number' && Number.isFinite(offlineReport[key]))
    ? {
      ms: finiteNumber(offlineReport.ms, 0),
      gain: finiteNumber(offlineReport.gain, 0),
      rate: finiteNumber(offlineReport.rate, 0),
      lifeDrained: finiteNumber(offlineReport.lifeDrained, 0),
    }
    : null;

  state.codex.monsters = sanitizeNumberMap(state.codex.monsters, ALL_MONSTERS.map((monster) => monster.id));
  state.codex.regions = sanitizeNumberMap(state.codex.regions, regionIds);
  // 법보 도감 — 부위×한자명(이미지 27종) 기준. 보유 중인 법보·장비를 소급 기록한다(멱등).
  const artifactKeys = [];
  for (const slot of SLOTS) {
    for (const [, hanja] of NAME_POOL[slot.id] || []) artifactKeys.push(`${slot.id}:${hanja}`);
  }
  state.codex.artifacts = sanitizeNumberMap(state.codex.artifacts, artifactKeys);
  for (const item of [
    ...state.inventory.filter((it) => it && it.type === 'artifact'),
    ...Object.values(state.equipment).filter(Boolean),
  ]) {
    const key = `${item.slot}:${item.hanja}`;
    if (artifactKeys.includes(key) && state.codex.artifacts[key] < 1) state.codex.artifacts[key] = 1;
  }
  state.cave.facilities = sanitizeNumberMap(state.cave.facilities, FACILITIES.map((item) => item.id));
  state.cave.reagents = sanitizeNumberMap(state.cave.reagents, REAGENTS.map((item) => item.id));

  // 연단 상태 정규화 — 알 수 없는 ID·음수·NaN은 0으로, 큐 항목은 허용 필드만 보존한다.
  const alchemy = state.alchemy;
  const alchemyDefaults = defaults.alchemy;
  alchemy.materials = sanitizeNumberMap(alchemy.materials, MATERIAL_IDS);
  alchemy.pills = sanitizeNumberMap(alchemy.pills, Object.keys(PILL_DATA));
  const gradeSource = isObject(alchemy.pillGrades) ? alchemy.pillGrades : {};
  alchemy.pillGrades = Object.fromEntries(Object.keys(PILL_DATA).map((pillId) => [
    pillId,
    sanitizeNumberMap(gradeSource[pillId], ['1', '2', '3', '4', '5']),
  ]));
  alchemy.discovered = sanitizeNumberMap(alchemy.discovered, MATERIAL_IDS);
  // Pity 카운터 — 지역 id별 킬 수. §이탈 방지
  alchemy.pity = sanitizeNumberMap(alchemy.pity, regionIds);
  // 보관함 페이지 — 기본 2, 상한 10. 8~10페이지는 결제 연동 전까지 UI에서 숨긴다. §연단 보관함
  alchemy.pagesUnlocked = Math.floor(finiteNumber(alchemy.pagesUnlocked, 2, 1, 10));
  const recipeIds = new Set([...Object.keys(RECIPES.common), ...Object.keys(RECIPES.breakthrough)]);
  alchemy.craftQueue = (Array.isArray(alchemy.craftQueue) ? alchemy.craftQueue : []).slice(0, FURNACE.grades.length).map((job) => {
    if (!isObject(job) || !recipeIds.has(job.recipeId)) return null;
    const clean = {
      id: safeUid(job.id),
      recipeId: job.recipeId,
      pillId: typeof job.pillId === 'string' ? job.pillId.slice(0, 40) : '',
      element: typeof job.element === 'string' ? job.element.slice(0, 10) : '목',
      quantity: Math.floor(finiteNumber(job.quantity, 1, 1, 1000)),
      grade: Math.floor(finiteNumber(job.grade, 1, 1, 5)),
      startedAt: finiteNumber(job.startedAt, Date.now()),
      finishAt: finiteNumber(job.finishAt, Date.now()),
      failureRate: finiteNumber(job.failureRate, FURNACE.baseFailure.common, 0, 1),
      furnaceGrade: Math.floor(finiteNumber(job.furnaceGrade, 1, 1, FURNACE.grades.length)),
      stones: finiteNumber(job.stones, 0),
      qiSpent: finiteNumber(job.qiSpent, 0),
      ready: job.ready === true,
      result: null,
    };
    // 완료 판정 결과를 보존한다 — 누락 시 ready 상태인 항목은 저장된 실패율로 한 번만 재판정한다.
    if (isObject(job.result) && ['fail', 'success', 'great'].includes(job.result.outcome)) {
      clean.result = { outcome: job.result.outcome, qty: Math.floor(finiteNumber(job.result.qty, 0, 0, 999999)) };
    } else if (clean.ready) {
      clean.result = resolveCraftResult(clean);
    }
    return clean;
  }).filter(Boolean);
  const furnace = alchemy.furnace;
  const furnaceDefaults = alchemyDefaults.furnace;
  furnace.grade = Math.floor(finiteNumber(furnace.grade, furnaceDefaults.grade, 1, FURNACE.grades.length));
  furnace.heat = finiteNumber(furnace.heat, furnaceDefaults.heat, 0, FURNACE.heat.max);
  furnace.overheat = finiteNumber(furnace.overheat, 0, 0, 100);
  furnace.durability = finiteNumber(furnace.durability, furnaceDefaults.durability, 0, 100);
  furnace.precision = finiteNumber(furnace.precision, 0, 0, Math.max(FURNACE.precision.commonMax, FURNACE.precision.breakthroughMax));
  furnace.mastery = sanitizeNumberMap(furnace.mastery, MATERIALS.elements.map((element) => element.id));
  furnace.masteryRewarded = sanitizeNumberMap(furnace.masteryRewarded, MATERIALS.elements.map((element) => element.id));
  furnace.lastTickAt = finiteNumber(furnace.lastTickAt, Date.now());
  const yakjeon = alchemy.yakjeon;
  yakjeon.element = MATERIALS.elements.some((e) => e.id === yakjeon.element) ? yakjeon.element : '목';
  yakjeon.lastCollectAt = finiteNumber(yakjeon.lastCollectAt, 0);
  yakjeon.lastTickAt = finiteNumber(yakjeon.lastTickAt, Date.now());
  yakjeon.progress = finiteNumber(yakjeon.progress, 0, 0, 1);
  const pillIds = Object.keys(PILL_DATA);
  // 기술서 상점 재고도 같은 상점 칸에 기록된다 — gongfa:<id>:<단> / spell:<id>:<단> 키를 함께 인정한다.
  const techShopKeys = [
    ...GONGFA.flatMap((tech) => Array.from({ length: tech.maxLevel ?? 1 }, (_, i) => `gongfa:${tech.id}:${i + 1}`)),
    ...SPELLS.flatMap((tech) => Array.from({ length: SPELL_MAX_LEVEL }, (_, i) => `spell:${tech.id}:${i + 1}`)),
  ];
  const shopKeys = [...pillIds, ...techShopKeys];
  alchemy.shop.stock = sanitizeNumberMap(alchemy.shop.stock, shopKeys);
  alchemy.shop.cooldownUntil = sanitizeNumberMap(alchemy.shop.cooldownUntil, shopKeys);
  alchemy.shop.stockDate = typeof alchemy.shop.stockDate === 'string' ? alchemy.shop.stockDate.slice(0, 10) : '';
  state.bonds = Object.fromEntries(BONDS.map((bond) => {
    const saved = isObject(state.bonds?.[bond.id]) ? state.bonds[bond.id] : {};
    const defaultsForBond = defaults.bonds[bond.id];
    const cleanBond = sanitizeNumberFields({ ...defaultsForBond, ...saved }, defaultsForBond);
    cleanBond.log = (Array.isArray(cleanBond.log) ? cleanBond.log : []).slice(-50).filter(isObject);
    return [bond.id, cleanBond];
  }));
  state.sect.id = SECTS.some((sect) => sect.id === state.sect.id) ? state.sect.id : null;
  state.sect.contribution = finiteNumber(state.sect.contribution, 0);
  state.sect.rank = Math.floor(finiteNumber(state.sect.rank, 0, 0, SECT_RANKS.length - 1));
  state.sect.missions = (Array.isArray(state.sect.missions) ? state.sect.missions : []).slice(0, 3).filter((mission) =>
    isObject(mission) && ['kills', 'boss', 'duel', 'ruin', 'cultivate'].includes(mission.type),
  ).map((mission) => ({
    ...mission,
    need: Math.floor(finiteNumber(mission.need, 1, 1, 1e6)),
    progress: Math.floor(finiteNumber(mission.progress, 0, 0, 1e6)),
    reward: Math.floor(finiteNumber(mission.reward, 0, 0, 1e9)),
    claimed: mission.claimed === true,
  }));
  sanitizeNumberFields(state.sect, defaults.sect);
  sanitizeNumberFields(state.daily, defaults.daily);
  state.daily.claimed = (Array.isArray(state.daily.claimed) ? state.daily.claimed : []).slice(0, 50).filter((id) => typeof id === 'string');
  state.settings.compact = state.settings.compact === true;
  state.settings.autoAdvance = state.settings.autoAdvance !== false;
  state.settings.sound = state.settings.sound !== false;
  state.settings.tribulationFlash = state.settings.tribulationFlash !== false;
  state.settings.tribulationShake = state.settings.tribulationShake !== false;
  state.settings.qiColor = /^#[0-9a-f]{6}$/i.test(state.settings.qiColor) ? state.settings.qiColor : defaults.settings.qiColor;
  state.settings.fireColor = /^#[0-9a-f]{6}$/i.test(state.settings.fireColor) ? state.settings.fireColor : defaults.settings.fireColor;
  const typed = sanitizeKnownTypes(state, defaults);
  typed.version = SAVE_VERSION;
  return typed;
}

// 기본 상태의 키를 채워 넣어 구버전 저장과 합친다
export function mergeDefaults(target, defaults) {
  if (Array.isArray(defaults)) return Array.isArray(target) ? target : defaults;
  if (!isObject(defaults)) return target === undefined ? defaults : target;
  const out = isObject(target) ? { ...target } : {};
  for (const [key, value] of Object.entries(defaults)) {
    if (isObject(value)) {
      out[key] = mergeDefaults(out[key], value);
    } else if (out[key] === undefined) {
      out[key] = value;
    }
  }
  return out;
}

export function loadState() {
  let raw = null;
  try {
    raw = localStorage.getItem(SAVE_KEY);
  } catch (err) {
    console.warn('저장소를 읽을 수 없습니다.', err);
  }

  if (!raw) {
    const fresh = createInitialState();
    const stats = computeStats(fresh);
    fresh.player.hp = stats.maxHp;
    return { state: fresh, offline: null, fresh: true };
  }

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    console.warn('저장 데이터가 손상되었습니다.', err);
    const fresh = createInitialState();
    fresh.player.hp = computeStats(fresh).maxHp;
    return { state: fresh, offline: null, fresh: true };
  }

  const merged = sanitizeState(parsed);

  const offline = settleOffline(merged);
  const stats = computeStats(merged);
  if (!Number.isFinite(merged.player.hp) || merged.player.hp <= 0) {
    merged.player.hp = stats.maxHp;
  }
  merged.player.hp = Math.min(merged.player.hp, stats.maxHp);
  return { state: merged, offline, fresh: false };
}

export function settleOffline(state) {
  const now = Date.now();
  const last = state.savedAt || now;
  const elapsed = Math.min(OFFLINE_CAP_MS, Math.max(0, now - last));
  if (elapsed < 60 * 1000) return null;

  const stats = computeStats(state);
  // 도인 「폐관 심화」 — 오프라인 효율 +10%p. §수명기획서 13
  const offlineEfficiency = OFFLINE_EFFICIENCY + ((state.daeins && state.daeins.offline) ? 0.1 : 0);
  const gain = Math.floor((stats.spiritRate * elapsed) / 1000 * offlineEfficiency);
  // 오프라인 수명 소진 — 영력 획득 효율(0.8)과 동일하게, 오프라인 중 세계의 시간도 80% 속도로 흐른다. §수명기획서 4.3
  const lifeDrained = (elapsed / 1000) * OFFLINE_EFFICIENCY / YEAR_SECONDS;
  state.player.age = (state.player.age || 0) + lifeDrained;
  if (gain <= 0 && lifeDrained <= 0) return null;
  state.player.spirit += gain;
  state.stats.totalSpirit += gain;
  // 연단 가마·약전·제작 큐도 같은 오프라인 구간을 정산한다. §연단기획서 9
  settleAlchemyOffline(state, elapsed);
  const report = { ms: elapsed, gain, rate: stats.spiritRate, lifeDrained };
  // 타이틀 화면을 거쳐 reload되어도 리포트가 사라지지 않도록 flags에 보관한다(§오프라인 리포트).
  state.flags = state.flags || {};
  state.flags.offlineReport = report;
  return report;
}

// 탭 복귀 정산 — 화면이 숨겨진 동안 멈춘 틱을 오프라인과 같은 규칙으로 보정한다.
// 수명도 오프라인과 동일하게 80% 속도로 소진해, 탭을 숨겨 수명을 피하는 이득을 없앤다.
export function settleReturn(state, gapMs) {
  const elapsed = Math.min(OFFLINE_CAP_MS, Math.max(0, gapMs));
  if (elapsed < 30 * 1000) return 0;

  const stats = computeStats(state);
  const offlineEfficiency = OFFLINE_EFFICIENCY + ((state.daeins && state.daeins.offline) ? 0.1 : 0);
  const gain = Math.floor((stats.spiritRate * elapsed) / 1000 * offlineEfficiency);
  state.player.age = (state.player.age || 0) + (elapsed / 1000) * OFFLINE_EFFICIENCY / YEAR_SECONDS;
  settleAlchemyOffline(state, elapsed);
  // 복귀 시각을 저장 시각으로 맞춰, 다음 로드에서 같은 시간을 오프라인으로 또 정산하지 않게 한다.
  state.savedAt = Date.now();
  if (gain <= 0) return 0;
  state.player.spirit += gain;
  state.stats.totalSpirit += gain;
  return gain;
}

// 백업은 매 저장마다 쓰지 않는다(쓰기 증폭 방지). 최초 1회 + 이후 1분마다.
const BACKUP_INTERVAL_MS = 60 * 1000;
let lastBackupAt = 0;

export function writeSave(state) {
  const prevSavedAt = state.savedAt;
  state.savedAt = Date.now();
  try {
    const payload = JSON.stringify(state);
    const prev = localStorage.getItem(SAVE_KEY);
    if (prev && Date.now() - lastBackupAt >= BACKUP_INTERVAL_MS) {
      try {
        localStorage.setItem(BACKUP_KEY, prev);
        lastBackupAt = Date.now();
      } catch (err) {
        /* 백업 실패는 무시 */
      }
    }
    localStorage.setItem(SAVE_KEY, payload);
    return true;
  } catch (err) {
    state.savedAt = prevSavedAt; // 저장 실패 시 savedAt 되돌림(오프라인 정산 시각 오염 방지)
    console.warn('저장에 실패했습니다.', err);
    return false;
  }
}

export function exportSave(state) {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const stamp = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `seonro-save-${stamp}.json`;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function importSave(text) {
  // 다른 편집기에서 저장한 파일의 BOM(﻿) 제거
  const parsed = JSON.parse(String(text).replace(/^\uFEFF/, ''));
  if (!parsed || typeof parsed !== 'object' || !parsed.player) {
    throw new Error('선로의 저장 파일이 아닙니다.');
  }
  const merged = sanitizeState(parsed);
  merged.savedAt = Date.now();
  return merged;
}
