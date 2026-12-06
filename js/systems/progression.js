// 수련 · 승급 · 돌파 · 환생

import { MAX_REALM, MAX_STAR, REALMS, PASSIVES, REINCARNATE_REALM } from '../data/realms.js';
import { GONGFA, findTechInstance, techUpgradeNeed } from '../data/techniques.js';
import { makeTechItem } from '../data/items.js';
import { FACILITIES } from '../data/cave.js';
import { REGIONS } from '../data/regions.js';
import { ALL_MONSTERS } from '../data/regions.js';
import {
  computeStats,
  spiritNeed,
  breakthroughStoneCost,
  YEAR_SECONDS,
  REALM_LIFESPAN,
} from '../core/state.js';
import { UTIL_DAEINS, utilDaeinById, CELEST_GATES, celestGateForRealm, celestGateById } from '../data/daeins.js';
import { pushLog } from '../core/log.js';
import { hooks } from '../core/runtime.js';
import { fmt, dayKey } from '../core/util.js';
import { record } from './logbook.js';
import { progressMission } from './world.js';
import { BALANCE } from '../data/content.generated.js';
import { breakthroughRequirement, pillCount } from './alchemy.js';

// 연허(煉虛) 경지 인덱스 — 도행·기억 조각 환생 보상은 이 경지 1성 이상에서 사망해야 지급된다(노가다 차단).
const YEONHEO_REALM = 5;

// 운기(運氣) 쿨타임 — 한 번 쓰면 랜덤 2~5분 후 다시 사용 가능. (저장되는 진행 상태에 보관)
export const CULTIVATE_COOLDOWN_MIN_MS = 1 * 60 * 1000;
export const CULTIVATE_COOLDOWN_MAX_MS = 5 * 60 * 1000;

// 환생 추가 게이트 (B-23) — 0이면 해당 게이트 비활성
export const REINCARNATE_MIN_BOSS_KILLS = 1;
export const REINCARNATE_MIN_CODEX = 0;
export const REINCARNATE_MIN_REGIONS = 0;
export const REINCARNATE_MIN_PLAYTIME_SEC = 0;
export const REINCARNATE_DAILY_LIMIT = 12;

// 수명(天數) 소진 — 실시간 seconds초 경과 시 age가 seconds/YEAR_SECONDS년 늘어난다. §수명기획서 4.1·4.3
export function drainLifespan(state, seconds) {
  const p = state.player;
  p.age = (p.age || 0) + seconds / YEAR_SECONDS;
  return p.age;
}

// 천수 완료 판정 — 쓴 수명(age)이 최대수명(lifespanMax)에 이르렀는가. §수명기획서 4.4
export function lifespanExpired(state) {
  const p = state.player;
  return (p.age || 0) >= (p.lifespanMax || REALM_LIFESPAN[0]);
}

// 수명 소진에 의한 강제 윤회 — 게이트(B-23)·일일 횟수를 우회한다(수명 최소 150년 = 25h이라 스팸이 구조적으로 불가능). §4.4
export function forceReincarnate(state) {
  pushLog('system', '수명이 다하여 천수를 누리고 윤회에 들었다.');
  return reincarnate(state, true);
}

// 기억 조각(記憶) — 한 생의 질을 정산한다. §수명기획서 14.1
// 새로 정복한 지역 ×6 + 이번 생 보스 처치 ×10 + 이번 생 기연 ×3 + 이번 생 돌파 성공 ×6
export function fragmentGain(state) {
  const p = state.progress;
  const newCleared = Math.max(0, clearedRegionCount(state) - (p.lifeStartCleared || 0));
  return (
    newCleared * 6 +
    (p.lifeBossKills || 0) * 10 +
    (p.lifeEvents || 0) * 3 +
    (p.lifeBreakthroughs || 0) * 6
  );
}

// 조각 정산 — 생이 끝나는 모든 순간(환생·비승)에 호출한다. 누적 조각에 더하고 이번 생 카운터를 비운다. §14
export function settleFragments(state) {
  const gain = fragmentGain(state);
  state.stats.fragments = (state.stats.fragments || 0) + gain;
  state.progress.lifeBossKills = 0;
  state.progress.lifeEvents = 0;
  state.progress.lifeBreakthroughs = 0;
  state.progress.lifeStartCleared = clearedRegionCount(state);
  return gain;
}

export function tickCultivation(state, dt, stats = computeStats(state)) {
  const gain = stats.spiritRate * dt;
  state.player.spirit += gain;
  state.stats.totalSpirit += gain;
  state.stats.playtime += dt;
  // 수명 소진 — 실시간 dt초 경과 시 age가 dt/YEAR_SECONDS년 늘어난다. §수명기획서 4.1·4.3
  drainLifespan(state, dt);

  // 12성 + 경지 돌파 가능: 영력을 돌파 필요량 이상으로 쌓지 않음
  if (state.player.star >= MAX_STAR && state.player.realm < MAX_REALM) {
    const cap = spiritNeed(state.player.realm, MAX_STAR, state.player.reincarnations);
    if (state.player.spirit > cap) state.player.spirit = cap;
  }

  // 기 회복 — 생명 회복은 전투가 끝났을 때 combat에서만 처리한다
  state.player.qi = Math.min(100, state.player.qi + 9 * dt);

  return gain;
}

export function advanceStar(state) {
  let steps = 0;
  const before = computeStats(state).maxHp;
  while (state.player.star < MAX_STAR) {
    const need = spiritNeed(state.player.realm, state.player.star, state.player.reincarnations);
    if (state.player.spirit < need) break;
    state.player.spirit -= need;
    state.player.star += 1;
    steps += 1;
  }
  if (steps > 0) {
    const after = computeStats(state).maxHp;
    state.player.hp = Math.min(after, state.player.hp + Math.max(0, after - before));
    if (state.player.star === MAX_STAR) {
      pushLog('cultivate', `${MAX_STAR}성에 이르렀다. 경지 돌파의 문이 열렸다.`);
    } else if (state.player.star % 4 === 1 || steps > 3) {
      pushLog('cultivate', `${state.player.star}성으로 승급했다.`);
    }
    hooks.renderStats();
  }
  return steps;
}

export function breakthroughInfo(state) {
  const realm = state.player.realm;
  const isMax = realm >= MAX_REALM;
  const need = spiritNeed(realm, MAX_STAR, state.player.reincarnations);
  const stone = breakthroughStoneCost(realm);
  const nextCelestGate = celestGateForRealm(realm + 1);
  const gateOwned = hasGate(state, realm + 1);
  const requirement = breakthroughRequirement(realm);
  const pillId = requirement?.pill || null;
  const pillQty = requirement?.qty || 0;
  const pillHave = pillId ? pillCount(state, pillId) : 0;
  const pillOk = !pillId || pillHave >= pillQty;
  return {
    isMax,
    atTwelve: state.player.star >= MAX_STAR,
    need,
    stone,
    pillId,
    pillQty,
    pillHave,
    pillOk,
    nextCelestGate,
    gateOwned,
    canBreak: !isMax && state.player.star >= MAX_STAR && state.player.spirit >= need
      && state.player.stones >= stone && pillOk && gateOwned,
    nextRealm: isMax ? null : REALMS[realm + 1],
  };
}

export function doBreakthrough(state) {
  const now = Date.now();
  const cd = state.progress.breakthroughCooldownUntil || 0;
  if (now < cd) {
    const wait = Math.ceil((cd - now) / 1000);
    return { ok: false, msg: `돌파의 기운이 가라앉는 중이다. ${wait}초 후 다시 시도하라.` };
  }
  const info = breakthroughInfo(state);
  if (info.isMax) {
    return { ok: false, msg: '이미 도조의 끝에 섰다. 이제 환생만이 남았다.' };
  }
  if (!info.atTwelve) {
    return { ok: false, msg: '12성에 이르러야 돌파할 수 있다.' };
  }
  if (state.player.spirit < info.need) {
    return { ok: false, msg: `영력이 부족하다. ${fmt(info.need - state.player.spirit)} 더 필요하다.` };
  }
  if (state.player.stones < info.stone) {
    return { ok: false, msg: `영석이 부족하다. ${fmt(info.stone - state.player.stones)} 더 필요하다.` };
  }
  // 경지 돌파는 영석 + 영력 + 돌파단 N개 — 체크리스트 모달에서 원자적으로 검사한다. §연단기획서 7
  if (!info.pillOk) {
    return { ok: false, msg: `돌파단이 부족하다. ${fmt(info.pillQty - info.pillHave)}개 더 필요하다.` };
  }
  // 선계 천관 — 기억 조각으로 연 문만 통과할 수 있다. §수명기획서 15.1
  if (info.nextCelestGate && !info.gateOwned) {
    return {
      ok: false,
      msg: `${info.nextCelestGate.name}이 닫혀 있다. 기억 조각 ${fmt(info.nextCelestGate.cost)}개로 문을 열어야 한다.`,
      celestGate: true,
    };
  }

  // 천겁( 돌파 시도 ): 확률 판정 (B-26/B-27)
  const streak = state.progress.tribulationFailStreak || 0;
  const bt = BALANCE.breakthrough;
  // 경지별 기본 확률 — 연기 base 기준, 경지당 perRealm(5% 단위), floor 하한. (B-26/B-27)
  const baseChance = Math.max(bt.floor, bt.base + bt.perRealm * state.player.realm);
  const karmaBonus = Math.min(bt.karmaMax, (state.player.karma || 0) * bt.karmaPerPoint);
  const reincBonus = Math.min(bt.reincMax, (state.player.reincarnations || 0) * bt.reincPer);
  // 실패할 때마다 +failPerStreak(최대 failMax) — 5연속 100% 확정(무조건 성공)은 스탯 미올림 노가다 악용 방지 위해 제거. §B-26/B-27
  const failBonus = Math.min(bt.failMax, streak * bt.failPerStreak);
  const chance = Math.min(bt.cap, baseChance + karmaBonus + reincBonus + failBonus);
  const roll = Math.random();
  if (roll > chance) {
    // 실패: 소경계 2성 하락, 쿨다운 1분, 연속 실패 카운트 증가
    state.player.star = Math.max(1, state.player.star - 2);
    state.progress.tribulationFailStreak = streak + 1;
    state.progress.breakthroughCooldownUntil = Date.now() + 60 * 1000;
    // 천겁 실패의 대가 — 최대수명의 1~3%를 랜덤으로 깎는다(쓴 수명 age가 늘어난다). §수명기획서 4.3
    const damage = (state.player.lifespanMax || REALM_LIFESPAN[0]) * (0.01 + Math.random() * 0.02);
    state.player.age = (state.player.age || 0) + damage;
    return { ok: false, msg: `천겁을 견디지 못했다. 수명이 ${damage.toFixed(1)}년 줄었다. (성공 확률 ${Math.round(chance * 100)}%, 연속 실패 ${streak + 1}회)`, tribulation: true, success: false };
  }

  // 성공: 연속 실패 카운트 초기화
  state.progress.tribulationFailStreak = 0;
  state.player.spirit -= info.need;
  state.player.stones -= info.stone;
  if (info.pillId) state.alchemy.pills[info.pillId] = Math.max(0, pillCount(state, info.pillId) - info.pillQty);
  state.player.realm += 1;
  state.player.star = 1;
  state.progress.lifeBreakthroughs = (state.progress.lifeBreakthroughs || 0) + 1; // 이번 생 돌파 성공 — 기억 조각 정산용. §14.1
  // 새 경지의 천수로 상승 — 쓴 수명(age)은 그대로다. §수명기획서 4.2
  state.player.lifespanMax = REALM_LIFESPAN[Math.min(MAX_REALM, state.player.realm)];
  // 경지당 60초 쿨다운 (B-20)
  state.progress.breakthroughCooldownUntil = Date.now() + 60 * 1000;
  const stats = computeStats(state);
  state.player.hp = stats.maxHp;
  state.player.qi = 100;
  // 대승 → 진선 돌파는 비승(飛昇)이다 — 하계를 벗어나 선계로 오른다. §수명기획서 15
  const ascension = state.player.realm === 8;
  if (ascension) {
    pushLog('system', '비승(飛昇) — 대천겁을 견디고 하계를 벗어나 선계로 올랐다. 진선(眞仙)의 경지가 열렸다.');
    record(state, `ascension-${state.player.reincarnations}`, `대천겁을 견디고 선계로 오르다. 진선의 경지가 열렸다.`);
  } else {
    pushLog('cultivate', `경지 돌파 — ${REALMS[state.player.realm].name}(${REALMS[state.player.realm].hanja})에 올랐다.`);
    record(state, `breakthrough-${state.player.realm}-${state.player.reincarnations}`, `${REALMS[state.player.realm].name}(${REALMS[state.player.realm].hanja}) 경지를 열었다.`);
  }
  hooks.render();
  return { ok: true, realm: state.player.realm, tribulation: true, success: true, ascension };
}

// 남은 쿨타임(ms). 0이면 사용 가능.
export function cultivateCooldownRemaining(state) {
  const until = state.progress.cultivateCooldownUntil || 0;
  return Math.max(0, until - Date.now());
}

export function cultivateReady(state) {
  return cultivateCooldownRemaining(state) <= 0;
}

export function cultivateClick(state) {
  const now = Date.now();
  if (!cultivateReady(state)) {
    return { ok: false, wait: cultivateCooldownRemaining(state) };
  }
  const stats = computeStats(state);
  // 쿨타임 랜덤 1~5분. 쿨타임이 길수록 모은 영력도 늘어난다
  // (1분 쿨타임 = 25초 분량 영력 기준, 쿨타임(초)/2.4)
  // 도인 「운기 심화」 — 쿨타임 30% 단축. §수명기획서 13
  const ungiScale = hasUngiSimhwa(state) ? 0.7 : 1;
  const cooldownMs = (CULTIVATE_COOLDOWN_MIN_MS
    + Math.random() * (CULTIVATE_COOLDOWN_MAX_MS - CULTIVATE_COOLDOWN_MIN_MS)) * ungiScale;
  const gain = stats.spiritRate * (cooldownMs / 1000 / 2.4);
  state.player.spirit += gain;
  state.stats.totalSpirit += gain;
  state.stats.clicks += 1;
  state.progress.cultivateClicks = (state.progress.cultivateClicks || 0) + 1;
  progressMission(state, 'cultivate', 1);
  state.progress.cultivateCooldownUntil = now + cooldownMs;
  pushLog('cultivate', `운기(運氣) — 영력 ${fmt(gain)}을 끌어올렸다.`);
  return { ok: true, gain, cooldownMs };
}

export function clearedRegionCount(state) {
  return Object.values(state.progress.bossKilled).filter(Boolean).length;
}

export function codexCount(state) {
  return Object.keys(state.codex.monsters).length;
}

export function daoGainFor(state) {
  const cleared = clearedRegionCount(state);
  // 도인 「도감 통달」 — 도감이 주는 도행이 두 배. §수명기획서 13
  const codex = codexCount(state) * (hasDogamTongdal(state) ? 2 : 1);
  const bosses = state.stats.bossKills || 0;
  return Math.floor(5 + state.player.realm * 5 + state.player.star * 1 + cleared * 2 + codex / 4 + bosses * 1);
}

export function reincarnationBlockReason(state) {
  const r = state.player.realm;
  const star = state.player.star;
  if (r < REINCARNATE_REALM) return '대승 12성에 이르러야 환생할 수 있다.';
  if (r === REINCARNATE_REALM && star < MAX_STAR) return '대승 12성에 이르러야 환생할 수 있다.';

  if (REINCARNATE_MIN_BOSS_KILLS > 0 && (state.stats.bossKills || 0) < REINCARNATE_MIN_BOSS_KILLS) {
    return `보스를 ${REINCARNATE_MIN_BOSS_KILLS}회 이상 처치해야 환생할 수 있다.`;
  }
  const codex = Object.keys(state.codex?.monsters || {}).length;
  if (REINCARNATE_MIN_CODEX > 0 && codex < REINCARNATE_MIN_CODEX) {
    return `도감을 ${REINCARNATE_MIN_CODEX}종 이상 채워야 환생할 수 있다.`;
  }
  const regions = Object.values(state.progress?.bossKilled || {}).filter(Boolean).length;
  if (REINCARNATE_MIN_REGIONS > 0 && regions < REINCARNATE_MIN_REGIONS) {
    return `정복 지역 ${REINCARNATE_MIN_REGIONS}곳 이상이 필요하다.`;
  }
  if (REINCARNATE_MIN_PLAYTIME_SEC > 0 && (state.stats.playtime || 0) < REINCARNATE_MIN_PLAYTIME_SEC) {
    return `최소 ${Math.ceil(REINCARNATE_MIN_PLAYTIME_SEC / 3600)}시간 이상 수련해야 환생할 수 있다.`;
  }
  if (REINCARNATE_DAILY_LIMIT > 0) {
    const rd = state.player.reincarnationDaily || { date: '', count: 0 };
    const count = rd.date === dayKey() ? rd.count : 0;
    if (count >= REINCARNATE_DAILY_LIMIT) {
      return `하루 환생 횟수(${REINCARNATE_DAILY_LIMIT}회)를 초과했다.`;
    }
  }
  return null;
}

export function canReincarnate(state) {
  // 대승(REINCARNATE_REALM) 12성 돌파 → 상위 경지에서는 별에 상관없이 언제든 환생
  const r = state.player.realm;
  const star = state.player.star;
  if (r < REINCARNATE_REALM) return false;
  if (r === REINCARNATE_REALM && star < MAX_STAR) return false;
  return reincarnationBlockReason(state) === null;
}

/* ── 유산 계승 슬롯 확장 ──────────────────────────── */

// 추가 계승 슬롯 — 도행으로 구매하고 환생 후에도 유지된다.
// 비용은 2배수(2천→4천→8천→1만6천), 자격은 환생 횟수 누적(5·7·9·11회).
export const LEGACY_SLOT_COSTS = [2000, 4000, 8000, 16000];
export const LEGACY_SLOT_THRESHOLDS = [5, 7, 9, 11];

// 계승 대상의 고유 키 — 장비는 슬롯, 공법은 기술서 uid, 동부는 시설 id.
export function inheritanceKey(entry) {
  if (!entry || !entry.kind) return '';
  if (entry.kind === 'equipment') return `equipment:${entry.slot}`;
  if (entry.kind === 'gongfa') return `gongfa:${entry.uid}`;
  return `facility:${entry.id}`;
}

export function legacySlotInfo(state) {
  const owned = state.player.legacySlots || 0;
  const total = 1 + owned;
  const selected = Array.isArray(state.player.inheritances) ? state.player.inheritances.length : 0;
  if (owned >= LEGACY_SLOT_COSTS.length) {
    return { owned, total, maxed: true, selected };
  }
  const cost = LEGACY_SLOT_COSTS[owned];
  const needReincarnations = LEGACY_SLOT_THRESHOLDS[owned];
  const reincarnations = state.player.reincarnations || 0;
  const gateOk = reincarnations >= needReincarnations;
  const daoOk = state.player.dao >= cost;
  const reason = !gateOk
    ? `다음 슬롯 확장은 환생 ${needReincarnations}회 이상부터 (현재 ${reincarnations}회)`
    : (!daoOk ? `도행이 부족하다 — ${fmt(cost)} 필요` : '');
  return { owned, total, maxed: false, cost, needReincarnations, canBuy: gateOk && daoOk, reason, selected };
}

export function buyLegacySlot(state) {
  const info = legacySlotInfo(state);
  if (info.maxed) return { ok: false, msg: '계승 슬롯은 이미 최대다.' };
  if (!info.canBuy) return { ok: false, msg: info.reason };
  state.player.dao -= info.cost;
  state.player.legacySlots = (state.player.legacySlots || 0) + 1;
  pushLog('system', `내실의 유산 — 계승 슬롯을 확장했다 (${info.total}칸 → ${info.total + 1}칸). 도행 ${fmt(info.cost)}을 썼다.`);
  return { ok: true, msg: `계승 슬롯 확장 — 이제 ${info.total + 1}개까지 계승할 수 있다.` };
}

// 계승 대상 선택/해제 — 같은 대상을 다시 고르면 해제한다. 용량은 기본 1칸 + 확장 슬롯.
export function setInheritance(state, entry) {
  if (!entry) {
    state.player.inheritances = [];
    return { ok: true, cleared: true };
  }
  const list = Array.isArray(state.player.inheritances) ? state.player.inheritances : (state.player.inheritances = []);
  const key = inheritanceKey(entry);
  const idx = list.findIndex((it) => inheritanceKey(it) === key);
  if (idx >= 0) {
    list.splice(idx, 1);
    return { ok: true, removed: true };
  }
  const capacity = 1 + (state.player.legacySlots || 0);
  if (list.length >= capacity) {
    return { ok: false, msg: `계승 슬롯이 가득 찼다 (${list.length}/${capacity}). 슬롯을 확장하거나 선택을 해제하라.` };
  }
  list.push(entry);
  return { ok: true };
}

export function reincarnate(state, forced = false) {
  // 수명 소진(§4.4)에 의한 강제 윤회는 게이트·일일 횟수를 우회한다.
  const reason = forced ? null : reincarnationBlockReason(state);
  if (reason) {
    return { ok: false, msg: reason };
  }
  // 하루 환생 횟수 기록 — 수명 소진에 의한 강제 윤회는 횟수를 차감하지 않는다.
  if (!forced) {
    const today = dayKey();
    if (!state.player.reincarnationDaily || state.player.reincarnationDaily.date !== today) {
      state.player.reincarnationDaily = { date: today, count: 0 };
    }
    state.player.reincarnationDaily.count += 1;
  }
  // 도행·기억 조각 환생 반복 노가다 차단 — 연허(煉虛) 1성 이상에서 사망해야 보상을 준다.
  // 그 전(연허 1성 미만) 사망/환생은 도행·기억 조각 지급 없음. (수동 대승·강제 수명 소진 동일 기준 · 환생·비승 모두 해당)
  const realmAtDeath = state.player.realm;
  const rewarded = realmAtDeath >= YEONHEO_REALM;
  let gain = 0;
  let fragGain = 0;
  if (rewarded) {
    gain = daoGainFor(state);
    // 기억 조각 정산 — 생이 끝나는 모든 경로(수동·강제)에서 이번 생 성과를 조각으로 바꾼다. §수명기획서 14
    fragGain = settleFragments(state);
  } else {
    // 보상 없음 — 이번 생 카운터는 비워 다음 생으로 넘기지 않는다 (settleFragments의 리셋만 수행)
    state.progress.lifeBossKills = 0;
    state.progress.lifeEvents = 0;
    state.progress.lifeBreakthroughs = 0;
    state.progress.lifeStartCleared = clearedRegionCount(state);
  }

  // 내실의 유산: 환생 전에 선택한 것들(기본 1칸 + 확장 슬롯)을 다음 생으로 계승한다.
  // 도행 패시브는 환생 후에도 유지되므로 계승 대상에서 제외한다.
  const inheritances = Array.isArray(state.player.inheritances) ? state.player.inheritances : [];
  const carried = [];
  for (const inherit of inheritances) {
    if (inherit.kind === 'equipment' && inherit.slot && state.equipment[inherit.slot]) {
      carried.push({ kind: 'equipment', slot: inherit.slot, item: state.equipment[inherit.slot] });
    } else if (inherit.kind === 'gongfa' && inherit.uid) {
      // 계승 공법 — 보유(장착 포함)한 기술서 아이템 중 uid로 고른다. 보관함에서는 미리 꺼내 소멸을 피한다.
      const eq = state.player.gongfa.equipped;
      if (eq && eq.type === 'gongfa' && eq.uid === inherit.uid) {
        carried.push({ kind: 'gongfa', item: eq });
      } else {
        const idx = state.inventory.findIndex((it) => it && it.type === 'gongfa' && it.uid === inherit.uid);
        if (idx >= 0) carried.push({ kind: 'gongfa', item: state.inventory.splice(idx, 1)[0] });
      }
    } else if (inherit.kind === 'facility' && inherit.id && (state.cave?.facilities?.[inherit.id] || 0) > 0) {
      carried.push({ kind: 'facility', id: inherit.id, level: state.cave.facilities[inherit.id] });
    }
  }

  state.player.dao += gain;
  state.player.reincarnations += 1;
  // 인과(행운) 자원: 환생해도 유지되며, 환생할수록 조금씩 쌓인다
  state.player.karma = Math.min(BALANCE.karma.max, (state.player.karma || 0) + 10 + state.player.reincarnations * 2);
  state.stats.reincarnationHistory = state.stats.reincarnationHistory || [];
  state.stats.reincarnationHistory.push(state.stats.playtime || 0);

  // 환생 리셋 (B-21): 경지·성·영력·영석·장비·공법·법술·동부·지역·해금 초기화.
  // 도행 패시브는 메타 성장이므로 초기화하지 않고 환생 후에도 유지한다(기획서 §5.1 ④계층).
  state.player.realm = 0;
  state.player.star = 1;
  state.player.spirit = 0;
  state.player.stones = 0;
  state.player.qi = 100;
  // 진행 중인 기연은 이번 생의 것이다 — 환생 후 낮은 경지에서 고경지 보상을 받지 않도록 넘기지 않는다.
  state.events.pending = null;
  // 윤회는 새로운 첫걸음 — 쓴 수명을 비우고 연기의 천수로 돌아간다. §4.4
  state.player.age = 0;
  state.player.lifespanMax = REALM_LIFESPAN[0];
  state.equipment = { weapon: null, armor: null, talisman: null, jade: null };
  delete state.player.equipment;
  // 기술서 — 이번 생의 공법·법술은 모두 사라지고 기본 장비(청운심법 1단·화염구 1단)만 남는다.
  state.inventory = state.inventory.filter((it) => !(it && (it.type === 'gongfa' || it.type === 'spell')));
  state.player.gongfa.equipped = makeTechItem('gongfa', 'cheongun', 1, 0);
  state.player.spells.equipped = [makeTechItem('spell', 'yeomgu', 1, 0)];
  if (state.cave?.facilities) {
    for (const f of FACILITIES) state.cave.facilities[f.id] = 0;
  }
  state.progress.region = 0;
  state.progress.unlocked = 1;
  state.progress.streak = 0;

  // 내실의 유산 복원 (B-24): 선택한 것들을 되돌려 준다.
  let gongfaRestored = false;
  for (const c of carried) {
    if (c.kind === 'equipment') {
      state.equipment[c.slot] = c.item;
    } else if (c.kind === 'gongfa') {
      // 계승 공법 복원 — 같은 기술 + 같은 단이 이미 있으면 승급 진행 +1.
      // 없으면 첫 개는 주공법 슬롯에 장착하고, 나머지는 보관함으로 되돌린다.
      const item = c.item;
      const inst = findTechInstance(state, 'gongfa', item.techId, item.level || 1);
      if (inst) {
        const def = GONGFA.find((g) => g.id === inst.techId);
        const maxLevel = def ? def.maxLevel : 1;
        if (inst.level < maxLevel) {
          inst.progress = (inst.progress || 0) + 1;
          const need = techUpgradeNeed(inst.level);
          if (inst.progress >= need) {
            inst.progress = 0;
            inst.level += 1;
          }
        }
      } else if (!gongfaRestored) {
        state.player.gongfa.equipped = item;
        gongfaRestored = true;
      } else {
        state.inventory.push(item);
      }
    } else if (c.kind === 'facility') {
      state.cave.facilities[c.id] = c.level;
    }
  }
  state.player.inheritances = [];

  const stats = computeStats(state);
  state.player.hp = stats.maxHp;
  pushLog('system', `환생(還生) — 도행 ${fmt(gain)}과 기억 조각 ${fmt(fragGain)}을 얻고 다시 연기의 자리로 돌아왔다.`);
  record(state, `reincarnate-${state.player.reincarnations - 1}`, `한 생을 마치고 도행 ${fmt(gain)}과 기억 조각 ${fmt(fragGain)}을 품고 다시 태어났다.`);
  hooks.render();
  return { ok: true, gain, fragGain };
}

export function passiveCost(state, passive) {
  const lv = state.player.passives[passive.id] || 0;
  return Math.floor(passive.baseCost * Math.pow(passive.growth, lv));
}

// ── 도인(道印) 트리 — 유틸 라인. 도행 1회성 구매, 환생 후 유지. §수명기획서 13 ──

export function hasDaein(state, id) {
  return !!(state.daeins && state.daeins[id]);
}

export function buyDaein(state, id) {
  const daein = utilDaeinById(id);
  if (!daein) return { ok: false, msg: '알 수 없는 도인이다.' };
  if (hasDaein(state, id)) return { ok: false, msg: '이미 새긴 도인이다.' };
  if (state.player.dao < daein.cost) {
    return { ok: false, msg: `도행이 부족하다. ${fmt(daein.cost - state.player.dao)} 더 필요하다.` };
  }
  state.player.dao -= daein.cost;
  state.daeins[id] = true;
  pushLog('system', `도인 「${daein.name}」${daein.hanja ? `(${daein.hanja})` : ''}을 새겼다.`);
  record(state, `daein-${id}-${state.player.reincarnations}`, `도인 「${daein.name}」을 새겼다.`);
  hooks.render();
  return { ok: true };
}

// 유틸 도인 효과 헬퍼
export function hasUngiSimhwa(state) {
  return hasDaein(state, 'ungi');
}

export function hasDogamTongdal(state) {
  return hasDaein(state, 'dogam');
}

// ── 천관(天關) 라인 — 선계 관문. 기억 조각으로 구매한다. §수명기획서 14.2 ──

export function hasGate(state, realm) {
  const gate = celestGateForRealm(realm);
  if (!gate) return true; // 게이트가 없는 경지는 자유 진입
  return !!(state.celestGates && state.celestGates[gate.id]);
}

export function buyCelestGate(state, id) {
  const gate = celestGateById(id);
  if (!gate) return { ok: false, msg: '알 수 없는 천관이다.' };
  if (hasGate(state, gate.realm)) return { ok: false, msg: '이미 연 문이다.' };
  // 순차 개방 — 이전 선계 관문을 먼저 열어야 한다
  const prevGate = CELEST_GATES[CELEST_GATES.findIndex((g) => g.id === gate.id) - 1];
  if (prevGate && !hasGate(state, prevGate.realm)) {
    return { ok: false, msg: `${prevGate.name}을 먼저 열어야 한다.` };
  }
  const frag = state.stats.fragments || 0;
  if (frag < gate.cost) {
    return { ok: false, msg: `기억 조각이 부족하다. ${fmt(gate.cost - frag)}개 더 필요하다.` };
  }
  state.stats.fragments -= gate.cost;
  state.celestGates[gate.id] = true;
  pushLog('system', `천관 「${gate.name}」${gate.hanja ? `(${gate.hanja})` : ''}이 열렸다.`);
  record(state, `gate-${gate.id}-${state.player.reincarnations}`, `천관 「${gate.name}」을 열었다.`);
  hooks.render();
  return { ok: true };
}

export function buyPassive(state, passiveId) {
  const passive = PASSIVES.find((p) => p.id === passiveId);
  if (!passive) return { ok: false, msg: '알 수 없는 패시브다.' };
  const lv = state.player.passives[passive.id] || 0;
  if (lv >= passive.max) return { ok: false, msg: '이미 최고 단계다.' };
  const cost = passiveCost(state, passive);
  if (state.player.dao < cost) return { ok: false, msg: `도행이 부족하다. ${fmt(cost - state.player.dao)} 더 필요하다.` };
  state.player.dao -= cost;
  state.player.passives[passive.id] = lv + 1;
  pushLog('system', `도행 패시브 「${passive.name}」 ${lv + 1}단계.`);
  hooks.render();
  return { ok: true };
}

export function canEnterRegion(state, index) {
  if (index >= state.progress.unlocked) return false;
  const region = REGIONS[index];
  return state.player.realm >= region.requireRealm;
}

export function setRegion(state, index) {
  if (!canEnterRegion(state, index)) return false;
  state.progress.region = index;
  state.progress.streak = 0;
  pushLog('world', `${REGIONS[index].name}에 들어섰다.`);
  hooks.render();
  return true;
}

export { ALL_MONSTERS };
