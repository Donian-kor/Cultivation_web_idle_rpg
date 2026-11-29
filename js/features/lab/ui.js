import { simulate } from './logic.js?v=49';

export function render(ctx) {
  const p = ctx.state.labParams || { spiritMult: 1, costMult: 1, hpMult: 1 };
  const rows = simulate(p);
  return `<h2>밸런스 실험실</h2>
  <div class="card">
    <p class="muted">배율을 바꿔 경지 진입 시간을 즉석 계산합니다. 실제 게임 수치에는 영향이 없습니다.</p>
    <label>기본 수련량 ×<span class="gold" id="lab-spirit">${p.spiritMult}</span></label><br>
    <input type="range" min="0.5" max="3" step="0.1" value="${p.spiritMult}" data-lab="spiritMult" style="width:100%">
    <label>승급 비용 ×<span class="gold" id="lab-cost">${p.costMult}</span></label><br>
    <input type="range" min="0.5" max="2.5" step="0.1" value="${p.costMult}" data-lab="costMult" style="width:100%">
    <label>돌파 비용 ×<span class="gold" id="lab-hp">${p.hpMult}</span></label><br>
    <input type="range" min="0.5" max="2.5" step="0.1" value="${p.hpMult}" data-lab="hpMult" style="width:100%">
  </div>
  <div class="card">
    <table><thead><tr><th>대경계</th><th>진입까지 누적</th></tr></thead><tbody>
      ${rows.map(r => `<tr><td>${r.realm}</td><td class="gold">${r.hours.toLocaleString()}시간</td></tr>`).join('')}
    </tbody></table>
  </div>`;
}
