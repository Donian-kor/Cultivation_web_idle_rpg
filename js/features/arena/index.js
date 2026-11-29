import * as logic from './logic.js?v=70';
import * as ui from './ui.js?v=70';
import { toast } from '../../ui/components.js?v=70';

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

