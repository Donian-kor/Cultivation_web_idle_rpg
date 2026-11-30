import * as logic from './logic.js?v=79';
import * as ui from './ui.js?v=79';
import { toast, gameBanner } from '../../ui/components.js?v=79';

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
      else if (r.reason === '12성 도달 필요') toast('해당 경지 12성에 도달해야 돌파할 수 있다.');
      else if (r.reason === '영력 부족') toast('영력이 부족하다.');
      else toast(`돌파 실패… 연속 ${r.pity}회`);
    }
  }
};

