import { TICK_MS, SAVE_EVERY_TICKS } from './constants.js?v=25';

export function startTicker(ctx, modules) {
  let last = performance.now();
  return setInterval(() => {
    const now = performance.now();
    const dt = Math.min(now - last, 1000) / 1000;
    last = now;
    if (!ctx.activeSlot()) return;
    const activity = ctx.state.activity;
    for (const m of modules) {
      if (typeof m.tick !== 'function') continue;
      if (m.id === 'training' && activity !== '수련') continue;
      if (m.id === 'battle' && activity !== '전투') continue;
      m.tick(ctx, dt);
    }
    ctx.state.tickCount++;
    if (ctx.state.tickCount % SAVE_EVERY_TICKS === 0) ctx.save();
  }, TICK_MS);
}
