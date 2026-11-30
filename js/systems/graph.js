// 성장 그래프 — 1분마다 스냅샷을 남긴다

import { totalPower } from '../core/state.js';

export const GRAPH_LIMIT = 180;

export function sampleGraph(state) {
  state.graph.points.push({
    at: Date.now(),
    spirit: Math.round(state.player.spirit),
    stones: Math.round(state.player.stones),
    power: totalPower(state),
  });
  if (state.graph.points.length > GRAPH_LIMIT) state.graph.points.shift();
}
