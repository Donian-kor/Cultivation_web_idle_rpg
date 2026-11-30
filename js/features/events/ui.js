import { esc } from '../../ui/components.js?v=87';
import { activeSlot } from '../../core/state.js?v=87';
import { EVENTS } from './logic.js?v=87';
import { EVENT_IMAGES } from '../../data/assetMaps.js?v=87';

export function renderModal(ctx, onChoose) {
  const slot = activeSlot();
  if (!slot || !slot.pendingEvent) return;
  const ev = EVENTS.find(e => e.id === slot.pendingEvent.id);
  if (!ev) return;
  const root = document.getElementById('modal-root');
  if (root.querySelector('.modal')) return;
  const image = EVENT_IMAGES[ev.title];
  root.innerHTML = `<div class="modal-back"><div class="modal">
    ${image ? `<div class="event-illustration" style="background-image:url('${esc(image)}')"></div>` : ''}
    <h2>【기연 · ${esc(ev.tier || '기연')}】 ${esc(ev.title)}</h2>
    <p>${esc(ev.text)}</p>
    ${ev.choices.map((c, i) => `<button class="btn" data-event-choice="${i}" style="width:100%;margin:5px 0;text-align:left">${esc(c.label)}</button>`).join('')}
  </div></div>`;
  root.querySelectorAll('[data-event-choice]').forEach(btn => {
    btn.onclick = () => { root.innerHTML = ''; onChoose(Number(btn.dataset.eventChoice)); };
  });
}

