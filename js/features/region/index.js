import * as logic from './logic.js?v=98';
import * as ui from './ui.js?v=98';
import { markDirty } from '../../core/state.js?v=98';
import { toast } from '../../ui/components.js?v=98';

export const region = {
  id: 'region',
  screens: ['region'],
  render: (ctx) => ui.render(ctx),
  actions: {
    'region-group': (ctx, el) => {
      ui.toggleGroup(el.dataset.id);
      markDirty();
    },
    'region-move': (ctx, el) => {
      if (logic.move(ctx, el.dataset.id)) toast('지역을 이동했다.');
      else toast('아직 진입할 수 없는 지역이다.');
    }
  }
};

