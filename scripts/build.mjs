// 정적 사이트 빌드 — 루트의 정적 파일을 dist/ 로 복사한다. (번들러 없는 순수 정적 프로젝트)
// `npm run build` 실행. dist/ 는 .gitignore 대상.
// css/ js/ 는 esbuild로 minify 해서 복사하고, 그 외는 그대로 복사한다.
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, existsSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { transformSync } from 'esbuild';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = resolve(root, 'dist');

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });

// charset: 'utf8' — 한글을 \uXXXX 이스케이프하지 않고 그대로 둔다 (압축률 보호)
function minifyInto(srcPath, distPath, loader) {
  const code = readFileSync(srcPath, 'utf8');
  const out = transformSync(code, { loader, minify: true, charset: 'utf8' });
  writeFileSync(distPath, out.code);
}

function minifyDir(srcDir, distDir) {
  mkdirSync(distDir, { recursive: true });
  for (const entry of readdirSync(srcDir, { withFileTypes: true })) {
    const s = resolve(srcDir, entry.name);
    const d = resolve(distDir, entry.name);
    if (entry.isDirectory()) minifyDir(s, d);
    else if (entry.name.endsWith('.js')) minifyInto(s, d, 'js');
    else if (entry.name.endsWith('.css')) minifyInto(s, d, 'css');
    else cpSync(s, d);
  }
}

const items = [
  'index.html',
  'package.json',
  'favicon.png',
  'icon-192.png',
  'icon-512.png',
  'manifest.webmanifest',
  'robots.txt',
  'sitemap.xml',
  'og-image.jpg',
];

let copied = 0;
for (const it of items) {
  const src = resolve(root, it);
  if (!existsSync(src)) continue;
  cpSync(src, resolve(dist, it), { recursive: true });
  copied += 1;
}

// css/, js/, sw.js 는 minify 해서 배포
for (const dir of ['css', 'js']) {
  const src = resolve(root, dir);
  if (existsSync(src)) {
    minifyDir(src, resolve(dist, dir));
    copied += 1;
  }
}
minifyInto(resolve(root, 'sw.js'), resolve(dist, 'sw.js'), 'js');

// img 는 webp만 배포 — 원본 PNG는 저장소에만 유지 (수십 MB 전송 방지)
function copyWebpOnly(srcDir, distDir) {
  mkdirSync(distDir, { recursive: true });
  for (const entry of readdirSync(srcDir, { withFileTypes: true })) {
    const s = resolve(srcDir, entry.name);
    const d = resolve(distDir, entry.name);
    if (entry.isDirectory()) copyWebpOnly(s, d);
    else if (!entry.name.endsWith('.png')) cpSync(s, d);
  }
}
const imgDir = resolve(root, 'img');
if (existsSync(imgDir)) {
  copyWebpOnly(imgDir, resolve(dist, 'img'));
  copied += 1;
}

// fonts 는 woff2 서브셋만 배포 — 원본 TTF는 저장소에만 유지 (8MB+ 전송 방지)
const fontsDir = resolve(root, 'fonts');
if (existsSync(fontsDir)) {
  mkdirSync(resolve(dist, 'fonts'), { recursive: true });
  for (const f of readdirSync(fontsDir)) {
    if (f.endsWith('.woff2')) {
      cpSync(resolve(fontsDir, f), resolve(dist, 'fonts', f));
      copied += 1;
    }
  }
}

console.log(`build 완료 — dist/ 에 ${copied}개 항목 복사 (css·js·sw.js minify)`);
