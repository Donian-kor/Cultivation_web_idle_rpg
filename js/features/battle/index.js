import * as logic from './logic.js?v=79';
import * as ui from './ui.js?v=79';

export const battle = {
  id: 'battle',
  screens: ['battle'],
  render: (ctx) => ui.render(ctx),
  tick: (ctx, dt) => logic.tick(ctx, dt),
  actions: {}
};

