import { esc } from '../../ui/components.js?v=48';
import { activePlayer } from '../../core/state.js?v=48';
import { NPCS } from './data.js?v=48';

export function render(ctx) {
  const p = activePlayer();
  if (!p) return '<div class="card">캐릭터를 먼저 선택해 주세요.</div>';
  const rel = p.relationships || {};
  const list = Object.entries(rel).sort((a, b) => b[1] - a[1]);
  const rows = list.map(([name, count]) => {
    const npc = NPCS.find(n => n.name === name);
    const stage = count >= 9 ? '전생의 인연' : count >= 6 ? '깊은 인연' : count >= 3 ? '인연' : '첫 만남';
    return `<div class="card">
      <div class="row" style="justify-content:space-between">
        <strong>${esc(name)}</strong>
        <span class="muted">${stage} · ${count}회</span>
      </div>
      ${npc ? `<div class="statline"><span>${esc(npc.title)}</span><span>${esc(npc.desc)}</span></div>` : ''}
    </div>`;
  }).join('');
  return `<h2>인연 · NPC 12</h2>
  <p class="muted">기연에서 만난 인연이 환생 후에도 이어집니다. 3·6·9회 만남마다 도행 보너스가 커집니다.</p>
  ${rows || '<p class="muted">아직 만난 인연이 없습니다.</p>'}
  <div class="card">
    <h3>등장 가능 NPC</h3>
    <p class="muted">${NPCS.map(n => esc(n.name)).join(' · ')}</p>
  </div>`;
}