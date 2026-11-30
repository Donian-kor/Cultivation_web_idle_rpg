import { activeSlot } from '../../core/state.js?v=84';

export function render(ctx) {
  const slot = activeSlot();
  if (!slot) return '<div class="card">캐릭터를 먼저 선택해 주세요.</div>';
  const data = Array.isArray(slot.history) ? slot.history : [];
  if (data.length < 2) return '<div class="card">기록을 모으는 중입니다. 1분 뒤 다시 확인하세요.</div>';

  const values = data.map(d => d.spirit);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = Math.max(1, max - min);
  const w = 600, h = 180, pad = 10;
  const points = values.map((v, i) => {
    const x = pad + (i / (values.length - 1)) * (w - pad * 2);
    const y = h - pad - ((v - min) / span) * (h - pad * 2);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');
  const gain = Math.round(max - min);

  return `<h2>성장 그래프</h2>
    <div class="metric-grid">
      <div class="metric"><div class="value">${data.length}</div><div class="label">수집 샘플</div></div>
      <div class="metric"><div class="value">${Math.round(max).toLocaleString()}</div><div class="label">최고 영력</div></div>
      <div class="metric"><div class="value">${gain.toLocaleString()}</div><div class="label">구간 증가량</div></div>
    </div>
    <div class="panel">
      <div class="panel-title">영력 변화 · 최근 ${data.length}개 샘플 (1분 간격)</div>
      <svg viewBox="0 0 ${w} ${h}" width="100%" height="180" role="img" aria-label="영력 성장 그래프">
        <rect x="0" y="0" width="${w}" height="${h}" fill="#0a1226" stroke="#40557a"/>
        <polyline points="${points}" fill="none" stroke="#8fe6df" stroke-width="2"/>
      </svg>
      <p class="muted">최저 ${Math.round(min).toLocaleString()} ~ 최고 ${Math.round(max).toLocaleString()}</p>
    </div>`;
}
