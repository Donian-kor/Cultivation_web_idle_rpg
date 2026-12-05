// 공용 유틸리티: 숫자 포맷, DOM 헬퍼, 난수

const UNITS = [
  [1e4, '만'],
  [1e8, '억'],
  [1e12, '조'],
  [1e16, '경'],
  [1e20, '해'],
  [1e24, '자'],
  [1e28, '양'],
  [1e32, '구'],
  [1e36, '간'],
  [1e40, '정'],
];

export function fmt(n) {
  if (n === null || n === undefined || Number.isNaN(n)) return '0';
  if (!Number.isFinite(n)) return '∞';
  const abs = Math.abs(n);
  if (abs < 1) return abs === 0 ? '0' : (Math.round(n * 100) / 100).toString();
  if (abs < 10000) return Math.round(n).toLocaleString('ko-KR');

  let unit = null;
  let scale = 1;
  for (const [value, name] of UNITS) {
    if (abs >= value) {
      unit = name;
      scale = value;
    } else break;
  }
  if (!unit) return Math.round(n).toLocaleString('ko-KR');
  const v = n / scale;
  const digits = Math.abs(v) >= 100 ? 0 : Math.abs(v) >= 10 ? 1 : 2;
  return `${v.toFixed(digits).replace(/\.?0+$/, '')}${unit}`;
}

export function fmtRate(n) {
  return `${fmt(n)}/초`;
}

export function pct(n, digits = 1) {
  return `${(n * 100).toFixed(digits).replace(/\.0$/, '')}%`;
}

export function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

export function rand(min, max) {
  return min + Math.random() * (max - min);
}

export function pick(list) {
  return list[Math.floor(Math.random() * list.length)];
}

export function shuffle(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function $(sel, root = document) {
  return root.querySelector(sel);
}

export function $$(sel, root = document) {
  return [...root.querySelectorAll(sel)];
}

export function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'class') node.className = v;
    else if (k === 'text') node.textContent = v;
    else if (k === 'html') node.innerHTML = v;
    else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === 'dataset') Object.assign(node.dataset, v);
    else node.setAttribute(k, v);
  }
  for (const child of [].concat(children)) {
    if (child === null || child === undefined) continue;
    node.append(typeof child === 'string' ? document.createTextNode(child) : child);
  }
  return node;
}

export function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[c]);
}

export function formatDuration(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) return `${h}시간 ${m}분`;
  if (m > 0) return `${m}분 ${s}초`;
  return `${s}초`;
}

export function clockString(date = new Date()) {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}:${String(date.getSeconds()).padStart(2, '0')}`;
}

// 하루 경계 키(로컬 시간) — 일일 과제·환생 횟수·상점 재고가 같은 날짜 기준을 쓰도록 공용으로 제공한다.
export function dayKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function debounce(fn, wait) {
  let timer = null;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), wait);
  };
}

export function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}
