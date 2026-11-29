import * as logic from './logic.js?v=34';
import * as io from './io.js?v=34';
import * as ui from './ui.js?v=34';
import { confirmDialog, promptDialog, toast } from '../../ui/components.js?v=34';
import { activeSlot } from '../../core/state.js?v=34';

export const character = {
  id: 'character',
  screens: ['select', 'settings'],

  render(ctx) {
    return ctx.state.screen === 'settings' ? ui.renderSettings(ctx) : ui.renderSelect(ctx);
  },

  actions: {
    'char-new': (ctx) => promptDialog('새 수련자', '무명', name => {
      const slot = logic.create(ctx, name);
      if (slot) { ctx.setScreen('train'); toast(`${name}의 수련이 시작되었다.`); }
      else alert('캐릭터는 최대 8명까지 만들 수 있습니다.');
    }),
    'char-select': (ctx, el) => {
      if (logic.select(ctx, el.dataset.id)) {
        const offline = ctx.modules.find(m => m.id === 'offline');
        if (offline && offline.boot) offline.boot(ctx);
        ctx.setScreen('train');
      }
    },
    'char-rename': (ctx, el) => {
      const slot = ctx.state.data.slots.find(s => s.id === el.dataset.id);
      promptDialog('이름 변경', slot ? slot.name : '', name => logic.rename(ctx, name));
    },
    'char-delete': (ctx, el) => {
      const slot = ctx.state.data.slots.find(s => s.id === el.dataset.id);
      if (!slot) return;
      confirmDialog('캐릭터 삭제', `${slot.name}을(를) 삭제합니다. 복구할 수 없습니다.`, () => {
        logic.remove(ctx, slot.id);
        ctx.setScreen('select');
        toast('캐릭터를 삭제했다.');
      });
    },
    'export': (ctx) => { io.download(ctx); toast('저장 파일을 내보냈다.'); },
    'import-open': () => document.getElementById('import-file').click()
  }
};

export function handleImport(ctx, file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const text = String(reader.result);
    const beforeCount = ctx.state.data.slots.length;
    confirmDialog(
      '저장 파일 가져오기',
      `현재 캐릭터 ${beforeCount}명이 이 파일로 교체됩니다. 계속할까요?`,
      () => {
        const ok = io.applyImport(ctx, text);
        toast(ok ? '저장 파일을 가져왔다.' : '올바르지 않은 파일입니다.');
        if (ok) ctx.setScreen('select');
      }
    );
  };
  reader.readAsText(file);
}
