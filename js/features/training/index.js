import * as logic from './logic.js?v=4';
import * as ui from './ui.js?v=4';
import { toast } from '../../ui/components.js?v=4';

export const training = {
  id: 'training',
  screens: ['train'],
  render: (ctx) => ui.render(ctx),
  tick: (ctx, dt) => logic.tick(ctx, dt),
  actions: {
    'method': (ctx, el) => { logic.setMethod(ctx, el.dataset.id); },
    'advance': (ctx) => {
      if (logic.advance(ctx)) toast('소경계가 승급되었다.');
    }
  }
};
