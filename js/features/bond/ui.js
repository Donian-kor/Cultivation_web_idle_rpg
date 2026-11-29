import { esc } from '../../ui/components.js?v=40';
import { activePlayer } from '../../core/state.js?v=40';

export function render(ctx) {
  const p = activePlayer();
  if (!p) return '<div class="card">캐릭터를 먼저 선택해 주세요.</div>';
  const list = Object.entries(p.relationships || {});
  return `<h2>인연</h2>
    <p class="muted">기연에서 만난 인연은 환생 후에도 이어집니다. 같은 인연을 3회 만나면 도행 +5를 얻습니다.</p>
    ${list.length ? list.map(([name, count]) => `<div class="statline"><span>${esc(name)}</span><span>${count}회 만남</span></div>`).join('') : '<p class="muted">아직 만난 인연이 없습니다.</p>'}`;
}

