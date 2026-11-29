import { activeSlot, addLog, markDirty } from '../../core/state.js?v=64';
import { next as rngNext } from '../../core/rng.js?v=64';
import { realmById } from '../../data/game.js?v=64';
import { LOG_TEMPLATES, buildStory } from './templates.js?v=64';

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

export function story(ctx, key) {
  const slot = ensure(ctx);
  if (!slot) return;
  const life = slot.player.reincarnationCount || 0;
  if (slot.logbook.some(e => e.key === key && e.life === life)) return;
  const id = 'l' + String(1 + Math.floor(rngNext() * LOG_TEMPLATES.length)).padStart(2, '0');
  const text = buildStory(id, () => rngNext());
  slot.logbook.push({ key, life, text, date: Date.now() });
  markDirty();
}