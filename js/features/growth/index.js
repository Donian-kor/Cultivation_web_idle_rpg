import * as logic from './logic.js?v=99';
import * as ui from './ui.js?v=99';
import { toast } from '../../ui/components.js?v=99';

export const growth = {
  id: 'growth',
  screens: ['arts', 'skills', 'treasure'],
  render(ctx) {
    if (ctx.state.screen === 'skills') return ui.renderSkills(ctx);
    if (ctx.state.screen === 'treasure') return ui.renderTreasure(ctx);
    return ui.renderArts(ctx);
  },
  actions: {
    'equip-art': (ctx, el) => { if (logic.setTechnique(ctx, el.dataset.id)) toast('공법을 장착했다.'); },
    'toggle-spell': (ctx, el) => {
      if (!logic.toggleSpell(ctx, el.dataset.id)) toast('법술은 최대 2개까지 장착됩니다.');
    },
    'strategy': (ctx, el) => { logic.setStrategy(ctx, el.dataset.id); },
    'upgrade-treasure': (ctx) => {
      if (logic.upgradeTreasure(ctx)) toast('법보를 강화했다.');
      else toast('영석이 부족하다.');
    },
    'equip-treasure': (ctx, el) => {
      if (logic.equipTreasure(ctx, el.dataset.id)) toast('법보를 장착했다.');
      else toast('보유하지 않은 법보입니다.');
    },
    'use-item': (ctx, el) => {
      if (logic.useItem(ctx, el.dataset.id)) toast('아이템을 사용했다.');
      else toast('아이템이 부족합니다.');
    }
  }
};

