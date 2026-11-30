import { renderNav, renderStatus, renderLog } from './shell.js?v=87';

export function render(ctx) {
  renderNav(ctx);
  const module = ctx.modules.find(m => m.screens && m.screens.includes(ctx.state.screen));
  const body = module && module.render ? module.render(ctx) : '<div class="card">화면을 찾을 수 없습니다.</div>';
  const screenEl = document.getElementById('screen');
  screenEl.innerHTML = renderStatus(ctx) + body;
  screenEl.classList.toggle('region-mode', ctx.state.screen === 'region');
  document.getElementById('log-panel').innerHTML = renderLog(ctx);
  ctx.state.dirty = false;
}

