import { state, activeSlot, markDirty, setScreen, addLog } from './core/state.js?v=6';
import * as storage from './core/save.js?v=6';
import { startTicker } from './core/tick.js?v=6';
import { render } from './ui/router.js?v=6';
import { updateNumbers } from './ui/patch.js?v=6';
import { character, handleImport } from './features/character/index.js?v=6';
import { training } from './features/training/index.js?v=6';
import { breakthrough } from './features/breakthrough/index.js?v=6';
import { battle } from './features/battle/index.js?v=6';
import { offline } from './features/offline/index.js?v=6';

const modules = [character, training, breakthrough, battle, offline];

const screens = [
  { id: 'train', label: '수련' },
  { id: 'break', label: '돌파' },
  { id: 'battle', label: '전투' },
  { id: 'offline', label: '오프라인' },
  { id: 'settings', label: '설정' },
  { id: 'select', label: '캐릭터' }
];

const ctx = {
  state,
  modules,
  screens,
  activeSlot,
  markDirty,
  setScreen,
  addLog,
  save: () => storage.save(state.data)
};

function boot() {
  const loaded = storage.load();
  if (loaded) state.data = loaded;

  const active = activeSlot();
  if (active) {
    const off = modules.find(m => m.id === 'offline');
    if (off && off.boot) off.boot(ctx);
    setScreen('train');
  } else {
    setScreen('select');
  }

  document.getElementById('app').addEventListener('click', (event) => {
    const el = event.target.closest('[data-action]');
    if (!el || el.disabled) return;
    const action = el.dataset.action;
    if (action === 'screen') { setScreen(el.dataset.screen); return; }
    if (action === 'log-filter') { state.logFilter = el.dataset.filter; markDirty(); return; }
    for (const m of modules) {
      if (m.actions && m.actions[action]) { m.actions[action](ctx, el); return; }
    }
  });

  document.getElementById('import-file').addEventListener('change', (event) => {
    handleImport(ctx, event.target.files[0]);
    event.target.value = '';
  });

  window.addEventListener('beforeunload', () => ctx.save());

  render(ctx);
  startTicker(ctx, modules);
}

boot();

setInterval(() => {
  if (state.dirty) render(ctx);
  else updateNumbers();
}, 250);
