import * as ui from './ui.js?v=42';
import { activePlayer, activeSlot } from '../../core/state.js?v=42';
import { toast } from '../../ui/components.js?v=42';

export const share = {
  id: 'share',
  screens: ['share'],
  render: (ctx) => ui.render(ctx),
  actions: {
    'share-png': (ctx) => { ui.downloadPng(ctx); toast('카드를 저장했다.'); },
    'share-copy': async (ctx) => {
      const p = activePlayer();
      const slot = activeSlot();
      if (!p || !slot) return;
      try {
        await navigator.clipboard.writeText(ui.cardText(p, slot));
        toast('텍스트를 복사했다.');
      } catch {
        toast('복사에 실패했다.');
      }
    }
  }
};
