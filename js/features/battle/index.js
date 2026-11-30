import * as logic from './logic.js?v=81';
import * as ui from './ui.js?v=81';

export const battle = {
  id: 'battle',
  screens: ['battle'],
  render: (ctx) => ui.render(ctx),
  tick: (ctx, dt) => logic.tick(ctx, dt),
  actions: {}
};

