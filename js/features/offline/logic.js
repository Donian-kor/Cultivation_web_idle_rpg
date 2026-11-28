import { activeSlot, addLog, markDirty } from '../../core/state.js?v=11';
import { rate, offlineMultiplier } from '../training/logic.js?v=11';

export function settle(ctx) {
  const slot = activeSlot();
  if (!slot) return null;
  const now = Date.now();
  let elapsed = (now - slot.lastTick) / 1000;
  slot.lastTick = now;

  if (!Number.isFinite(elapsed) || elapsed < 0) elapsed = 0;
  const capHours = slot.offlineCapHours;
  const capped = capHours === null ? elapsed : Math.min(elapsed, capHours * 3600);
  if (capped <= 0) return null;

  const p = slot.player;
  const gained = rate(p) * capped * offlineMultiplier(p);
  p.spirit += gained;
  if (Number.isFinite(p.lifespan)) p.lifespan = Math.max(0, p.lifespan - capped / 6);

  const summary = {
    seconds: Math.round(capped),
    hours: (capped / 3600).toFixed(1),
    gained: Math.round(gained),
    cap: capHours === null ? '무제한' : capHours + '시간'
  };
  addLog(`오프라인 ${summary.hours}시간: 영력 +${summary.gained.toLocaleString()} (한도 ${summary.cap})`);
  ctx.save();
  markDirty();
  return summary;
}
