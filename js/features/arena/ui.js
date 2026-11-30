import { activePlayer } from '../../core/state.js?v=94';
import { realmById } from '../../data/game.js?v=94';
import { opponents, predict } from './logic.js?v=94';

export function render(ctx) {
  const p = activePlayer();
  if (!p) return '<div class="card">캐릭터를 먼저 선택해 주세요.</div>';
  const record = p.arenaRecord || { win: 0, loss: 0 };
  const rows = opponents(ctx).map(o => {
    const info = predict(ctx, o.id);
    if (!info) return '';
    return `<div class="card">
      <div class="row" style="justify-content:space-between"><strong>${info.name}</strong><span class="muted">${info.realmName} · ${info.stage}성</span></div>
      <div class="statline"><span>상대 스탯</span><span>HP ${info.hp.toLocaleString()} · 공격 ${info.atk} · 방어 ${info.def}</span></div>
      <div class="statline"><span>예상 승률</span><span class="gold">${info.winRate}%</span></div>
      <div class="statline"><span>필요 명성</span><span>${info.fame} ${info.locked ? '(부족)' : '(달성)'}</span></div>
      <div class="chance-bar" style="margin:6px 0"><i style="width:${info.winRate}%"></i></div>
      <button class="btn primary" data-action="arena-challenge" data-id="${o.id}" ${info.locked ? 'disabled' : ''}>${info.locked ? '명성 부족' : '비무 신청'}</button>
    </div>`;
  }).join('');

  return `<h2>비무 (비동기 대전)</h2>
    <p class="muted">현재 경지 ${realmById(p.realm).name}을 기준으로 아래·현재·위 경지의 상대가 나타납니다. 전적 ${record.win}승 ${record.loss}패</p>
    ${rows}`;
}
