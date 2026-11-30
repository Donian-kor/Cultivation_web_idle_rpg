import { state, activeSlot, markDirty, setScreen, addLog } from './core/state.js?v=92';
import * as storage from './core/save.js?v=92';
import { startTicker } from './core/tick.js?v=92';
import { render } from './ui/router.js?v=92';
import { updateNumbers } from './ui/patch.js?v=92';
import { toast } from './ui/components.js?v=92';
import * as shell from './ui/shell.js?v=92';
import { character, handleImport } from './features/character/index.js?v=92';
import { training } from './features/training/index.js?v=92';
import { breakthrough } from './features/breakthrough/index.js?v=92';
import { battle } from './features/battle/index.js?v=92';
import { region } from './features/region/index.js?v=92';
import { REGION_IMG } from './features/region/ui.js?v=92';
import { growth } from './features/growth/index.js?v=92';
import { events } from './features/events/index.js?v=92';
import { cave } from './features/cave/index.js?v=92';
import { social } from './features/social/index.js?v=92';
import { rebirth } from './features/rebirth/index.js?v=92';
import { bond } from './features/bond/index.js?v=92';
import { arena } from './features/arena/index.js?v=92';
import { daily } from './features/daily/index.js?v=92';
import { logbook } from './features/logbook/index.js?v=92';
import { verify } from './features/verify/index.js?v=92';
import { system } from './features/system/index.js?v=92';
import { hub } from './features/hub/index.js?v=92';
import { offline } from './features/offline/index.js?v=92';
import { graph } from './features/graph/index.js?v=92';
import { share } from './features/share/index.js?v=92';
import { lab } from './features/lab/index.js?v=92';
import { loadPrefs, applyPrefs, savePrefs } from './core/prefs.js?v=92';
import { initAudio, setSound, sfx } from './core/audio.js?v=92';
import { bump as telemetryBump } from './core/telemetry.js?v=92';
import { loadContent } from './data/loader.js?v=92';
import { REGIONS } from './data/game.js?v=92';

let appliedRegionKey = '';
function applyRegionBg() {
  const region = REGIONS.find(r => r.id === state.regionId);
  if (!region) return;
  const key = `${region.realm}:${region.id}`;
  if (appliedRegionKey === key) return;
  appliedRegionKey = key;

  // 지역별 개별 배경 이미지를 적용합니다.
  const imgFile = REGION_IMG[region.id] || 'region_00.jpg';
  document.body.style.setProperty('--region-bg', `url('/assets/generated/regions/${imgFile}')`);
  document.body.style.setProperty('--region-bg-size', 'cover');
  document.body.style.setProperty('--region-bg-pos', 'center');
}

const modules = [character, training, breakthrough, battle, region, growth, events, cave, social, rebirth, bond, arena, daily, logbook, share, offline, system, graph, lab, verify, hub];

const screens = [
  { id: 'train', label: '수련', group: '기본', primary: true },
  { id: 'battle', label: '전투', group: '기본', primary: true },
  { id: 'region', label: '지역', group: '기본', primary: true },
  { id: 'break', label: '돌파', group: '기본', primary: true },
  { id: 'arts', label: '공법', group: '성장' },
  { id: 'skills', label: '법술', group: '성장' },
  { id: 'treasure', label: '법보', group: '성장' },
  { id: 'cave', label: '동부', group: '성장' },
  { id: 'relic', label: '유적', group: '성장' },
  { id: 'sect', label: '문파', group: '관계' },
  { id: 'codex', label: '도감', group: '관계', hidden: true },
  { id: 'bond', label: '인연', group: '관계', hidden: true },
  { id: 'arena', label: '비무', group: '관계', hidden: true },
  { id: 'daily', label: '오늘의 수련', group: '기록', hidden: true },
  { id: 'logbook', label: '수련 기록', group: '기록', hidden: true },
  { id: 'share', label: '수련 카드', group: '기록', hidden: true },
  { id: 'offline', label: '오프라인', group: '기록' },
  { id: 'rebirth', label: '환생', group: '기록', hidden: true },
  { id: 'settings', label: '설정', group: '기록' },
  { id: 'system', label: '시스템', group: '시스템', hidden: true },
  { id: 'select', label: '캐릭터', group: '시스템' },
  { id: 'hub-basic', label: '기본', group: '기본', primary: true, hub: true, icon: '⚔️' },
  { id: 'hub-growth', label: '성장', group: '성장', primary: true, hub: true, icon: '📈' },
  { id: 'hub-relation', label: '관계', group: '관계', primary: true, hub: true, icon: '🤝' },
  { id: 'hub-record', label: '기록', group: '기록', primary: true, hub: true, icon: '📜' },
  { id: 'hub-system', label: '시스템', group: '시스템', primary: true, hub: true, icon: '⚙️' }
];

const GROUPS = ['기본', '성장', '관계', '기록', '시스템'];

const ctx = {
  state,
  modules,
  screens,
  groups: GROUPS,
  prefs: loadPrefs(),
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

function enterGame(screen) {
  const title = document.getElementById('title-screen');
  if (title) title.classList.add('hidden');
  document.body.classList.remove('title-mode');
  setScreen(screen || (activeSlot() ? 'train' : 'select'));
}

async function boot() {
  await loadContent();
  document.body.classList.add('title-mode');
  applyPrefs(ctx.prefs);
  setSound(ctx.prefs.sound);
  telemetryBump('sessions');

  const initAudioOnce = () => { initAudio(); window.removeEventListener('pointerdown', initAudioOnce); };
  window.addEventListener('pointerdown', initAudioOnce);

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  document.getElementById('title-start').onclick = () => enterGame();
  document.getElementById('title-manage').onclick = () => enterGame('select');

  document.getElementById('actionbar').innerHTML = `
    <button data-action="screen" data-screen="train">수련</button>
    <button class="primary" data-action="advance">승급</button>
    <button data-action="screen" data-screen="break">돌파</button>`;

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
    sfx('click');
    const action = el.dataset.action;
    if (action === 'screen') {
      document.getElementById('modal-root').innerHTML = '';
      setScreen(el.dataset.screen);
      return;
    }
    if (action === 'group-toggle') { ctx.state.openGroup = (ctx.state.openGroup === el.dataset.group) ? null : el.dataset.group; render(ctx); return; }
    if (action === 'log-filter') { state.logFilter = el.dataset.filter; markDirty(); return; }
    if (action === 'log-toggle') {
      const panel = document.getElementById('log-panel');
      const collapsed = panel.classList.toggle('collapsed');
      el.textContent = collapsed ? '펼치기' : '접기';
      return;
    }
    for (const m of modules) {
      if (m.actions && m.actions[action]) { m.actions[action](ctx, el); return; }
    }
  });

  window.addEventListener('keydown', (event) => {
    const tag = event.target && event.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || event.target.isContentEditable) return;
    if (event.key === 'Escape') { document.getElementById('modal-root').innerHTML = ''; return; }
    if (document.body.classList.contains('title-mode')) return;
    if (state.screen !== 'train') return;
    if (event.key === '1') {
      const training = modules.find(m => m.id === 'training');
      if (training && training.actions.advance) training.actions.advance(ctx);
      event.preventDefault();
    } else if (event.key === '2') {
      setScreen('break'); event.preventDefault();
    } else if (event.key === '3') {
      setScreen('battle'); event.preventDefault();
    }
  });

  document.getElementById('app').addEventListener('input', (event) => {
    const el = event.target.closest('[data-lab]');
    if (!el) return;
    state.labParams = state.labParams || { spiritMult: 1, costMult: 1, hpMult: 1 };
    state.labParams[el.dataset.lab] = Number(el.value);
    markDirty();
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
  applyRegionBg();
  if (state.dirty) render(ctx);
  else updateNumbers();
  for (const m of modules) {
    if (typeof m.modal === 'function') m.modal(ctx);
  }
}, 250);

