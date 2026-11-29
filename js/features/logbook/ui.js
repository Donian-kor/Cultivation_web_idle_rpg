import { esc } from '../../ui/components.js?v=42';
import { activeSlot } from '../../core/state.js?v=42';

export function render(ctx) {
  const slot = activeSlot();
  if (!slot) return '<div class="card">캐릭터를 먼저 선택해 주세요.</div>';
  const entries = Array.isArray(slot.logbook) ? slot.logbook : [];
  let lastLife = null;
  const body = entries.map(e => {
    const head = lastLife !== e.life
      ? `<h3 style="margin-top:16px">제${e.life + 1}의 생</h3>`
      : '';
    lastLife = e.life;
    return `${head}<div class="logline"><span class="gold">${esc(e.text)}</span></div>`;
  }).join('');
  return `<h2>수련 기록</h2>
    <p class="muted">생각을 아우르는 서사형 일지입니다. 환생하면 새 챕터로 이어집니다.</p>
    <div class="card">${body || '<p class="muted">아직 기록이 없습니다.</p>'}</div>`;
}
