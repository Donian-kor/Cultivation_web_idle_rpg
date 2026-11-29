import * as logic from './logic.js?v=40';
import * as ui from './ui.js?v=40';
import { toast } from '../../ui/components.js?v=40';

export const region = {
  id: 'region',
  screens: ['region'],
  render: (ctx) => ui.render(ctx),
  actions: {
    'region-move': (ctx, el) => {
      if (logic.move(ctx, el.dataset.id)) toast('지역을 이동했다.');
      else toast('아직 진입할 수 없는 지역이다.');
    }
  }
};

