import { replay } from './logic.js?v=84';

function checks(r) {
  return [
    ['연기기 9성', r.to9],
    ['첫 축기 진입', r.firstBukgi],
    ['연기기 12성', r.to12]
  ].map(([label, v]) => `<div class="result-cell">
    <div class="name">${label}</div>
    <div class="value">${v.diffPct}%</div>
    <div class="muted" style="font-size:10px">실제 ${v.actual.toLocaleString()}초 / 기준 ${v.target.toLocaleString()}초</div>
    <div class="bar"><i style="width:${Math.min(100, Math.abs(v.diffPct) * 10)}%"></i></div>
  </div>`).join('');
}

export function render(ctx) {
  const r = replay();
  return `<h2>밸런스 리플레이 (T12)</h2>
    <p class="muted">현재 코드의 수련 공식으로 처음부터 다시 계산해 기획서 §16 기준값과 비교합니다.</p>
    <div class="badge-row">
      <span class="badge ${r.within5 ? 'ok' : 'warn'}">${r.within5 ? '±5% 이내 통과' : '±5% 초과 — 재조정 필요'}</span>
      <span class="badge">판정 기준 ±5%</span>
    </div>
    <div class="section-title"><h3>주요 지점 오차</h3><span class="muted">실제 / 기준</span></div>
    <div class="result-grid">${checks(r)}</div>
    <div class="section-title"><h3>소경계별 누적 시간</h3><span class="muted">${r.stages.length}개 성</span></div>
    <div class="result-grid">
      ${r.stages.map(s => `<div class="result-cell"><div class="name">${s.stage}성</div><div class="value">${s.total.toLocaleString()}초</div><div class="muted" style="font-size:10px">소요 ${s.sec.toLocaleString()}초</div></div>`).join('')}
    </div>
    <div class="section-title"><h3>시간당 수확 곡선</h3><span class="muted">맨몸 기준</span></div>
    <div class="result-grid">
      ${r.harvest.map(h => `<div class="result-cell"><div class="name">${h.name}</div><div class="value">${h.perHour.toLocaleString()}</div><div class="muted" style="font-size:10px">처치 ${h.ttk}초 · ${h.reward} 영석</div></div>`).join('')}
    </div>
    <div class="section-title"><h3>전 경지 타임라인</h3><span class="muted">누적 실시간 시간</span></div>
    <div class="result-grid">
      ${r.timeline.map(t => `<div class="result-cell"><div class="name">${t.realm}</div><div class="value">${t.hours.toLocaleString()}시간</div></div>`).join('')}
    </div>`;
}
