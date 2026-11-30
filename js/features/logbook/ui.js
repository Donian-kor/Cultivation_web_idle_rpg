import { esc } from '../../ui/components.js?v=80';
import { activeSlot } from '../../core/state.js?v=80';

export function render(ctx) {
  const slot = activeSlot();
  if (!slot) return '<div class="card">캐릭터를 먼저 선택해 주세요.</div>';
  const entries = Array.isArray(slot.logbook) ? slot.logbook : [];
  const lives = new Map();
  for (const e of entries) {
    const key = e.life || 0;
    if (!lives.has(key)) lives.set(key, []);
    lives.get(key).push(e);
  }
  const groups = [...lives.entries()].sort((a, b) => b[0] - a[0]).map(([life, items]) => `
    <div class="section-title"><h3>제${life + 1}의 생</h3><span class="muted">${items.length}개 기록</span></div>
    <div class="timeline">
      ${items.slice().reverse().map(e => `<div class="timeline-item"><div class="timeline-label">기록</div><div>${esc(e.text)}</div></div>`).join('')}
    </div>`).join('');

  return `<h2>수련 기록</h2>
    <p class="muted">생각을 아우르는 서사형 일지입니다. 환생하면 새 챕터로 이어집니다.</p>
    <div class="row"><button class="btn" data-action="log-story">기록 하나 생성</button></div>
    ${groups || '<p class="muted">아직 기록이 없습니다.</p>'}`;
}
