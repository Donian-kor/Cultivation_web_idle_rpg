// 수련 기록 화면

import { groupedEntries } from '../systems/logbook.js';
import { pageSlice, pagerHtml } from './pager.js';
import { escapeHtml, fmt } from '../core/util.js';
import { fragmentGain } from '../systems/progression.js';

function timeText(at) {
  const d = new Date(at);
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}.${p(d.getMonth() + 1)}.${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

export function renderLogbook(state) {
  const entries = groupedEntries(state).flatMap(([life, list]) =>
    list.map((e) => ({ ...e, life })),
  );
  const perPage = 20;
  const total = Math.max(1, Math.ceil(entries.length / perPage));
  const body = entries.length
    ? pageSlice('logbook', entries, perPage)
        .map(
          (e) => `<div class="logbook-entry"><span class="mono">${timeText(e.at)}</span><span>${escapeHtml(e.text)}</span><span class="logbook-life-tag">제${e.life + 1}생</span></div>`,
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
      <div class="panel-body"><span class="hint">기억 조각 <b class="cinnabar">${fmt(state.stats.fragments || 0)}개</b> — 이번 생 정산 예상 ${fmt(fragmentGain(state))}개</span></div>
    </div>
    <div class="panel">
      <div class="panel-body">${body}</div>
    </div>
    ${pagerHtml('logbook', total, '기록')}
  </div>`;
}
