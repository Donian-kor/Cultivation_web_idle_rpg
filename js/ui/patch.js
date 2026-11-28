import { activePlayer } from '../core/state.js?v=10';
import { formatYears } from '../core/state.js?v=10';

export function updateNumbers() {
  const p = activePlayer();
  if (!p) return;
  const bars = document.querySelectorAll('#screen .bar');
  if (bars.length < 3) return;
  const values = [p.hp / p.hpMax, p.spirit / p.spiritMax, p.lifespan / p.lifespanMax];
  bars.forEach((bar, i) => {
    const pct = Math.max(0, Math.min(1, values[i] || 0)) * 100;
    const fill = bar.querySelector('i');
    if (fill) fill.style.width = pct + '%';
  });
  const label = document.querySelector('#screen .statline span');
  if (label && label.textContent.includes('수명')) label.textContent = '수명 ' + formatYears(p.lifespan);
}
