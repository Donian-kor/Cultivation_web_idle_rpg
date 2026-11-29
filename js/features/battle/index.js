import * as logic from './logic.js?v=19';
import * as ui from './ui.js?v=19';

export const battle = {
  id: 'battle',
  screens: ['battle'],
  render: (ctx) => ui.render(ctx),
  tick: (ctx, dt) => logic.tick(ctx, dt),
  actions: {}
};
