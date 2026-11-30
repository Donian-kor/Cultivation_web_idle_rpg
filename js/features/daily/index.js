import * as logic from './logic.js?v=92';
import * as ui from './ui.js?v=92';
import { toast } from '../../ui/components.js?v=92';

export const daily = {
  id: 'daily',
  screens: ['daily'],
  render: (ctx) => ui.render(ctx),
  tick: (ctx, dt) => logic.tick(ctx, dt),
  actions: {
    'daily-claim': (ctx) => {
      if (logic.claim(ctx)) toast('오늘의 수련 보상을 수령했다.');
    }
  }
};
