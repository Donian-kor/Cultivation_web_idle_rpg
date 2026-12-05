# 폰트 서브셋 + woff2 변환 — 게임에 쓰이는 문자만 남겨 fonts/*.woff2 를 만든다.
# 사용: .venv\Scripts\python scripts\subset-fonts.py
# 원본 TTF는 유지되며(소스 에셋), 배포(build.mjs)는 woff2만 담는다.
from pathlib import Path
import sys

from fontTools.subset import Subsetter, Options, load_font, save_font

sys.stdout.reconfigure(encoding='utf-8')  # Windows cp949 콘솔에서 유니코드 출력 보장

ROOT = Path(__file__).resolve().parent.parent
FONTS = ROOT / 'fonts'

# 게임에 실제로 렌더링되는 소스(번역·기획 문서 제외)
SOURCES = [
    'index.html',
    'manifest.webmanifest',
    'sw.js',
    'css',
    'js',
    'data/content',
]

# 안전 여유 문자집합 — 동적으로 만들어지는 문자열(숫자→한글, 조합형 이름 등) 대비
SAFETY = set()
SAFETY |= set(chr(c) for c in range(0x20, 0x7F))          # ASCII 인쇄 가능
SAFETY |= set(chr(c) for c in range(0xAC00, 0xD7A4))      # KS X 1001 완성형 2,350자
SAFETY |= set(chr(c) for c in range(0x3131, 0x318F))      # 한글 호환 자모 ㄱ~ㆎ
SAFETY |= set('…—–‘’“”·《》〈〉「」『』【】,、。!?()《》')  # 문장부호
SAFETY |= set(chr(c) for c in range(0xFF01, 0xFF5F))      # 전각 ASCII
SAFETY |= set('₩※★☆◆●○▲▼▶◀■□▪▫†‡§†※→←↑↓↔♪♭♯∞♂♀')


def collect_chars() -> set:
    chars = set()
    for entry in SOURCES:
        p = ROOT / entry
        if p.is_file():
            chars |= set(p.read_text(encoding='utf-8', errors='ignore'))
        elif p.is_dir():
            for f in p.rglob('*'):
                if f.suffix in ('.html', '.js', '.mjs', '.json', '.css', '.webmanifest', '.txt'):
                    chars |= set(f.read_text(encoding='utf-8', errors='ignore'))
    return chars


def main() -> None:
    used = collect_chars() | SAFETY
    text = ''.join(sorted(used))
    print(f'대상 문자 {len(used)}개')

    for ttf in sorted(FONTS.glob('*.ttf')):
        woff2 = ttf.with_suffix('.woff2')
        opts = Options()
        opts.flavor = 'woff2'
        opts.hinting = False           # 트루타입 힌팅 제거 — 한글 세리프 폰트 체감 영향 미미
        opts.layout_features = ['*']   # 커닝 등 레이아웃 기능 유지

        font = load_font(ttf, opts)
        if 'SVG ' in font:
            del font['SVG ']           # SVG 컬러 글리프 제거 — 본문 텍스트 렌더링 무관, lxml 불필요
        cmap = font.getBestCmap() if hasattr(font, 'getBestCmap') else font['cmap'].getBestCmap()
        missing = [ch for ch in used if ord(ch) not in cmap and not ch.isspace()]
        if missing:
            preview = ''.join(missing[:30])
            print(f'  ⚠ 폰트에 없는 문자 {len(missing)}개 (기존과 동일 — 대체 폰트로 렌더링): {preview!r}')

        ss = Subsetter(opts)
        ss.populate(text=text)
        ss.subset(font)
        save_font(font, woff2, opts)
        font.close()

        before = ttf.stat().st_size / 1024
        after = woff2.stat().st_size / 1024
        print(f'  {ttf.name}: {before:,.0f} KB → {woff2.name}: {after:,.0f} KB')


if __name__ == '__main__':
    main()
