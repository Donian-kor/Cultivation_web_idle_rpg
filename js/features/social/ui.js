import { esc } from '../../ui/components.js?v=99';
import { activePlayer } from '../../core/state.js?v=99';
import { SECTS, codexComplete } from './logic.js?v=99';
import { codexTier, nextCodexTier, codexPassives } from '../../data/codexBonuses.js?v=99';
import { SECT_EMBLEMS } from '../../data/assetMaps.js?v=99';
import * as bondUi from '../bond/ui.js?v=99';

export function renderSect(ctx) {
  const p = activePlayer();
  if (!p) return '<div class="card">캐릭터를 먼저 선택해 주세요.</div>';
  const fame = p.fame || 0;
  const next = SECTS.find(s => fame < s.fame);
  const nodes = SECTS.map((s, i) => {
    const locked = fame < s.fame;
    const active = p.sect === s.id;
    const pct = locked ? Math.min(100, fame / Math.max(1, s.fame) * 100) : 100;
    return `<div class="ladder-node ${active ? 'active' : ''} ${locked ? 'locked' : ''}">
      ${SECT_EMBLEMS[s.id] ? `<img class="ladder-emblem" src="${esc(SECT_EMBLEMS[s.id])}" alt="">` : `<div class="ladder-rank">${i + 1}</div>`}
      <div class="ladder-main">
        <strong>${esc(s.id)} ${active ? '· 소속 중' : ''}</strong>
        <span class="muted">${esc(s.desc)}</span>
        <div class="bar"><i style="width:${pct}%"></i></div>
      </div>
      <div class="ladder-side">
        <span class="${locked ? 'muted' : 'gold'}">명성 ${s.fame} ${locked ? '(부족)' : '(달성)'}</span>
        <button class="btn ${active ? 'primary' : ''}" data-action="join-sect" data-id="${esc(s.id)}" ${locked || active ? 'disabled' : ''}>${active ? '소속 중' : locked ? '잠김' : '입문한다'}</button>
      </div>
    </div>`;
  }).join('');

  return `<h2><img class="ui-icon" src="./assets/icons/shield.svg" alt="">문파 · 명성</h2>
    <div class="panel">
      <div class="panel-title">명성 래더</div>
      <div class="metric-grid">
        <div class="metric"><div class="value">${fame}</div><div class="label">현재 명성</div></div>
        <div class="metric"><div class="value">${esc(p.sect || '무소속')}</div><div class="label">소속 문파</div></div>
        <div class="metric"><div class="value">${next ? next.fame - fame : 'MAX'}</div><div class="label">다음 문파까지</div></div>
      </div>
      <div class="ladder">${nodes}</div>
    </div>`;
}

export function renderCodex(ctx) {
  const p = activePlayer();
  if (!p) return '<div class="card">캐릭터를 먼저 선택해 주세요.</div>';
  const entries = Object.entries(p.bestiary || {});
  const passives = codexPassives(p);
  const rows = entries.map(([name, e]) => {
    const tier = codexTier(e.defeat);
    const next = nextCodexTier(e.defeat);
    const goal = next ? `다음 보상: 처치 ${next.at}회 (${next.label})` : '최고 단계 달성';
    return `<div class="card">
      <div class="row" style="justify-content:space-between"><strong>${esc(name)}</strong><span class="muted">조우 ${e.encounter} · 처치 ${e.defeat}</span></div>
      <div class="statline"><span>적용 보상</span><span class="gold">${tier ? tier.label : '없음'}</span></div>
      <div class="statline"><span>다음 목표</span><span>${goal}</span></div>
      <div class="bar" style="height:7px"><i style="width:${next ? Math.min(100, (e.defeat / next.at) * 100) : 100}%"></i></div>
    </div>`;
  }).join('');
  return `<h2><img class="ui-icon" src="./assets/icons/book.svg" alt="">도감 · 반려영수</h2>
    <div class="card">
      <p>도감 완성: <span class="gold">${codexComplete(p) ? '완료 (드랍률 +5%)' : '진행 중'}</span></p>
      <p class="muted">몬스터를 1/5/20/50회 처치할 때마다 공격·수련·HP 보상이 누적됩니다. (몬스터별 최고 단계만 적용, 전체 상한 +30%)</p>
      <div class="statline"><span>현재 합산 보상</span><span class="gold">공격 +${(passives.atk * 100).toFixed(1)}% · 수련 +${(passives.training * 100).toFixed(1)}% · HP +${(passives.hp * 100).toFixed(1)}%</span></div>
    </div>
    ${rows || '<p class="muted">아직 만난 몬스터가 없습니다.</p>'}
    <div class="card">
      <p>반려영수: <span class="gold">${p.companion ? esc(p.companion.name) + ' Lv.' + p.companion.level : '없음'}</span></p>
      <p class="muted">전투 중 5% 확률로 계약되며, 전투력 +8%를 줍니다.</p>
    </div>`;
}

export function renderMentor(ctx, onClose) {
  const p = activePlayer();
  if (!p) return;
  const root = document.getElementById('modal-root');
  if (root.querySelector('.modal')) return;
  root.innerHTML = `<div class="modal-back"><div class="modal">
    <h2>【현암 진인】</h2>
    <p>"수련자여, 아직 영력의 흐름이 낯설 것이다. 먼저 기본 수련부터 익혀보아라."</p>
    <p class="muted">수련과 전투는 동시에 할 수 없습니다. 지역을 선택한 뒤 전투에 나서도록 하라.</p>
    <button class="btn primary" id="mentor-ok">알겠다</button>
  </div></div>`;
  root.querySelector('#mentor-ok').onclick = () => { root.innerHTML = ''; onClose(); };
}

