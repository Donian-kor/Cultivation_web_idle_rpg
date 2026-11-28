import { esc } from '../../ui/components.js?v=5';
import { realmById } from '../../data/game.js?v=5';
import { activePlayer } from '../../core/state.js?v=5';
import { METHODS, rate, nextCost, methodInfo, stoneMultiplier } from './logic.js?v=5';

export function render(ctx) {
  const p = activePlayer();
  if (!p) return '<div class="card">캐릭터를 먼저 선택해 주세요.</div>';
  const cost = nextCost(p);
  const perSec = rate(p);
  const eta = cost > p.spirit && perSec > 0 ? Math.ceil((cost - p.spirit) / perSec) : 0;
  return `<h2>수련</h2>
  <div class="card">
    <div class="row" style="justify-content:space-between">
      <span>${esc(realmById(p.realm).name)} ${p.realmStage}성</span>
      <span class="gold">+${perSec.toFixed(1)} 영력/초</span>
    </div>
    <h3 style="margin-top:12px">수련 방식</h3>
    <div class="row">${METHODS.map(m => `<button class="btn ${p.method === m.id ? 'primary' : ''}" data-action="method" data-id="${m.id}">${m.name} ×${m.mult}</button>`).join('')}</div>
    <p class="muted">${esc(methodInfo(p).desc)}</p>
    <div class="statline"><span>정신력</span><span>${Math.round(p.mentalPower)} / 100</span></div>
    <div class="statline"><span>전투 영석 배율</span><span>×${stoneMultiplier(p)}</span></div>
    <h3 style="margin-top:12px">소경계 승급</h3>
    <p>다음 성까지 <span class="gold">${cost.toLocaleString()}</span> 영력 · 예상 ${eta}초</p>
    <button class="btn primary" data-action="advance" ${p.spirit < cost ? 'disabled' : ''}>승급한다</button>
  </div>
  <div class="card">
    <h3>돌파</h3>
    <p class="muted">경지 돌파는 별도 화면에서 확인합니다.</p>
    <button class="btn" data-action="screen" data-screen="break">돌파 화면으로</button>
  </div>`;
}
