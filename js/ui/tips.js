// 비활성 버튼·UI — 마우스를 올리면 왜 안 되는지, 어떻게 해야 하는지 팝업으로 알려준다.
// 우선순위: data-tip 속성 → data-action 레지스트리 → title 속성 → (없으면 표시 안 함).
// disabled 버튼은 마우스 이벤트가 발생하지 않으므로 document의 pointermove + elementFromPoint로 감지한다.

import { MAX_STAR, PASSIVES } from '../data/realms.js';
import { GONGFA, SPELLS, SPELL_MAX_LEVEL } from '../data/techniques.js';
import { PILLS } from '../data/content.generated.js';
import { UTIL_DAEINS, CELEST_GATES } from '../data/daeins.js';
import { fmt } from '../core/util.js';
import { spiritNeedFor } from '../core/state.js';
import {
  breakthroughInfo,
  cultivateCooldownRemaining,
  reincarnationBlockReason,
  passiveCost,
  hasDaein,
  hasGate,
} from '../systems/progression.js';
import { shopInfo } from '../systems/economy.js';
import { bondGiftCost, bondGiftRemaining } from '../systems/world.js';
import { facilityCost } from '../systems/cave.js';
import { gongfaCost, spellCost } from './views-growth.js';

const need = (have, cost, what, where) =>
  `${what}이 부족하다 — ${fmt(Math.max(0, cost - have))} 더 필요하다.${where ? ` (${where})` : ''}`;

// data-action → (el, state) => string|null
const REASONS = {
  page: () => '더 이상 페이지가 없다.',

  cultivate: (el, s) => {
    const left = cultivateCooldownRemaining(s);
    return left > 0 ? `운기 쿨타임 — ${Math.ceil(left / 1000)}초 후 다시 쓸 수 있다.` : null;
  },

  advance: (el, s) => {
    const p = s.player;
    if (p.star >= MAX_STAR) return '이미 12성이다 — 경지 돌파로 넘어가라.';
    return `영력이 부족하다 — ${fmt(Math.max(0, spiritNeedFor(s) - p.spirit))} 더 모으면 ${p.star + 1}성으로 승급한다. (수련)`;
  },

  breakthrough: (el, s) => {
    const info = breakthroughInfo(s);
    if (info.isMax) return '이미 도조의 끝이다 — 환생만이 남았다.';
    if (!info.atTwelve) return '12성에 이르러야 경지 돌파를 할 수 있다. (수련)';
    const cd = (s.progress.breakthroughCooldownUntil || 0) - Date.now();
    if (cd > 0) return `돌파 쿨다운 — ${Math.ceil(cd / 1000)}초 후 다시 시도할 수 있다.`;
    if (s.player.spirit < info.need) return need(s.player.spirit, info.need, '돌파 영력', '수련');
    if (s.player.stones < info.stone) return need(s.player.stones, info.stone, '영석', '전투·보스');
    if (!info.pillOk) {
      const pill = PILLS[info.pillId];
      return `${pill?.name || '돌파단'}이 부족하다 — ${fmt(info.pillQty - info.pillHave)}개 더 필요하다. (연단)`;
    }
    if (info.nextCelestGate && !info.gateOwned) {
      return `${info.nextCelestGate.name}이 닫혀 있다 — 기억 조각 ${fmt(info.nextCelestGate.cost)}개로 열어야 한다. (환생 창)`;
    }
    return null;
  },

  'facility-upgrade': (el, s) => {
    const cost = facilityCost(s, el.dataset.id);
    return s.player.stones < cost ? need(s.player.stones, cost, '영석') : null;
  },

  'buy-gongfa': (el, s) => {
    const g = GONGFA.find((x) => x.id === el.dataset.id);
    if (!g) return null;
    if (s.player.realm < g.unlock) return `${g.unlock + 1}경지에서 배울 수 있다.`;
    if ((s.player.gongfa.levels[g.id] || 0) >= g.maxLevel) return '이미 완성한 공법이다.';
    return s.player.stones < gongfaCost(s, g) ? need(s.player.stones, gongfaCost(s, g), '영석') : null;
  },

  'buy-spell': (el, s) => {
    const spell = SPELLS.find((x) => x.id === el.dataset.id);
    if (!spell) return null;
    if ((s.player.spells.levels[spell.id] || 0) >= SPELL_MAX_LEVEL) return '이미 완성한 법술이다.';
    const cost = spellCost(s, spell);
    return s.player.stones < cost ? need(s.player.stones, cost, '영석') : null;
  },

  'buy-pill': (el, s) => {
    const info = shopInfo(s, el.dataset.id);
    if (info.cooldown > 0) return `구매 쿨다운 — ${info.cooldown}초 후 다시 살 수 있다.`;
    if (info.stock < 1) return '오늘의 재고가 떨어졌다 — 날마다 새로 채워진다.';
    return s.player.stones < info.price ? need(s.player.stones, info.price, '영석') : null;
  },

  enhance: () => '이미 최대 강화(+10) 단계다.',

  'buy-passive': (el, s) => {
    const ps = PASSIVES.find((x) => x.id === el.dataset.id);
    if (!ps) return null;
    if ((s.player.passives[ps.id] || 0) >= ps.max) return '이미 완성한 도인이다.';
    const cost = passiveCost(s, ps);
    return s.player.dao < cost ? need(s.player.dao, cost, '도행') : null;
  },

  'buy-daein': (el, s) => {
    const d = UTIL_DAEINS.find((x) => x.id === el.dataset.id);
    if (!d) return null;
    if (hasDaein(s, d.id)) return '이미 보유한 인장이다.';
    return s.player.dao < d.cost ? need(s.player.dao, d.cost, '도행') : null;
  },

  'buy-gate': (el, s) => {
    const g = CELEST_GATES.find((x) => x.id === el.dataset.id);
    if (!g) return null;
    if (hasGate(s, g.realm)) return '이미 열린 문이다.';
    return (s.stats.fragments || 0) < g.cost
      ? `기억 조각이 부족하다 — ${fmt(g.cost - (s.stats.fragments || 0))} 더 필요하다.`
      : null;
  },

  'do-reincarnate': (el, s) => reincarnationBlockReason(s) || '대승 12성에 이르면 환생할 수 있다.',

  gift: (el, s) => {
    const left = bondGiftRemaining(s, el.dataset.id);
    if (left > 0) return `선물 쿨타임 — ${Math.ceil(left / 60000)}분 후 다시 보낼 수 있다.`;
    const cost = bondGiftCost(s, el.dataset.id);
    return s.player.stones < cost ? need(s.player.stones, cost, '영석') : null;
  },

  'claim-mission': (el, s) => {
    const mission = s.sect?.missions?.find((m) => m.id === el.dataset.id);
    if (!mission) return null;
    if (mission.claimed) return '이미 수령했다.';
    return mission.progress < mission.need ? '임무 조건을 먼저 완료하라.' : null;
  },

  'event-choice': () => '이 선택에 필요한 재료가 없다.',

  'reagent-use': () => '연명단이 없다 — 보스 처치로 얻는다.',

  'alchemy-do': (el) => (el.dataset.op === 'upgrade' ? '이미 최고급(7급) 가마다.' : null),

  'alchemy-craft': (el, s) => {
    // 상세 계산이 필요해 렌더 시 data-tip으로 채운다 — 여기서는 일반 안내만.
    return '제작 재료·영석·영력이 부족하다 — 레시피의 재료를 먼저 모아라.';
  },
};

// data-tip 우선 → 레지스트리 → title
function reasonFor(el, state) {
  const tip = el.getAttribute('data-tip');
  if (tip) return tip;
  const action = el.dataset.action;
  if (action && REASONS[action]) {
    try {
      return REASONS[action](el, state);
    } catch {
      return null;
    }
  }
  return el.getAttribute('title') || null;
}

let getState = () => null;
let tipEl = null;
let current = null;

function positionTip(target) {
  const r = target.getBoundingClientRect();
  const t = tipEl.getBoundingClientRect();
  const x = Math.min(window.innerWidth - t.width - 8, Math.max(8, r.left + r.width / 2 - t.width / 2));
  let y = r.bottom + 6;
  if (y + t.height > window.innerHeight - 8) y = Math.max(8, r.top - t.height - 6);
  tipEl.style.left = `${x}px`;
  tipEl.style.top = `${y}px`;
}

function hideTip() {
  if (tipEl) tipEl.hidden = true;
}

export function initTips(stateGetter) {
  getState = stateGetter;
  tipEl = document.createElement('div');
  tipEl.className = 'ui-tip';
  tipEl.setAttribute('role', 'tooltip');
  tipEl.hidden = true;
  document.body.appendChild(tipEl);

  document.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType === 'touch') return;
      const el = document.elementFromPoint(e.clientX, e.clientY);
      const target = el ? el.closest('[disabled], [data-tip]') : null;
      if (target === current) {
        if (target) positionTip(target);
        return;
      }
      current = target;
      if (!target) {
        hideTip();
        return;
      }
      const text = reasonFor(target, getState());
      if (!text) {
        hideTip();
        return;
      }
      tipEl.textContent = text;
      tipEl.hidden = false;
      positionTip(target);
    },
    { passive: true },
  );
  document.addEventListener('pointerdown', hideTip, { passive: true });
  window.addEventListener('scroll', hideTip, { passive: true, capture: true });
  window.addEventListener('resize', hideTip, { passive: true });
}