// 오늘의 수련 화면

import { DAILY_GOALS, ensureDaily, dailyProgress } from '../systems/daily.js';
import { fmt } from '../core/util.js';

export function renderDaily(state) {
  const d = ensureDaily(state);
  const rows = DAILY_GOALS.map((g) => {
    const value = dailyProgress(state, g);
    const done = value >= g.need;
    const claimed = d.claimed.includes(g.key);
    const button = claimed
      ? '<span class="tag is-done">완료</span>'
      : done
        ? `<button class="btn btn-sm" type="button" data-action="daily-claim" data-key="${g.key}">보상 받기</button>`
        : '<span class="tag">진행 중</span>';
    return `<div class="quest-row">
      <div class="quest-info">
        <div class="quest-label">${g.label} <small class="mono">${fmt(Math.floor(value))} / ${fmt(g.need)}</small></div>
        <div class="bar is-thin"><div class="bar-fill" style="width:${Math.min(100, (value / g.need) * 100)}%"></div></div>
        <div class="quest-reward">보상 · 영석 ${fmt(g.stones)} · 도행 ${g.dao}</div>
      </div>
      <div class="quest-action">${button}</div>
    </div>`;
  }).join('');

  return `<div class="view" data-view="daily">
    <div class="view-head"><h2 class="view-title">오늘의 수련 <small>今日修練</small></h2><p class="view-desc">${d.date} · 하루가 지나면 과제가 새로 열린다.</p></div>
    <div class="panel">
      <div class="panel-head"><div class="panel-title">일일 과제 <small>日課</small></div></div>
      <div class="panel-body">${rows}</div>
    </div>
    <p class="hint" style="margin-top:12px">영력은 실시간으로, 기연과 처치는 사건이 발생할 때마다 집계된다.</p>
  </div>`;
}
