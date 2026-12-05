// 빌드 버전(package.json version) 자동 연동.
// - 런타임에 package.json 을 읽어 버전을 가져온다(빌드 도구 없이도 단일 소스).
// - index.html 헤더의 .brand-version 과 패치 내역 화면이 이 값을 함께 쓴다.

const DEFAULT_VERSION = '0.1.0-alpha';

let current = null;
let loaded = false;

export function getAppVersion() {
  return current || DEFAULT_VERSION;
}

// '0.1.0-alpha' -> 'alpha 0.1'
export function formatVersion(v) {
  const m = String(v || '').match(/^(\d+)\.(\d+)\.(\d+)(?:-([a-zA-Z]+))?$/);
  if (!m) return String(v || '');
  const [, major, minor, , pre] = m;
  const stage = pre || 'release';
  return `${stage} ${major}.${minor}`;
}

// package.json 의 version 을 로드한다(한 번만).
// 읽지 못하면 null 을 돌려주어 호출부가 화면의 기존 표기를 유지하게 한다.
export async function initAppVersion() {
  if (loaded) return current;
  loaded = true;
  try {
    const res = await fetch('package.json', { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      if (data && data.version) current = String(data.version);
    }
  } catch {
    /* 오프라인/실패 시 null 유지 */
  }
  return current;
}
