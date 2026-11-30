import * as logic from './logic.js?v=91';
import * as io from './io.js?v=91';
import * as ui from './ui.js?v=91';
import { confirmDialog, promptDialog, toast } from '../../ui/components.js?v=91';
import { activeSlot } from '../../core/state.js?v=91';
import { take as snapshotTake, restore as snapshotRestore } from '../../core/snapshot.js?v=91';
import { HERO_PORTRAITS } from '../../data/assetMaps.js?v=91';
import { savePrefs } from '../../core/prefs.js?v=91';
import { setSound } from '../../core/audio.js?v=91';
import { exportJSON as telemetryExport } from '../../core/telemetry.js?v=91';

export const character = {
  id: 'character',
  screens: ['select', 'settings'],

  render(ctx) {
    if (ctx.state.screen === 'settings') {
      if (!ctx.state.settingsSub) ctx.state.settingsSub = 'settings';
      const sub = ctx.state.settingsSub;
      const chips = `<div class="sub-chip-bar">
        <button class="sub-chip ${sub === 'settings' ? 'active' : ''}" data-action="settings-sub" data-id="settings">설정</button>
        <button class="sub-chip ${sub === 'system' ? 'active' : ''}" data-action="settings-sub" data-id="system">시스템</button>
      </div>`;
      if (sub === 'system') {
        const sys = ctx.modules.find(m => m.id === 'system');
        return chips + (sys && sys.render ? sys.render(ctx) : '');
      }
      return chips + ui.renderSettings(ctx);
    }
    return ui.renderSelect(ctx);
  },

  actions: {
    'settings-sub': (ctx, el) => { ctx.state.settingsSub = el.dataset.id; ctx.markDirty(); },
    'char-new': (ctx) => {
      const root = document.getElementById('modal-root');
      const portraits = [
        { id: 'male1', label: '남자 1' },
        { id: 'male2', label: '남자 2' },
        { id: 'female1', label: '여자 1' },
        { id: 'female2', label: '여자 2' }
      ];
      let selected = 'male1';
      root.innerHTML = `<div class="modal-back"><div class="modal" style="width:min(520px,94vw)">
        <h2>새 수련자</h2>
        <div class="row" style="margin:8px 0">
          <label style="flex:1">이름 <input id="new-name" type="text" value="무명" style="width:100%;padding:6px 8px;margin-top:4px"></label>
        </div>
        <div class="panel-title" style="margin-top:10px">초상화 선택</div>
        <div class="portrait-grid" id="portrait-grid">
          ${portraits.map(p => `<button type="button" class="portrait-tile ${p.id === selected ? 'selected' : ''}" data-portrait="${p.id}">
            <img src="${HERO_PORTRAITS[p.id]}" alt="${p.label}">
            <span>${p.label}</span>
          </button>`).join('')}
        </div>
        <div class="row" style="margin-top:12px;justify-content:flex-end">
          <button class="btn" id="char-new-cancel">취소</button>
          <button class="btn primary" id="char-new-ok">시작</button>
        </div>
      </div></div>`;
      const grid = root.querySelector('#portrait-grid');
      grid.addEventListener('click', (e) => {
        const btn = e.target.closest('.portrait-tile');
        if (!btn) return;
        selected = btn.dataset.portrait;
        grid.querySelectorAll('.portrait-tile').forEach(b => b.classList.toggle('selected', b.dataset.portrait === selected));
      });
      root.querySelector('#char-new-cancel').onclick = () => { root.innerHTML = ''; };
      root.querySelector('#char-new-ok').onclick = () => {
        const name = root.querySelector('#new-name').value.trim() || '무명';
        const slot = logic.create(ctx, name, selected);
        root.innerHTML = '';
        if (slot) { ctx.setScreen('train'); toast(`${name}의 수련이 시작되었다.`); }
        else alert('캐릭터는 최대 8명까지 만들 수 있습니다.');
      };
    },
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
        snapshotTake(ctx.state.data, `삭제 전 ${slot.name}`);
        logic.remove(ctx, slot.id);
        ctx.setScreen('select');
        toast('캐릭터를 삭제했다.');
      });
    },
    'export': (ctx) => { io.download(ctx); toast('저장 파일을 내보냈다.'); },
    'import-open': () => document.getElementById('import-file').click(),
    'set-theme': (ctx, el) => {
      ctx.prefs.theme = el.dataset.id;
      savePrefs(ctx.prefs);
      toast('테마를 바꿨다.');
    },
    'set-font': (ctx, el) => {
      ctx.prefs.fontScale = Number(el.dataset.id);
      savePrefs(ctx.prefs);
      toast('글자 크기를 바꿨다.');
    },
    'toggle-sound': (ctx) => {
      ctx.prefs.sound = !ctx.prefs.sound;
      savePrefs(ctx.prefs);
      setSound(ctx.prefs.sound);
      toast(ctx.prefs.sound ? '소리를 켰다.' : '소리를 껐다.');
    },
    'telemetry-export': (ctx) => {
      const blob = new Blob([telemetryExport()], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = 'seonro-telemetry.json'; a.click();
      URL.revokeObjectURL(url);
      toast('플레이 기록을 내보냈다.');
    },
    'snapshot-restore': (ctx, el) => {
      const data = snapshotRestore(el.dataset.id);
      if (!data) return;
      confirmDialog('스냅샷 복원', '현재 상태가 이 스냅샷으로 교체됩니다. 계속할까요?', () => {
        ctx.state.data = data;
        ctx.save();
        ctx.markDirty();
        ctx.setScreen('select');
        toast('스냅샷을 복원했다.');
      });
    }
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
        snapshotTake(ctx.state.data, '가져오기 전');
        const ok = io.applyImport(ctx, text);
        toast(ok ? '저장 파일을 가져왔다.' : '올바르지 않은 파일입니다.');
        if (ok) ctx.setScreen('select');
      }
    );
  };
  reader.readAsText(file);
}

