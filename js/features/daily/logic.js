import { activeSlot, activePlayer, addLog, markDirty } from '../../core/state.js?v=44';
import { rate } from '../training/logic.js?v=44';

export const SPIRIT_GOAL = 50000;
export const EVENT_GOAL = 1;
export const REWARD = 200;

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function ensure(ctx) {
  const slot = activeSlot();
  if (!slot) return null;
  const key = todayKey();
  if (!slot.daily || slot.daily.date !== key) {
    slot.daily = { date: key, spirit: 0, events: 0, claimed: false };
  }
  return slot.daily;
}

export function tick(ctx, dt) {
  const daily = ensure(ctx);
  const p = activePlayer();
  if (!daily || !p) return;
  const before = daily.spirit;
  daily.spirit += rate(p) * dt;
  if (before < SPIRIT_GOAL && daily.spirit >= SPIRIT_GOAL) addLog('오늘의 수련 목표: 영력 50,000 달성!', '기타');
}

export function onEvent(ctx) {
  const daily = ensure(ctx);
  if (!daily) return;
  daily.events += 1;
  if (daily.events === EVENT_GOAL) addLog('오늘의 수련 목표: 기연 1회 조우 달성!', '기타');
  markDirty();
}

export function complete(daily) {
  if (!daily) return false;
  return daily.spirit >= SPIRIT_GOAL && daily.events >= EVENT_GOAL;
}

export function claim(ctx) {
  const daily = ensure(ctx);
  const p = activePlayer();
  if (!daily || !p || daily.claimed || !complete(daily)) return false;
  p.stones += REWARD;
  daily.claimed = true;
  addLog(`오늘의 수련 보상: 영석 +${REWARD}`, '아이템');
  ctx.save();
  markDirty();
  return true;
}
