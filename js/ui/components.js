export function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[ch]);
}

export function gauge(labelText, cur, max, cls = '', id = '') {
  const pct = max > 0 ? Math.max(0, Math.min(100, (cur / max) * 100)) : 0;
  const label = max > 0 && cur > max ? `${Math.round(cur).toLocaleString()} / ${Math.round(max).toLocaleString()} (초과)` : `${Math.round(cur)} / ${Math.round(max)} (${pct.toFixed(0)}%)`;
  const attr = id ? ` data-val="${id}"` : '';
  return `<div><div class="statline"><span>${esc(labelText)}</span><span${attr}>${label}</span></div>
    <div class="bar ${cls}"${id ? ` data-bar="${id}"` : ''} role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct.toFixed(0)}" aria-label="${esc(labelText)}"><i style="width:${pct}%"></i></div></div>`;
}

export function closeModal() {
  document.getElementById('modal-root').innerHTML = '';
}

export function confirmDialog(title, message, onYes) {
  const root = document.getElementById('modal-root');
  root.innerHTML = `<div class="modal-back"><div class="modal">
    <h2>${esc(title)}</h2><p>${esc(message)}</p>
    <div class="row"><button class="btn danger" id="modal-yes">확인</button>
    <button class="btn" id="modal-no">취소</button></div></div></div>`;
  root.querySelector('#modal-yes').onclick = () => { closeModal(); onYes(); };
  root.querySelector('#modal-no').onclick = closeModal;
}

export function promptDialog(title, defaultValue, onOk) {
  const root = document.getElementById('modal-root');
  root.innerHTML = `<div class="modal-back"><div class="modal">
    <h2>${esc(title)}</h2>
    <input id="modal-input" maxlength="20" value="${esc(defaultValue)}">
    <div class="row"><button class="btn primary" id="modal-ok">확인</button>
    <button class="btn" id="modal-no">취소</button></div></div></div>`;
  root.querySelector('#modal-ok').onclick = () => {
    const value = root.querySelector('#modal-input').value.trim();
    closeModal();
    if (value) onOk(value);
  };
  root.querySelector('#modal-no').onclick = closeModal;
  root.querySelector('#modal-input').focus();
}

export function gameBanner(title, sub, glyph = '✦') {
  const el = document.createElement('div');
  el.className = 'game-banner';
  el.innerHTML = `<div class="burst"><div class="glyph">${esc(glyph)}</div>
    <div class="title">${esc(title)}</div><div class="sub">${esc(sub || '')} · 클릭해서 계속</div></div>`;
  const close = () => el.remove();
  el.addEventListener('click', close);
  document.body.appendChild(el);
  setTimeout(close, 1800);
}

export function toast(message) {
  const old = document.querySelector('.toast');
  if (old) old.remove();
  const el = document.createElement('div');
  el.className = 'toast';
  el.setAttribute('role', 'status');
  el.setAttribute('aria-live', 'polite');
  el.textContent = message;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 2000);
}

