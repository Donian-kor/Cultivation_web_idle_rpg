// 정적 사이트 빌드 — 루트의 정적 파일을 dist/ 로 복사한다. (번들러 없는 순수 정적 프로젝트)
// `npm run build` 실행. dist/ 는 .gitignore 대상.
import { cpSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = resolve(root, 'dist');

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });

const items = [
  'index.html',
  'package.json',
  'css',
  'fonts',
  'js',
  'img',
  'favicon.png',
  'icon-192.png',
  'icon-512.png',
  'manifest.webmanifest',
  'sw.js',
];

let copied = 0;
for (const it of items) {
  const src = resolve(root, it);
  if (!existsSync(src)) continue;
  cpSync(src, resolve(dist, it), { recursive: true });
  copied += 1;
}

console.log(`build 완료 — dist/ 에 ${copied}개 항목 복사`);