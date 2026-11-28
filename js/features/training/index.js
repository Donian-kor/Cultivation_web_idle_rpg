import * as logic from './logic.js';
import * as ui from './ui.js';
import { toast } from '../../ui/components.js';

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
