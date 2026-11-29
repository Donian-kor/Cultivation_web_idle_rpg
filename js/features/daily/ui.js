import { esc } from '../../ui/components.js?v=70';
import { activePlayer } from '../../core/state.js?v=70';
import { ensure, complete, SPIRIT_GOAL, EVENT_GOAL, REWARD } from './logic.js?v=70';

export function render(ctx) {
  const p = activePlayer();
  if (!p) return '<div class="card">캐릭터를 먼저 선택해 주세요.</div>';
  const d = ensure(ctx);
  const spiritPct = Math.min(100, d.spirit / SPIRIT_GOAL * 100);
  const eventPct = Math.min(100, d.events / EVENT_GOAL * 100);
  const done = complete(d);

  return `<h2>오늘의 수련</h2>
    <p class="muted">${esc(d.date)} · 완료 보상 <span class="gold">영석 +${REWARD}</span></p>
    <div class="quest-list">
      <div class="quest-item ${d.spirit >= SPIRIT_GOAL ? 'done' : ''}">
        <span class="quest-check">${d.spirit >= SPIRIT_GOAL ? '✓' : '1'}</span>
        <div class="quest-body">
          <strong>영력 ${SPIRIT_GOAL.toLocaleString()} 획득</strong>
          <div class="bar"><i style="width:${spiritPct}%"></i></div>
        </div>
        <span class="quest-status">${Math.floor(d.spirit).toLocaleString()} / ${SPIRIT_GOAL.toLocaleString()}</span>
      </div>
      <div class="quest-item ${d.events >= EVENT_GOAL ? 'done' : ''}">
        <span class="quest-check">${d.events >= EVENT_GOAL ? '✓' : '2'}</span>
        <div class="quest-body">
          <strong>기연 ${EVENT_GOAL}회 조우</strong>
          <div class="bar"><i style="width:${eventPct}%"></i></div>
        </div>
        <span class="quest-status">${d.events} / ${EVENT_GOAL}</span>
      </div>
      <div class="quest-item ${d.claimed ? 'done' : ''}">
        <span class="quest-check">${d.claimed ? '✓' : '3'}</span>
        <div class="quest-body"><strong>보상 수령</strong><span class="muted">두 과제를 모두 완료하면 수령할 수 있습니다.</span></div>
        <button class="btn primary" data-action="daily-claim" ${!done || d.claimed ? 'disabled' : ''}>${d.claimed ? '수령 완료' : done ? '수령한다' : '진행 중'}</button>
      </div>
    </div>`;
}
