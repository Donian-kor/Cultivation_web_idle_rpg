import * as ui from './ui.js?v=96';
import { isUnlocked } from '../unlock/logic.js?v=96';

export const hub = {
  id: 'hub',
  screens: ['hub-basic', 'hub-growth', 'hub-manage'],
  render(ctx) {
    return ui.render(ctx);
  }
};