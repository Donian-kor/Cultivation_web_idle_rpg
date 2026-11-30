import * as ui from './ui.js?v=91';
import { isUnlocked } from '../unlock/logic.js?v=91';

export const hub = {
  id: 'hub',
  screens: ['hub-basic', 'hub-growth', 'hub-relation', 'hub-record', 'hub-system'],
  render(ctx) {
    return ui.render(ctx);
  }
};