# -*- coding: utf-8 -*-
"""생성 PNG의 잔여 저알파 픽셀 정규화 + 지시서 §11 검수 재실행."""
import sys
from pathlib import Path

from PIL import Image

sys.stdout.reconfigure(encoding="utf-8")

DIR = Path("assets/qwen-image")


def main() -> None:
    for p in sorted(DIR.glob("*.png")):
        im = Image.open(p).convert("RGBA")
        w, h = im.size
        px = im.load()
        # 알파 2 이하는 사실상 투명(0.8% 미만) — 0으로 정규화
        changed = 0
        for y in range(h):
            for x in range(w):
                r, g, b, a = px[x, y]
                if 0 < a <= 2:
                    px[x, y] = (r, g, b, 0)
                    changed += 1
        im.save(p, "PNG")

        im2 = Image.open(p)
        ld = im2.load()
        corners = [ld[0, 0][3], ld[w - 1, 0][3], ld[0, h - 1][3], ld[w - 1, h - 1][3]]
        alphas = list(im2.getchannel("A").getdata())
        tr = sum(1 for a in alphas if a == 0) / len(alphas)
        ok = (
            im2.mode == "RGBA"
            and im2.size == (512, 512)
            and all(a == 0 for a in corners)
            and any(a > 200 for a in alphas)
        )
        print(f"{p.name} | 정규화 픽셀 {changed} | 모서리 {corners} | 투명 비율 {tr:.3f} | {'검수 통과' if ok else '실패'}")


if __name__ == "__main__":
    main()
