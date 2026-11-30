import { simulate } from './logic.js?v=83';

export function render(ctx) {
  const p = ctx.state.labParams || { spiritMult: 1, costMult: 1, hpMult: 1 };
  const rows = simulate(p);
  const maxHours = Math.max(1, ...rows.map(r => r.hours));
  const sliders = [
    ['spiritMult', '기본 수련량', 0.5, 3],
    ['costMult', '승급 비용', 0.5, 2.5],
    ['hpMult', '돌파 비용', 0.5, 2.5]
  ].map(([key, label, min, max]) => `
    <div class="slider-row">
      <span>${label}</span>
      <input type="range" min="${min}" max="${max}" step="0.1" value="${p[key]}" data-lab="${key}">
      <span class="value" id="lab-${key === 'spiritMult' ? 'spirit' : key === 'costMult' ? 'cost' : 'hp'}">×${p[key]}</span>
    </div>`).join('');

  return `<h2>밸런스 실험실</h2>
    <div class="panel">
      <div class="panel-title">배율 조절 · 실시간 시뮬레이션</div>
      <p class="muted">실제 게임 수치에는 영향이 없습니다.</p>
      ${sliders}
    </div>
    <div class="section-title"><h3>대경계 진입까지 누적 시간</h3><span class="muted">${rows.length}개 지점</span></div>
    <div class="result-grid">
      ${rows.map(r => `<div class="result-cell">
        <div class="name">${r.realm}</div>
        <div class="value">${r.hours.toLocaleString()}시간</div>
        <div class="bar"><i style="width:${(r.hours / maxHours * 100).toFixed(1)}%"></i></div>
      </div>`).join('')}
    </div>`;
}
