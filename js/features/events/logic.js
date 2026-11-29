import { activePlayer, activeSlot, addLog, markDirty } from '../../core/state.js?v=39';
import { next as random } from '../../core/rng.js?v=39';
import { techniqueById } from '../../data/arts.js?v=39';
import { onEvent } from '../daily/logic.js?v=39';
import { record } from '../logbook/logic.js?v=39';
import { EVENTS } from './data.js?v=39';

export { EVENTS };

export function maybeTrigger(ctx) {
  const slot = activeSlot();
  const p = activePlayer();
  if (!p || !slot || slot.pendingEvent) return false;
  if (slot.eventCooldownUntil && Date.now() < slot.eventCooldownUntil) return false;

  const chance = 0.0002 + Math.max(-20, Math.min(20, p.karma || 0)) * 0.000005;
  if (random() >= chance) return false;

  const regionId = ctx.state.regionId;
  const pool = EVENTS.flatMap(e => (e.regions || []).includes(regionId) ? [e, e, e] : [e]);
  const ev = pool[Math.floor(random() * pool.length)];
  slot.pendingEvent = { id: ev.id, choices: ev.choices };
  onEvent(ctx);
  markDirty();
  return true;
}

export function resolve(ctx, index) {
  const slot = activeSlot();
  if (!slot || !slot.pendingEvent) return;
  const p = slot.player;
  const ev = EVENTS.find(e => e.id === slot.pendingEvent.id);
  if (!ev) { slot.pendingEvent = null; return; }
  const choice = ev.choices[index];
  if (!choice) return;

  if (choice.reward.reagent) {
    p.reagents = p.reagents || {};
    p.reagents[choice.reward.reagent] = (p.reagents[choice.reward.reagent] || 0) + choice.reward.amount;
    addLog(`${ev.title}: ${choice.reward.reagent} +${choice.reward.amount}`, '아이템');
  } else if (choice.reward.stones) {
    p.stones = Math.max(0, p.stones + choice.reward.stones);
    addLog(`${ev.title}: 영석 ${choice.reward.stones >= 0 ? '+' : ''}${choice.reward.stones}`, '아이템');
  } else if (choice.reward.spirit) {
    p.spirit += choice.reward.spirit;
    addLog(`${ev.title}: 영력 +${choice.reward.spirit}`, '기타');
  } else if (choice.reward.technique) {
    const id = choice.reward.technique;
    p.techniques = Array.isArray(p.techniques) ? p.techniques : ['cheongun'];
    if (!p.techniques.includes(id)) p.techniques.push(id);
    p.technique = id;
    addLog(`${ev.title}: 비급 공법 《${techniqueById(id).name}》을(를) 얻어 장착했다.`, '기타');
  } else if (choice.reward.dao) {
    p.dao = (p.dao || 0) + choice.reward.dao;
    addLog(`${ev.title}: 도행 +${choice.reward.dao}`, '기타');
  } else if (choice.reward.boon) {
    p.boons = p.boons || { atk: 0, def: 0, spirit: 0 };
    p.boons[choice.reward.boon] = (p.boons[choice.reward.boon] || 0) + choice.reward.amount;
    addLog(`${ev.title}: 비급을 깨달았다.`, '기타');
  }

  const karmaDelta = choice.karma !== undefined ? choice.karma : (choice.reward.karma || 0);
  p.karma = Math.max(-200, Math.min(200, (p.karma || 0) + karmaDelta));

  const NPCS = ['현암 진인', '청풍자', '태허 노인', '혈련 사', '낙필 낭자', '검루 주인'];
  const npc = NPCS[Math.floor(random() * NPCS.length)];
  p.relationships = p.relationships || {};
  p.relationships[npc] = (p.relationships[npc] || 0) + 1;
  if (p.relationships[npc] === 3) {
    p.dao = (p.dao || 0) + 5;
    addLog(`전생의 인연 ${npc}을(를) 다시 만났다. 도행 +5`, '기타');
  }

  slot.pendingEvent = null;
  slot.eventCooldownUntil = Date.now() + 30 * 1000;
  record(ctx, `event-${ev.id}-${p.reincarnationCount || 0}`, `${ev.title}: ${choice.label}을(를) 선택했다.`);
  ctx.save();
  markDirty();
}
