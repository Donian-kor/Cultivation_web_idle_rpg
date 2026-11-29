import { activeSlot, addLog, markDirty } from '../../core/state.js?v=39';

export function ensure(ctx) {
  const slot = activeSlot();
  if (!slot) return null;
  if (!Array.isArray(slot.logbook)) slot.logbook = [];
  return slot;
}

export function record(ctx, key, text) {
  const slot = ensure(ctx);
  if (!slot) return;
  const life = slot.player.reincarnationCount || 0;
  if (slot.logbook.some(e => e.key === key && e.life === life)) return;
  slot.logbook.push({ key, life, text, date: Date.now() });
  addLog(text, '기타');
  markDirty();
}
