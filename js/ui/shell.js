import { esc, gauge } from './components.js?v=4';
import { realmById } from '../data/game.js?v=4';
import { activeSlot, activePlayer, formatYears } from '../core/state.js?v=4';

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
      ${gauge('HP', p.hp, p.hpMax, 'hp')}
      ${gauge('영력', p.spirit, p.spiritMax)}
      ${gauge('수명 ' + formatYears(p.lifespan), p.lifespan, p.lifespanMax, 'life')}
      <div class="statline"><span>${esc(realmById(p.realm).name)} ${p.realmStage}성</span>
      <span>공격 ${p.atk} · 치명타 ${(p.critRate * 100).toFixed(1)}%</span></div>
    </div>` : '<p class="muted">캐릭터를 선택해 주세요.</p>'}
  </div>`;
}

export function renderLog(ctx) {
  const slot = activeSlot();
  const lines = slot ? slot.logBuffer.slice().reverse().map(l => `<div class="logline">${esc(l)}</div>`).join('') : '';
  return `<h3>전투 기록</h3>${lines || '<p class="muted">아직 기록이 없습니다.</p>'}`;
}
