import * as logic from './logic.js?v=17';
import * as ui from './ui.js?v=17';
import { toast } from '../../ui/components.js?v=17';

export const offline = {
  id: 'offline',
  screens: ['offline'],
  render: (ctx) => ui.render(ctx),
  boot(ctx) {
    const result = logic.settle(ctx);
    if (result) {
      ctx.state.lastOffline = result;
      toast(`오프라인 ${result.hours}시간 · 영력 +${result.gained.toLocaleString()}`);
    }
    return result;
  },
  actions: {}
};
