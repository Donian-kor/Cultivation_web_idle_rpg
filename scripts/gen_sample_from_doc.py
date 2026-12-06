# -*- coding: utf-8 -*-
"""
지시서(docs/선협_공법_법술_이미지_제작_지시서.md)의 프롬프트 블록을 읽어
1차 샘플 5종을 생성한다. 문서가 단일 진실 원천 — 스크립트에 프롬프트를
복사해 두지 않는다.

실행: .venv\\Scripts\\python scripts/gen_sample_from_doc.py [항목ID ...]
항목ID를 주지 않으면 §12의 1차 샘플 5종을 생성한다.
"""
import json
import re
import sys
import time
from pathlib import Path

import requests
from PIL import Image

sys.stdout.reconfigure(encoding="utf-8")

BASE = "http://127.0.0.1:8188"
WF_PATH = Path(r"C:\Users\donian\.agents\skills\qwen-image-workflow\qwen_t2i.json")
DOC_PATH = Path("docs/선협_공법_법술_이미지_제작_지시서.md")
OUT_DIR = Path("assets/qwen-image")
SIZE = 512

# §12 1차 샘플 (오행당 1종) — 시드는 실행마다 새로 지정
DEFAULT_SAMPLES = [
    ("spell_yeomgu", 20270101),
    ("spell_cheongpung", 20270102),
    ("gongfa_cheongun", 20270103),
    ("spell_nakseok", 20270104),
    ("spell_mangeom", 20270105),
]


def load_prompts() -> dict:
    """지시서의 §7·§8 항목별 프롬프트 블록을 파싱해 {파일명스템: prompt}로 돌려준다.

    키는 `gongfa_<id>` / `spell_<id>` — geumgang처럼 공법·법술에 같은 ID가
    있어도 구별된다.
    """
    doc = DOC_PATH.read_text(encoding="utf-8")
    prompts = {}
    # §7=공법, §8=법술. 섹션 헤더에서 ID를 캡처하고 첫 ```text 블록을 프롬프트로 본다
    pattern = re.compile(
        r"^### ([78])\.\d+ `([a-zA-Z]+)` .*?``` ?text\r?\n(.*?)```", re.S | re.M
    )
    for m in pattern.finditer(doc):
        prefix = "gongfa" if m.group(1) == "7" else "spell"
        prompts[f"{prefix}_{m.group(2)}"] = m.group(3).strip()
    return prompts


def run(workflow: dict, timeout: int = 900):
    r = requests.post(f"{BASE}/prompt", json={"prompt": workflow})
    r.raise_for_status()
    pid = r.json()["prompt_id"]
    start = time.time()
    while True:
        h = requests.get(f"{BASE}/history/{pid}").json()
        if pid in h:
            break
        if time.time() - start > timeout:
            raise TimeoutError("ComfyUI 응답 없음 (15분 초과)")
        time.sleep(2)
    status = h[pid].get("status", {})
    if status.get("status_str") == "error":
        raise RuntimeError(status)
    images = []
    for out in h[pid]["outputs"].values():
        images += out.get("images", [])
    return images


def download(img: dict, save_to: Path):
    r = requests.get(f"{BASE}/view", params=img)
    r.raise_for_status()
    save_to.write_bytes(r.content)


def check_png(path: Path) -> dict:
    im = Image.open(path)
    result = {"mode": im.mode, "size": im.size}
    if im.mode == "RGBA":
        rgba = im.convert("RGBA")
        w, h = rgba.size
        px = rgba.load()
        result["corners_alpha"] = [px[0, 0][3], px[w - 1, 0][3], px[0, h - 1][3], px[w - 1, h - 1][3]]
        result["has_opaque"] = any(a > 200 for a in rgba.getchannel("A").get_flattened_data() if True) if hasattr(rgba.getchannel("A"), "get_flattened_data") else max(rgba.getchannel("A").getdata()) > 200
    return result


def main() -> None:
    samples = DEFAULT_SAMPLES
    if len(sys.argv) > 1:
        # 재생성: scripts/regen_sample.py 방식 — ID와 시드를 쌍으로 받는다
        args = sys.argv[1:]
        samples = [(args[i], int(args[i + 1])) for i in range(0, len(args), 2)]

    prompts = load_prompts()
    missing = [i for i, _ in samples if i not in prompts]
    if missing:
        print(f"지시서에서 프롬프트를 찾지 못한 항목: {missing}")
        sys.exit(1)
    print(f"프롬프트 로드 완료: {len(prompts)}종 / 생성 대상 {len(samples)}종\n")

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    for name, seed in samples:
        wf = json.loads(WF_PATH.read_text(encoding="utf-8"))
        wrapped = (
            "This is an RGBA image with transparency. "
            + prompts[name]
            + " The image has alpha channel and the background is transparent."
        )
        wf["5"]["inputs"]["prompt"] = wrapped
        wf["14"]["inputs"]["seed"] = seed
        # 사용자 요청: 512x512 네이티브 생성 (원본 JSON은 수정하지 않고 메모리에서만 변경)
        wf["5"]["inputs"]["resolution"] = SIZE
        wf["9"]["inputs"]["width"] = SIZE
        wf["9"]["inputs"]["height"] = SIZE
        wf["13"]["inputs"]["width"] = SIZE
        wf["13"]["inputs"]["height"] = SIZE

        t0 = time.time()
        images = run(wf)
        if not images:
            print(f"{name} | seed {seed} | 오류: 결과 없음")
            continue
        raw_path = OUT_DIR / f"_raw_{name}.png"
        download(images[0], raw_path)
        im = Image.open(raw_path).convert("RGBA")
        im = im.resize((SIZE, SIZE), Image.LANCZOS)
        final_path = OUT_DIR / f"{name}.png"
        im.save(final_path, "PNG")
        raw_path.unlink()
        check = check_png(final_path)
        print(f"{name} | seed {seed} | {time.time() - t0:.0f}초 | {check}")


if __name__ == "__main__":
    main()
