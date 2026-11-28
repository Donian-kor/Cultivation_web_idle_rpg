import * as logic from './logic.js?v=17';
import * as ui from './ui.js?v=17';
import { toast } from '../../ui/components.js?v=17';

export const training = {
  id: 'training',
  screens: ['train'],
  render: (ctx) => ui.render(ctx),
  tick: (ctx, dt) => logic.tick(ctx, dt),
  actions: {
    'method': (ctx, el) => {
      const r = logic.setMethod(ctx, el.dataset.id);
      if (r && r.ok === false) toast(r.reason);
    },
    'advance': (ctx) => {
      const r = logic.advance(ctx);
      if (r && r.ok) toast(`${r.stage}성에 도달했다.`);
      else if (r && r.reason) toast(r.reason);
    }
  }
};
