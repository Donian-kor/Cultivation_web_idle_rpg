# 선로(仙路) UI 디자인 에셋 제작 기획서

## 1. 목적

ComfyUI로 생성한 UI 목업을 기준으로, 게임 화면에 들어가는 **버튼·테두리·패널·게이지·인장·문자·섹션 구분선** 등을 **개별 이미지 에셋**으로 분리 제작하기 위한 규격서다. 목업은 참고용이며, 실제 에셋은 아래 표에 따라 낱개로 생성한다.

### 참고 목업 (이미 생성됨, 1920×1080)

| 파일 | 화면 |
|---|---|
| `docs/ui-mockups/shell.webp` | 전체 셸 — 상단 자원바, 좌측 탭레일, 중앙 작업공간, 우측 장부, 하단 기록창 |
| `docs/ui-mockups/cultivate.webp` | 수련 — 영웅 일러스트, 진행 바, 인장형 버튼 |
| `docs/ui-mockups/battle.webp` | 전투 — 적 초상 프레임, 체력 바, 기술 슬롯, 전투 기록 |
| `docs/ui-mockups/artifacts.webp` | 법보 — 격자 인벤토리, 선택 칸, 상세 패널 |

## 2. 공통 디자인 토큰

| 항목 | 값 |
|---|---|
| 한지 배경 | `#f3ecdd`, `#ece3d1`, `#e4d9c3` |
| 먹 | `#1c1a17`, `#46423a`, `#756f63` |
| 주사 | `#a33327`, 진한 주사 `#7d2419`, 연한 주사 `#a333271a` |
| 청록 | `#3f5f52` |
| 금니 | `#a8823c` |
| 폰트 | 제목 `Gowun Batang`, 본문 `Gowun Dodum`, 수치 `IBM Plex Mono` |
| 크기 단계 | 12 / 14 / 16 / 20 / 28 / 44 px |
| 모서리 | 3px (둥근 모서리 최소), 붓질은 불규칙 |
| 스타일 | 수묵 채색·한지 질감·먹 번짐·절제된 광물 안료, 글자·도장 금지(인장·한자 에셋 제외) |

## 3. 제작 원칙

1. **개별 이미지**: 한 에셋당 하나의 PNG/WebP. 상태별 파일을 따로 만든다.
2. **투명 배경**: 프레임·버튼·아이콘은 RGBA 투명 PNG. 배경만 WebP.
3. **9-slice 대응**: 테두리·패널·게이지 트랙은 늘어날 수 있도록 모서리 8px를 보존한 32×32 또는 64×64 원본을 만든다.
4. **텍스트 처리**: 장식용 한자·인장은 이미지로 만들고, **본문 문장은 폰트로 유지**한다. ( rasterize하면 선명도·접근성·다국어 대응이 깨짐 )
5. **글자·도장 금지**: 장식 에셋에는 임의의 문자·인장이 들어가지 않도록 네거티브를 공통 적용한다. 단, '인장/한자 문자' 항목은 예외.
6. **해상도**: @1x 기준으로 제작하고, 필요한 경우 @2x를 함께 저장한다(`@2x` 접미사).

### 공통 네거티브 프롬프트

```text
text, letters, words, watermark, signature, hanja, kanji, chinese characters, calligraphy, written characters, gibberish, fake text, photorealistic, 3d render, neon colors, modern flat UI, plastic texture, clutter, cropped, low quality, blurry
```

## 4. 에셋 목록

경로 규칙: `img/ui/{그룹}/{이름}_{상태}_{크기}.png`

### A. 셸 · 프레임 (P0)

|.#|에셋 파일|크기|상태/수량|사용처|
|---|---|---|---|---|
|A1|`shell/topbar_bg_1920x74.webp`|1920×74|1|상단 자원바 배경|
|A2|`shell/tabrail_bg_72x900.png`|72×900|1|좌측 탭레일 배경|
|A3|`shell/tab_btn_72x64.png`|72×64|normal/active/hover 3|탭 버튼|
|A4|`shell/resource_chip_140x48.png`|140×48|spirit/stone/dao/rate 4|자원 칩|
|A5|`shell/ledger_bg_320x720.png`|320×720|1|우측 장부 배경|
|A6|`shell/logdock_bg_1920x206.png`|1920×206|collapsed 52px 변형 1|하단 기록창|
|A7|`shell/panel_frame_64x64.png`|64×64 (9-slice)|1|모든 패널 공통 테두리|
|A8|`shell/panel_head_600x48.png`|600×48 (9-slice)|1|패널 헤더|
|A9|`shell/brush_rule_512x24.png`|512×24|1|붓 터치 구분선|
|A10|`shell/scroll_thumb_8x48.png`|8×48|1|스크롤바 손잡이|

### B. 버튼 (P0)

|.#|에셋 파일|크기|상태/수량|사용처|
|---|---|---|---|---|
|B1|`button/btn_primary_180x44.png`|180×44|normal/hover/pressed/disabled 4|주요 행동(운기·수령)|
|B2|`button/btn_seal_140x40.png`|140×40|4|인장형 버튼(승급·돌파)|
|B3|`button/btn_ghost_120x36.png`|120×36|4|보조 버튼|
|B4|`button/btn_sm_96x30.png`|96×30|4|작은 버튼|
|B5|`button/btn_icon_40x40.png`|40×40|normal/hover 2|상단 설정·환생 아이콘|
|B6|`button/log_filter_72x28.png`|72×28|normal/active 2|기록창 필터|
|B7|`button/dock_btn_64x28.png`|64×28|normal/hover 2|비우기·접기|

### C. 게이지 · 수치 (P0)

|.#|에셋 파일|크기|상태/수량|사용처|
|---|---|---|---|---|
|C1|`gauge/bar_track_320x12.png`|320×12 (9-slice)|1|게이지 트랙|
|C2|`gauge/bar_fill_spirit_320x12.png`|320×12 (9-slice)|1|영력|
|C3|`gauge/bar_fill_hp_320x12.png`|320×12|1|생명|
|C4|`gauge/bar_fill_enemy_320x12.png`|320×12|1|적 생명|
|C5|`gauge/bar_fill_qi_320x12.png`|320×12|1|기(氣)|
|C6|`gauge/bar_fill_gold_320x12.png`|320×12|1|기타|
|C7|`gauge/star_pip_16x16.png`|16×16|on/off 2|경지 별점|
|C8|`gauge/level_pip_12x12.png`|12×12|on/off 2|공법 단계|
|C9|`gauge/rank_step_24x24.png`|24×24|on/off 2|문파 계급|

### D. 인장 · 한자 문자 (P1)

|.#|에셋 파일|크기|상태/수량|사용처|
|---|---|---|---|---|
|D1|`seal/seal_64x64.png`|64×64|1|작은 낙관|
|D2|`seal/seal_lg_96x96.png`|96×96|1|영웅·카드 낙관|
|D3|`seal/tab_hanja_40x40.png`|40×40|수련/전투/성장/세계/기록 5|탭 한자|
|D4|`seal/element_hanja_48x48.png`|48×48|금/목/수/화/토 5|오행 표식|
|D5|`seal/brand_title_208x280.png`|208×280|1|`仙路` 캘리그라피(원본 재사용)|
|D6|`seal/brand_mark_46x62.png`|46×62|1|상단 로고|

### E. 인벤토리 · 법보 (P1)

|.#|에셋 파일|크기|상태/수량|사용처|
|---|---|---|---|---|
|E1|`inventory/cell_empty_64x64.png`|64×64|1|빈 칸|
|E2|`inventory/cell_item_64x64.png`|64×64|normal/selected/equipped 3|아이템 칸|
|E3|`inventory/cell_rarity_64x64.png`|64×64|범/영/보/선/신 5|등급 테두리|
|E4|`inventory/equip_slot_120x72.png`|120×72|empty/filled 2|장착 슬롯|
|E5|`inventory/slot_glyph_48x48.png`|48×48|무기/방어구/부적/옥패/단약 5|슬롯 문양|
|E6|`inventory/item_detail_frame_64x64.png`|64×64 (9-slice)|1|상세 패널 테두리|

### F. 전투 (P1)

|.#|에셋 파일|크기|상태/수량|사용처|
|---|---|---|---|---|
|F1|`battle/enemy_frame_168x168.png`|168×168|normal/boss 2|적 초상 프레임|
|F2|`battle/element_sigil_96x96.png`|96×96|금/목/수/화/토 5|적 오행 문양|
|F3|`battle/spell_slot_72x72.png`|72×72|ready/cooldown 2|법술 슬롯|
|F4|`battle/region_chip_120x56.png`|120×56|normal/active/locked 3|지역 칩|
|F5|`battle/feed_line_600x28.png`|600×28 (9-slice)|me/enemy/neutral 3|전투 기록 줄|
|F6|`battle/skill_card_160x120.png`|160×120|normal/locked 2|공법·법술 카드|

### G. 섹션 카드 · 기타 화면 (P2)

|.#|에셋 파일|크기|상태/수량|사용처|
|---|---|---|---|---|
|G1|`cards/section_head_600x56.png`|600×56|1|섹션 제목 장식|
|G2|`cards/codex_cell_72x72.png`|72×72|known/unknown/boss 3|도감 칸|
|G3|`cards/bond_card_240x160.png`|240×160|1|인연 카드|
|G4|`cards/sect_card_280x180.png`|280×180|1|문파 카드|
|G5|`cards/duel_row_600x64.png`|600×64|normal/cleared 2|비무 행|
|G6|`cards/ruin_card_260x140.png`|260×140|normal/locked 2|유적 카드|
|G7|`cards/quest_row_600x64.png`|600×64|normal/done 2|일일 과제|
|G8|`cards/event_choice_560x56.png`|560×56|1|기연 선택지|
|G9|`cards/share_frame_800x600.png`|800×600|1|수련 카드 테두리|
|G10|`cards/logbook_head_300x40.png`|300×40|1|수련 기록 생 구분|

### H. 모달 · 알림 (P1)

|.#|에셋 파일|크기|상태/수량|사용처|
|---|---|---|---|---|
|H1|`modal/frame_64x64.png`|64×64 (9-slice)|1|모달 창 테두리|
|H2|`modal/close_btn_32x32.png`|32×32|normal/hover 2|닫기|
|H3|`modal/backdrop_1x1.png`|1×1|1|반투명 배경(또는 CSS)|
|H4|`modal/toast_320x48.png`|320×48|good/warn 2|토스트 알림|

### I. 배경 · 일러스트 (완료)

|.#|에셋 파일|크기|비고|
|---|---|---|---|
|I1|`img/bg-{theme}.webp` ×8|1920×1080|산악·죽림·사막·설원·늪·화산·구름·선궁, 재생성 완료|
|I2|`img/hero.webp`|1920×1080|재생성 완료|
|I3|`img/monsters/*.png` ×156|1024×1024|**미제작** — 본 기획 승인 후 생성|

## 5. 생성 순서

1. **P0** — A(셸) + B(버튼) + C(게이지) → 화면 골격 완성
2. **P1** — D(인장·한자) + E(인벤토리) + F(전투) + H(모달)
3. **P2** — G(섹션 카드)
4. 몬스터 이미지 156장 (별도 작업, 본 문서 승인 후)

## 6. 검수 체크리스트

- [ ] 파일명이 `img/ui/{그룹}/{이름}_{상태}_{크기}.png` 규칙을 따르는가
- [ ] RGBA 투명 배경이며 9-slice 모서리 8px가 보존되었는가
- [ ] 장식 에셋에 글자·도장·워터마크가 없는가 (인장·한자 항목 제외)
- [ ] 색상이 디자인 토큰(한지·먹·주사·청록·금니)을 따르는가
- [ ] 버튼 4상태(normal/hover/pressed/disabled)가 모두 존재하는가
- [ ] @2x가 필요한 에셋에 함께 저장되었는가
- [ ] 목업(`docs/ui-mockups/`)과 레이아웃이 어긋나지 않는가

## 7. 예상 규모

개별 에셋 약 **85종**(상태 변형 포함), 1920×1080 배경 8종 + 몬스터 156종은 별도. UI 에셋 생성은 이미지당 약 1분, 총 1.5시간 내외로 예상한다.
