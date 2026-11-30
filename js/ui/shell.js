import { esc, gauge } from './components.js?v=93';
import { realmById, nextRealm } from '../data/game.js?v=93';
import { activeSlot, activePlayer, formatYears } from '../core/state.js?v=93';
import { nextCost } from '../features/training/logic.js?v=93';
import { isUnlocked } from '../features/unlock/logic.js?v=93';
import { HERO_PORTRAITS } from '../data/assetMaps.js?v=93';

const SYSTEM_SCREENS = ['graph', 'lab', 'verify'];

function screenButton(ctx, s) {
  const unlocked = isUnlocked(activePlayer(), s.id);
  const activeScreen = SYSTEM_SCREENS.includes(ctx.state.screen) ? 'system' : ctx.state.screen;
  const active = activeScreen === s.id ? 'active' : '';
  const icon = s.icon ? esc(s.icon) + ' ' : '';
  return `<button data-action="screen" data-screen="${s.id}" class="${active}" ${unlocked ? '' : 'disabled title="아직 해금되지 않음"'}>${unlocked ? icon + esc(s.label) : '🔒 ' + esc(s.label)}</button>`;
}

export function renderNav(ctx) {
  const groups = ctx.groups || ['기본', '성장', '관계', '기록', '시스템'];
  // 기본으로 현재 화면이 속한 그룹을 펼칩니다.
  if (!ctx.state.openGroup) {
    const cur = ctx.screens.find(s => s.id === ctx.state.screen);
    ctx.state.openGroup = cur ? cur.group : groups[0];
  }
  const sidebar = groups.map(g => {
    const items = ctx.screens.filter(s => s.group === g && !s.hub && !s.hidden);
    if (!items.length) return '';
    const opened = ctx.state.openGroup === g;
    return `<div class="nav-group">
      <button class="nav-group-head" data-action="group-toggle" data-group="${esc(g)}">${esc(g)} <span class="nav-chevron">${opened ? '▾' : '▸'}</span></button>
      <div class="nav-group-body" style="display:${opened ? 'block' : 'none'}">${items.map(s => screenButton(ctx, s)).join('')}</div>
    </div>`;
  }).join('');
  document.getElementById('sidebar').innerHTML = `<h1>선로</h1>${sidebar}`;

  const hubs = ctx.screens.filter(s => s.hub);
  const currentScreen = ctx.screens.find(s => s.id === ctx.state.screen);
  const currentGroup = currentScreen ? currentScreen.group : null;
  document.getElementById('tabbar').innerHTML = hubs.map(s =>
    `<button data-action="screen" data-screen="${s.id}" class="${(ctx.state.screen === s.id || s.group === currentGroup) ? 'active' : ''}">${esc(s.icon || '')} ${esc(s.label)}</button>`
  ).join('');
}

export function openMore(ctx) {
  const root = document.getElementById('modal-root');
  if (root.querySelector('.modal')) return;
  const groups = ctx.groups || ['기본', '성장', '관계', '기록'];
  const body = groups.map(g => {
    const items = ctx.screens.filter(s => s.group === g);
    if (!items.length) return '';
    return `<div class="nav-title" style="margin-top:10px">${esc(g)}</div>
      <div class="more-grid">${items.map(s => screenButton(ctx, s)).join('')}</div>`;
  }).join('');
  root.innerHTML = `<div class="modal-back"><div class="modal">
    <h2>전체 메뉴</h2>${body}
    <button class="btn" id="more-close" style="margin-top:12px">닫기</button>
  </div></div>`;
  root.querySelector('#more-close').onclick = () => { root.innerHTML = ''; };
}

function goalCostBreakthrough(p) {
  const next = nextRealm(p.realm);
  return next ? next.initialHP * 100 : 1;
}

export function renderStatus(ctx) {
  const slot = activeSlot();
  const p = activePlayer();
  if (!p) return `<div class="hud"><h1>선로</h1><p class="muted">캐릭터를 선택해 주세요.</p></div>`;

  const activity = ctx.state.activity === '수련' ? '자동 수련 중'
    : ctx.state.activity === '전투' ? '자동 전투 중' : '대기 중';

  const goal = p.realmStage < 12 ? `${p.realmStage + 1}성 도달` : '경지 돌파 준비';
  const goalCost = p.realmStage < 12 ? nextCost(p) : goalCostBreakthrough(p);
  const goalPct = goalCost > 0 ? Math.min(100, p.spirit / goalCost * 100) : 0;
  const statusIcons = p.status ? `<div class="status-icons"><span class="status-icon" data-s="${esc(p.status.type)}">${esc(p.status.type)} ${Math.ceil((p.status.until - Date.now())/1000)}초</span></div>` : '';

  return `<div class="hud">
    <div class="hud-top">
      <div style="display:flex;align-items:center;gap:8px">
        <img class="char-portrait" src="${esc(HERO_PORTRAITS[p.portrait || 'male1'] || HERO_PORTRAITS.male1)}" alt="" onerror="this.style.display='none'">
        <div>
        <div class="realm-badge">${esc(slot.name)} · ${esc(realmById(p.realm).name)} ${p.realmStage}성</div>
        <div class="idle-mark"><i></i>${activity}</div>
      </div>
      <div class="resources">
        <span class="res-chip"><img class="ui-icon sm" src="./assets/icons/coins.svg" alt="">영석<b>${Math.round(p.stones).toLocaleString()}</b></span>
        <span class="res-chip"><img class="ui-icon sm" src="./assets/icons/mountain.svg" alt="">도행<b>${p.dao || 0}</b></span>
        <span class="res-chip"><img class="ui-icon sm" src="./assets/icons/moon.svg" alt="">인과<b>${(p.karma || 0).toFixed(1)}</b></span>
      </div>
    </div>
    <div class="gauge-wrap">
      ${gauge('HP', p.hp, p.hpMax, 'hp', 'hp')}
      ${gauge('영력', p.spirit, p.spiritMax, '', 'spirit')}
      ${gauge('수명 ' + formatYears(p.lifespan), p.lifespan, p.lifespanMax, 'life', 'life')}
    </div>
    ${statusIcons}
    <div class="objective">
      <div class="label"><img class="ui-icon sm" src="./assets/icons/scroll.svg" alt="">퀘스트 · 현재 목표</div>
      <div class="name">${esc(goal)} · ${Math.floor(p.spirit).toLocaleString()} / ${goalCost.toLocaleString()} 영력</div>
      <div class="bar"><i style="width:${goalPct.toFixed(1)}%"></i></div>
    </div>
  </div>`;
}

const LOG_FILTERS = ['전체', '전투', '아이템', '기타'];

export function renderLog(ctx) {
  const slot = activeSlot();
  const filter = ctx.state.logFilter || '전체';
  const tabs = LOG_FILTERS.map(f =>
    `<button data-action="log-filter" data-filter="${f}" class="${filter === f ? 'active' : ''}">${f}</button>`
  ).join('');

  const entries = slot ? slot.logBuffer.slice().reverse() : [];
  const lines = entries
    .map(e => typeof e === 'string' ? { time: '', text: e, type: '기타' } : e)
    .filter(e => filter === '전체' || e.type === filter)
    .map(e => `<div class="logline"><span class="time">${esc(e.time)}</span><span class="tag" data-type="${esc(e.type)}">${esc(e.type)}</span>${esc(e.text)}</div>`)
    .join('');

  const collapsed = document.getElementById('log-panel')?.classList.contains('collapsed');
  return `<div class="log-head"><h3><img class="ui-icon sm" src="./assets/icons/book.svg" alt="">기록</h3><button type="button" data-action="log-toggle">${collapsed ? '펼치기' : '접기'}</button></div><div class="log-tabs">${tabs}</div>
    ${lines || '<p class="muted">해당 기록이 없습니다.</p>'}`;
}

