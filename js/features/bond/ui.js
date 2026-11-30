import { esc } from '../../ui/components.js?v=96';
import { activePlayer } from '../../core/state.js?v=96';
import { NPCS } from './data.js?v=96';
import { NPC_PORTRAITS } from '../../data/assetMaps.js?v=96';

function stage(count) {
  if (count >= 9) return { label: '전생의 인연', pct: 100 };
  if (count >= 6) return { label: '깊은 인연', pct: 100 * count / 9 };
  if (count >= 3) return { label: '인연', pct: 100 * count / 6 };
  return { label: '첫 만남', pct: 100 * count / 3 };
}

export function render(ctx) {
  const p = activePlayer();
  if (!p) return '<div class="card">캐릭터를 먼저 선택해 주세요.</div>';
  const rel = p.relationships || {};
  const nodes = NPCS.map(n => {
    const count = rel[n.name] || 0;
    const s = stage(count);
    return `<div class="bond-node ${count ? 'known' : ''}" data-tip="${esc(n.title + ' · ' + n.desc)}">
      ${NPC_PORTRAITS[n.name] ? `<img class="bond-portrait" src="${esc(NPC_PORTRAITS[n.name])}" alt="">` : `<div class="bond-glyph">${esc(n.name[0])}</div>`}
      <strong>${esc(n.name)}</strong>
      <div class="bond-stage">${count ? s.label : '미만남'} · ${count}회</div>
      <div class="bar"><i style="width:${s.pct}%"></i></div>
      <div class="bond-meta">${esc(n.title)}</div>
    </div>`;
  }).join('');

  return `<h2>인연 · NPC ${NPCS.length}</h2>
    <p class="muted">기연에서 만난 인연이 환생 후에도 이어집니다. 3·6·9회 만남마다 단계가 오릅니다. 노드에 마우스를 올리면 상세 정보가 나옵니다.</p>
    <div class="bond-grid">${nodes}</div>`;
}
