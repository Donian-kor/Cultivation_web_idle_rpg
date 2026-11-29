import { activePlayer, activeSlot, addLog, markDirty } from '../../core/state.js?v=32';
import { next as random } from '../../core/rng.js?v=32';
import { techniqueById } from '../../data/arts.js?v=32';

export const EVENTS = [
  {
    id: 'cave', title: '오래된 동굴', text: '산길에서 낡은 동굴을 발견했다. 안에서 기운이 새어 나온다.',
    choices: [
      { label: '들어간다', reward: { reagent: '응축단', amount: 1 }, karma: 5 },
      { label: '지나간다', reward: { stones: 200 }, karma: -2 }
    ]
  },
  {
    id: 'moon', title: '월하의 선기', text: '달빛 아래 선기가 응축되어 있다.',
    choices: [
      { label: '받아들인다', reward: { reagent: '정화령', amount: 1 }, karma: 8 },
      { label: '비급을 얻는다', reward: { technique: 'cheongpung' }, karma: 3 }
    ]
  },
  {
    id: 'bell', title: '도심의 울림', text: '먼 곳에서 종소리가 울린다. 도심이 울리는 것만 같다.',
    choices: [
      { label: '울림을 따른다', reward: { reagent: '원만단', amount: 1 }, karma: 10 },
      { label: '영력을 모은다', reward: { spirit: 3000 }, karma: 0 }
    ]
  },
  {
    id: 'sword', title: '청풍검결', text: ' 낡은 검집에서 검결이 떠오른다.',
    choices: [
      { label: '공격 비급', reward: { technique: 'hyeolgeom' }, karma: 4 },
      { label: '방어 비급', reward: { technique: 'taeheobijeup' }, karma: 4 }
    ]
  }
];

export function maybeTrigger(ctx) {
  const slot = activeSlot();
  const p = activePlayer();
  if (!p || !slot || slot.pendingEvent) return false;
  if (slot.eventCooldownUntil && Date.now() < slot.eventCooldownUntil) return false;

  const chance = 0.002 + Math.max(-20, Math.min(20, p.karma || 0)) * 0.00005;
  if (random() >= chance) return false;

  const ev = EVENTS[Math.floor(random() * EVENTS.length)];
  slot.pendingEvent = { id: ev.id, choices: ev.choices };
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
    p.stones += choice.reward.stones;
    addLog(`${ev.title}: 영석 +${choice.reward.stones}`, '아이템');
  } else if (choice.reward.spirit) {
    p.spirit += choice.reward.spirit;
    addLog(`${ev.title}: 영력 +${choice.reward.spirit}`, '기타');
  } else if (choice.reward.technique) {
    const id = choice.reward.technique;
    p.techniques = Array.isArray(p.techniques) ? p.techniques : ['cheongun'];
    if (!p.techniques.includes(id)) p.techniques.push(id);
    p.technique = id;
    addLog(`${ev.title}: 비급 공법 《${techniqueById(id).name}》을(를) 얻어 장착했다.`, '기타');
  } else if (choice.reward.boon) {
    p.boons = p.boons || { atk: 0, def: 0, spirit: 0 };
    p.boons[choice.reward.boon] = (p.boons[choice.reward.boon] || 0) + choice.reward.amount;
    addLog(`${ev.title}: 비급을 깨달았다.`, '기타');
  }

  p.karma = Math.max(-200, Math.min(200, (p.karma || 0) + choice.karma));

  const NPCS = ['현암 진인', '청풍자', '태허 노인', '혈련 사'];
  const npc = NPCS[Math.floor(random() * NPCS.length)];
  p.relationships = p.relationships || {};
  p.relationships[npc] = (p.relationships[npc] || 0) + 1;
  if (p.relationships[npc] === 3) {
    p.dao = (p.dao || 0) + 5;
    addLog(`전생의 인연 ${npc}을(를) 다시 만났다. 도행 +5`, '기타');
  }

  slot.pendingEvent = null;
  slot.eventCooldownUntil = Date.now() + 30 * 1000;
  ctx.save();
  markDirty();
}
