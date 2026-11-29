import { realmById, nextRealm } from '../../data/game.js?v=49';
import { activeSlot, activePlayer } from '../../core/state.js?v=49';
import { cost, chance } from './logic.js?v=49';

export function render(ctx) {
  const slot = activeSlot();
  const p = activePlayer();
  if (!slot || !p) return '<div class="card">캐릭터를 먼저 선택해 주세요.</div>';
  const next = nextRealm(p.realm);
  if (!next) return '<div class="card">이미 최종 경지입니다.</div>';
  const need = cost(p);
  const c = chance(slot);
  return `<div class="panel">
    <div class="panel-title"><img class="ui-icon sm" src="./assets/icons/sword.svg" alt="">경지 돌파</div>
    <div class="big-number">${realmById(p.realm).name} <small>→</small> <span class="gold">${next.name}</span></div>
    <div class="statline" style="margin-top:12px"><span>필요 영력</span><span class="gold">${need.toLocaleString()}</span></div>
    <div class="statline"><span>보유 영력</span><span>${Math.floor(p.spirit).toLocaleString()}</span></div>
    <div class="statline"><span>연속 실패 (천장)</span><span>${slot.pityCount}회</span></div>
    <div class="statline"><span>성공 확률</span><span class="gold">${(c * 100).toFixed(1)}%</span></div>
    <div class="chance-bar" style="margin:8px 0"><i style="width:${(c * 100).toFixed(1)}%"></i></div>
    <button class="action-btn primary" data-action="attempt" ${p.spirit < need ? 'disabled' : ''}>돌파 시도</button>
    <p class="muted">5회 연속 실패하면 다음 시도는 반드시 성공합니다.</p>
  </div>`;
}

