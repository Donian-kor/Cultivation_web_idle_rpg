import * as logic from './logic.js?v=92';
import * as ui from './ui.js?v=92';

export const battle = {
  id: 'battle',
  screens: ['battle'],
  render: (ctx) => ui.render(ctx),
  tick: (ctx, dt) => logic.tick(ctx, dt),
  actions: {
    'battle-sub': (ctx, el) => { ctx.state.battleSub = el.dataset.id; ctx.markDirty(); }
  }
};

