import { esc } from '../../ui/components.js?v=88';
import { activePlayer } from '../../core/state.js?v=88';
import { isUnlocked } from '../unlock/logic.js?v=88';

const HUB_TO_GROUP = {
  'hub-basic': '기본',
  'hub-growth': '성장',
  'hub-relation': '관계',
  'hub-record': '기록',
  'hub-system': '시스템'
};

const GROUP_META = {
  '기본': { icon: '⚔️', desc: '수련·전투·지역·돌파' },
  '성장': { icon: '📈', desc: '공법·법술·법보·동부·유적' },
  '관계': { icon: '🤝', desc: '문파·도감·인연·비무' },
  '기록': { icon: '📜', desc: '수련·카드·오프라인·환생·설정' },
  '시스템': { icon: '⚙️', desc: '시스템·캐릭터' }
};

export function groupOfScreen(screenId) {
  return HUB_TO_GROUP[screenId] || '기본';
}

export function render(ctx) {
  const group = groupOfScreen(ctx.state.screen);
  const meta = GROUP_META[group] || { icon: '📁', desc: '' };
  const screens = (ctx.screens || []).filter(s => s.group === group && !s.hub && !s.hidden);
  const player = activePlayer();
  const cards = screens.map(s => {
    const unlocked = isUnlocked(player, s.id);
    return `<button class="hub-card ${unlocked ? '' : 'locked'}" data-action="screen" data-screen="${s.id}" ${unlocked ? '' : 'disabled'}>
      <span class="hub-card-icon">${unlocked ? meta.icon : '🔒'}</span>
      <span class="hub-card-label">${esc(s.label)}</span>
      ${unlocked ? '' : '<span class="hub-card-lock">미해금</span>'}
    </button>`;
  }).join('');
  return `<div class="hub">
    <h2>${meta.icon} ${group}</h2>
    <p class="muted">${meta.desc}</p>
    <div class="hub-grid">${cards}</div>
  </div>`;
}