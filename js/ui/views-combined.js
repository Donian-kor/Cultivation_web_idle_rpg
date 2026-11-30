// 비슷한 화면을 하나의 탭 안에 합친 통합 뷰
// 기존 렌더/업데이트 함수를 재사용하므로 각 화면의 동작은 그대로 유지된다.

import { renderCultivate, updateCultivate, renderBattle, updateBattle } from './views-cultivate.js';
import { renderGongfa, renderSpells, renderArtifacts } from './views-growth.js';
import {
  renderCodex,
  renderBonds,
  renderSect,
  renderDuel,
  renderRuins,
  updateRuins,
} from './views-world.js';
import { renderEvents, updateEvents } from './views-events.js';
import { renderDaily } from './views-daily.js';
import { renderCave } from './views-cave.js';
import { renderLogbook } from './views-logbook.js';
import { renderGraph } from './views-graph.js';
import { renderShare } from './views-share.js';
import { renderSystem } from './views-system.js';

function section(key, html) {
  return `<section class="view-section" data-section="${key}">${html}</section>`;
}

export function renderTraining(state) {
  return `<div class="view" data-view="cultivate">
    ${section('cultivate', renderCultivate(state))}
    ${section('daily', renderDaily(state))}
    ${section('graph', renderGraph(state))}
  </div>`;
}

export function updateTraining(state) {
  updateCultivate(state);
}

export function renderCombat(state) {
  return `<div class="view" data-view="battle">
    ${section('battle', renderBattle(state))}
    ${section('duel', renderDuel(state))}
    ${section('ruins', renderRuins(state))}
  </div>`;
}

export function updateCombat(state) {
  updateBattle(state);
  updateRuins(state);
}

export function renderGrowth(state) {
  return `<div class="view" data-view="growth">
    ${section('gongfa', renderGongfa(state))}
    ${section('spells', renderSpells(state))}
    ${section('artifacts', renderArtifacts(state))}
    ${section('cave', renderCave(state))}
  </div>`;
}

export function renderWorld(state) {
  return `<div class="view" data-view="world">
    ${section('codex', renderCodex(state))}
    ${section('bonds', renderBonds(state))}
    ${section('sect', renderSect(state))}
    ${section('events', renderEvents(state))}
  </div>`;
}

export function updateWorld(state) {
  updateEvents(state);
}

export function renderArchive(state) {
  return `<div class="view" data-view="archive">
    ${section('logbook', renderLogbook(state))}
    ${section('share', renderShare(state))}
    ${section('system', renderSystem(state))}
  </div>`;
}
