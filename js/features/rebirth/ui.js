import { esc } from '../../ui/components.js?v=91';
import { activePlayer, activeSlot, formatYears } from '../../core/state.js?v=91';
import { daoGain, passiveCost, surviveChance } from './logic.js?v=91';

export function render(ctx) {
  const p = activePlayer();
  if (!p) return '<div class="card">캐릭터를 먼저 선택해 주세요.</div>';
  return `<h2><img class="ui-icon" src="./assets/icons/sun.svg" alt="">환생 · 도행</h2>
    <div class="panel">
      <div class="panel-title">도행 요약</div>
      <div class="metric-grid">
        <div class="metric"><div class="value">${p.dao || 0}</div><div class="label">누적 도행</div></div>
        <div class="metric"><div class="value">${p.reincarnationCount || 0}</div><div class="label">환생 횟수</div></div>
        <div class="metric"><div class="value">+${daoGain(p)}</div><div class="label">이번 생 예상 도행</div></div>
        <div class="metric"><div class="value">${formatYears(p.lifespan)}</div><div class="label">남은 수명</div></div>
      </div>
    </div>
    <div class="section-title"><h3>영구 패시브</h3><span class="muted">환생 후에도 유지됩니다</span></div>
    <div class="passive-grid">
      ${[['training', '수련 효율 +1%/포인트'], ['breakthrough', '돌파 확률 +0.5%p/포인트']].map(([key, desc]) => {
        const lv = (p.daoPassive && p.daoPassive[key]) || 0;
        const cost = passiveCost(lv);
        return `<div class="passive-tile">
          <div class="row" style="justify-content:space-between"><strong>${esc(desc)}</strong><span class="level">${lv}</span></div>
          <div class="bar"><i style="width:${Math.min(100, lv * 10)}%"></i></div>
          <button class="btn" data-action="dao-passive" data-id="${key}" ${(p.dao || 0) < cost ? 'disabled' : ''}>구매 · 도행 ${cost}</button>
        </div>`;
      }).join('')}
    </div>`;
}

export function renderTribulation(ctx, onStep) {
  const slot = activeSlot();
  const p = activePlayer();
  if (!slot || !p || !slot.tribulationPending) return;
  const root = document.getElementById('modal-root');
  if (root.querySelector('.modal')) return;
  const stage = slot.tribulationPending.stage;
  const names = ['첫 뇌겁 — 영력 -8%', '두 번째 뇌겁 — 법보 -1', '세 번째 뇌겁 — 정신력 -20', '마지막 뇌겁 — 생존 판정'];
  root.innerHTML = `<div class="modal-back"><div class="modal">
    <h2>【천겁】 ${names[stage] || '천겁'}</h2>
    <p>생존 확률 ${(surviveChance(p) * 100).toFixed(1)}% · 천우신조는 인과에 따라 발동합니다.</p>
    <button class="btn primary" id="trib-normal" style="width:100%;margin:4px 0">받아들인다</button>
    <button class="btn danger" id="trib-risk" style="width:100%;margin:4px 0">위험한 비술을 쓴다 (확률 80%)</button>
  </div></div>`;
  root.querySelector('#trib-normal').onclick = () => { root.innerHTML = ''; onStep(false); };
  root.querySelector('#trib-risk').onclick = () => { root.innerHTML = ''; onStep(true); };
}

export function renderRebirthPrompt(ctx, onConfirm) {
  const slot = activeSlot();
  if (!slot || slot.rebirthPrompted) return;
  const root = document.getElementById('modal-root');
  if (root.querySelector('.modal')) return;
  slot.rebirthPrompted = true;
  root.innerHTML = `<div class="modal-back"><div class="modal">
    <h2>【천수 임박】</h2>
    <p>수명이 다했다. 인과와 도행을 이어 다음 생을 시작하겠는가?</p>
    <button class="btn primary" id="rebirth-ok">다음 생을 시작한다</button>
  </div></div>`;
  root.querySelector('#rebirth-ok').onclick = () => { root.innerHTML = ''; onConfirm(); };
}

