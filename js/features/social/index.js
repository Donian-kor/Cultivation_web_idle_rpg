import * as logic from './logic.js?v=58';
import * as ui from './ui.js?v=58';
import { toast } from '../../ui/components.js?v=58';

export const social = {
  id: 'social',
  screens: ['sect', 'codex'],
  render(ctx) {
    return ctx.state.screen === 'codex' ? ui.renderCodex(ctx) : ui.renderSect(ctx);
  },
  modal(ctx) {
    if (!logic.mentorSeen(ctx)) ui.renderMentor(ctx, () => logic.markMentorSeen(ctx));
  },
  actions: {
    'join-sect': (ctx, el) => { if (logic.joinSect(ctx, el.dataset.id)) toast('문파에 입문했다.'); }
  }
};

