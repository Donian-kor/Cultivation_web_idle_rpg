import { activePlayer } from '../../core/state.js?v=18';
import { realmById } from '../../data/game.js?v=18';
import { OPPONENTS } from './logic.js?v=18';

export function render(ctx) {
  const p = activePlayer();
  if (!p) return '<div class="card">캐릭터를 먼저 선택해 주세요.</div>';
  const record = p.arenaRecord || { win: 0, loss: 0 };
  return `<h2>비무 (비동기 대전)</h2>
    <p class="muted">저장된 빌드를 상대로 자동 전투를 시뮬레이션합니다. 서버 매칭 없이 로컬에서 처리됩니다. 전적 ${record.win}승 ${record.loss}패</p>
    ${OPPONENTS.map(o => `<div class="card">
      <div class="row" style="justify-content:space-between"><strong>${o.name}</strong><span class="muted">${realmById(o.realm).name} ${o.stage}성</span></div>
      <button class="btn primary" data-action="arena-challenge" data-id="${o.id}">비무 신청</button>
    </div>`).join('')}`;
}
