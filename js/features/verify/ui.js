import { replay } from './logic.js?v=49';

function row(label, r) {
  return `<tr><td>${label}</td><td>${r.actual.toLocaleString()}초</td><td>${r.target.toLocaleString()}초</td><td>${r.diffPct}%</td></tr>`;
}

export function render(ctx) {
  const r = replay();
  return `<h2>밸런스 리플레이 (T12)</h2>
    <p class="muted">현재 코드의 수련 공식으로 처음부터 다시 계산해 기획서 §16 기준값과 비교합니다.</p>
    <table>
      <thead><tr><th>지점</th><th>실제 계산</th><th>기획서 기준</th><th>오차</th></tr></thead>
      <tbody>
        ${row('연기기 9성', r.to9)}
        ${row('첫 축기 진입', r.firstBukgi)}
        ${row('연기기 12성', r.to12)}
      </tbody>
    </table>
    <p class="${r.within5 ? 'gold' : ''}">판정: ${r.within5 ? '±5% 이내 통과' : '±5% 초과 — 재조정 필요'}</p>
    <h3>소경계별 누적 시간</h3>
    <table><thead><tr><th>성</th><th>소요</th><th>누적</th></tr></thead><tbody>
      ${r.stages.map(s => `<tr><td>${s.stage}성</td><td>${s.sec.toLocaleString()}초</td><td>${s.total.toLocaleString()}초</td></tr>`).join('')}
    </tbody></table>
    <h3>시간당 수확 곡선</h3>
    <p class="muted">맨몸 기준. 지역이 올라가도 시간당 영석이 폭주하지 않는지 확인합니다.</p>
    <table><thead><tr><th>지역</th><th>처치 시간</th><th>처치당 영석</th><th>시간당 영석</th></tr></thead><tbody>
      ${r.harvest.map(h => `<tr><td>${h.name}</td><td>${h.ttk}초</td><td>${h.reward}</td><td class="gold">${h.perHour.toLocaleString()}</td></tr>`).join('')}
    </tbody></table>
    <h3>전 경지 타임라인</h3>
    <p class="muted">평상수련, 보너스 없이 경지별 진입까지 누적 실시간 시간입니다.</p>
    <table><thead><tr><th>대경계</th><th>진입까지 누적</th></tr></thead><tbody>
      ${r.timeline.map(t => `<tr><td>${t.realm}</td><td class="gold">${t.hours.toLocaleString()}시간</td></tr>`).join('')}
    </tbody></table>`;
}

