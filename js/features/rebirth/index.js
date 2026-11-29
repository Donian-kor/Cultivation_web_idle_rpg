import * as logic from './logic.js?v=44';
import * as ui from './ui.js?v=44';
import { toast } from '../../ui/components.js?v=44';

export const rebirth = {
  id: 'rebirth',
  screens: ['rebirth'],
  render: (ctx) => ui.render(ctx),
  tick(ctx) {
    const slot = ctx.activeSlot();
    if (!slot || !slot.player) return;
    if (slot.player.tribulationPending) {
      ui.renderTribulation(ctx, risk => {
        const r = logic.tribulationStep(ctx, risk);
        if (r && r.fail) { slot.rebirthPrompted = false; ui.renderRebirthPrompt(ctx, () => logic.rebirth(ctx)); }
      });
    } else if (slot.player.lifespan <= 0) {
      ui.renderRebirthPrompt(ctx, () => logic.rebirth(ctx));
    }
  },
  modal(ctx) {
    const slot = ctx.activeSlot();
    if (!slot) return;
    if (slot.player.tribulationPending) return;
    if (!slot.pendingRebirth && slot.player.lifespan > 0) return;
    ui.renderRebirthPrompt(ctx, () => {
      slot.pendingRebirth = false;
      logic.rebirth(ctx);
    });
  },
  actions: {
    'dao-passive': (ctx, el) => {
      if (logic.buyPassive(ctx, el.dataset.id)) toast('도행 패시브를 구매했다.');
      else toast('도행이 부족하다.');
    }
  }
};

