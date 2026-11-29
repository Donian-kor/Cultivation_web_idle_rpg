import { esc } from '../../ui/components.js?v=56';
import { activePlayer } from '../../core/state.js?v=56';
import { SECTS, codexComplete } from './logic.js?v=56';
import { codexTier, nextCodexTier, codexPassives } from '../../data/codexBonuses.js?v=56';

export function renderSect(ctx) {
  const p = activePlayer();
  if (!p) return '<div class="card">캐릭터를 먼저 선택해 주세요.</div>';
  return `<h2><img class="ui-icon" src="./assets/icons/shield.svg" alt="">문파 · 명성</h2>
    <p>명성 <span class="gold">${p.fame || 0}</span> · 현재 문파: <span class="gold">${esc(p.sect || '무소속')}</span></p>
    ${SECTS.map(s => {
      const locked = (p.fame || 0) < s.fame;
      return `<div class="card">
        <div class="row" style="justify-content:space-between"><strong>${s.id}</strong><span class="muted">${s.desc}</span></div>
        <div class="statline"><span>필요 명성</span><span>${s.fame} ${locked ? '(부족)' : '(달성)'}</span></div>
        <button class="btn ${p.sect === s.id ? 'primary' : ''}" data-action="join-sect" data-id="${s.id}" ${locked || p.sect === s.id ? 'disabled' : ''}>${p.sect === s.id ? '소속 중' : locked ? '명성 부족' : '입문한다'}</button>
      </div>`;
    }).join('')}`;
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

