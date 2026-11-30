// 성장 그래프 화면

import { fmt } from '../core/util.js';
import { GRAPH_LIMIT } from '../systems/graph.js';

export function renderGraph(state) {
  const points = state.graph.points.slice(-90);
  const values = points.map((p) => p.spirit);
  let chart = '<p class="empty">데이터가 쌓이면 그래프가 그려진다. 1분마다 한 점이 기록된다.</p>';
  if (values.length >= 2) {
    const min = Math.min(...values);
    const max = Math.max(...values);
    const span = Math.max(1, max - min);
    const w = 600;
    const h = 180;
    const pad = 12;
    const coords = values.map((v, i) => {
      const x = pad + (i / (values.length - 1)) * (w - pad * 2);
      const y = h - pad - ((v - min) / span) * (h - pad * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });
    chart = `<svg class="graph-svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" role="img" aria-label="영력 성장 그래프">
      <polyline points="${pad},${h - pad} ${coords.join(' ')} ${w - pad},${h - pad}" fill="rgba(163,51,39,.08)" stroke="none" />
      <polyline points="${coords.join(' ')}" fill="none" stroke="var(--cinnabar)" stroke-width="2" />
    </svg>`;
  }
  const gain = values.length >= 2 ? Math.round(values[values.length - 1] - values[0]) : 0;
  const peak = values.length ? Math.round(maxOf(values)) : 0;

  return `<div class="view" data-view="graph">
    <div class="view-head"><h2 class="view-title">성장 그래프 <small>成長圖表</small></h2><p class="view-desc">걸어온 길을 숫자로 되돌아본다.</p></div>
    <div class="panel">
      <div class="panel-head"><div class="panel-title">영력 흐름 <small>靈力</small></div><span class="panel-aside">${points.length} / ${GRAPH_LIMIT} 점</span></div>
      <div class="panel-body">${chart}</div>
    </div>
    <div class="panel" style="margin-top:16px">
      <div class="panel-body">
        <div class="kv"><dt>최고 누적 영력</dt><dd class="v mono">${fmt(peak)}</dd></div>
        <div class="kv"><dt>구간 증가량</dt><dd class="v mono">${fmt(gain)}</dd></div>
        <div class="kv"><dt>현재 전투력</dt><dd class="v mono">${fmt(state.graph.points.at(-1)?.power || 0)}</dd></div>
      </div>
    </div>
  </div>`;
}

function maxOf(values) {
  return values.reduce((a, b) => (a > b ? a : b), 0);
}
