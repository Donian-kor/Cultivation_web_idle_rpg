import { activePlayer, addLog, markDirty } from '../../core/state.js?v=71';
import { REGIONS, regionById, regionUnlocked } from '../../data/game.js?v=71';

export function move(ctx, id) {
  const p = activePlayer();
  const region = regionById(id);
  if (!p || !regionUnlocked(p, region)) return false;

  ctx.state.regionId = region.id;
  const slot = ctx.state.data.slots.find(s => s.id === ctx.state.data.activeSlotId);
  if (slot) slot.regionId = region.id;
  ctx.state.enemy = null;
  ctx.state.spawnCount = 0;
  ctx.state.lastPlayerHit = null;
  ctx.state.lastEnemyHit = null;
  ctx.state.combatLog = [];

  addLog(`${region.name}(으)로 이동했다.`, '기타');
  ctx.save();
  markDirty();
  return true;
}

export function list(ctx) {
  const p = activePlayer();
  return REGIONS.map(r => ({ ...r, unlocked: p ? regionUnlocked(p, r) : false, current: r.id === ctx.state.regionId }));
}

