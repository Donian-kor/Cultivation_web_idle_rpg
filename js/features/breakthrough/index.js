import * as logic from './logic.js?v=40';
import * as ui from './ui.js?v=40';
import { toast, gameBanner } from '../../ui/components.js?v=40';

export const breakthrough = {
  id: 'breakthrough',
  screens: ['break'],
  render: (ctx) => ui.render(ctx),
  actions: {
    'attempt': (ctx) => {
      const r = logic.attempt(ctx);
      if (!r) return;
      if (r.ok) {
        toast(`돌파 성공! ${r.realm}`);
        gameBanner('경지 돌파', `${r.realm}에 진입했다`, '⚔');
      }
      else if (r.reason === '영력 부족') toast('영력이 부족하다.');
      else toast(`돌파 실패… 연속 ${r.pity}회`);
    }
  }
};

