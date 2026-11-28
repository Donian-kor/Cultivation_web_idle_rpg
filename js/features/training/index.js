import * as logic from './logic.js?v=10';
import * as ui from './ui.js?v=10';
import { toast } from '../../ui/components.js?v=10';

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
      if (logic.advance(ctx)) toast('소경계가 승급되었다.');
    }
  }
};
