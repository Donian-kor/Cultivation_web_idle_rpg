import * as logic from './logic.js?v=95';
import * as ui from './ui.js?v=95';

export const battle = {
  id: 'battle',
  screens: ['battle'],
  render: (ctx) => ui.render(ctx),
  tick: (ctx, dt) => logic.tick(ctx, dt),
  actions: {
    'battle-sub': (ctx, el) => { ctx.state.battleSub = el.dataset.id; ctx.markDirty(); }
  }
};

