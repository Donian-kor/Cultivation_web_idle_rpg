import { esc } from '../../ui/components.js?v=26';
import { realmById } from '../../data/game.js?v=26';
import { list } from './logic.js?v=26';

export function render(ctx) {
  const regionIcons = { cheongun: 'mountain', giyeon: 'cave', muyeong: 'moon', hyeollyeon: 'flame', taeheo: 'scroll', seonhapji: 'dragon' };
  const cards = list(ctx).map(r => {
    const stateLabel = r.current ? '현재 지역' : r.unlocked ? '이동 가능' : '잠김';
    return `<div class="card">
      <div class="row" style="justify-content:space-between">
        <strong class="${r.current ? 'gold' : ''}"><img class="ui-icon" src="./assets/icons/${regionIcons[r.id]}.svg" alt="">${esc(r.name)}</strong>
        <span class="muted">${stateLabel}</span>
      </div>
      <p class="muted">${esc(r.desc)}</p>
      <div class="statline"><span>출현 몬스터</span><span>${esc(r.monster)}</span></div>
      <div class="statline"><span>영석 배율</span><span>×${r.stoneMult}</span></div>
      <div class="statline"><span>진입 조건</span><span>${esc(realmById(r.realm).name)} ${r.minStage > 1 ? r.minStage + '성' : '이상'}</span></div>
      <button class="btn ${r.current ? 'primary' : ''}" data-action="region-move" data-id="${r.id}" ${!r.unlocked || r.current ? 'disabled' : ''}>
        ${r.current ? '머무는 중' : r.unlocked ? '이동한다' : '미해금'}
      </button>
    </div>`;
  }).join('');

  return `<h2>지역 이동</h2>
    <p class="muted">전투할 지역을 선택합니다. 수련과 전투는 동시에 진행되지 않습니다.</p>
    ${cards}`;
}
