import { esc } from '../../ui/components.js?v=41';
import { realmById } from '../../data/game.js?v=41';
import { activePlayer } from '../../core/state.js?v=41';
import { METHODS, rate, nextCost, methodInfo, stoneMultiplier } from './logic.js?v=41';

const METHOD_ICONS = { 평상: 'cloud', 운기: 'sparkles', 폐관: 'cave', 생사: 'flame' };

export function render(ctx) {
  const p = activePlayer();
  if (!p) return '<div class="card">캐릭터를 먼저 선택해 주세요.</div>';
  const cost = nextCost(p);
  const perSec = rate(p);
  const eta = cost > p.spirit && perSec > 0 ? Math.ceil((cost - p.spirit) / perSec) : 0;
  return `<div class="panel">
    <div class="panel-title"><img class="ui-icon sm" src="./assets/icons/sparkles.svg" alt="">수련 · ${esc(realmById(p.realm).name)} ${p.realmStage}성</div>
    <div class="big-number"><span data-val="rate">+${perSec.toFixed(1)}</span> <small>영력 / 초</small></div>
    <p class="muted">${esc(methodInfo(p).desc)}</p>
  </div>

  <div class="panel">
    <div class="panel-title"><img class="ui-icon sm" src="./assets/icons/leaf.svg" alt="">수련 방식</div>
    <div class="method-grid">${METHODS.map(m => {
      const blocked = m.id === '생사' && (p.bloodElixir || 0) < 1 && !(p.saengsaUntil > Date.now());
      return `<button class="method-card ${p.method === m.id ? 'active' : ''}" data-action="method" data-id="${m.id}" ${blocked ? 'disabled title="혈련단 필요"' : ''}>
        <img class="ui-icon" src="./assets/icons/${METHOD_ICONS[m.id]}.svg" alt=""><b>${m.name}</b><br><small>×${m.mult}</small>
      </button>`;
    }).join('')}</div>
    <div class="statline" style="margin-top:10px"><span>정신력</span><span>${Math.round(p.mentalPower)} / 100</span></div>
    <div class="statline"><span>전투 영석 배율</span><span>×${stoneMultiplier(p)}</span></div>
    <div class="statline"><span>혈련단</span><span>${p.bloodElixir || 0}개</span></div>
    ${p.saengsaUntil > Date.now() ? `<div class="statline"><span>생사수련 잔여</span><span>${Math.ceil((p.saengsaUntil - Date.now()) / 60000)}분</span></div>` : ''}
  </div>

  <div class="panel">
    <div class="panel-title"><img class="ui-icon sm" src="./assets/icons/mountain.svg" alt="">소경계 승급</div>
    <div class="statline"><span>다음 성까지</span><span class="gold">${cost.toLocaleString()} 영력</span></div>
    <div class="statline"><span>예상 시간</span><span>${eta}초</span></div>
    <div class="hotbar">
      <button class="hotkey primary" data-action="advance" ${p.spirit < cost ? 'disabled' : ''}><kbd>1</kbd>승급<small>${cost.toLocaleString()} 영력</small></button>
      <button class="hotkey" data-action="screen" data-screen="break"><kbd>2</kbd>돌파<small>경지 상승</small></button>
      <button class="hotkey" data-action="screen" data-screen="battle"><kbd>3</kbd>전투<small>자동 전투</small></button>
    </div>
  </div>`;
}

