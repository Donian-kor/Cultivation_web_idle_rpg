import * as logic from './logic.js?v=96';
import * as ui from './ui.js?v=96';
import * as bondUi from '../bond/ui.js?v=96';
import { toast } from '../../ui/components.js?v=96';

export const social = {
  id: 'social',
  screens: ['sect', 'codex'],
  render(ctx) {
    if (!ctx.state.socialSub) ctx.state.socialSub = 'sect';
    const sub = ctx.state.socialSub;
    const chips = `<div class="sub-chip-bar">
      <button class="sub-chip ${sub === 'sect' ? 'active' : ''}" data-action="social-sub" data-id="sect">문파</button>
      <button class="sub-chip ${sub === 'bond' ? 'active' : ''}" data-action="social-sub" data-id="bond">인연</button>
      <button class="sub-chip ${sub === 'codex' ? 'active' : ''}" data-action="social-sub" data-id="codex">도감</button>
    </div>`;
    if (sub === 'bond') return chips + bondUi.render(ctx);
    if (sub === 'codex') return chips + ui.renderCodex(ctx);
    return chips + ui.renderSect(ctx);
  },
  modal(ctx) {
    if (!logic.mentorSeen(ctx)) ui.renderMentor(ctx, () => logic.markMentorSeen(ctx));
  },
  actions: {
    'join-sect': (ctx, el) => { if (logic.joinSect(ctx, el.dataset.id)) toast('문파에 입문했다.'); },
    'social-sub': (ctx, el) => { ctx.state.socialSub = el.dataset.id; ctx.markDirty(); }
  }
};

