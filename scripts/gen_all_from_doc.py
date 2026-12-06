# -*- coding: utf-8 -*-
"""
지시서의 50종 전부를 생성한다 (기존 승인본 5종은 건너뛰고 45종만 생성).
프롬프트는 지시서에서 파싱 — 문서가 단일 진실 원천.

실행: .venv\\Scripts\\python scripts\\gen_all_from_doc.py
결과: assets/qwen-image/{gongfa|spell}_<id>.png (512x512 RGBA)
"""
import sys
import time
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
sys.path.insert(0, str(Path(__file__).resolve().parent))

import gen_sample_from_doc as g
from PIL import Image

# 승인된 1차 샘플 5종의 시드와 동일 — 같은 프롬프트·시드는 같은 결과를 낸다
SAMPLE_SEEDS = {
    "spell_yeomgu": 20270101,
    "spell_cheongpung": 20270102,
    "gongfa_cheongun": 20270103,
    "spell_nakseok": 20270104,
    "spell_mangeom": 20270105,
}
NEXT_SEED = 20270106


def main() -> None:
    prompts = g.load_prompts()
    print(f"지시서 프롬프트 {len(prompts)}종 로드")

    # 문서 순서: §7 공법 25종 → §8 법술 25종
    import re

    doc = g.DOC_PATH.read_text(encoding="utf-8")
    order = [
        ("gongfa" if s == "7" else "spell") + "_" + i
        for s, i in re.findall(r"^### ([78])\.\d+ `([a-zA-Z]+)`", doc, re.M)
    ]
    assert len(order) == 50, f"문서 항목 수 {len(order)}"

    g.OUT_DIR.mkdir(parents=True, exist_ok=True)
    seed = NEXT_SEED
    done = skipped = failed = 0
    t_all = time.time()

    for key in order:
        final_path = g.OUT_DIR / f"{key}.png"
        if final_path.exists():
            skipped += 1
            continue
        use_seed = SAMPLE_SEEDS.get(key, seed)
        if key not in SAMPLE_SEEDS:
            seed += 1

        wf = g.json.loads(g.WF_PATH.read_text(encoding="utf-8"))
        wf["5"]["inputs"]["prompt"] = (
            "This is an RGBA image with transparency. "
            + prompts[key]
            + " The image has alpha channel and the background is transparent."
        )
        wf["14"]["inputs"]["seed"] = use_seed
        # 512x512 네이티브 생성 (사용자 요청)
        wf["5"]["inputs"]["resolution"] = g.SIZE
        wf["9"]["inputs"]["width"] = g.SIZE
        wf["9"]["inputs"]["height"] = g.SIZE
        wf["13"]["inputs"]["width"] = g.SIZE
        wf["13"]["inputs"]["height"] = g.SIZE

        t0 = time.time()
        try:
            images = g.run(wf)
            if not images:
                print(f"[실패] {key} | seed {use_seed} | 결과 없음")
                failed += 1
                continue
            raw_path = g.OUT_DIR / f"_raw_{key}.png"
            g.download(images[0], raw_path)
            im = Image.open(raw_path).convert("RGBA")
            if im.size != (g.SIZE, g.SIZE):
                im = im.resize((g.SIZE, g.SIZE), Image.LANCZOS)
            im.save(final_path, "PNG")
            raw_path.unlink()
            done += 1
            print(f"[{done + skipped}/50] {key} | seed {use_seed} | {time.time() - t0:.0f}초")
        except Exception as e:  # noqa: BLE001
            failed += 1
            print(f"[실패] {key} | seed {use_seed} | {e}")

    print(f"\n완료: 생성 {done} / 기존 {skipped} / 실패 {failed} / 총 {time.time() - t_all:.0f}초")
    if failed:
        sys.exit(1)


if __name__ == "__main__":
    main()