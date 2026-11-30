// 오늘의 수련 — 날짜 기준으로 초기화되는 일일 과제

import { computeStats } from '../core/state.js';
import { pushLog } from '../core/log.js';
import { hooks } from '../core/runtime.js';
import { fmt } from '../core/util.js';
import { record } from './logbook.js';

export const DAILY_GOALS = [
  { key: 'spirit', label: '오늘의 영력', need: 50000, stones: 200, dao: 5 },
  { key: 'events', label: '기연 조우', need: 1, stones: 150, dao: 10 },
  { key: 'kills', label: '요괴 처치', need: 20, stones: 150, dao: 5 },
];

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function ensureDaily(state) {
  const key = todayKey();
  if (state.daily.date !== key) {
    state.daily = { date: key, spirit: 0, events: 0, kills: 0, claimed: [] };
  }
  return state.daily;
}

export function tickDaily(state, dt) {
  ensureDaily(state);
  state.daily.spirit += computeStats(state).spiritRate * dt;
}

export function onDailyEvent(state) {
  const d = ensureDaily(state);
  d.events += 1;
  hooks.renderStats();
}

export function onDailyKill(state, amount = 1) {
  const d = ensureDaily(state);
  d.kills += amount;
}

export function dailyProgress(state, goal) {
  const d = ensureDaily(state);
  return Math.min(goal.need, d[goal.key] || 0);
}

export function claimDaily(state, key) {
  const goal = DAILY_GOALS.find((g) => g.key === key);
  if (!goal) return { ok: false, msg: '알 수 없는 과제다.' };
  const d = ensureDaily(state);
  if (d.claimed.includes(key)) return { ok: false, msg: '이미 보상을 받았다.' };
  if ((d[goal.key] || 0) < goal.need) return { ok: false, msg: '아직 과제를 마치지 못했다.' };
  d.claimed.push(key);
  state.player.stones += goal.stones;
  state.player.dao += goal.dao;
  pushLog('system', `오늘의 수련 「${goal.label}」 완료 — 영석 ${fmt(goal.stones)} · 도행 ${goal.dao}`);
  record(state, `daily-${d.date}-${key}`, `오늘의 수련 — ${goal.label}을 마쳤다.`);
  hooks.render();
  return { ok: true, stones: goal.stones, dao: goal.dao };
}
