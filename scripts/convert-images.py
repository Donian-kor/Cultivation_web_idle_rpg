# img/ 아래 모든 PNG를 webp로 변환한다 — 투명도(alpha) 보존.
# 사용: .venv\Scripts\python scripts\convert-images.py
# 품질 90(무손실 아님) — 육안 구분이 어려운 수준이며 용량은 통상 1/3 이하.
# 재생성하려면 원본 PNG를 지우지 말 것: 이 스크립트는 PNG를 유지하고 webp만 만든다.
from pathlib import Path
import sys

from PIL import Image

sys.stdout.reconfigure(encoding='utf-8')

ROOT = Path(__file__).resolve().parent.parent
IMG = ROOT / 'img'
QUALITY = 90
METHOD = 4  # 압축 노력 단계 (6이 최대지만 수 배 느림 — 크기 차이는 1~3%)


def main() -> None:
    pngs = sorted(IMG.rglob('*.png'))
    if not pngs:
        print('변환 대상 PNG 없음')
        return

    total_before = total_after = 0
    for src in pngs:
        dst = src.with_suffix('.webp')
        if dst.exists():
            b, a = src.stat().st_size, dst.stat().st_size  # 이미 변환된 파일은 유지
            total_before += b
            total_after += a
            continue
        with Image.open(src) as im:
            has_alpha = im.mode in ('RGBA', 'LA', 'PA') or (im.mode == 'P' and 'transparency' in im.info)
            if has_alpha:
                im = im.convert('RGBA')
                im.save(dst, 'WEBP', quality=QUALITY, method=METHOD, lossless=False)
            else:
                im = im.convert('RGB')
                im.save(dst, 'WEBP', quality=QUALITY, method=METHOD, lossless=False)
        b, a = src.stat().st_size, dst.stat().st_size
        total_before += b
        total_after += a

    print(f'{len(pngs)}개 변환 완료 — {total_before/1048576:,.1f} MB → {total_after/1048576:,.1f} MB '
          f'({(1 - total_after/total_before)*100:.0f}% 감소, 품질 {QUALITY})')


if __name__ == '__main__':
    main()
