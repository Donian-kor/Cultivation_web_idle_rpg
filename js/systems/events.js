// 기연(奇緣) — 시간제 랜덤 사건과 선택지 해결

import { EVENTS, eventById } from '../data/events.js';
import { reagentById } from '../data/cave.js';
import { computeStats } from '../core/state.js';
import { pushLog } from '../core/log.js';
import { hooks } from '../core/runtime.js';
import { fmt } from '../core/util.js';
import { record } from './logbook.js';
import { onDailyEvent } from './daily.js';

export const EVENT_INTERVAL = 4 * 60 * 1000;
export const EVENT_COOLDOWN = 90 * 1000;

// 전투 중 0.0025% 확률로 기연을 띄운다.
export const BATTLE_EVENT_CHANCE = 0.000025;

// 전투 화면에서 매 틱 호출된다. 당첨되면 기연을 예약하고 그 사건을 돌려준다.
// (모달은 호출하는 쪽에서 띄운다.)
export function rollBattleEvent(state) {
  const box = state.events;
  if (box.pending) return null;
  if (Date.now() < (box.cooldownUntil || 0)) return null;
  if (Math.random() >= BATTLE_EVENT_CHANCE) return null;
  const realm = state.player.realm;
  const pool = EVENTS.filter((e) => realm >= e.minRealm && realm <= e.maxRealm);
  if (!pool.length) return null;
  const picked = pool[Math.floor(Math.random() * pool.length)];
  box.pending = { id: picked.id, since: Date.now() };
  pushLog('world', `기연 — ${picked.title}(${picked.hanja})`);
  return picked;
}

function schedule(state) {
  state.events.nextAt = Date.now() + EVENT_INTERVAL * (0.8 + Math.random() * 0.4);
}

export function tickEvents(state) {
  const ev = state.events;
  if (ev.pending || Date.now() < ev.nextAt) return false;
  const realm = state.player.realm;
  const pool = EVENTS.filter((e) => realm >= e.minRealm && realm <= e.maxRealm);
  if (!pool.length) {
    schedule(state);
    return false;
  }
  const picked = pool[Math.floor(Math.random() * pool.length)];
  ev.pending = { id: picked.id, since: Date.now() };
  pushLog('world', `기연 — ${picked.title}(${picked.hanja})`);
  hooks.render();
  return true;
}

export function resolveEvent(state, index) {
  const box = state.events;
  if (!box.pending) return { ok: false, msg: '진행 중인 기연이 없다.' };
  const event = eventById(box.pending.id);
  const choice = event?.choices[index];
  if (!choice) return { ok: false, msg: '선택지를 찾을 수 없다.' };

  const cost = choice.cost || {};
  if (cost.reagent) {
    const have = state.cave.reagents[cost.reagent] || 0;
    if (have < 1) return { ok: false, msg: `${reagentById(cost.reagent)?.name || '재료'}이 없다.` };
    state.cave.reagents[cost.reagent] = have - 1;
  }

  const stats = computeStats(state);
  const reward = choice.reward || {};
  const parts = [];
  if (reward.stones) {
    state.player.stones += reward.stones;
    parts.push(`영석 ${fmt(reward.stones)}`);
  }
  if (reward.spiritScale) {
    const gain = Math.round(stats.spiritRate * reward.spiritScale * (1 + state.player.realm * 0.25));
    state.player.spirit += gain;
    state.stats.totalSpirit += gain;
    parts.push(`영력 ${fmt(gain)}`);
  }
  if (reward.dao) {
    state.player.dao += reward.dao;
    parts.push(`도행 ${reward.dao}`);
  }
  if (reward.qi) {
    state.player.qi = Math.max(state.player.qi, Math.min(100, reward.qi));
    parts.push('기 회복');
  }
  if (reward.hp) {
    if (reward.hp < 0) {
      state.player.hp = Math.max(1, state.player.hp + stats.maxHp * reward.hp);
      parts.push('생명 감소');
    } else {
      state.player.hp = Math.min(stats.maxHp, state.player.hp + stats.maxHp * reward.hp);
      parts.push('생명 회복');
    }
  }
  if (reward.reagent) {
    state.cave.reagents[reward.reagent] = (state.cave.reagents[reward.reagent] || 0) + 1;
    parts.push(`${reagentById(reward.reagent)?.name || '재료'} 획득`);
  }
  if (reward.contribution && state.sect.id) {
    state.sect.contribution += reward.contribution;
    parts.push(`공헌도 ${reward.contribution}`);
  }

  box.pending = null;
  box.cooldownUntil = Date.now() + EVENT_COOLDOWN;
  box.resolved += 1;
  state.progress.lifeEvents = (state.progress.lifeEvents || 0) + 1; // 이번 생 기연 — 기억 조각 정산용. §수명기획서 14.1
  box.history.unshift({ id: event.id, title: event.title, choice: choice.label, text: choice.text, at: Date.now() });
  box.history = box.history.slice(0, 20);
  schedule(state);

  const tail = parts.length ? ` — ${parts.join(' · ')}` : '';
  pushLog('world', `기연 — ${choice.text}${tail}`);
  record(state, `event-${event.id}-${state.player.reincarnations}`, `${event.title} — ${choice.label}을 택했다.`);
  onDailyEvent(state);
  hooks.render();
  return { ok: true, text: choice.text, parts };
}

export function eventRemaining(state) {
  if (state.events.pending) return 0;
  return Math.max(0, state.events.nextAt - Date.now());
}
