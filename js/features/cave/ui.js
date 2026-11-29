import { activePlayer } from '../../core/state.js?v=39';
import { REGIONS, regionById } from '../../data/game.js?v=39';
import { facilityCost } from './logic.js?v=39';

export function renderCave(ctx) {
  const p = activePlayer();
  if (!p) return '<div class="card">캐릭터를 먼저 선택해 주세요.</div>';
  const keys = ['영맥', '수련실', '연단실'];
  const facilityIcons = { 영맥: 'mountain', 수련실: 'book', 연단실: 'flame' };
  return `<h2><img class="ui-icon" src="./assets/icons/cave.svg" alt="">동부</h2>
    <p class="muted">보유 영석 ${Math.round(p.stones)} · 영맥/수련실은 수련 효율 +5%/급, 연단실은 특수 재료 제작을 해금합니다.</p>
    ${keys.map(k => `<div class="card">
      <div class="row" style="justify-content:space-between"><strong><img class="ui-icon sm" src="./assets/icons/${facilityIcons[k]}.svg" alt="">${k}</strong><span>${p.cave[k] || 0}급</span></div>
      <button class="btn" data-action="facility" data-id="${k}" ${p.stones < facilityCost(p, k) ? 'disabled' : ''}>승급 (영석 ${facilityCost(p, k)})</button>
    </div>`).join('')}
    <h3>연단</h3>
    <div class="row">
      ${[['응축단','sparkles'], ['정화령','potion'], ['원만단','gem']].map(([r,icon]) => `<button class="btn icon-btn" data-action="craft" data-id="${r}" ${p.cave.연단실 < 1 ? 'disabled' : ''}><img class="ui-icon sm" src="./assets/icons/${icon}.svg" alt="">${r}</button>`).join('')}
    </div>
    <p class="muted">연단실 1급 이상 필요. 비용: 응축단 500 / 정화령 800 / 원만단 1,200 영석.</p>`;
}

export function renderRelic(ctx) {
  const p = activePlayer();
  if (!p) return '<div class="card">캐릭터를 먼저 선택해 주세요.</div>';
  if (p.expedition) {
    const left = Math.max(0, Math.ceil((p.expedition.until - Date.now()) / 60000));
    return `<h2>유적 탐험</h2><div class="card"><p>${regionById(p.expedition.regionId).name} 탐험 중</p><p class="gold">잔여 ${left}분</p></div>`;
  }
  return `<h2>유적 탐험</h2>
    <p class="muted">3시간 동안 탐험하고 영석과 응축단을 가져옵니다. 한 번에 하나만 가능합니다.</p>
    ${REGIONS.filter(r => ['giyeon', 'hyeollyeon', 'taeheo'].includes(r.id)).map(r => `<div class="card">
      <strong>${r.name}</strong>
      <span class="muted">영석 ×${r.stoneMult}</span>
      <button class="btn primary" data-action="expedition" data-id="${r.id}" style="margin-left:10px">탐험 시작</button>
    </div>`).join('')}`;
}

