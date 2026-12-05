// 동부(洞府) 화면 — 시설 확장 · 약전 채집
// 연단(鍊丹) 화면은 js/ui/views-alchemy.js 로 분리되어 있다.

import { FACILITIES } from '../data/cave.js';
import { MATERIALS } from '../data/content.generated.js';
import { facilityCost } from '../systems/cave.js';
import { ELEMENT_IDS, collectYakjeon, setYakjeonElement } from '../systems/alchemy.js';
import { fmt } from '../core/util.js';

const ELEMENT_COLOR = Object.fromEntries(MATERIALS.elements.map((e) => [e.id, e.color]));

// 약전 — 1~4급 수동 채집, 5급+ 자동. 채집할 오행을 고른다.
function yakjeonControls(state) {
  const level = state.cave.facilities.yakjeon || 0;
  if (level < 1) return '<p class="hint">약전을 지으면 오행 재료를 거둘 수 있다.</p>';
  const element = state.alchemy?.yakjeon?.element || '목';
  const chips = ELEMENT_IDS.map((el) => `<button class="chip is-element ${element === el ? 'is-active' : ''}" style="--el-color:${ELEMENT_COLOR[el]}" type="button" data-action="alchemy-element" data-id="${el}" aria-label="${el} 약전">${el}</button>`).join('');
  const action = level > 4
    ? '<span class="hint">자동 채집 중 — 시간이 지나면 재료가 쌓인다(오프라인 포함).</span>'
    : `<button class="btn btn-sm" type="button" data-action="alchemy-collect">${element} 재료 채집</button>`;
  return `<div class="yakjeon-controls"><div class="alchemy-elements">${chips}</div>${action}</div>`;
}

export function renderCave(state) {
  const facilities = FACILITIES.map((f) => {
    const lv = state.cave.facilities[f.id] || 0;
    const maxed = f.max && lv >= f.max;
    const cost = facilityCost(state, f.id);
    // 영석이 모자라면 확장 버튼을 비활성화한다 — 눌러야 안내를 듣는 일이 없게.
    const affordable = state.player.stones >= cost;
    const tip = affordable ? '' : ` title="영석이 부족하다 — ${fmt(cost - state.player.stones)} 더 필요하다."`;
    return `<div class="facility-row">
      <div class="facility-top">
        <div class="facility-name">${f.name} <small>${f.hanja} · ${lv}${f.max ? `/${f.max}` : ''}급</small></div>
        ${maxed
          ? '<span class="hint facility-maxed">최고급 도달</span>'
          : `<button class="btn btn-seal-fill facility-up" type="button" data-action="facility-upgrade" data-id="${f.id}"${affordable ? '' : ' disabled'}${tip}>확장 · ${fmt(cost)}</button>`}
      </div>
      <div class="hint">${f.desc} — ${f.effect}</div>
      ${f.id === 'yakjeon' ? yakjeonControls(state) : ''}
    </div>`;
  }).join('');

  return `<div class="view cave-view" data-view="cave">
    <div class="view-head"><h2 class="view-title">동부 <small>洞府</small></h2><p class="view-desc">산속에 집을 짓고, 기를 다진다. 시설을 확장하면 수련이 깊어진다.</p></div>
    <div class="panel">
      <div class="panel-head"><div class="panel-title">시설 <small>施設</small></div></div>
      <div class="panel-body cave-workspace">
        <div class="cave-bg" style="--scene:url('img/bg-cave.webp')">
          <img class="scene-img" src="img/bg-cave.webp" alt="" />
          <div class="scene-veil"></div>
        </div>
        ${facilities}
      </div>
    </div>
  </div>`;
}