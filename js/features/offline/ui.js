export function render(ctx) {
  const s = ctx.state.lastOffline;
  if (!s) return '<div class="card">아직 오프라인 정산 기록이 없습니다.</div>';
  return `<h2>오프라인 수련</h2>
    <div class="panel">
      <div class="panel-title">정산 요약</div>
      <div class="metric-grid">
        <div class="metric"><div class="value">${s.hours}</div><div class="label">부재 시간 (한도 ${s.cap})</div></div>
        <div class="metric"><div class="value">+${s.gained.toLocaleString()}</div><div class="label">획득 영력</div></div>
      </div>
      <div class="badge-row"><span class="badge ok">자동 수련 완료</span><span class="badge">영석 ${Math.round(s.gained / 10).toLocaleString()} 환산</span></div>
    </div>
    <div class="section-title"><h3>수련 이야기</h3><span class="muted">부재 중 기록</span></div>
    <div class="timeline">
      ${(s.story || []).map(line => `<div class="timeline-item"><div class="timeline-label">자동 수련</div><div class="muted">${line}</div></div>`).join('')}
    </div>`;
}
