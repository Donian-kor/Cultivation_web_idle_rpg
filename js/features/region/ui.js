import { esc } from '../../ui/components.js?v=76';
import { realmById, monsterForRegion, regionById, REALMS, REGIONS } from '../../data/game.js?v=76';
import { activePlayer } from '../../core/state.js?v=76';
import { list } from './logic.js?v=76';

let openRealm = null;

export function render(ctx) {
  const p = activePlayer();
  const regions = list(ctx);
  const currentRealm = regionById(ctx.state.regionId).realm;
  if (!openRealm) openRealm = currentRealm;

  const groups = REALMS.map(realm => ({
    realm,
    items: regions.filter(r => r.realm === realm.id)
  })).filter(g => g.items.length);

  const body = groups.map(g => {
    const unlocked = g.items.filter(r => r.unlocked).length;
    const opened = openRealm === g.realm.id;
    const rows = !opened ? '' : g.items.map((r, i) => {
      const mob = monsterForRegion(regionById(r.id));
      const dps = p ? p.atk * Math.max(0.1, p.atkSpeed || 1) * 100 / (100 + mob.def) : 1;
      const ttk = Math.ceil(mob.hp / Math.max(0.01, dps));
      const stateLabel = r.current ? '현재 지역' : r.unlocked ? '이동 가능' : `${realmById(r.realm).name} ${r.minStage}성 필요`;
      const imgIdx = REGIONS.findIndex(r2 => r2.id === r.id);
      const imgNum = String(Math.max(0, imgIdx) % 40).padStart(2, '0');
      return `<div class="region-entry ${r.unlocked ? '' : 'locked'} ${r.current ? 'current' : ''}"
        style="background-image:linear-gradient(90deg,rgba(12,20,38,.88),rgba(12,20,38,.55)),url('./assets/generated/regions/region_${imgNum}.jpg');background-size:cover;background-position:center">
        <div class="row" style="justify-content:space-between">
          <strong class="${r.current ? 'gold' : ''}"><img class="ui-icon sm" src="./assets/icons/${r.icon}.svg" alt="">${esc(r.name)}</strong>
          <span class="muted">${stateLabel}</span>
        </div>
        <div class="region-meta">
          <span>출현 ${(r.monsters || []).map(m => esc(m.name) + (m.boss ? '(보스)' : '')).join(' · ')}</span>
          <span>처치 약 ${ttk}초 · 영석 ×${r.stoneMult}</span>
        </div>
        <button class="btn ${r.current ? 'primary' : ''}" data-action="region-move" data-id="${r.id}" ${!r.unlocked || r.current ? 'disabled' : ''}>
          ${r.current ? '머무는 중' : r.unlocked ? '이동한다' : '미해금'}
        </button>
      </div>`;
    }).join('');

    return `<div class="region-group ${opened ? 'open' : ''}">
      <button class="region-group-head" data-action="region-group" data-id="${g.realm.id}">
        <span>${realmById(g.realm.id).name}</span>
        <span class="muted">${unlocked}/${g.items.length} 해금 · ${g.realm.initialHP.toLocaleString()} HP</span>
        <span class="region-chevron">${opened ? '▾' : '▸'}</span>
      </button>
      <div class="region-group-body">${rows}</div>
    </div>`;
  }).join('');

  return `<h2>지역 이동</h2>
    <p class="muted">경지를 선택하면 해당 경지의 지역이 펼쳐집니다. 위험할수록 몬스터가 강하고 영석 보상이 큽니다.</p>
    <div class="region-groups">${body}</div>`;
}

export function toggleGroup(id) {
  openRealm = openRealm === id ? null : id;
}
