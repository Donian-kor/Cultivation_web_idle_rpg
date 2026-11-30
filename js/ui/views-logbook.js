// 수련 기록 화면

import { groupedEntries } from '../systems/logbook.js';

function timeText(at) {
  const d = new Date(at);
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
}

export function renderLogbook(state) {
  const groups = groupedEntries(state);
  const body = groups.length
    ? groups
        .map(([life, entries]) => `<div class="logbook-life">
            <div class="logbook-life-head">제${life + 1}의 생 <small>第${life + 1}生</small></div>
            ${entries.map((e) => `<div class="logbook-entry"><span class="mono">${timeText(e.at)}</span><span>${e.text}</span></div>`).join('')}
          </div>`)
        .join('')
    : '<p class="empty">아직 남긴 기록이 없다. 돌파·환생·기연을 겪으면 저절로 적힌다.</p>';

  return `<div class="view" data-view="logbook">
    <div class="view-head">
      <h2 class="view-title">수련 기록 <small>修練記錄</small></h2>
      <p class="view-desc">오늘의 한 줄이 도가 된다.</p>
      <div class="btn-row"><button class="btn btn-sm" type="button" data-action="logbook-story">한 줄 적는다</button></div>
    </div>
    <div class="panel"><div class="panel-body">${body}</div></div>
  </div>`;
}
