// 긴 목록을 세로 스크롤 대신 페이지로 넘겨 보기 위한 공통 도구

const pages = new Map();

export function pageOf(key, totalPages) {
  const current = pages.get(key) || 0;
  return Math.max(0, Math.min(current, Math.max(0, totalPages - 1)));
}

export function setPage(key, page) {
  pages.set(key, Math.max(0, page));
}

export function pagerHtml(key, totalPages, label = '') {
  const page = pageOf(key, totalPages);
  const total = Math.max(1, totalPages);
  if (totalPages <= 1) {
    return `<div class="pager"><span class="pager-info">${label} 1 / 1</span></div>`;
  }
  return `<div class="pager">
    <button class="pager-btn" type="button" data-action="page" data-key="${key}" data-page="${page - 1}" ${page === 0 ? 'disabled' : ''}>이전</button>
    <span class="pager-info">${label} ${page + 1} / ${total}</span>
    <button class="pager-btn" type="button" data-action="page" data-key="${key}" data-page="${page + 1}" ${page === totalPages - 1 ? 'disabled' : ''}>다음</button>
  </div>`;
}

export function pageSlice(key, items, size) {
  const total = Math.max(1, Math.ceil(items.length / size));
  const page = pageOf(key, total);
  return items.slice(page * size, (page + 1) * size);
}
