import { esc, gauge } from './components.js?v=16';
import { realmById } from '../data/game.js?v=16';
import { activeSlot, activePlayer, formatYears } from '../core/state.js?v=16';

function screenButton(ctx, s) {
  return `<button data-action="screen" data-screen="${s.id}" class="${ctx.state.screen === s.id ? 'active' : ''}">${esc(s.label)}</button>`;
}

export function renderNav(ctx) {
  const groups = ctx.groups || ['기본', '성장', '관계', '기록'];
  const sidebar = groups.map(g => {
    const items = ctx.screens.filter(s => s.group === g);
    if (!items.length) return '';
    return `<div class="nav-group"><div class="nav-title">${esc(g)}</div>${items.map(s => screenButton(ctx, s)).join('')}</div>`;
  }).join('');
  document.getElementById('sidebar').innerHTML = `<h1>선로</h1>${sidebar}`;

  const primary = ctx.screens.filter(s => s.primary).map(s => screenButton(ctx, s)).join('');
  const moreActive = !ctx.screens.some(s => s.primary && s.id === ctx.state.screen) ? 'active' : '';
  document.getElementById('tabbar').innerHTML = `${primary}<button data-action="more-open" class="${moreActive}">더보기</button>`;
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

export function renderStatus(ctx) {
  const slot = activeSlot();
  const p = activePlayer();
  return `<div class="card"><div class="row" style="justify-content:space-between">
    <strong class="gold">${esc(slot ? slot.name : '선로')}</strong>
    <span class="muted">영석 ${p ? Math.round(p.stones) : 0}</span></div>
    ${p ? `<div class="stack">
      ${gauge('HP', p.hp, p.hpMax, 'hp', 'hp')}
      ${gauge('영력', p.spirit, p.spiritMax, '', 'spirit')}
      ${gauge('수명 ' + formatYears(p.lifespan), p.lifespan, p.lifespanMax, 'life', 'life')}
      <div class="statline"><span>${esc(realmById(p.realm).name)} ${p.realmStage}성</span>
      <span>공격 ${p.atk} · 치명타 ${(p.critRate * 100).toFixed(1)}%</span></div>
      <div class="statline"><span>인과</span><span>${(p.karma || 0).toFixed(2)}</span></div>
    </div>` : '<p class="muted">캐릭터를 선택해 주세요.</p>'}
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
    .map(e => `<div class="logline"><span class="time">${esc(e.time)}</span><span class="tag">${esc(e.type)}</span>${esc(e.text)}</div>`)
    .join('');

  return `<h3>기록</h3><div class="log-tabs">${tabs}</div>
    ${lines || '<p class="muted">해당 기록이 없습니다.</p>'}`;
}
