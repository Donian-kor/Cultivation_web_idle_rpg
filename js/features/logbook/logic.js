import { activeSlot, addLog, markDirty } from '../../core/state.js?v=45';
import { realmById } from '../../data/game.js?v=45';
import { buildStory } from './templates.js?v=45';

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
  const text = buildStory('l' + String(1 + Math.floor(Math.random() * 40)).padStart(2, '0'), () => Math.random());
  slot.logbook.push({ key, life, text, date: Date.now() });
  markDirty();
}

export function storyForRealmChange(ctx, targetRealmId) {
  const text = `${realmById(targetRealmId).name}에 들어섰다.`;
  story(ctx, `realm-${targetRealmId}`);
  record(ctx, `realm2-${targetRealmId}`, text);
}