import { esc } from '../../ui/components.js?v=49';
import { realmById, monsterForRegion, regionById } from '../../data/game.js?v=49';
import { activePlayer } from '../../core/state.js?v=49';
import { list } from './logic.js?v=49';

export function render(ctx) {
  const p = activePlayer();
  const cards = list(ctx).map(r => {
    const stateLabel = r.current ? '현재 지역' : r.unlocked ? '이동 가능' : '잠김';
    const mob = monsterForRegion(regionById(r.id));
    const dps = p ? p.atk * Math.max(0.1, p.atkSpeed || 1) * 100 / (100 + mob.def) : 1;
    const ttk = Math.ceil(mob.hp / Math.max(0.01, dps));
    return `<div class="card">
      <div class="row" style="justify-content:space-between">
        <strong class="${r.current ? 'gold' : ''}"><img class="ui-icon" src="./assets/icons/${r.icon}.svg" alt="">${esc(r.name)}</strong>
        <span class="muted">${stateLabel}</span>
      </div>
      <p class="muted">${esc(r.desc)}</p>
      <div class="statline"><span>출현 몬스터</span><span>${(r.monsters || []).map(m => esc(m.name) + (m.boss ? '(보스)' : '')).join(' · ')}</span></div>
      <div class="statline"><span>예상 처치</span><span>약 ${ttk}초</span></div>
      <div class="statline"><span>영석 배율</span><span>×${r.stoneMult}</span></div>
      <div class="statline"><span>진입 조건</span><span>${esc(realmById(r.realm).name)} ${r.minStage > 1 ? r.minStage + '성' : '이상'}</span></div>
      <button class="btn ${r.current ? 'primary' : ''}" data-action="region-move" data-id="${r.id}" ${!r.unlocked || r.current ? 'disabled' : ''}>
        ${r.current ? '머무는 중' : r.unlocked ? '이동한다' : '미해금'}
      </button>
    </div>`;
  }).join('');

  return `<h2>지역 이동</h2>
    <p class="muted">경지별로 3개 지역이 있습니다. 위험할수록 몬스터가 강하고 영석 보상이 큽니다. 수련과 전투는 동시에 진행되지 않습니다.</p>
    ${cards}`;
}

