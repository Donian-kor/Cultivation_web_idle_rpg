import { TICK_MS, SAVE_EVERY_TICKS } from './constants.js?v=58';
import { bump as telBump } from './telemetry.js?v=58';

let pendingSeconds = 0;

export function startTicker(ctx, modules) {
  let last = performance.now();
  return setInterval(() => {
    const now = performance.now();
    const dt = Math.min(now - last, 1000) / 1000;
    last = now;
    if (!ctx.activeSlot()) return;
    pendingSeconds += dt;
    const activity = ctx.state.activity;
    for (const m of modules) {
      if (typeof m.tick !== 'function') continue;
      if (m.id === 'training' && activity !== '수련') continue;
      if (m.id === 'battle' && activity !== '전투') continue;
      m.tick(ctx, dt);
    }
    ctx.state.tickCount++;
    if (ctx.state.tickCount % 120 === 0) {
      telBump('playSeconds', Math.round(pendingSeconds));
      pendingSeconds = 0;
      const slot = ctx.activeSlot();
      if (slot) {
        slot.history.push({ t: Date.now(), spirit: Math.round(slot.player.spirit), stones: Math.round(slot.player.stones) });
        if (slot.history.length > 120) slot.history.shift();
      }
    }
    if (ctx.state.tickCount % SAVE_EVERY_TICKS === 0) ctx.save();
  }, TICK_MS);
}

