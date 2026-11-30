import { activePlayer, formatYears } from '../core/state.js?v=80';
import { rate } from '../features/training/logic.js?v=80';

function setText(key, value) {
  const el = document.querySelector(`[data-val="${key}"]`);
  if (el) el.textContent = value;
}

function setBar(key, cur, max) {
  const bar = document.querySelector(`[data-bar="${key}"]`);
  if (!bar) return;
  const pct = max > 0 ? Math.max(0, Math.min(100, cur / max * 100)) : 0;
  const fill = bar.querySelector('i');
  if (fill) fill.style.width = pct + '%';
}

export function updateNumbers() {
  const p = activePlayer();
  if (!p) return;

  const hpPct = p.hpMax > 0 ? Math.max(0, Math.min(100, p.hp / p.hpMax * 100)) : 0;
  const spiritPct = p.spiritMax > 0 ? Math.max(0, Math.min(100, p.spirit / p.spiritMax * 100)) : 0;
  const lifePct = p.lifespanMax > 0 ? Math.max(0, Math.min(100, p.lifespan / p.lifespanMax * 100)) : 0;

  setText('hp', `${Math.round(p.hp)} / ${Math.round(p.hpMax)} (${hpPct.toFixed(0)}%)`);
  setText('spirit', p.spirit > p.spiritMax
    ? `${Math.round(p.spirit).toLocaleString()} / ${Math.round(p.spiritMax).toLocaleString()} (초과)`
    : `${Math.round(p.spirit)} / ${Math.round(p.spiritMax)} (${spiritPct.toFixed(0)}%)`);
  setText('life', `${Math.round(p.lifespan)} / ${Math.round(p.lifespanMax)} (${lifePct.toFixed(0)}%)`);

  setBar('hp', p.hp, p.hpMax);
  setBar('spirit', p.spirit, p.spiritMax);
  setBar('life', p.lifespan, p.lifespanMax);

  const rateEl = document.querySelector('[data-val="rate"]');
  if (rateEl) rateEl.textContent = `+${rate(p).toFixed(1)}`;

  const lifeLabel = document.querySelector('[data-val="life"]');
  if (lifeLabel) {
    const parent = lifeLabel.parentElement;
    if (parent && parent.firstElementChild) parent.firstElementChild.textContent = '수명 ' + formatYears(p.lifespan);
  }
}

