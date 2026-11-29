import { esc } from '../../ui/components.js?v=63';
import { activeSlot } from '../../core/state.js?v=63';
import { EVENTS } from './logic.js?v=63';

export function renderModal(ctx, onChoose) {
  const slot = activeSlot();
  if (!slot || !slot.pendingEvent) return;
  const ev = EVENTS.find(e => e.id === slot.pendingEvent.id);
  if (!ev) return;
  const root = document.getElementById('modal-root');
  if (root.querySelector('.modal')) return;
  root.innerHTML = `<div class="modal-back"><div class="modal">
    <h2>【기연 · ${esc(ev.tier || '기연')}】 ${esc(ev.title)}</h2>
    <p>${esc(ev.text)}</p>
    ${ev.choices.map((c, i) => `<button class="btn" data-event-choice="${i}" style="width:100%;margin:5px 0;text-align:left">${esc(c.label)}</button>`).join('')}
  </div></div>`;
  root.querySelectorAll('[data-event-choice]').forEach(btn => {
    btn.onclick = () => { root.innerHTML = ''; onChoose(Number(btn.dataset.eventChoice)); };
  });
}

