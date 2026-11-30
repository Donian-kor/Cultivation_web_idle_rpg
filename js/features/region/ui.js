import { esc } from '../../ui/components.js?v=85';
import { realmById, monsterForRegion, regionById, REALMS, REGIONS } from '../../data/game.js?v=85';
import { activePlayer } from '../../core/state.js?v=85';
import { list } from './logic.js?v=85';

export const REGION_IMG = {
  'cheongun': 'region_13.jpg',
  'giyeon': 'region_31.jpg',
  'nakpil': 'region_21.jpg',
  'muyeong': 'region_05.jpg',
  'hoeun': 'region_06.jpg',
  'handam': 'region_00.jpg',
  'hyeollyeon': 'region_34.jpg',
  'geomnu': 'region_16.jpg',
  'jeokyeon': 'region_08.jpg',
  'taeheo': 'region_24.jpg',
  'cheongmyeong': 'region_20.jpg',
  'manri': 'region_12.jpg',
  'seonhapji': 'region_32.jpg',
  'hwashin': 'region_19.jpg',
  'dosim': 'region_22.jpg',
  'yeonheo1': 'region_04.jpg',
  'yeonheo2': 'region_30.jpg',
  'yeonheo3': 'region_07.jpg',
  'habche1': 'region_37.jpg',
  'habche2': 'region_01.jpg',
  'habche3': 'region_38.jpg',
  'daeseung1': 'region_23.jpg',
  'daeseung2': 'region_33.jpg',
  'daeseung3': 'region_15.jpg',
  'cheonun': 'region_11.jpg',
  'hwanggeum': 'region_27.jpg',
  'myeonghwa': 'region_28.jpg',
  'geumseon': 'region_39.jpg',
  'baekseok': 'region_29.jpg',
  'cheonryeong': 'region_26.jpg',
  'taeul': 'region_14.jpg',
  'wolbit': 'region_18.jpg',
  'jikwang': 'region_03.jpg',
  'daera': 'region_02.jpg',
  'mujik': 'region_36.jpg',
  'seonghwa': 'region_10.jpg',
  'dojo': 'region_17.jpg',
  'cheonha': 'region_09.jpg',
  'jeonha': 'region_35.jpg',
};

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
      const imgFile = REGION_IMG[r.id] || 'region_00.jpg';
      return `<div class="region-entry ${r.unlocked ? '' : 'locked'} ${r.current ? 'current' : ''}"
        style="background-image:linear-gradient(90deg,rgba(12,20,38,.88),rgba(12,20,38,.55)),url('./assets/generated/regions/${imgFile}');background-size:cover;background-position:center">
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
