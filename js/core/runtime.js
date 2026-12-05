// 시스템과 UI 사이의 느슨한 연결고리

export const hooks = {
  render: () => {},
  renderStats: () => {},
  renderCombat: () => {},
  renderRuins: () => {},
  toast: () => {},
  openModal: () => {},
  closeModal: () => {},
};

export function setHooks(next) {
  Object.assign(hooks, next);
}
