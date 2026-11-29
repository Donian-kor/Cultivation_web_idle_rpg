import { activePlayer, activeSlot, addLog, markDirty } from '../../core/state.js?v=37';
import { next as random } from '../../core/rng.js?v=37';
import { techniqueById } from '../../data/arts.js?v=37';
import { onEvent } from '../daily/logic.js?v=37';
import { record } from '../logbook/logic.js?v=37';

export const EVENTS = [
  {
    id: 'cave', title: '오래된 동굴', text: '산길에서 낡은 동굴을 발견했다. 안에서 기운이 새어 나온다.',
    regions: ['giyeon', 'hoeun', 'geomnu', 'taeheo', 'nakpil'],
    choices: [
      { label: '들어간다', reward: { reagent: '응축단', amount: 1 }, karma: 5 },
      { label: '지나간다', reward: { stones: 200 }, karma: -2 }
    ]
  },
  {
    id: 'moon', title: '월하의 선기', text: '달빛 아래 선기가 응축되어 있다.',
    regions: ['handam', 'cheongmyeong', 'manri', 'muyeong', 'cheongun'],
    choices: [
      { label: '받아들인다', reward: { reagent: '정화령', amount: 1 }, karma: 8 },
      { label: '비급을 얻는다', reward: { technique: 'cheongpung' }, karma: 3 }
    ]
  },
  {
    id: 'bell', title: '도심의 울림', text: '먼 곳에서 종소리가 울린다. 도심이 울리는 것만 같다.',
    regions: ['hyeollyeon', 'jeokyeon', 'hwashin', 'dosim', 'seonhapji'],
    choices: [
      { label: '울림을 따른다', reward: { reagent: '원만단', amount: 1 }, karma: 10 },
      { label: '영력을 모은다', reward: { spirit: 3000 }, karma: 0 }
    ]
  },
  {
    id: 'sword', title: '청풍검결', text: ' 낡은 검집에서 검결이 떠오른다.',
    regions: ['muyeong', 'seonhapji', 'hwashin', 'dosim', 'nakpil'],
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
  record(ctx, `event-${ev.id}-${p.reincarnationCount || 0}`, `${ev.title}: ${choice.label}을(를) 선택했다.`);
  ctx.save();
  markDirty();
}
