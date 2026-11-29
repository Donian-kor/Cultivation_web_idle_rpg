import * as logic from './logic.js?v=58';
import * as ui from './ui.js?v=58';

export const events = {
  id: 'events',
  screens: [],
  tick(ctx) {
    if (logic.maybeTrigger(ctx)) ui.renderModal(ctx, i => logic.resolve(ctx, i));
  },
  modal(ctx) {
    ui.renderModal(ctx, i => logic.resolve(ctx, i));
  },
  renderModal(ctx) {
    ui.renderModal(ctx, i => logic.resolve(ctx, i));
  },
  actions: {}
};

