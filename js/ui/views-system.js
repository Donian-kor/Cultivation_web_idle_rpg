// 시스템 화면 — 밸런스 실험실과 검증 (진행에 영향 없음)

import { simulate, verifyBalance } from '../systems/devtools.js';

export function renderSystem(state) {
  const params = state.labParams || { spiritMult: 1, costMult: 1 };
  const rows = simulate(params);
  const verify = verifyBalance(params);

  const sliders = [
    ['spiritMult', '영력 배율', 0.5, 3],
    ['costMult', '소요량 배율', 0.5, 2.5],
  ]
    .map(([key, label, min, max]) => `<div class="dev-row">
      <label>${label} <span class="mono" id="lab-${key}">${params[key].toFixed(1)}×</span></label>
      <input type="range" min="${min}" max="${max}" step="0.1" value="${params[key]}" data-lab="${key}" />
    </div>`)
    .join('');

  const timeline = rows
    .map((r) => `<div class="kv"><dt>${r.realm}(${r.hanja})</dt><dd class="v mono">${r.hours.toFixed(1)}시간 · 돌파 ${r.stone}</dd></div>`)
    .join('');

  const checks = verify.checks
    .map((c) => `<div class="kv"><dt>${c.ok ? '○' : '×'} ${c.label}</dt><dd class="v mono">${c.value}</dd></div>`)
    .join('');

  return `<div class="view" data-view="system">
    <div class="view-head"><h2 class="view-title">시스템 <small>系統</small></h2><p class="view-desc">숫자를 만져 보는 곳. 실제 진행에는 아무 영향도 주지 않는다.</p></div>
    <div class="panel">
      <div class="panel-head"><div class="panel-title">밸런스 실험실 <small>實驗室</small></div></div>
      <div class="panel-body">${sliders}</div>
    </div>
    <div class="panel" style="margin-top:16px">
      <div class="panel-head"><div class="panel-title">경지별 누적 시간 <small>行程</small></div></div>
      <div class="panel-body">${timeline}</div>
    </div>
    <div class="panel" style="margin-top:16px">
      <div class="panel-head"><div class="panel-title">밸런스 검증 <small>檢證</small></div></div>
      <div class="panel-body">${checks}</div>
    </div>
  </div>`;
}
