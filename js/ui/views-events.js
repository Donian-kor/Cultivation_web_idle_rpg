// 기연 화면

import { eventById } from '../data/events.js';
import { reagentById } from '../data/cave.js';
import { eventRemaining } from '../systems/events.js';
import { fmt } from '../core/util.js';

function rewardText(reward) {
  const parts = [];
  if (reward.stones) parts.push(`영석 ${fmt(reward.stones)}`);
  if (reward.spiritScale) parts.push(`영력 ${reward.spiritScale}초 분량`);
  if (reward.dao) parts.push(`도행 ${reward.dao}`);
  if (reward.qi) parts.push('기 회복');
  if (reward.hp) parts.push(reward.hp > 0 ? '생명 회복' : '생명 감소');
  if (reward.reagent) parts.push(reagentById(reward.reagent)?.name || '재료');
  if (reward.contribution) parts.push(`공헌도 ${reward.contribution}`);
  return parts.join(' · ') || '없음';
}

export function renderEvents(state) {
  const pending = state.events.pending;
  if (pending) {
    const ev = eventById(pending.id);
    if (ev) {
      const choices = ev.choices
        .map((c, i) => {
          const need = c.cost?.reagent ? reagentById(c.cost.reagent)?.name : null;
          const have = c.cost?.reagent ? state.cave.reagents[c.cost.reagent] || 0 : 1;
          const disabled = have < 1 ? ' disabled' : '';
          return `<button class="btn event-choice" type="button" data-action="event-choice" data-index="${i}"${disabled}>
            <span class="event-choice-label">${c.label}</span>
            <span class="event-choice-reward">${rewardText(c.reward)}${need ? ` · ${need} 1개 필요` : ''}</span>
          </button>`;
        })
        .join('');
      return `<div class="view" data-view="events">
        <div class="view-head"><h2 class="view-title">기연 <small>奇緣</small></h2><p class="view-desc">길 위에서 뜻밖의 인연을 마주쳤다.</p></div>
        <div class="panel event-panel">
          <div class="panel-head"><div class="panel-title">${ev.title} <small>${ev.hanja}</small></div></div>
          <div class="panel-body">
            <p class="event-desc">${ev.desc}</p>
            <div class="event-choices">${choices}</div>
          </div>
        </div>
      </div>`;
    }
  }

  const history = state.events.history
    .slice(0, 8)
    .map((h) => `<div class="kv"><dt>${h.title}</dt><dd class="v">${h.choice}</dd></div>`)
    .join('');

  return `<div class="view" data-view="events">
    <div class="view-head"><h2 class="view-title">기연 <small>奇緣</small></h2><p class="view-desc">먹 한 자루로 걷는 길에 사건이 찾아온다.</p></div>
    <div class="panel">
      <div class="panel-head"><div class="panel-title">다음 기연 <small>待緣</small></div></div>
      <div class="panel-body">
        <p class="hint">아직 기연이 없다. 길을 걷다 보면 사건이 찾아온다.</p>
        <p class="mono" id="event-timer" style="font-size:20px;margin:12px 0"></p>
        <div class="bar is-thin"><div class="bar-fill" id="event-bar"></div></div>
      </div>
    </div>
    <div class="panel" style="margin-top:16px">
      <div class="panel-head"><div class="panel-title">지난 기연 <small>往跡</small></div><span class="panel-aside">${state.events.resolved}회</span></div>
      <div class="panel-body">${history || '<p class="empty">아직 기록이 없다.</p>'}</div>
    </div>
  </div>`;
}

export function updateEvents(state) {
  const timer = document.getElementById('event-timer');
  const bar = document.getElementById('event-bar');
  if (!timer) return;
  const left = eventRemaining(state);
  timer.textContent = left > 0 ? `${Math.ceil(left / 1000)}초 후` : '곧 찾아온다';
  if (bar) bar.style.width = `${Math.max(0, 100 - (left / (4 * 60 * 1000)) * 100)}%`;
}
