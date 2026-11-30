// 수련 기록 화면

import { groupedEntries } from '../systems/logbook.js';
import { pageSlice, pagerHtml } from './pager.js';

function timeText(at) {
  const d = new Date(at);
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
}

export function renderLogbook(state) {
  const entries = groupedEntries(state).flatMap(([life, list]) =>
    list.map((e) => ({ ...e, life })),
  );
  const total = Math.max(1, Math.ceil(entries.length / 12));
  const body = entries.length
    ? pageSlice('logbook', entries, 12)
        .map(
          (e) => `<div class="logbook-entry"><span class="mono">${timeText(e.at)}</span><span>${e.text}</span><span class="logbook-life-tag">제${e.life + 1}생</span></div>`,
        )
        .join('')
    : '<p class="empty">아직 남긴 기록이 없다. 돌파·환생·기연을 겪으면 저절로 적힌다.</p>';

  return `<div class="view" data-view="logbook">
    <div class="view-head">
      <h2 class="view-title">수련 기록 <small>修練記錄</small></h2>
      <p class="view-desc">오늘의 한 줄이 도가 된다.</p>
      <div class="btn-row"><button class="btn btn-sm" type="button" data-action="logbook-story">한 줄 적는다</button></div>
    </div>
    <div class="panel">
      <div class="panel-body">${body}</div>
    </div>
    ${pagerHtml('logbook', total, '기록')}
  </div>`;
}
