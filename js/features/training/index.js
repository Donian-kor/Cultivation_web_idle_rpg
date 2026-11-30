import * as logic from './logic.js?v=98';
import * as ui from './ui.js?v=98';
import { toast, gameBanner } from '../../ui/components.js?v=98';

export const training = {
  id: 'training',
  screens: ['train'],
  render: (ctx) => ui.render(ctx),
  tick: (ctx, dt) => logic.tick(ctx, dt),
  actions: {
    'train-sub': (ctx, el) => { ctx.state.trainSub = el.dataset.id; ctx.markDirty(); },
    'method': (ctx, el) => {
      const r = logic.setMethod(ctx, el.dataset.id);
      if (r && r.ok === false) toast(r.reason);
    },
    'advance': (ctx) => {
      const r = logic.advance(ctx);
      if (r && r.ok) {
        toast(`${r.stage}성에 도달했다.`);
        if (r.stage === 9 || r.stage === 12) gameBanner(`${r.stage}성 달성`, '수련이 결실을 맺었다', '✦');
      }
      else if (r && r.reason) toast(r.reason);
    }
  }
};

