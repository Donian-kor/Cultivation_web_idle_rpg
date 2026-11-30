import * as rebirthUi from '../rebirth/ui.js?v=95';

const OFFLINE_SUBS = [
  { id: 'offline', label: '오프라인' },
  { id: 'rebirth', label: '환생' }
];

export function render(ctx) {
  if (!ctx.state.offlineSub) ctx.state.offlineSub = 'offline';
  const sub = ctx.state.offlineSub;
  const chips = OFFLINE_SUBS.map(s => `<button class="sub-chip ${sub === s.id ? 'active' : ''}" data-action="offline-sub" data-id="${s.id}">${s.label}</button>`).join('');
  const chipBar = `<div class="sub-chip-bar">${chips}</div>`;
  if (sub === 'rebirth') return chipBar + rebirthUi.render(ctx);
  const s = ctx.state.lastOffline;
  if (!s) return chipBar + '<div class="card">아직 오프라인 정산 기록이 없습니다.</div>';
  return chipBar + `<h2>오프라인 수련</h2>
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
