import { esc } from '../../ui/components.js?v=40';
import { activePlayer } from '../../core/state.js?v=40';
import { ensure, complete, SPIRIT_GOAL, EVENT_GOAL, REWARD } from './logic.js?v=40';

export function render(ctx) {
  const p = activePlayer();
  if (!p) return '<div class="card">캐릭터를 먼저 선택해 주세요.</div>';
  const d = ensure(ctx);
  const spiritPct = Math.min(100, d.spirit / SPIRIT_GOAL * 100);
  const done = complete(d);
  return `<h2>오늘의 수련</h2>
    <div class="card">
      <p class="muted">${esc(d.date)} · 보상 영석 +${REWARD}</p>
      <div class="statline"><span>영력 50,000 획득</span><span>${Math.floor(d.spirit).toLocaleString()} / 50,000</span></div>
      <div class="bar"><i style="width:${spiritPct}%"></i></div>
      <div class="statline" style="margin-top:10px"><span>기연 1회 조우</span><span>${d.events >= EVENT_GOAL ? '완료' : '진행 중'}</span></div>
      <button class="btn primary" style="margin-top:10px" data-action="daily-claim" ${!done || d.claimed ? 'disabled' : ''}>${d.claimed ? '수령 완료' : done ? '보상 수령' : '진행 중'}</button>
    </div>`;
}
