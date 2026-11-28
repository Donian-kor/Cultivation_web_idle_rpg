import { state, activeSlot, markDirty, setScreen, addLog } from './core/state.js?v=15';
import * as storage from './core/save.js?v=15';
import { startTicker } from './core/tick.js?v=15';
import { render } from './ui/router.js?v=15';
import { updateNumbers } from './ui/patch.js?v=15';
import { toast } from './ui/components.js?v=15';
import { character, handleImport } from './features/character/index.js?v=15';
import { training } from './features/training/index.js?v=15';
import { breakthrough } from './features/breakthrough/index.js?v=15';
import { battle } from './features/battle/index.js?v=15';
import { region } from './features/region/index.js?v=15';
import { growth } from './features/growth/index.js?v=15';
import { events } from './features/events/index.js?v=15';
import { cave } from './features/cave/index.js?v=15';
import { social } from './features/social/index.js?v=15';
import { rebirth } from './features/rebirth/index.js?v=15';
import { bond } from './features/bond/index.js?v=15';
import { arena } from './features/arena/index.js?v=15';
import { verify } from './features/verify/index.js?v=15';
import { offline } from './features/offline/index.js?v=15';

const modules = [character, training, breakthrough, battle, region, growth, events, cave, social, rebirth, bond, arena, verify, offline];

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
  { id: 'verify', label: '검증' },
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
  save: () => {
    const ok = storage.save(state.data);
    if (!ok) toast('저장하지 못했습니다. 브라우저 저장 공간을 확인하세요.');
    return ok;
  }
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

  window.addEventListener('storage', (event) => {
    if (event.key === storage.SAVE_KEY) {
      storage.markRemote();
      toast('다른 탭에서 저장 기록이 감지되었습니다. 이 탭에서는 저장을 중단합니다.');
    }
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
