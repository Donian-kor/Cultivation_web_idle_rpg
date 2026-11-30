import { activePlayer } from '../../core/state.js?v=72';
import { REGIONS, regionById, regionUnlocked } from '../../data/game.js?v=72';
import { facilityCost, craftPrice } from './logic.js?v=72';

const FACILITIES = [
  { key: '영맥', icon: 'mountain', effect: '수련 효율 +5%/급' },
  { key: '수련실', icon: 'book', effect: '수련 효율 +5%/급' },
  { key: '연단실', icon: 'flame', effect: '1급 재료 제작 해금 · 2급부터 비용 -10%/급' }
];

const RELIC_IDS = ['giyeon', 'hyeollyeon', 'taeheo', 'geomnu', 'baekseok', 'cheonun'];

export function renderCave(ctx) {
  const p = activePlayer();
  if (!p) return '<div class="card">캐릭터를 먼저 선택해 주세요.</div>';
  const cards = FACILITIES.map(f => {
    const level = (p.cave && p.cave[f.key]) || 0;
    const cost = facilityCost(p, f.key);
    const next = f.key === '연단실' && level === 0
      ? '다음 급: 재료 제작 해금'
      : `다음 급 효과: ${f.effect} (현재 +${level * 5}%)`;
    return `<div class="card">
      <div class="row" style="justify-content:space-between">
        <strong><img class="ui-icon sm" src="./assets/icons/${f.icon}.svg" alt="">${f.key}</strong>
        <span class="gold">${level}급</span>
      </div>
      <p class="muted">${f.effect}</p>
      <div class="statline"><span>승급 비용</span><span>${cost.toLocaleString()} 영석 ${p.stones < cost ? '(부족)' : ''}</span></div>
      <div class="statline"><span>효과 변화</span><span class="gold">${next}</span></div>
      <button class="btn" data-action="facility" data-id="${f.key}" ${p.stones < cost ? 'disabled' : ''}>승급한다</button>
    </div>`;
  }).join('');

  const reagents = [['응축단', 'sparkles'], ['정화령', 'potion'], ['원만단', 'gem']].map(([r, icon]) => {
    const cost = craftPrice(p, r);
    return `<button class="btn icon-btn" data-action="craft" data-id="${r}" ${(p.cave.연단실 || 0) < 1 || p.stones < cost ? 'disabled' : ''}>
      <img class="ui-icon sm" src="./assets/icons/${icon}.svg" alt="">${r} <span class="muted">${cost.toLocaleString()}</span>
    </button>`;
  }).join('');

  return `<h2><img class="ui-icon" src="./assets/icons/cave.svg" alt="">동부</h2>
    <p class="muted">보유 영석 ${Math.round(p.stones)} · 시설을 올리면 아래 효과가 즉시 수련/연단에 반영됩니다.</p>
    ${cards}
    <h3>연단</h3>
    <div class="row">${reagents}</div>
    <p class="muted">연단실 1급 이상 필요. 등급이 오를수록 제작 비용이 줄어듭니다.</p>`;
}

export function renderRelic(ctx) {
  const p = activePlayer();
  if (!p) return '<div class="card">캐릭터를 먼저 선택해 주세요.</div>';

  const last = p.lastExpedition;
  const lastCard = last ? `<div class="card">
    <h3>최근 탐험 결과 · ${last.regionName}</h3>
    <div class="statline"><span>영석</span><span class="gold">+${last.reward.toLocaleString()}</span></div>
    <div class="statline"><span>재료</span><span>${last.reagent} +1</span></div>
    <div class="statline"><span>특별 발견</span><span class="gold">${last.event}</span></div>
  </div>` : '<p class="muted">아직 탐험 결과가 없습니다. 탐험을 보내면 여기에 결과가 표시됩니다.</p>';

  if (p.expedition) {
    const left = Math.max(0, Math.ceil((p.expedition.until - Date.now()) / 60000));
    return `<h2>유적 탐험</h2>
      <div class="card"><p>${regionById(p.expedition.regionId).name} 탐험 중</p><p class="gold">잔여 ${left}분</p></div>
      <p class="muted">탐험 중에는 비급 공법 · 법보 조각 · 고대 두루마리 · 선기 결정 · 도행 깨달음 중 하나가 발생할 수 있습니다.</p>
      ${lastCard}`;
  }

  const rows = REGIONS.filter(r => RELIC_IDS.includes(r.id) && regionUnlocked(p, r)).map(r => `<div class="card">
    <div class="row" style="justify-content:space-between"><strong>${r.name}</strong><span class="muted">영석 ×${r.stoneMult}</span></div>
    <p class="muted">${r.desc}</p>
    <button class="btn primary" data-action="expedition" data-id="${r.id}">탐험 시작 (3시간)</button>
  </div>`).join('') || '<p class="muted">진입 가능한 유적이 없습니다. 경지를 올리거나 지역을 해금하세요.</p>';

  return `<h2>유적 탐험</h2>
    <p class="muted">3시간 탐험 후 영석·재료와 함께 특별 이벤트가 발생합니다. 한 번에 하나만 가능합니다.</p>
    ${lastCard}
    ${rows}`;
}
