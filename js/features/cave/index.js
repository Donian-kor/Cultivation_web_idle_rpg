import * as logic from './logic.js?v=91';
import * as ui from './ui.js?v=91';
import { toast } from '../../ui/components.js?v=91';

export const cave = {
  id: 'cave',
  screens: ['cave', 'relic'],
  tick: (ctx, dt) => logic.tick(ctx),
  render(ctx) {
    return ctx.state.screen === 'relic' ? ui.renderRelic(ctx) : ui.renderCave(ctx);
  },
  actions: {
    'facility': (ctx, el) => {
      if (logic.upgradeFacility(ctx, el.dataset.id)) toast('시설을 승급했다.');
      else toast('영석이 부족하다.');
    },
    'craft': (ctx, el) => {
      if (logic.craft(ctx, el.dataset.id)) toast('재료를 만들었다.');
      else toast('연단실 또는 영석이 부족하다.');
    },
    'expedition': (ctx, el) => {
      if (logic.startExpedition(ctx, el.dataset.id)) toast('탐험을 시작했다.');
    }
  }
};

