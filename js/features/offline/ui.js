export function render(ctx) {
  const s = ctx.state.lastOffline;
  if (!s) return '<div class="card">아직 오프라인 정산 기록이 없습니다.</div>';
  return `<h2>오프라인 수련</h2>
  <div class="card">
    <p>부재 시간 <span class="gold">${s.hours}시간</span> (한도 ${s.cap})</p>
    <p>획득 영력 <span class="gold">+${s.gained.toLocaleString()}</span></p>
    ${(s.story || []).map(line => `<p class="muted">· ${line}</p>`).join('')}
  </div>`;
}

