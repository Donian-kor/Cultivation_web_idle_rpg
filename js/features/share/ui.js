import { activeSlot, activePlayer, formatYears } from '../../core/state.js?v=49';
import { realmById } from '../../data/game.js?v=49';

export function cardText(p, slot) {
  const top = (slot.logbook || []).slice(-3).map(e => `· ${e.text}`).join('\n');
  return `【선로】 ${slot.name}\n${realmById(p.realm).name} ${p.realmStage}성\n수명 ${formatYears(p.lifespan)} · 환생 ${p.reincarnationCount || 0}회\n인과 ${(p.karma || 0).toFixed(1)} · 도행 ${p.dao || 0}\n\n${top}`;
}

export function render(ctx) {
  const p = activePlayer();
  const slot = activeSlot();
  if (!p || !slot) return '<div class="card">캐릭터를 먼저 선택해 주세요.</div>';
  const text = cardText(p, slot);
  return `<h2>수련 카드</h2>
  <div class="card">
    <pre style="white-space:pre-wrap">${text.replace(/[&<>]/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;'}[ch]))}</pre>
    <div class="row">
      <button class="btn primary" data-action="share-png">카드 저장 (PNG)</button>
      <button class="btn" data-action="share-copy">텍스트 복사</button>
    </div>
  </div>`;
}

export function downloadPng(ctx) {
  const p = activePlayer();
  const slot = activeSlot();
  if (!p || !slot) return;
  const canvas = document.createElement('canvas');
  canvas.width = 800; canvas.height = 600;
  const g = canvas.getContext('2d');
  g.fillStyle = '#0b1020'; g.fillRect(0, 0, 800, 600);
  g.strokeStyle = '#e6c370'; g.lineWidth = 3; g.strokeRect(24, 24, 752, 552);
  g.fillStyle = '#e6c370'; g.font = 'bold 54px sans-serif';
  g.fillText('선 로', 60, 110);
  g.fillStyle = '#f2f6ff'; g.font = 'bold 30px sans-serif';
  g.fillText(`${slot.name} · ${realmById(p.realm).name} ${p.realmStage}성`, 60, 170);
  g.font = '22px sans-serif'; g.fillStyle = '#b9c9e4';
  const lines = [
    `수명 ${formatYears(p.lifespan)} · 환생 ${p.reincarnationCount || 0}회`,
    `인과 ${(p.karma || 0).toFixed(1)} · 도행 ${p.dao || 0}`,
    '',
    ...(slot.logbook || []).slice(-4).map(e => `· ${e.text}`)
  ];
  lines.forEach((line, i) => g.fillText(line.slice(0, 46), 60, 230 + i * 42));
  g.fillStyle = '#93a4c4'; g.font = '16px sans-serif';
  g.fillText('끝없는 수련, 장생을 향한 길', 60, 545);

  const a = document.createElement('a');
  a.href = canvas.toDataURL('image/png');
  a.download = 'seonro-card.png';
  a.click();
}
