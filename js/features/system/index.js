import { esc } from '../../ui/components.js?v=91';

// 일반 수련 화면에서는 숨기고, 개발·점검 도구만 모아 두는 화면입니다.
const TOOLS = [
  { id: 'graph', label: '성장 그래프', icon: 'moon', desc: '영력 샘플 추이와 수집 통계를 확인합니다.' },
  { id: 'lab', label: '밸런스 실험실', icon: 'scroll', desc: '수련량·비용 배율을 바꿔 진입 시간을 시뮬레이션합니다.' },
  { id: 'verify', label: '밸런스 검증', icon: 'shield', desc: '현재 공식으로 T12 기준값과 오차를 비교합니다.' }
];

export const system = {
  id: 'system',
  screens: ['system'],
  render(ctx) {
    const cards = TOOLS.map(t => `<div class="card">
      <div class="row" style="justify-content:space-between">
        <strong><img class="ui-icon" src="./assets/icons/${t.icon}.svg" alt="">${esc(t.label)}</strong>
        <span class="muted">도구</span>
      </div>
      <p class="muted">${esc(t.desc)}</p>
      <button class="btn primary" data-action="screen" data-screen="${t.id}">연다</button>
    </div>`).join('');

    return `<h2><img class="ui-icon" src="./assets/icons/shield.svg" alt="">시스템</h2>
      <p class="muted">개발·점검용 도구입니다. 일반적인 수련에는 필요하지 않습니다.</p>
      ${cards}`;
  },
  actions: {}
};
