import * as logic from './logic.js?v=15';
import * as ui from './ui.js?v=15';
import { toast } from '../../ui/components.js?v=15';

export const arena = {
  id: 'arena',
  screens: ['arena'],
  render: (ctx) => ui.render(ctx),
  actions: {
    'arena-challenge': (ctx, el) => {
      const r = logic.challenge(ctx, el.dataset.id);
      if (r) toast(r.win ? `승리! (예상 승률 ${r.winRate}%)` : `패배… (예상 승률 ${r.winRate}%)`);
    }
  }
};
