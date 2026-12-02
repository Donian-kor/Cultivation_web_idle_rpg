// 패치 내역 화면 — 커뮤니티 게시판 형태로 버전별 변경사항을 보여준다.

import { PATCHES } from '../data/patches.js';
import { getAppVersion, formatVersion } from '../core/version.js';

function cmpVersion(a, b) {
  return b.localeCompare(a, undefined, { numeric: true });
}

function postHtml(p, latest) {
  const items = (p.items || []).map((t) => `<li>${t}</li>`).join('');
  return `<article class="board-post${latest ? ' is-latest' : ''}">
    <header class="board-post-head">
      <span class="board-badge mono">v${p.version}</span>
      ${latest ? '<span class="board-new">최신</span>' : ''}
      <h3 class="board-post-title">${p.title || `버전 ${p.version}`}</h3>
      <span class="board-date mono">${p.date || ''}</span>
    </header>
    <ul class="board-changes">${items}</ul>
  </article>`;
}

export function renderPatchNotes() {
  const posts = PATCHES.slice()
    .sort((a, b) => cmpVersion(a.version, b.version))
    .map((p, i) => postHtml(p, i === 0))
    .join('');

  const ver = formatVersion(getAppVersion());
  return `<div class="view" data-view="patchnotes">
    <div class="view-head">
      <h2 class="view-title">패치 내역 <small>更新錄</small></h2>
      <p class="view-desc">버전이 바뀔 때마다 무엇이 달라졌는지 적어 둔다. · 현재 버전 <b class="mono">${ver}</b></p>
    </div>
    <div class="board">
      ${posts || '<p class="empty">아직 패치 내역이 없다.</p>'}
    </div>
  </div>`;
}
