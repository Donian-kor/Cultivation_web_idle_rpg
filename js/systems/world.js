// 인연 · 문파 · 비무 · 유적 탐험

import { BONDS, BOND_LEVELS, SECTS, SECT_RANKS, DUELISTS, RUINS, RUIN_EVENTS, MISSION_TEMPLATES, MISSION_COUNT, MISSION_REFRESH_MS } from '../data/world.js';
import { computeStats, spiritNeed } from '../core/state.js';
import { pushLog } from '../core/log.js';
import { hooks } from '../core/runtime.js';
import { fmt, rand, clamp } from '../core/util.js';
import { addItem, dropArtifact, grantRandomShopPill } from './economy.js';
import { grantMaterial, materialsOf, ELEMENT_IDS } from './alchemy.js';

/* ── 인연 ───────────────────────────────────────────── */

export const TALK_COOLDOWN = 45 * 1000;
export const GIFT_COOLDOWN = 60 * 60 * 1000;

export function bondLevelOf(bond) {
  return clamp(Math.floor((bond.exp || 0) / 100), 0, BOND_LEVELS.length - 1);
}

export function bondTalk(state, id) {
  const npc = BONDS.find((b) => b.id === id);
  const bond = state.bonds[id];
  if (!npc || !bond) return { ok: false, msg: '인연을 찾을 수 없다.' };
  const now = Date.now();
  if (now - (bond.lastTalk || 0) < TALK_COOLDOWN) {
    const wait = Math.ceil((TALK_COOLDOWN - (now - bond.lastTalk)) / 1000);
    return { ok: false, msg: `${wait}초 후에 다시 말을 걸 수 있다.` };
  }
  bond.lastTalk = now;
  const before = bondLevelOf(bond);
  bond.exp = (bond.exp || 0) + 12;
  bond.level = bondLevelOf(bond);
  const idx = (bond.talkCount || 0) % npc.lines.length;
  bond.talkCount = (bond.talkCount || 0) + 1;
  const line = npc.lines[idx];
  bond.log = [{ text: line, at: now }];
  if (bond.level > before) {
    pushLog('world', `${npc.name} — 인연이 『${BOND_LEVELS[bond.level]}』이 되었다.`);
  }
  hooks.render();
  return { ok: true, line, at: now };
}

export function bondGiftCost(state, id) {
  const bond = state.bonds[id];
  const lv = bondLevelOf(bond);
  return Math.round(180 * (lv + 1) * (1 + state.player.realm * 0.45));
}

export function bondGift(state, id) {
  const npc = BONDS.find((b) => b.id === id);
  const bond = state.bonds[id];
  if (!npc || !bond) return { ok: false, msg: '인연을 찾을 수 없다.' };
  const now = Date.now();
  if (now - (bond.lastGift || 0) < GIFT_COOLDOWN) {
    const wait = Math.ceil((GIFT_COOLDOWN - (now - (bond.lastGift || 0))) / 60000);
    return { ok: false, msg: `선물은 ${wait}분 후에 다시 줄 수 있다.` };
  }
  const cost = bondGiftCost(state, id);
  if (state.player.stones < cost) return { ok: false, msg: `영석이 부족하다. ${fmt(cost - state.player.stones)} 더 필요하다.` };
  state.player.stones -= cost;
  bond.lastGift = now;
  const before = bondLevelOf(bond);
  bond.exp = (bond.exp || 0) + 30;
  bond.level = bondLevelOf(bond);
  if (bond.level > before) {
    pushLog('world', `${npc.name} — 인연이 『${BOND_LEVELS[bond.level]}』이 되었다.`);
  } else {
    pushLog('world', `${npc.name}에게 선물을 건넸다.`);
  }
  hooks.render();
  return { ok: true };
}

export function bondGiftRemaining(state, id) {
  const bond = state.bonds[id];
  if (!bond) return 0;
  return Math.max(0, GIFT_COOLDOWN - (Date.now() - (bond.lastGift || 0)));
}

/* ── 문파 ───────────────────────────────────────────── */

export function makeMission(seq) {
  const template = MISSION_TEMPLATES[Math.floor(Math.random() * MISSION_TEMPLATES.length)];
  const need = template.need();
  return {
    id: `m${Date.now().toString(36)}${seq}`,
    type: template.type,
    text: template.text(need),
    need,
    progress: 0,
    reward: Math.round(template.reward * (0.8 + Math.random() * 0.6)),
    claimed: false,
  };
}

export function refreshMissions(state, force = false) {
  const now = Date.now();
  const s = state.sect;
  const allClaimed = s.missions.length > 0 && s.missions.every((m) => m.claimed);
  if (!force && s.missions.length >= MISSION_COUNT && !allClaimed && now - s.lastRefresh < MISSION_REFRESH_MS) {
    return false;
  }
  if (!force && now - s.lastRefresh < 60 * 1000 && s.missions.length >= MISSION_COUNT) return false;
  s.missionSeq = (s.missionSeq || 0) + 1;
  s.missions = Array.from({ length: MISSION_COUNT }, (_, i) => makeMission(s.missionSeq * 10 + i));
  s.lastRefresh = now;
  return true;
}

// 수동 임무 갱신은 영석과 쿨다운을 소모한다. 무료 무한 리롤을 막는다.
export const MISSION_REROLL_COST = 120;
export const MISSION_REROLL_COOLDOWN = 60 * 1000;

export function rerollMissions(state) {
  const now = Date.now();
  if (now - (state.sect.lastReroll || 0) < MISSION_REROLL_COOLDOWN) {
    const wait = Math.ceil((MISSION_REROLL_COOLDOWN - (now - (state.sect.lastReroll || 0))) / 1000);
    return { ok: false, msg: `${wait}초 후에 다시 임무를 바꿀 수 있다.` };
  }
  if (state.player.stones < MISSION_REROLL_COST) {
    return { ok: false, msg: `영석이 부족하다. ${fmt(MISSION_REROLL_COST - state.player.stones)} 더 필요하다.` };
  }
  state.player.stones -= MISSION_REROLL_COST;
  state.sect.lastReroll = now;
  refreshMissions(state, true);
  return { ok: true, cost: MISSION_REROLL_COST };
}

export function joinSect(state, id) {
  const sect = SECTS.find((s) => s.id === id);
  if (!sect) return { ok: false, msg: '문파를 찾을 수 없다.' };
  if (state.sect.id) return { ok: false, msg: '이미 문파에 속해 있다.' };
  state.sect.id = id;
  state.sect.contribution = 0;
  state.sect.rank = 0;
  refreshMissions(state, true);
  pushLog('world', `${sect.name}(${sect.hanja})에 입문했다.`);
  hooks.render();
  return { ok: true };
}

export function leaveSect(state) {
  if (!state.sect.id) return { ok: false, msg: '문파에 속해 있지 않다.' };
  const sect = SECTS.find((s) => s.id === state.sect.id);
  state.sect.id = null;
  state.sect.contribution = 0;
  state.sect.missions = [];
  pushLog('world', `${sect ? sect.name : '문파'} 탈문.`);
  hooks.render();
  return { ok: true };
}

export function progressMission(state, type, amount = 1) {
  const s = state.sect;
  if (!s.missions?.length) return;
  let changed = false;
  for (const m of s.missions) {
    if (m.type === type && !m.claimed && m.progress < m.need) {
      m.progress = Math.min(m.need, m.progress + amount);
      changed = true;
    }
  }
  if (changed) hooks.renderStats(); // 자원 바만 갱신 — 전투 중 매 킬마다 화면 전체를 다시 그리지 않는다
}

export function claimMission(state, missionId) {
  const m = state.sect.missions.find((x) => x.id === missionId);
  if (!m) return { ok: false, msg: '임무를 찾을 수 없다.' };
  if (m.claimed) return { ok: false, msg: '이미 완료한 임무다.' };
  if (m.progress < m.need) return { ok: false, msg: '아직 임무를 마치지 못했다.' };
  m.claimed = true;
  const stats = computeStats(state);
  const stones = Math.round(m.reward * stats.stoneGain);
  state.player.stones += stones;
  const beforeRank = state.sect.rank;
  state.sect.contribution += Math.round(m.reward / 3);
  state.sect.rank = SECT_RANKS.reduce((acc, r, i) => (state.sect.contribution >= r.need ? i : acc), 0);
  if (state.sect.rank > beforeRank) {
    pushLog('world', `문파 계급이 『${SECT_RANKS[state.sect.rank].name}』으로 올랐다.`);
  }
  pushLog('world', `임무 완료 — 영석 ${fmt(stones)} 획득.`);
  hooks.render();
  return { ok: true, stones };
}

export function missionState(state) {
  const s = state.sect;
  if (!s.id) return { joined: false };
  refreshMissions(state);
  const rank = SECT_RANKS.reduce((acc, r, i) => (s.contribution >= r.need ? i : acc), 0);
  const next = SECT_RANKS[rank + 1];
  return {
    joined: true,
    sect: SECTS.find((x) => x.id === s.id),
    contribution: s.contribution,
    rank,
    next,
    missions: s.missions,
  };
}

/* ── 비무 ───────────────────────────────────────────── */

function powerFor(realm, star) {
  const atk = 10 * Math.pow(2.05, realm) * (1 + 0.14 * (star - 1));
  const hp = 130 * Math.pow(2.0, realm) * (1 + 0.12 * (star - 1));
  const def = 4 * Math.pow(1.95, realm) * (1 + 0.1 * (star - 1));
  return atk * 2 + hp * 0.2 + def * 3;
}

export function duelOpponent(state, id) {
  return DUELISTS.find((d) => d.id === id);
}

export function duelChance(state, duelist) {
  const stats = computeStats(state);
  const p = stats.atk * 2 + stats.maxHp * 0.2 + stats.def * 3;
  const d = powerFor(duelist.realm, duelist.star);
  return clamp(p / (p + d * 1.05), 0.04, 0.96);
}

export const DUEL_COOLDOWN = 20 * 1000;

export function duel(state, id) {
  const d = duelOpponent(state, id);
  if (!d) return { ok: false, msg: '상대를 찾을 수 없다.' };
  const now = Date.now();
  state.duel.lastAt = state.duel.lastAt || {};
  const last = state.duel.lastAt[id] || 0;
  if (now - last < DUEL_COOLDOWN) {
    const wait = Math.ceil((DUEL_COOLDOWN - (now - last)) / 1000);
    return { ok: false, msg: `${wait}초 후에 다시 도전할 수 있다.` };
  }
  state.duel.lastAt[id] = now;
  const chance = duelChance(state, d);
  const win = Math.random() < chance;
  const stats = computeStats(state);
  const reward = Math.round(d.reward * stats.stoneGain);

  if (win) {
    state.duel.wins += 1;
    state.player.stones += reward;
    if (!state.duel.cleared.includes(id)) state.duel.cleared.push(id);
    state.duel.rank = Math.max(state.duel.rank, DUELISTS.findIndex((x) => x.id === id) + 1);
    pushLog('world', `비무 승리 — ${d.name}에게 이겼다. 영석 ${fmt(reward)} 획득.`);
    progressMission(state, 'duel', 1);
    hooks.render();
    return { ok: true, win: true, reward, chance };
  }

  state.duel.losses += 1;
  const loss = Math.round(state.player.stones * 0.05);
  state.player.stones = Math.max(0, state.player.stones - loss);
  pushLog('world', `비무 패배 — ${d.name}에게 졌다. 영석 ${fmt(loss)} 손실.`);
  hooks.render();
  return { ok: true, win: false, loss, chance };
}

/* ── 유적 탐험 ───────────────────────────────────────── */

// 탐험 시작 시 지불하는 영력 비용 — 유적 등급(minRealm)이 높을수록 그 경지의 돌파 요구량에 비례해 커진다.
export const RUIN_SPIRIT_COST_RATE = 0.2;
export function ruinSpiritCost(state, ruin) {
  const need = spiritNeed(ruin?.minRealm ?? 0, 1, state.player.reincarnations || 0);
  return Math.max(1, Math.round(need * RUIN_SPIRIT_COST_RATE));
}

export function startRuin(state, ruinId) {
  const ruin = RUINS.find((r) => r.id === ruinId);
  if (!ruin) return { ok: false, msg: '유적을 찾을 수 없다.' };
  if (state.player.realm < ruin.minRealm) return { ok: false, msg: '아직 이 유적에 들어설 수 없다.' };
  if (state.ruins.active) return { ok: false, msg: '이미 탐험 중이다.' };
  const cost = ruinSpiritCost(state, ruin);
  if (state.player.spirit < cost) return { ok: false, msg: `영력이 부족하다. ${fmt(cost - state.player.spirit)} 더 필요하다.` };
  const now = Date.now();
  const duration = ruin.duration * 1000;
  state.player.spirit -= cost;
  state.ruins.active = {
    ruinId,
    startedAt: now,
    endsAt: now + duration,
    nextAt: now + duration / 5,
    interval: duration / 5,
    pending: null,
    events: 0,
    cost,
    gains: { stones: 0, items: 0, pills: 0, materials: 0, buffs: 0, damage: 0 },
  };
  pushLog('world', `${ruin.name} 탐험을 시작했다 — 영력 ${fmt(cost)} 소모.`);
  hooks.renderRuins();
  return { ok: true };
}

export function abandonRuin(state) {
  if (!state.ruins.active) return;
  state.ruins.active = null;
  pushLog('world', '탐험을 중단하고 돌아왔다.');
  hooks.renderRuins();
}

export function tickRuin(state) {
  const active = state.ruins.active;
  if (!active) return;
  const now = Date.now();

  if (active.pending) return;

  if (now >= active.endsAt) {
    finishRuin(state);
    return;
  }

  if (now >= active.nextAt) {
    const event = RUIN_EVENTS[Math.floor(Math.random() * RUIN_EVENTS.length)];
    active.pending = { ...event, rolledAt: now };
    active.nextAt = now + active.interval;
    hooks.renderRuins();
  }
}

export function ruinChoice(state, choiceIndex) {
  const active = state.ruins.active;
  if (!active || !active.pending) return { ok: false, msg: '진행 중인 사건이 없다.' };
  const choice = active.pending.choices[choiceIndex];
  if (!choice) return { ok: false, msg: '선택지를 찾을 수 없다.' };

  const stats = computeStats(state);
  const ruin = RUINS.find((r) => r.id === active.ruinId);
  const tier = (ruin?.minRealm ?? 0) + 1;
  const goodOdds = choice.kind === 'gamble' ? 0.5 : choice.kind === 'study' ? 0.68 : 0.85;
  const good = Math.random() < goodOdds;
  active.events += 1;

  let resultText = '';
  if (good) {
    const roll = Math.random();
    if (roll < 0.38) {
      // 영석
      const stones = Math.round((30 + 40 * tier) * (0.8 + Math.random() * 0.8) * stats.stoneGain);
      state.player.stones += stones;
      active.gains.stones += stones;
      resultText = `${choice.good} 영석 ${fmt(stones)} 획득.`;
    } else if (roll < 0.6) {
      // 법보(등급별 드롭)
      const item = dropArtifact(state, tier, 0.15);
      active.gains.items += 1;
      resultText = `${choice.good} 법보 『${item.name}』 획득.`;
    } else if (roll < 0.76) {
      // 단약
      const pill = grantRandomShopPill(state);
      active.gains.pills += 1;
      resultText = `${choice.good} 단약 『${pill.name}』 획득.`;
    } else if (roll < 0.9) {
      // 재료(오행)
      const element = ELEMENT_IDS[Math.floor(Math.random() * ELEMENT_IDS.length)];
      const grade = clamp(1 + Math.floor(tier / 3) + Math.floor(Math.random() * 2), 1, 5);
      let pool = materialsOf(element, grade);
      if (!pool.length) pool = materialsOf(element);
      const material = pool[Math.floor(Math.random() * pool.length)];
      if (material) {
        const qty = grade <= 2 ? 2 : 1;
        grantMaterial(state, material.id, qty, '유적');
        active.gains.materials += qty;
        resultText = `${choice.good} 재료 『${material.name}』 ${qty}개 획득.`;
      } else {
        const stones = Math.round((30 + 40 * tier) * stats.stoneGain);
        state.player.stones += stones;
        active.gains.stones += stones;
        resultText = `${choice.good} 영석 ${fmt(stones)} 획득.`;
      }
    } else {
      // 버프(增益) — 일시 능력치 상승
      const stat = ['atk', 'def', 'crit'][Math.floor(Math.random() * 3)];
      const now = Date.now();
      const cur = (state.player.buffs[`${stat}Until`] || 0) > now ? (state.player.buffs[stat] || 0) : 0;
      state.player.buffs[stat] = Math.max(cur, 0.1);
      state.player.buffs[`${stat}Until`] = Math.max(now, state.player.buffs[`${stat}Until`] || 0) + (3 + Math.random() * 2) * 60 * 1000;
      active.gains.buffs += 1;
      const statName = { atk: '공격', def: '방어', crit: '치명' }[stat];
      resultText = `${choice.good} ${statName}의 가호가 깃들었다(일시 상승).`;
    }
  } else {
    const dmg = Math.round(stats.maxHp * (0.18 + Math.random() * 0.12));
    state.player.hp = Math.max(1, state.player.hp - dmg);
    active.gains.damage += dmg;
    resultText = `${choice.bad || '위험을 무릅썼지만 대가가 있었다.'} 생명 ${fmt(dmg)} 감소.`;
  }

  active.pending = null;
  pushLog('world', `유적 — ${resultText}`);
  hooks.renderRuins();
  return { ok: true, good, text: resultText };
}

function finishRuin(state) {
  const active = state.ruins.active;
  if (!active) return;
  const ruin = RUINS.find((r) => r.id === active.ruinId);
  const stats = computeStats(state);
  const reward = Math.round((ruin?.reward || 1) * 45 * (1 + state.player.realm * 0.6) * stats.stoneGain);
  state.player.stones += reward;
  state.ruins.completed += 1;
  state.ruins.history.unshift({ ruinId: active.ruinId, at: Date.now(), reward, gains: active.gains });
  state.ruins.history = state.ruins.history.slice(0, 8);
  pushLog('world', `${ruin?.name || '유적'} 탐험 완료 — 영석 ${fmt(reward)} 획득.`);
  state.ruins.active = null;
  progressMission(state, 'ruin', 1);
  hooks.renderRuins();
}

export { BONDS, BOND_LEVELS, SECTS, SECT_RANKS, DUELISTS, RUINS, MISSION_REFRESH_MS };
