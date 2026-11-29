const KEY = 'seonro.prefs.v1';
const THEMES = {
  gold: { gold: '#f4d58a', cyan: '#8fe6df' },
  cyan: { gold: '#8fe6df', cyan: '#f4d58a' },
  crimson: { gold: '#ff9a9a', cyan: '#f4d58a' }
};

export function loadPrefs() {
  try {
    const p = JSON.parse(localStorage.getItem(KEY) || '{}');
    return { theme: THEMES[p.theme] ? p.theme : 'gold', fontScale: [0.9, 1, 1.1].includes(p.fontScale) ? p.fontScale : 1, sound: p.sound !== false };
  } catch {
    return { theme: 'gold', fontScale: 1, sound: true };
  }
}

export function savePrefs(prefs) {
  localStorage.setItem(KEY, JSON.stringify(prefs));
  applyPrefs(prefs);
}

export function applyPrefs(prefs) {
  const theme = THEMES[prefs.theme] || THEMES.gold;
  document.documentElement.style.setProperty('--gold', theme.gold);
  document.documentElement.style.setProperty('--cyan', theme.cyan);
  document.body.style.fontSize = `${15 * prefs.fontScale}px`;
}

export { THEMES };
