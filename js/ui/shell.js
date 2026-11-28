import { esc, gauge } from './components.js?v=13';
import { realmById } from '../data/game.js?v=13';
import { activeSlot, activePlayer, formatYears } from '../core/state.js?v=13';

export function renderNav(ctx) {
  const buttons = ctx.screens.map(s =>
    `<button data-action="screen" data-screen="${s.id}" class="${ctx.state.screen === s.id ? 'active' : ''}">${esc(s.label)}</button>`
  ).join('');
  document.getElementById('sidebar').innerHTML = `<h1>선로</h1>${buttons}`;
  document.getElementById('tabbar').innerHTML = buttons;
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
