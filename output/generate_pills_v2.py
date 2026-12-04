import json
import urllib.request
import copy
import time

COMFY = "http://127.0.0.1:8188"
WORKFLOW_PATH = r"workflows/Qwen-Image-2.1-Uncensored-Omni-35step-t2i-example api.json"

NEGATIVE = (
    "photorealistic, 3D render, cartoon, anime, plastic texture, low resolution, blurry details, "
    "multiple pills, multiple orbs, multiple objects, human, hands, characters, landscape, mountains, "
    "temples, clouds, environmental scenery, background texture, paper background, solid background, "
    "colored background, white background, black background, gradient background, checkerboard pattern, "
    "background plane, background shadows, excessive glow, excessive particles, cropped object, cut-off edges, "
    "text, letters, Chinese characters, watermark, logo, signature, border"
)

BASE_HEAD = """Xianxia fantasy game item illustration, traditional East Asian ink-and-color painting (Shuimo Caise), intricate hand-painted brushwork, elegant Chinese fantasy aesthetic.
"""

BASE_TAIL = """
Art style: traditional Chinese ink wash painting combined with delicate mineral watercolor pigments, expressive ink brush strokes, refined gold-leaf detailing, subtle paper-inspired artistic treatment on the object itself, sophisticated shading, layered colors, and restrained mystical fantasy aesthetics.

**Transparent Background Requirements:**
- Completely transparent background with a genuine alpha channel.
- Isolated single object, including the orb, lotus pedestal, and surrounding magical energy.
- Export as PNG with RGBA transparency.
- No solid-colored background, no background scenery, no environment, no backdrop.
- No checkerboard pattern.
- No artificial background shadows or background gradients.
- Preserve fine details, translucent energy ribbons, and clean object edges.
- Keep the entire object within the canvas with generous margins.
- All pixels outside the object and its intended effects must remain fully transparent.

**Composition and Output:**
- 1:1 square aspect ratio.
- 512 × 512 pixels.
- Single centered game inventory item.
- High-detail fantasy game asset.
- Clear, recognizable silhouette at small icon sizes.

No text, no letters, no Chinese characters, no numbers, no logo, no watermark, no signature."""

PILLS = [
    {
        "id": "pill_hoegi",
        "name": "회기단",
        "block": """
A single mystical jade-green cultivation elixir orb, beautifully centered in the composition. The orb is translucent and radiant, filled with swirling restorative life energy, soft green luminous currents, and tiny vitality motes like drifting spring leaves. It rests upon an elaborate dark bronze lotus-shaped alchemical pedestal, decorated with subtle green jade inlays and refined antique engravings.

Gentle streams of warm jade-green spiritual energy and pale mint-colored mist gently spiral around the orb and pedestal. Small healing light particles float around the object. The energy effects are naturally integrated into the item silhouette, conveying calm recovery and living breath.""",
    },
    {
        "id": "pill_paegi",
        "name": "강공단",
        "block": """
A single mystical crimson cultivation elixir orb, beautifully centered in the composition. The orb is translucent and fierce, filled with surging condensed battle qi, sharp red-gold inner currents, and ember-like sparks. It rests upon an elaborate dark bronze lotus-shaped alchemical pedestal, decorated with aggressive flame-pattern engravings and muted red mineral accents.

Forceful streams of crimson spiritual energy and warm ember-orange mist spiral around the orb and pedestal. Tiny sparks and sharp glowing particles float around the object. The energy effects are naturally integrated into the item silhouette, conveying offensive power and sharpened ferocity.""",
    },
    {
        "id": "pill_eumchuk",
        "name": "응축단",
        "block": """
A single mystical deep forest-green cultivation elixir orb, beautifully centered in the composition. The orb is translucent but densely packed, filled with tightly compressed swirling spiritual energy, thick inner vortices, and concentrated jade-green light drawn toward the core. It rests upon an elaborate dark bronze lotus-shaped alchemical pedestal, decorated with coiled pattern engravings and dark green patina accents.

Slow, heavy streams of condensed green spiritual energy and faint jade mist spiral inward around the orb and pedestal. Fine luminous particles drift as if being pulled into the core. The energy effects are naturally integrated into the item silhouette, conveying condensation and gathered essence.""",
    },
    {
        "id": "pill_yeonggi",
        "name": "영기단",
        "block": """
A single mystical vermilion cultivation elixir orb, beautifully centered in the composition. The orb is translucent and vividly bright, filled with lively rising spiritual qi, warm red inner currents, and soft golden sparks. It rests upon an elaborate dark bronze lotus-shaped alchemical pedestal, decorated with cloud-pattern engravings and subtle cinnabar-red accents.

Elegant streams of vermilion spiritual energy and warm rosy mist gently spiral upward around the orb and pedestal. Tiny radiant particles float around the object. The energy effects are naturally integrated into the item silhouette, conveying vibrant spirit energy and replenishment.""",
    },
    {
        "id": "pill_jeonghwa",
        "name": "정화령",
        "block": """
A single mystical clear aqua-blue cultivation elixir orb, beautifully centered in the composition. The orb is highly translucent and pure, filled with cleansing flowing light, cool water-like inner currents, and crystalline ripples that suggest purification. It rests upon an elaborate dark bronze lotus-shaped alchemical pedestal, decorated with wave-and-cloud engravings and pale silver-blue inlays.

Soft streams of clear blue spiritual energy and pale cyan-white mist spiral gently around the orb and pedestal. Tiny luminous droplets and clean light particles float around the object. The energy effects are naturally integrated into the item silhouette, conveying purity, clarity, and cleansing qi.""",
    },
    {
        "id": "pill_ganggol",
        "name": "강골단",
        "block": """
A single mystical amber-brown cultivation elixir orb, beautifully centered in the composition. The orb is semi-translucent and heavy-looking, filled with dense earthy spiritual energy, layered stone-like inner strata, and grounded golden-brown currents. It rests upon an elaborate dark iron-bronze lotus-shaped alchemical pedestal, decorated with rugged mountain-pattern engravings and muted ochre accents.

Steady streams of earthy golden-brown spiritual energy and warm dust-colored mist spiral firmly around the orb and pedestal. Small mineral-like golden particles float around the object. The energy effects are naturally integrated into the item silhouette, conveying strength, solidity, and tempered bone.""",
    },
    {
        "id": "pill_pungsin",
        "name": "풍신단",
        "block": """
A single mystical light jade-green cultivation elixir orb, beautifully centered in the composition. The orb is translucent and airy, filled with swift swirling wind qi, thin ribbon-like inner currents, and quick pale-green flashes. It rests upon an elaborate dark bronze lotus-shaped alchemical pedestal, decorated with flowing wind-pattern engravings and light green jade accents.

Graceful streams of green spiritual energy and pale jade mist spiral quickly around the orb and pedestal, forming light wind-like arcs. Tiny feather-light particles float around the object. The energy effects are naturally integrated into the item silhouette, conveying speed, agility, and wind-borne movement.""",
    },
    {
        "id": "pill_yeri",
        "name": "예리단",
        "block": """
A single mystical silver-gray cultivation elixir orb, beautifully centered in the composition. The orb is translucent with a cold metallic sheen, filled with sharp crystalline inner structures, razor-fine silver currents, and glinting reflective sparks. It rests upon an elaborate dark bronze lotus-shaped alchemical pedestal, decorated with sharp geometric engravings and subtle steel-silver inlays.

Crisp streams of pale silver spiritual energy and cool gray-white mist spiral around the orb and pedestal. Tiny bright metallic particles float around the object. The energy effects are naturally integrated into the item silhouette, conveying sharpness, precision, and cutting intent.""",
    },
    {
        "id": "pill_hwanggeum",
        "name": "황금단",
        "block": """
A single mystical rich golden cultivation elixir orb, beautifully centered in the composition. The orb is translucent and radiant, filled with swirling condensed golden spiritual energy, molten treasure-like inner currents, and shimmering coin-bright golden particles. It rests upon an elaborate dark bronze lotus-shaped alchemical pedestal, decorated with intricate antique gold engravings and refined ornamental patterns.

Elegant streams of golden spiritual energy and warm amber mist gently spiral around the orb and pedestal. Tiny golden particles and subtle magical sparks float around the object. The energy effects are naturally integrated into the item silhouette, conveying wealth, fortune, and precious golden qi.""",
    },
    {
        "id": "pill_hwangol",
        "name": "환골단",
        "block": """
A single mystical deep crimson cultivation elixir orb, beautifully centered in the composition. The orb is translucent and intense, filled with transformative fire qi, a faint bone-white inner glow at the core, and swirling red-gold currents that suggest rebirth and reforging. It rests upon an elaborate dark bronze lotus-shaped alchemical pedestal, decorated with flame-and-bone motif engravings and dark red mineral accents.

Powerful streams of crimson spiritual energy and smoky ember mist spiral around the orb and pedestal. Tiny red-gold sparks and ash-like glowing particles float around the object. The energy effects are naturally integrated into the item silhouette, conveying transformation, reforged body, and fierce renewal.""",
    },
    {
        "id": "pill_jingi",
        "name": "진기단",
        "block": """
A single mystical deep sapphire-blue cultivation elixir orb, beautifully centered in the composition. The orb is translucent and calm, filled with pure true-qi currents, smooth flowing blue inner light, and fine luminous threads of concentrated spirit. It rests upon an elaborate dark bronze lotus-shaped alchemical pedestal, decorated with refined cloud-scroll engravings and subtle blue-silver inlays.

Serene streams of deep blue spiritual energy and pale azure mist gently spiral around the orb and pedestal. Tiny soft blue light particles float around the object. The energy effects are naturally integrated into the item silhouette, conveying pure true qi and steady inner cultivation.""",
    },
    {
        "id": "pill_yeonmyeong",
        "name": "연명단",
        "block": """
A single mystical warm peach-amber cultivation elixir orb, beautifully centered in the composition. The orb is translucent and gentle, filled with soft longevity qi, warm golden-pink inner currents, and a tender glowing core that evokes extended life. It rests upon an elaborate dark bronze lotus-shaped alchemical pedestal, decorated with peach-blossom and longevity-knot engravings and subtle warm gold accents.

Delicate streams of peach-gold spiritual energy and soft rosy-amber mist gently spiral around the orb and pedestal. Tiny warm light particles like drifting blossom motes float around the object. The energy effects are naturally integrated into the item silhouette, conveying longevity, warmth, and preserved life.""",
    },
    {
        "id": "pill_foundation_pill",
        "name": "축기단",
        "block": """
A single mystical earthy jade-green cultivation elixir orb, beautifully centered in the composition. The orb is translucent and solid, filled with stable foundational qi, layered inner currents like stacked earth and stone, and a steady deep-green glow. It rests upon an elaborate dark bronze lotus-shaped alchemical pedestal, decorated with mountain-root and geometric foundation engravings and muted jade accents.

Firm streams of earthy green spiritual energy and pale stone-jade mist spiral steadily around the orb and pedestal. Small grounded light particles float around the object. The energy effects are naturally integrated into the item silhouette, conveying a solid foundation and unshakable base.""",
    },
    {
        "id": "pill_core_pill",
        "name": "결금단",
        "block": """
A single mystical red-gold cultivation elixir orb, beautifully centered in the composition. The orb is translucent and intense, filled with rapidly rotating condensed qi forming a bright golden core at the center, with crimson and gold inner currents tightening inward. It rests upon an elaborate dark bronze lotus-shaped alchemical pedestal, decorated with sun-core engravings and rich red-gold inlays.

Powerful streams of crimson-gold spiritual energy and warm golden mist spiral around the orb and pedestal. Tiny golden sparks and dense luminous particles float around the object. The energy effects are naturally integrated into the item silhouette, conveying core formation and compressed power.""",
    },
    {
        "id": "pill_nascent_pill",
        "name": "원영단",
        "block": """
A single mystical warm amber-gold cultivation elixir orb, beautifully centered in the composition. The orb is translucent and luminous, filled with gentle nascent-soul radiance, soft golden inner currents, and a delicate glowing core that feels alive and sacred. It rests upon an elaborate dark bronze lotus-shaped alchemical pedestal, decorated with lotus-seed and spirit-flame engravings and refined gold accents.

Soft streams of amber-gold spiritual energy and pale warm mist gently spiral around the orb and pedestal. Tiny gentle light particles float around the object. The energy effects are naturally integrated into the item silhouette, conveying nascent spirit, birth, and sacred inner life.""",
    },
    {
        "id": "pill_transformation_pill",
        "name": "화신단",
        "block": """
A single mystical violet-silver cultivation elixir orb, beautifully centered in the composition. The orb is translucent and otherworldly, filled with shifting transformative spiritual energy, layered violet and silver inner currents, and ethereal light that seems to change form within. It rests upon an elaborate dark bronze lotus-shaped alchemical pedestal, decorated with mist-cloud and metamorphosis engravings and subtle silver-violet inlays.

Elegant streams of violet-silver spiritual energy and pale lilac mist spiral around the orb and pedestal. Tiny shimmering particles float around the object. The energy effects are naturally integrated into the item silhouette, conveying spirit transformation and ethereal change.""",
    },
    {
        "id": "pill_void_pill",
        "name": "연허단",
        "block": """
A single mystical deep indigo-blue cultivation elixir orb, beautifully centered in the composition. The orb is translucent and profound, filled with void-refining spiritual energy, dark blue inner currents, and faint star-like specks suspended in an empty cosmic depth. It rests upon an elaborate dark bronze lotus-shaped alchemical pedestal, decorated with star-void and ring engravings and muted midnight-blue inlays.

Quiet streams of indigo spiritual energy and pale blue-violet mist spiral slowly around the orb and pedestal. Tiny distant starlight particles float around the object. The energy effects are naturally integrated into the item silhouette, conveying refined emptiness, void, and cosmic depth.""",
    },
    {
        "id": "pill_union_pill",
        "name": "합체단",
        "block": """
A single mystical teal-and-gold cultivation elixir orb, beautifully centered in the composition. The orb is translucent and harmonious, filled with two intertwining currents of jade-teal and warm gold spiritual energy merging into one balanced core. It rests upon an elaborate dark bronze lotus-shaped alchemical pedestal, decorated with interlocking dual-ring engravings and teal-gold inlays.

Balanced streams of teal spiritual energy and soft golden mist spiral together around the orb and pedestal. Tiny dual-toned light particles float around the object. The energy effects are naturally integrated into the item silhouette, conveying union, harmony, and two forces becoming one.""",
    },
    {
        "id": "pill_maha_pill",
        "name": "대승단",
        "block": """
A single mystical majestic crimson-gold cultivation elixir orb, beautifully centered in the composition. The orb is translucent and grand, filled with vast surging spiritual energy, broad red-gold inner currents, and a powerful dignified radiance. It rests upon an elaborate dark bronze lotus-shaped alchemical pedestal, decorated with grand sun-wheel engravings and rich crimson-gold inlays.

Expansive streams of crimson-gold spiritual energy and warm amber mist spiral around the orb and pedestal. Tiny radiant golden particles float around the object. The energy effects are naturally integrated into the item silhouette, conveying great power, grandeur, and the might of the Great Vehicle.""",
    },
    {
        "id": "pill_tribulation_pill",
        "name": "도겁단",
        "block": """
A single mystical dark amber cultivation elixir orb, beautifully centered in the composition. The orb is translucent and solemn, filled with turbulent tribulation energy, amber-gold inner currents, and faint restrained violet lightning-thread traces within the glow. It rests upon an elaborate dark bronze lotus-shaped alchemical pedestal, decorated with thunder-cloud engravings and dark gold-violet accents.

Tense streams of amber spiritual energy and smoky violet-gray mist spiral around the orb and pedestal. Tiny golden sparks and subtle violet glints float around the object. The energy effects are naturally integrated into the item silhouette, conveying tribulation, peril, and the power to endure heavenly trials.""",
    },
    {
        "id": "pill_true_immortal_pill",
        "name": "진선단",
        "block": """
A single mystical pearl-white cultivation elixir orb, beautifully centered in the composition. The orb is translucent and serene, filled with pure immortal qi, soft white-gold inner currents, and a calm celestial radiance. It rests upon an elaborate dark bronze lotus-shaped alchemical pedestal, decorated with cloud-immortal engravings and subtle pearl-silver inlays.

Gentle streams of pale white-gold spiritual energy and soft moonlit mist gently spiral around the orb and pedestal. Tiny luminous pearl-like particles float around the object. The energy effects are naturally integrated into the item silhouette, conveying true immortality, purity, and serene ascension.""",
    },
    {
        "id": "pill_golden_pill",
        "name": "금선단",
        "block": """
A single mystical brilliant sun-gold cultivation elixir orb, beautifully centered in the composition. The orb is translucent and dazzling yet refined, filled with supreme golden immortal qi, radiant layered gold inner currents, and sacred luminous brilliance. It rests upon an elaborate dark bronze lotus-shaped alchemical pedestal, decorated with intricate sun-ray and immortal-seal engravings and rich polished gold inlays.

Majestic streams of brilliant golden spiritual energy and warm radiant amber mist spiral around the orb and pedestal. Tiny golden sparks and sacred light particles float around the object. The energy effects are naturally integrated into the item silhouette, conveying golden immortality and exalted divine power.""",
    },
    {
        "id": "pill_taiyi_pill",
        "name": "태을단",
        "block": """
A single mystical silver-indigo cultivation elixir orb, beautifully centered in the composition. The orb is translucent and mysterious, filled with primordial Taiyi spiritual energy, subtle yin-yang swirling inner currents of silver and deep indigo, and a profound balanced glow. It rests upon an elaborate dark bronze lotus-shaped alchemical pedestal, decorated with primordial taiji-inspired engravings and silver-indigo inlays.

Elegant streams of silver-indigo spiritual energy and pale violet mist spiral around the orb and pedestal. Tiny luminous particles in silver and indigo tones float around the object. The energy effects are naturally integrated into the item silhouette, conveying primordial origin, supreme balance, and mysterious profundity.""",
    },
    {
        "id": "pill_da_luo_pill",
        "name": "대라단",
        "block": """
A single mystical deep celestial blue-gold cultivation elixir orb, beautifully centered in the composition. The orb is translucent and vast in feeling, filled with boundless supreme spiritual energy, deep azure and sacred gold inner currents, and a cosmos-like depth within its glow. It rests upon an elaborate dark bronze lotus-shaped alchemical pedestal, decorated with heavenly constellation and lotus engravings and rich blue-gold inlays.

Grand streams of celestial blue-gold spiritual energy and soft starlit mist spiral around the orb and pedestal. Tiny radiant gold and azure particles float around the object. The energy effects are naturally integrated into the item silhouette, conveying supreme Da Luo realm, vastness, and ultimate transcendence.""",
    },
]


def queue_prompt(prompt, negative, filename_prefix, seed):
    wf = json.load(open(WORKFLOW_PATH, "r", encoding="utf-8"))
    wf = copy.deepcopy(wf)
    # prompts (TextEncodeQwenImage21)
    wf["5"]["inputs"]["prompt"] = prompt
    wf["5"]["inputs"]["negative_prompt"] = negative
    wf["5"]["inputs"]["resolution"] = 512
    # latent size
    wf["9"]["inputs"]["width"] = 512
    wf["9"]["inputs"]["height"] = 512
    # model sampling size
    wf["13"]["inputs"]["width"] = 512
    wf["13"]["inputs"]["height"] = 512
    # seed / filename
    wf["14"]["inputs"]["seed"] = seed
    wf["16"]["inputs"]["filename_prefix"] = filename_prefix

    body = json.dumps({"prompt": wf}).encode("utf-8")
    req = urllib.request.Request(
        COMFY + "/prompt",
        data=body,
        headers={"Content-Type": "application/json"},
    )
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.loads(r.read().decode("utf-8"))


def main():
    import sys
    only = set(sys.argv[1:]) if len(sys.argv) > 1 else None
    results = []
    base_seed = 20260411020000
    for i, pill in enumerate(PILLS):
        if only and pill["id"] not in only and pill["name"] not in only:
            continue
        prompt = BASE_HEAD + pill["block"].strip() + "\n" + BASE_TAIL
        prefix = f"pills_v2_qwen/{pill['id']}"
        seed = base_seed + i * 17
        try:
            res = queue_prompt(prompt, NEGATIVE, prefix, seed)
            prompt_id = res.get("prompt_id")
            print(f"QUEUED {pill['id']} ({pill['name']}) seed={seed} prompt_id={prompt_id}")
            results.append({"id": pill["id"], "name": pill["name"], "seed": seed, "prompt_id": prompt_id})
        except Exception as e:
            print(f"ERROR {pill['id']}: {e}")
            results.append({"id": pill["id"], "name": pill["name"], "error": str(e)})
        time.sleep(0.2)
    out = "output/pills_v2_qwen_queue_result.json"
    with open(out, "w", encoding="utf-8") as f:
        json.dump(results, f, ensure_ascii=False, indent=2)
    print(f"Saved {out} ({len(results)} items)")


if __name__ == "__main__":
    main()
