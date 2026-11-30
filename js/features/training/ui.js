import { esc } from '../../ui/components.js?v=79';
import { realmById } from '../../data/game.js?v=79';
import { activePlayer } from '../../core/state.js?v=79';
import { METHODS, rate, nextCost, methodInfo, stoneMultiplier } from './logic.js?v=79';

const METHOD_ICONS = { 평상: 'cloud', 운기: 'sparkles', 폐관: 'cave', 생사: 'flame' };

export function render(ctx) {
  const p = activePlayer();
  if (!p) return '<div class="card">캐릭터를 먼저 선택해 주세요.</div>';
  const cost = nextCost(p);
  const perSec = rate(p);
  const eta = cost > p.spirit && perSec > 0 ? Math.ceil((cost - p.spirit) / perSec) : 0;
  const saengsaLeft = p.saengsaUntil > Date.now() ? Math.ceil((p.saengsaUntil - Date.now()) / 60000) : 0;

  const methods = METHODS.map(m => {
    const blocked = m.id === '생사' && (p.bloodElixir || 0) < 1 && !saengsaLeft;
    return `<button class="train-method ${p.method === m.id ? 'active' : ''}" data-action="method" data-id="${m.id}" ${blocked ? 'disabled title="혈련단 필요"' : ''}>
      <img class="ui-icon sm" src="./assets/icons/${METHOD_ICONS[m.id]}.svg" alt="">
      <b>${m.name}</b><small>×${m.mult}</small>
    </button>`;
  }).join('');

  const stats = [
    ['정신력', `${Math.round(p.mentalPower)} / 100`],
    ['영석 배율', `×${stoneMultiplier(p)}`],
    ['혈련단', `${p.bloodElixir || 0}개`],
    ...(saengsaLeft ? [['생사 잔여', `${saengsaLeft}분`]] : [])
  ].map(([k, v]) => `<span class="train-stat"><span>${k}</span><b>${v}</b></span>`).join('');

  return `<div class="panel train-compact">
    <div class="panel-title"><img class="ui-icon sm" src="./assets/icons/sparkles.svg" alt="">수련 · ${esc(realmById(p.realm).name)} ${p.realmStage}성 <span class="muted">${esc(methodInfo(p).desc)}</span></div>
    <div class="train-head">
      <div class="train-rate">
        <span class="label">영력 획득</span>
        <div class="big-number"><span data-val="rate">+${perSec.toFixed(1)}</span> <small>/ 초</small></div>
      </div>
      <div class="train-methods">${methods}</div>
      <div class="train-goal">
        <span class="label">다음 성까지</span>
        <strong class="gold">${cost.toLocaleString()} 영력</strong>
        <small>예상 ${eta}초</small>
      </div>
    </div>
    <div class="train-stats">${stats}</div>
    <div class="train-actions">
      <button class="btn primary" data-action="advance" ${p.spirit < cost ? 'disabled' : ''}><kbd>1</kbd> 승급</button>
      <button class="btn" data-action="screen" data-screen="break"><kbd>2</kbd> 돌파</button>
      <button class="btn" data-action="screen" data-screen="battle"><kbd>3</kbd> 전투</button>
    </div>
  </div>`;
}
