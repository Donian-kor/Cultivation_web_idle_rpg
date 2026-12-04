// 동부(洞府) 화면 — 시설 확장
// 연단(鍊丹) 화면은 js/ui/views-alchemy.js 로 분리되어 있다.

import { FACILITIES } from '../data/cave.js';
import { facilityCost } from '../systems/cave.js';
import { fmt } from '../core/util.js';

export function renderCave(state) {
  const facilities = FACILITIES.map((f) => {
    const lv = state.cave.facilities[f.id] || 0;
    const maxed = f.max && lv >= f.max;
    const cost = facilityCost(state, f.id);
    return `<div class="facility-row">
      <div class="facility-info">
        <div class="facility-name">${f.name} <small>${f.hanja} · ${lv}${f.max ? `/${f.max}` : ''}급</small></div>
        <div class="hint">${f.desc} — ${f.effect}</div>
      </div>
      ${maxed
        ? '<span class="hint">최고급 도달</span>'
        : `<button class="btn btn-sm" type="button" data-action="facility-upgrade" data-id="${f.id}">확장 · ${fmt(cost)}</button>`}
    </div>`;
  }).join('');

  return `<div class="view" data-view="cave">
    <div class="view-head"><h2 class="view-title">동부 <small>洞府</small></h2><p class="view-desc">산속에 집을 짓고, 기를 다진다. 시설을 확장하면 수련이 깊어진다.</p></div>
    <div class="panel">
      <div class="panel-head"><div class="panel-title">시설 <small>施設</small></div></div>
      <div class="panel-body">${facilities}</div>
    </div>
  </div>`;
}