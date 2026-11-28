import { state, activeSlot, markDirty, setScreen, addLog } from './core/state.js?v=14';
import * as storage from './core/save.js?v=14';
import { startTicker } from './core/tick.js?v=14';
import { render } from './ui/router.js?v=14';
import { updateNumbers } from './ui/patch.js?v=14';
import { character, handleImport } from './features/character/index.js?v=14';
import { training } from './features/training/index.js?v=14';
import { breakthrough } from './features/breakthrough/index.js?v=14';
import { battle } from './features/battle/index.js?v=14';
import { region } from './features/region/index.js?v=14';
import { growth } from './features/growth/index.js?v=14';
import { events } from './features/events/index.js?v=14';
import { cave } from './features/cave/index.js?v=14';
import { social } from './features/social/index.js?v=14';
import { rebirth } from './features/rebirth/index.js?v=14';
import { bond } from './features/bond/index.js?v=14';
import { arena } from './features/arena/index.js?v=14';
import { offline } from './features/offline/index.js?v=14';

const modules = [character, training, breakthrough, battle, region, growth, events, cave, social, rebirth, bond, arena, offline];

const screens = [
  { id: 'train', label: '수련' },
  { id: 'battle', label: '전투' },
  { id: 'region', label: '지역' },
  { id: 'break', label: '돌파' },
  { id: 'arts', label: '공법' },
  { id: 'skills', label: '법술' },
  { id: 'treasure', label: '법보' },
  { id: 'cave', label: '동부' },
  { id: 'relic', label: '유적' },
  { id: 'sect', label: '문파' },
  { id: 'codex', label: '도감' },
  { id: 'bond', label: '인연' },
  { id: 'arena', label: '비무' },
  { id: 'rebirth', label: '환생' },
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
    state.regionId = active.regionId || 'cheongun';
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
  for (const m of modules) {
    if (typeof m.modal === 'function') m.modal(ctx);
  }
}, 250);
