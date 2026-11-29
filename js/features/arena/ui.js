import { activePlayer } from '../../core/state.js?v=50';
import { realmById } from '../../data/game.js?v=50';
import { OPPONENTS, predict } from './logic.js?v=50';

export function render(ctx) {
  const p = activePlayer();
  if (!p) return '<div class="card">캐릭터를 먼저 선택해 주세요.</div>';
  const record = p.arenaRecord || { win: 0, loss: 0 };
  return `<h2>비무 (비동기 대전)</h2>
    <p class="muted">저장된 빌드를 상대로 자동 전투를 시뮬레이션합니다. 서버 매칭 없이 로컬에서 처리됩니다. 전적 ${record.win}승 ${record.loss}패</p>
    ${OPPONENTS.map(o => {
      const info = predict(ctx, o.id);
      return `<div class="card">
        <div class="row" style="justify-content:space-between"><strong>${o.name}</strong><span class="muted">${info.realmName} ${info.stage}성</span></div>
        <div class="statline"><span>상대 스탯</span><span>HP ${info.hp.toLocaleString()} · 공격 ${info.atk} · 방어 ${info.def}</span></div>
        <div class="statline"><span>예상 승률</span><span class="gold">${info.winRate}%</span></div>
        <div class="statline"><span>필요 명성</span><span>${info.fame} ${info.locked ? '(부족)' : '(달성)'}</span></div>
        <div class="chance-bar" style="margin:6px 0"><i style="width:${info.winRate}%"></i></div>
        <button class="btn primary" data-action="arena-challenge" data-id="${o.id}" ${info.locked ? 'disabled' : ''}>${info.locked ? '명성 부족' : '비무 신청'}</button>
      </div>`;
    }).join('')}`;
}

