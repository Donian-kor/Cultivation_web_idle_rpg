import { realmById, nextRealm } from '../../data/game.js?v=72';
import { activeSlot, activePlayer } from '../../core/state.js?v=72';
import { cost, chance } from './logic.js?v=72';

export function render(ctx) {
  const slot = activeSlot();
  const p = activePlayer();
  if (!slot || !p) return '<div class="card">캐릭터를 먼저 선택해 주세요.</div>';
  const next = nextRealm(p.realm);
  if (!next) return '<div class="card">이미 최종 경지입니다.</div>';
  const need = cost(p);
  const c = chance(slot);
  const ready = (p.realmStage || 1) >= 12;
  return `<div class="panel">
    <div class="panel-title"><img class="ui-icon sm" src="./assets/icons/sword.svg" alt="">경지 돌파</div>
    <div class="big-number">${realmById(p.realm).name} <small>→</small> <span class="gold">${next.name}</span></div>
    <div class="statline" style="margin-top:12px"><span>필요 영력</span><span class="gold">${need.toLocaleString()}</span></div>
    <div class="statline"><span>보유 영력</span><span>${Math.floor(p.spirit).toLocaleString()}</span></div>
    <div class="statline"><span>연속 실패 (천장)</span><span>${slot.pityCount}회</span></div>
    <div class="statline"><span>현재 단계</span><span class="${ready ? 'gold' : ''}">${p.realmStage}성 ${ready ? '(돌파 가능)' : '(12성 필요)'}</span></div>
    <div class="statline"><span>성공 확률</span><span class="gold">${(c * 100).toFixed(1)}%</span></div>
    <div class="chance-bar" style="margin:8px 0"><i style="width:${(c * 100).toFixed(1)}%"></i></div>
    <button class="action-btn primary" data-action="attempt" ${!ready || p.spirit < need ? 'disabled' : ''}>${ready ? '돌파 시도' : '12성 도달 전에는 돌파할 수 없습니다'}</button>
    <p class="muted">각 경지는 12성까지 수련한 뒤 돌파할 수 있습니다. 5회 연속 실패하면 다음 시도는 반드시 성공합니다.</p>
  </div>`;
}

