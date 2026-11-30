import { createSlot, createPlayer, activeSlot, markDirty, addLog } from '../../core/state.js?v=96';
import { MAX_SLOTS } from '../../core/constants.js?v=96';

export function create(ctx, name, portrait) {
  if (ctx.state.data.slots.length >= MAX_SLOTS) return null;
  const slot = createSlot(name, portrait);
  ctx.state.data.slots.push(slot);
  ctx.state.data.activeSlotId = slot.id;
  addLog(`새 수련자 ${slot.name}이(가) 수련을 시작했다.`);
  ctx.save();
  markDirty();
  return slot;
}

export function select(ctx, id) {
  const slot = ctx.state.data.slots.find(s => s.id === id);
  if (!slot) return false;
  slot.lastTick = Date.now();
  ctx.state.data.activeSlotId = id;
  ctx.save();
  markDirty();
  return true;
}

export function rename(ctx, name) {
  const slot = activeSlot();
  if (!slot || !name) return;
  slot.name = name;
  slot.player.name = name;
  addLog(`수련자의 이름이 ${name}(으)로 바뀌었다.`);
  ctx.save();
  markDirty();
}

export function remove(ctx, id) {
  const list = ctx.state.data.slots;
  const i = list.findIndex(s => s.id === id);
  if (i < 0) return;
  list.splice(i, 1);
  if (ctx.state.data.activeSlotId === id) ctx.state.data.activeSlotId = list.length ? list[0].id : null;
  ctx.save();
  markDirty();
}

