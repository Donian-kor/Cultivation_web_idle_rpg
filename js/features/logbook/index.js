import * as ui from './ui.js?v=80';
import { story } from './logic.js?v=80';
import { activeSlot, markDirty } from '../../core/state.js?v=80';
import { toast } from '../../ui/components.js?v=80';

export const logbook = {
  id: 'logbook',
  screens: ['logbook'],
  render: (ctx) => ui.render(ctx),
  actions: {
    'log-story': (ctx) => {
      const slot = activeSlot();
      if (!slot) return;
      const key = `story-${Date.now()}`;
      story(ctx, key);
      ctx.save();
      markDirty();
      toast('기록을 하나 남겼다.');
    }
  }
};