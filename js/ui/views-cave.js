// 동부(洞府) 화면 — 시설 확장
// 연단(鍊丹) 화면 — 재료 조제와 복용 (동부에서 분리)

import { FACILITIES, REAGENTS } from '../data/cave.js';
import { facilityCost, craftCost } from '../systems/cave.js';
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

export function renderAlchemy(state) {
  const alchemy = state.cave.facilities.yeondan || 0;
  const reagents = REAGENTS.map((r) => {
    const have = state.cave.reagents[r.id] || 0;
    const cost = craftCost(state, r.id);
    // 연명단 — 제작 불가(보스 처치 드랍 전용), 복용만 가능. §수명기획서 6.1
    const craftable = r.craftable !== false;
    return `<div class="facility-row">
      <div class="facility-info">
        <div class="facility-name">${r.name} <small>${r.hanja} · 보유 ${have}</small></div>
        <div class="hint">${r.desc}</div>
      </div>
      <div class="btn-row">
        ${craftable
          ? `<button class="btn btn-sm" type="button" data-action="reagent-craft" data-id="${r.id}"${alchemy < 1 ? ' disabled' : ''}>조제 · ${fmt(cost)}</button>`
          : ''}
        <button class="btn btn-sm" type="button" data-action="reagent-use" data-id="${r.id}"${have < 1 ? ' disabled' : ''}>복용</button>
      </div>
    </div>`;
  }).join('');

  return `<div class="view" data-view="alchemy">
    <div class="view-head"><h2 class="view-title">연단 <small>鍊丹</small></h2><p class="view-desc">단약을 빚어 기를 돕는다. 연단실이 높을수록 조제 비용이 줄어든다.</p></div>
    <div class="panel">
      <div class="panel-head"><div class="panel-title">연단 <small>鍊丹</small></div><span class="panel-aside">연단실 ${alchemy}급</span></div>
      <div class="panel-body">${reagents}</div>
    </div>
    ${alchemy < 1 ? '<p class="hint" style="margin-top:12px">재료를 조제하려면 동부의 연단실을 먼저 지어야 한다.</p>' : ''}
  </div>`;
}