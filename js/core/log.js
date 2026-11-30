// 기록창(記錄窓): 전투·수련·획득·세계 로그 버퍼

import { clockString, escapeHtml } from './util.js';

export const LOG_TYPES = {
  battle: { label: '전투', color: '#a33327' },
  cultivate: { label: '수련', color: '#3f5f52' },
  loot: { label: '획득', color: '#8a6a2f' },
  world: { label: '세계', color: '#4a5f7a' },
  system: { label: '기록', color: '#6f6a5f' },
};

const MAX_LOGS = 220;
const PERSIST_LOGS = 80;

let stateRef = null;
let dockEl = null;
let listEl = null;
let filter = 'all';

export function initLog(state) {
  stateRef = state;
  filter = state.settings?.logFilter || 'all';
}

export function pushLog(type, text) {
  if (!stateRef) return;
  const entry = { t: Date.now(), type, text };
  stateRef.log.push(entry);
  if (stateRef.log.length > MAX_LOGS) stateRef.log.splice(0, stateRef.log.length - MAX_LOGS);
  if (listEl) appendEntry(entry);
  return entry;
}

export function persistLogs(state) {
  if (state.log.length > PERSIST_LOGS) {
    state.log = state.log.slice(-PERSIST_LOGS);
  }
}

export function setDockElements(dock, list) {
  dockEl = dock;
  listEl = list;
}

export function getLogs() {
  if (!stateRef) return [];
  if (filter === 'all') return stateRef.log;
  return stateRef.log.filter((e) => e.type === filter);
}

function entryHtml(entry) {
  const meta = LOG_TYPES[entry.type] || LOG_TYPES.system;
  const time = new Date(entry.t);
  return `<li class="log-line log-${entry.type}">
    <span class="log-time">${clockString(time)}</span>
    <span class="log-tag" style="--tag-color:${meta.color}">${meta.label}</span>
    <span class="log-text">${escapeHtml(entry.text)}</span>
  </li>`;
}

function appendEntry(entry) {
  if (!listEl) return;
  if (filter !== 'all' && entry.type !== filter) return;
  const atBottom = listEl.scrollTop + listEl.clientHeight >= listEl.scrollHeight - 24;
  listEl.insertAdjacentHTML('beforeend', entryHtml(entry));
  while (listEl.children.length > MAX_LOGS) listEl.firstElementChild.remove();
  if (atBottom) listEl.scrollTop = listEl.scrollHeight;
}

export function renderLogs() {
  if (!listEl) return;
  const logs = getLogs();
  listEl.innerHTML = logs.map(entryHtml).join('');
  listEl.scrollTop = listEl.scrollHeight;
}

export function setLogFilter(next) {
  filter = next;
  if (stateRef?.settings) stateRef.settings.logFilter = next;
  renderLogs();
  document.querySelectorAll('[data-log-filter]').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.logFilter === next);
  });
}

export function getLogFilter() {
  return filter;
}

export function clearLogs() {
  if (!stateRef) return;
  stateRef.log = [];
  renderLogs();
}

export function toggleDock(collapsed) {
  if (!dockEl) return;
  dockEl.classList.toggle('is-collapsed', collapsed);
  document.documentElement.style.setProperty('--dock-h', collapsed ? '48px' : '120px');
}
