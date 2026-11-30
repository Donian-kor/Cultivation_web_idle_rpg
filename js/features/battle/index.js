import * as logic from './logic.js?v=71';
import * as ui from './ui.js?v=71';

export const battle = {
  id: 'battle',
  screens: ['battle'],
  render: (ctx) => ui.render(ctx),
  tick: (ctx, dt) => logic.tick(ctx, dt),
  actions: {}
};

