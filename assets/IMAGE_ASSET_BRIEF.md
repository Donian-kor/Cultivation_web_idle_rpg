# 선로(仙路) 이미지 에셋 제작 브리프

> 이 문서 **하나만** 이미지 생성 AI에 첨부하면, 아래 지시문에 섹션 번호만 알려주어 모든 에셋을 만들 수 있습니다.
> 프로젝트: `Cultivation_web_idle_rpg_v0.1` / 웹 기반 텍스트 선협 Idle RPG

---

## S0. 사용법 — AI에게 붙여넣을 지시문

```text
첨부된 IMAGE_ASSET_BRIEF.md를 참고해 게임 〈선로〉의 이미지 에셋을 만들어줘.
규칙:
1. 모든 프롬프트 앞에 S1의 스타일 앵커를 그대로 붙이고, 뒤에는 네거티브를 붙여라.
2. 요청한 섹션의 템플릿에서 { } 안의 값을 그 섹션 표의 행 하나하나로 치환해 개별 프롬프트를 만들어라.
3. 표의 모든 행을 빠짐없이 처리하되, '재사용' 표시가 있는 항목은 같은 결과물을 쓰고 새로 만들지 마라.
4. 한 번에 4~8개를 가로줄 그리드로 뽑은 뒤 각각 잘라 쓰고, 파일명은 표의 경로/이름 규칙을 지켜라.
5. 텍스트·로고·워터마크·테두리는 절대 넣지 마라. 이미지가 아니라 에셋 파일을 결과로 줘라.
지금 만들 섹션: (여기에 S1~S12 중 원하는 번호를 적어라)
```

예: `지금 만들 섹션: S3` → 몬스터 초상화 전부 생성. `S6 + S7` → 법보·아이템 아이콘 전부 생성.

**참조 이미지로 함께 첨부하면 화풍이 훨씬 일정해집니다.**
- `assets/bg-xianxia.jpg` (수묵 산수, 퍼블릭 도메인)
- `assets/title-mountain.jpg` (1621년 장부 산수화, 퍼블릭 도메인)
- 첫 장을 만든 뒤 그 결과물을 다음 요청의 참조 이미지로 계속 첨부하세요.

---

## S1. 공통 스타일 사양 (모든 섹션에 적용)

| 항목 | 값 |
|---|---|
| 세계관 | 중국 선협(仙俠) 수련, 장생을 향한 여정 |
| 화풍 | 수묵화 + 한지 질감 + 안개, 절제된 판타지. 3D/사실적 사진 금지 |
| 배경 톤 | 남색 `#101a2e`, `#18253f`, `#1c2b49`, `#263858` |
| 강조색 | 금 `#f4d58a`, 청록 `#8fe6df`, 흐린 회청 `#b9c9e4` |
| 위험/보스 | 붉은색 `#ff9a9a`를 아주 작은 포인트로만 |
| 아이콘 색 | 금색 선 `#e6c370`, game-icons.net 스타일 |

**스타일 앵커 (한국어 AI용) — 매 프롬프트 앞에 그대로 붙이기:**
```text
선협(仙俠) 수묵 판타지. 먹선과 한지 질감, 겹겹이 쌓인 안개와 구름, 깊은 남색(#101a2e~#1c2b49) 톤, 금박(#f4d58a)과 청록(#8fe6df) 포인트. 절제되고 고요한 분위기.
```

**Style anchor (English, for Midjourney / SD / DALL·E):**
```text
Xianxia ink-wash fantasy, ink brush strokes on rice paper texture, layered mist and clouds, deep navy palette (#101a2e to #1c2b49), gold leaf (#f4d58a) and cyan (#8fe6df) accents, serene restrained mood, no text, no logo, no watermark
```

**네거티브 (모든 프롬프트 뒤에 붙이기):**
```text
text, letters, hangul, hanzi, watermark, signature, frame, border, UI elements, cluttered background, neon, 3d render, photorealism, oversaturated colors, pure white background, extra limbs, multiple subjects, cropped limbs
```

**일관성 규칙**
- 같은 모델 · 같은 화풍 앵커 · 가능하면 같은 시드(seed)를 유지합니다.
- 한 프롬프트에 오브제를 여러 개 넣지 말고, 한 번에 4~8개 그리드로 뽑아 분할합니다.
- 인물/몬스터는 얼굴 묘사보다 **실루엣과 색 조합**을 고정하면 시리즈가 맞습니다.

**공통 후처리 사양**
| 용도 | 해상도 | 포맷 | 배경 |
|---|---|---|---|
| 배경 | 1600×900 (16:9) | WebP q80 | 불투명 |
| 초상·아바타 | 512×512 | WebP q80 | 남색 단색 (원형 크롭 대비) |
| 아이콘 | 256×256 | PNG | 투명(알파) |
| 이벤트 일러스트 | 800×600 (4:3) | WebP q80 | 남색 단색 |

---

## S1-실전. 타이틀 화면 배경 (1종)

```text
선협(仙俠) 수묵 판타지. 먹선과 한지 질감, 겹겹이 쌓인 안개와 구름, 깊은 남색(#101a2e~#1c2b49) 톤, 금박(#f4d58a)과 청록(#8fe6df) 포인트. 절제되고 고요한 분위기. + 1621년 장부(張復)의 〈Landscape of a Mountain Paradise〉 화풍, 안개 낀 선산과 소나무, 하늘 중앙 위쪽을 로고 자리로 비워둠, 인물 없음, 시네마틱 와이드 샷, 텍스트·워터마크·테두리 없음
```
- 저장: `assets/generated/title-bg.webp` (1600×900)
- 현재 `index.html`의 타이틀은 텍스트 로고이므로 중앙 상단 여백이 필수입니다.

---

## S2. 지역 배경 (39종 → 8개 테마 템플릿)

39개 지역을 아래 8개 테마로 묶어 생성하고, 각 지역은 해당 테마 배경을 재사용합니다.
전부 따로 만들 필요는 없으며, 테마별 1장이면 39개 지역을 커버합니다.

**공통 템플릿 (테마마다 `{테마 묘사}`만 바꿉니다):**
```text
선협(仙俠) 수묵 판타지. 먹선과 한지 질감, 겹겹이 쌓인 안개와 구름, 깊은 남색(#101a2e~#1c2b49) 톤, 금박(#f4d58a)과 청록(#8fe6df) 포인트. 절제되고 고요한 분위기. + {테마 묘사}, 수평선이 낮은 시네마틱 구도, 중앙/상단에 텍스트를 놓을 여백, 인물 없음, 텍스트·워터마크·테두리 없음
```

| 테마 키 | 테마 묘사 (템플릿에 넣을 문구) |
|---|---|
| `mountain` | 겹겹이 쌓인 봉우리와 안개, 소나무가 선 암벽, 아래쪽 전경의 어두운 바위, 중앙 하늘은 비워둠, 인물 없음 |
| `cave_ruin` | 축축한 동굴과 무너진 석조 유적, 이끼와 깨진 비석, 푸른 안개, 중앙 통로는 비워둠, 인물 없음 |
| `water` | 거울처럼 잔잔한 호수와 연못, 물 위에 얇은 안개, 수중에 잠긴 돌과 수초, 수면 중앙은 비워둠, 인물 없음 |
| `mist` | 짙은 안개가 감싼 들판과 골짜기, 희미한 달빛, 그림자 같은 나무 실루엣, 중앙은 안개로 비워둠, 인물 없음 |
| `fire` | 검은 바위 제단에서 타오르는 붉은 불꽃, 불티와 연기, 금빛 균열, 하단 중앙은 비워둠, 인물 없음 |
| `desert` | 황금 모래언덕과 바람에 날리는 모래, 반쯤 묻힌 석조 유적, 뜨거운 햇빛, 중앙은 비워둠, 인물 없음 |
| `tower_gate` | 고대 탑과 궁전, 하늘로 솟은 거대한 문(게이트), 구름 사이로 보는 계단, 중앙 문 안은 비워둠, 인물 없음 |
| `garden` | 만개한 꽃과 대나무 정원, 떠다니는 꽃잎과 요정빛, 물 위의 다리, 중앙 길은 비워둠, 인물 없음 |

**지역 → 테마 → 파일명 매핑 (39개 전체)**

| # | 지역 ID | 지역명 | 테마 | 저장 파일 |
|---|---|---|---|---|
| 1 | `cheongun` | 청운산 기슭 | `mountain` | `assets/generated/bg/cheongun.webp` |
| 2 | `giyeon` | 기연동부 | `cave_ruin` | `assets/generated/bg/giyeon.webp` |
| 3 | `nakpil` | 낙필원 | `garden` | `assets/generated/bg/nakpil.webp` |
| 4 | `muyeong` | 무영 필드 | `mist` | `assets/generated/bg/muyeong.webp` |
| 5 | `hoeun` | 회운곡 | `mountain` | `assets/generated/bg/hoeun.webp` |
| 6 | `handam` | 한담 연못 | `water` | `assets/generated/bg/handam.webp` |
| 7 | `hyeollyeon` | 혈련 폐허 | `fire` | `assets/generated/bg/hyeollyeon.webp` |
| 8 | `geomnu` | 검루 유적 | `tower_gate` | `assets/generated/bg/geomnu.webp` |
| 9 | `jeokyeon` | 적연 봉 | `fire` | `assets/generated/bg/jeokyeon.webp` |
| 10 | `taeheo` | 태허 유적 | `tower_gate` | `assets/generated/bg/taeheo.webp` |
| 11 | `cheongmyeong` | 청명 호 | `water` | `assets/generated/bg/cheongmyeong.webp` |
| 12 | `manri` | 만리무 | `mist` | `assets/generated/bg/manri.webp` |
| 13 | `seonhapji` | 선협지 | `mountain` | `assets/generated/bg/seonhapji.webp` |
| 14 | `hwashin` | 화신 고원 | `mountain` | `assets/generated/bg/hwashin.webp` |
| 15 | `dosim` | 도심의 문 | `tower_gate` | `assets/generated/bg/dosim.webp` |
| 16 | `yeonheo1` | 연허의 정원 | `garden` | `assets/generated/bg/yeonheo1.webp` |
| 17 | `yeonheo2` | 안개의 호수 | `water` | `assets/generated/bg/yeonheo2.webp` |
| 18 | `yeonheo3` | 연허의 문 | `tower_gate` | `assets/generated/bg/yeonheo3.webp` |
| 19 | `habche1` | 합체의 평원 | `mountain` | `assets/generated/bg/habche1.webp` |
| 20 | `habche2` | 심연의 골짜기 | `mountain` | `assets/generated/bg/habche2.webp` |
| 21 | `habche3` | 합체의 문 | `tower_gate` | `assets/generated/bg/habche3.webp` |
| 22 | `daeseung1` | 대승의 봉우리 | `mountain` | `assets/generated/bg/daeseung1.webp` |
| 23 | `daeseung2` | 성화의 제단 | `fire` | `assets/generated/bg/daeseung2.webp` |
| 24 | `daeseung3` | 대승의 문 | `tower_gate` | `assets/generated/bg/daeseung3.webp` |
| 25 | `cheonun` | 천운의 탑 | `water` | `assets/generated/bg/cheonun.webp` |
| 26 | `hwanggeum` | 황금 사막 | `desert` | `assets/generated/bg/hwanggeum.webp` |
| 27 | `myeonghwa` | 명화의 정원 | `garden` | `assets/generated/bg/myeonghwa.webp` |
| 28 | `geumseon` | 금선의 문 | `tower_gate` | `assets/generated/bg/geumseon.webp` |
| 29 | `baekseok` | 백석 유적 | `tower_gate` | `assets/generated/bg/baekseok.webp` |
| 30 | `cheonryeong` | 천령의 호수 | `water` | `assets/generated/bg/cheonryeong.webp` |
| 31 | `taeul` | 태을의 궁 | `water` | `assets/generated/bg/taeul.webp` |
| 32 | `wolbit` | 월비의 계곡 | `water` | `assets/generated/bg/wolbit.webp` |
| 33 | `jikwang` | 직광의 봉 | `fire` | `assets/generated/bg/jikwang.webp` |
| 34 | `daera` | 대라의 문 | `tower_gate` | `assets/generated/bg/daera.webp` |
| 35 | `mujik` | 무적의 평원 | `mountain` | `assets/generated/bg/mujik.webp` |
| 36 | `seonghwa` | 성화의 제단 | `fire` | `assets/generated/bg/seonghwa.webp` |
| 37 | `dojo` | 도조의 문 | `tower_gate` | `assets/generated/bg/dojo.webp` |
| 38 | `cheonha` | 천하의 끝 | `mountain` | `assets/generated/bg/cheonha.webp` |
| 39 | `jeonha` | 전하의 문 | `tower_gate` | `assets/generated/bg/jeonha.webp` |

> 팁: `renderer`가 배경을 한 장만 쓰도록 설계돼 있다면, 위 8개 테마 파일만 만들어도 충분합니다.

---

## S3. 몬스터 초상화 (39개 지역 117종 + 추가 2종)

전투 화면의 원형 아바타(`.avatar`, 88~104px)에 들어갑니다. 얼굴보다 실루엣과 색이 중요합니다.

**일반 몬스터 템플릿**
```text
선협(仙俠) 수묵 판타지. 먹선과 한지 질감, 겹겹이 쌓인 안개와 구름, 깊은 남색(#101a2e~#1c2b49) 톤, 금박(#f4d58a)과 청록(#8fe6df) 포인트. 절제되고 고요한 분위기. + {몬스터명}, {생김새 키워드}, 전투 아바타용 상반신 초상화, 정면 3/4 시점, 균일한 남색 단색 배경(#0f1b30), 얇은 금색 외곽광(#f4d58a), 원형 크롭 안전 영역 안에 중앙 배치, 1:1, 텍스트·워터마크·테두리 없음
```

**보스 템플릿** — 위 문구에 아래를 추가합니다.
```text
거대한 존재감, 정교한 갑옷·장식, 붉은(#ff9a9a) 또는 금색 후광, 눈매가 선명함
```

**전체 몬스터 목록** (⚠ = 보스, '재사용'은 같은 이름이 다른 지역에도 나오므로 같은 파일을 씁니다)

| 지역 ID | 일반 1 | 일반 2 | 보스 ⚠ |
|---|---|---|---|
| `cheongun` | 청목요수 | 흑암토끼 | 청운산주 ⚠ |
| `giyeon` | 동부 수호영 | 이끼 도롱뇽 | 동굴 군주 ⚠ |
| `nakpil` | 낙필요정 | 붓단지 | 낙필선녀 ⚠ |
| `muyeong` | 검영 | 그림자 늑대 | 무영검귀 ⚠ |
| `hoeun` | 회운요수 | 구름 사슴 | 운곡주 ⚠ |
| `handam` | 한담수령 | 얼음 잉어 | 담령 ⚠ |
| `hyeollyeon` | 혈련귀 | 폐허 도적 | 혈련교주 ⚠ |
| `geomnu` | 검루수사 | 녹슨 검혼 | 검루주 ⚠ |
| `jeokyeon` | 적연마 | 불꽃 까마귀 | 적연대왕 ⚠ |
| `taeheo` | 태허 수호영 | 고대 석상 | 태허 진인 ⚠ |
| `cheongmyeong` | 청명수령 | 거울 물고기 | 호수 정령 ⚠ |
| `manri` | 만리요마 | 안개 유령 | 만리마 ⚠ |
| `seonhapji` | 화신요마 | 선협 수사 | 선협 노인 ⚠ |
| `hwashin` | 고원요수 | 바람 매 | 고원 군주 ⚠ |
| `dosim` | 도심수사 | 문지기 석상 | 도심 문주 ⚠ |
| `cheonun` | 천운 수호영 | 운기 요정 | 천운 탑주 ⚠ |
| `hwanggeum` | 황금 전갈 | 모래 도마뱀 | 황금 사막왕 ⚠ |
| `myeonghwa` | 명화 요정 | 꽃 수호벌 | 정원 주인 ⚠ |
| `geumseon` | 금선 수사 | 금빛 검혼 | 금선 문주 ⚠ |
| `baekseok` | 백석 석상 | 유적 파수꾼 | 백석 거신 ⚠ |
| `cheonryeong` | 천령수 | 거울 물고기 (재사용: `cheongmyeong-2`) | 호수 정령왕 ⚠ |
| `taeul` | 태을 수호신 | 궁의 시종 | 태을 궁주 ⚠ |
| `wolbit` | 월비 요마 | 그림자 늑대 (재사용: `muyeong-2`) | 월비 마왕 ⚠ |
| `jikwang` | 직광 마인 | 빛기사 | 직광 패왕 ⚠ |
| `daera` | 대라 문지기 | 성문 수호병 | 대라 문주 ⚠ |
| `mujik` | 무적 검수 | 방랑 검객 | 무적 검성 ⚠ |
| `seonghwa` | 성화 수호자 | 불꽃 사제 | 성화 대제 ⚠ |
| `dojo` | 도조 수사 | 도심 검객 | 도조 문주 ⚠ |
| `cheonha` | 천하 마신 | 마영 | 천하 마제 ⚠ |
| `jeonha` | 전하 수사 | 전하 검객 | 전하 문주 ⚠ |
| `yeonheo1` | 연허 요정 | 안개 정령 | 연허 정원주 ⚠ |
| `yeonheo2` | 안개 수령 | 호수 요괴 | 안개 수왕 ⚠ |
| `yeonheo3` | 연허 문주 | 봉인 수사 | 연허 대장로 ⚠ |
| `habche1` | 합체 수사 | 평원 요수 | 합체 장로 ⚠ |
| `habche2` | 심연 요마 | 골짜기 마수 | 심연 마왕 ⚠ |
| `habche3` | 합체 문주 | 심연 수호병 | 합체 대장로 ⚠ |
| `daeseung1` | 대승 수사 | 봉우리 요수 | 대승 장로 ⚠ |
| `daeseung2` | 성화 수호자 (재사용: `seonghwa-1`) | 불꽃 사제 (재사용: `seonghwa-2`) | 성화 대제 ⚠ (재사용: `seonghwa-3`) |
| `daeseung3` | 대승 문주 | 문 수호병 | 대승 대장로 ⚠ |
| `extra` | 연허사 | 철갑호 | — |

- 저장: `assets/generated/monsters/{지역ID}-{1,2,3}.webp` (512×512), 추가 2종은 `assets/generated/monsters/extra-1.webp`, `extra-2.webp`
- `content.json`의 `monsters` 배열 9종 중 `연허사`, `철갑호` 2종은 `game.js`의 지역 몬스터 테이블에 없어 위 `extra` 행으로 따로 추가했습니다. 나머지 7종은 위 목록에 포함돼 있습니다.

---

## S4. 인연 NPC 초상화 (12종)

```text
선협(仙俠) 수묵 판타지. 먹선과 한지 질감, 겹겹이 쌓인 안개와 구름, 깊은 남색(#101a2e~#1c2b49) 톤, 금박(#f4d58a)과 청록(#8fe6df) 포인트. 절제되고 고요한 분위기. + {NPC명}, {직함/외형 키워드}, 수행자 상반신 초상화, 정면 또는 옆모습 3/4, 얼굴은 단순화된 실루엣, 균일한 남색 단색 배경, 얇은 금색 외곽광, 원형 크롭 안전 영역, 1:1, 텍스트·워터마크·테두리 없음
```

| ID | 이름 | 직함 | 외형 키워드 | 저장 파일 |
|---|---|---|---|---|
| `hyeonam` | 현암 진인 | 청운문의 스승 | 말수 적지만 통찰이 깊은 노인. 흰 수염과 회색 도복 | `assets/generated/npc/hyeonam.webp` |
| `cheongpung` | 청풍자 | 검루의 낭인 | 바람처럼 나타났다 사라지는 검객. 검은 망토와 날카로운 눈 | `assets/generated/npc/cheongpung.webp` |
| `taeheo` | 태허 노인 | 유적의 관리자 | 고대 유적을 지키는 노인. 두루마리를 든 자세 | `assets/generated/npc/taeheo.webp` |
| `hyeollyeon` | 혈련 사 | 폐허의 생존자 | 붉은 천을 두른 자. 복수와 속죄 사이의 표정 | `assets/generated/npc/hyeollyeon.webp` |
| `nakpil` | 낙필 낭자 | 원림의 주인 | 붓을 든 요정. 붉은 옷과 꽃 장식 | `assets/generated/npc/nakpil.webp` |
| `geomnu` | 검루 주인 | 검루의 관측자 | 비무를 지켜보는 관측자. 검과 기록책 | `assets/generated/npc/geomnu.webp` |
| `wolha` | 월하 선녀 | 달빛의 안내자 | 달빛 아래 나타나는 선녀. 흰 비단과 청록 빛 | `assets/generated/npc/wolha.webp` |
| `manri` | 만리 객 | 안개를 걷는 자 | 안개 속을 걷는 방랑자. 넓은 모자와 지팡이 | `assets/generated/npc/manri.webp` |
| `dosim` | 도심 문주 | 문의 수호자 | 거대한 문 앞의 수호자. 금빛 갑옷 | `assets/generated/npc/dosim.webp` |
| `seonhap` | 선협 노인 | 선협지의 은인 | 예전 생의 인연을 기억하는 노인. 온화한 미소 | `assets/generated/npc/seonhap.webp` |
| `cheonan` | 천안 도사 | 천안을 연 자 | 모든 것을 꿰뚫어 보는 도사. 이마의 제3의 눈 | `assets/generated/npc/cheonan.webp` |
| `myeong` | 무명 검수 | 이름을 버린 자 | 이름을 버리고 검만 남긴 자. 검은 도복 | `assets/generated/npc/myeong.webp` |

---

## S5. 문파 엠블럼 / 문파 문장 (8종)

```text
선협(仙俠) 수묵 판타지. 먹선과 한지 질감, 겹겹이 쌓인 안개와 구름, 깊은 남색(#101a2e~#1c2b49) 톤, 금박(#f4d58a)과 청록(#8fe6df) 포인트. 절제되고 고요한 분위기. + 원형 문파 문장(엠블럼), {상징}, 금색 선형 문양, 남색 배경, 대칭 구도, 외곽 테두리 없음, 글자 없음, 1:1, 텍스트·워터마크 없음
```

| 문파 | 상징 (템플릿에 넣을 문구) | 저장 파일 |
|---|---|---|
| 청운문 | 푸른 구름과 산 봉우리 | `assets/generated/sects/cheongunmun.png` |
| 천검문 | 하늘로 솟은 검과 검기 | `assets/generated/sects/cheongeommun.png` |
| 혈련교 | 붉은 연꽃과 피방울 | `assets/generated/sects/hyeollyeonkyo.png` |
| 태허궁 | 텅 빈 원과 고대 두루마리 | `assets/generated/sects/taeheogung.png` |
| 무극문 | 음양(태극) 문양 | `assets/generated/sects/mugeungmun.png` |
| 태황문 | 금빛 방패와 황금 광채 | `assets/generated/sects/taehwangmun.png` |
| 청륜문 | 푸른 수레바퀴와 나뭇잎 | `assets/generated/sects/cheongryunmun.png` |
| 영시관 | 하늘의 눈과 별빛 | `assets/generated/sects/yeongsigwan.png` |

> 기존 `assets/icons/shield.svg`가 문파 화면에서 쓰이고 있으므로, 신규 엠블럼은 선택 사항입니다.

---

## S6. 법보 아이콘 (16종)

```text
단일 무기 아이콘, flat gold line art, game-icons.net 스타일, 균일한 2px 금색 선(#e6c370), 투명 배경, 정중앙, 1:1, 그림자 없음, 오브제 1개만, 등급 장식 {등급 장식}, 텍스트·워터마크·테두리 없음
```

등급 장식: `일반` = 장식 없음 / `고급` = 작은 금테 / `희귀` = 금테 + 청록 보석 / `전설` = 이중 금테 + 후광

| 법보명 | 계열 | 티어 | 등급 | 등급 장식 | 저장 파일 |
|---|---|---|---|---|---|
| 청령검 | 검 | 1 | 일반 | 없음 | `assets/generated/treasures/cheongnyeonggeom.png` |
| 청령비검 | 검 | 2 | 고급 | 작은 금테 | `assets/generated/treasures/cheongnyeongbigeom.png` |
| 청령천검 | 검 | 3 | 희귀 | 금테 + 청록 보석 | `assets/generated/treasures/cheongnyeongcheonggeom.png` |
| 선천법보 | 검 | 4 | 전설 | 이중 금테 + 후광 | `assets/generated/treasures/seoncheonbeopbo.png` |
| 청동탑 | 탑 | 1 | 일반 | 없음 | `assets/generated/treasures/cheongdongtab.png` |
| 옥탑 | 탑 | 2 | 고급 | 작은 금테 | `assets/generated/treasures/oktab.png` |
| 선탑 | 탑 | 3 | 희귀 | 금테 + 청록 보석 | `assets/generated/treasures/seontaep.png` |
| 선천보탑 | 탑 | 4 | 전설 | 이중 금테 + 후광 | `assets/generated/treasures/seoncheonbotap.png` |
| 청옥패 | 옥패 | 1 | 일반 | 없음 | `assets/generated/treasures/cheongokpae.png` |
| 영옥패 | 옥패 | 2 | 고급 | 작은 금테 | `assets/generated/treasures/yeongokpae.png` |
| 선옥패 | 옥패 | 3 | 희귀 | 금테 + 청록 보석 | `assets/generated/treasures/seonokpae.png` |
| 천옥패 | 옥패 | 4 | 전설 | 이중 금테 + 후광 | `assets/generated/treasures/cheonokpae.png` |
| 낡은 부적 | 부적 | 1 | 일반 | 없음 | `assets/generated/treasures/natteunbuja.png` |
| 금부적 | 부적 | 2 | 고급 | 작은 금테 | `assets/generated/treasures/geumbujeok.png` |
| 선부적 | 부적 | 3 | 희귀 | 금테 + 청록 보석 | `assets/generated/treasures/seonbujeok.png` |
| 천부적 | 부적 | 4 | 전설 | 이중 금테 + 후광 | `assets/generated/treasures/cheonbujeok.png` |

---

## S7. 아이템 아이콘 (24종)

```text
단일 아이템 아이콘, flat gold line art, game-icons.net 스타일, 균일한 2px 금색 선(#e6c370), 투명 배경, 정중앙, 1:1, {분류 묘사}, 등급 {등급 장식}, 그림자 없음, 오브제 1개만, 텍스트·워터마크·테두리 없음
```

분류 묘사: `재료` = 허브·광석·결정 형태 / `소비` = 작은 단약·병·두루마리 / `특수` = 결정·부적·조각

| 아이템명 | 분류 | 등급 | 저장 파일 |
|---|---|---|---|
| 청령초 | 재료 | 일반 | `assets/generated/items/cheongnyeongcho.png` |
| 화령초 | 재료 | 일반 | `assets/generated/items/hwaryeongcho.png` |
| 목령초 | 재료 | 일반 | `assets/generated/items/mongnyeongcho.png` |
| 수령초 | 재료 | 일반 | `assets/generated/items/suryeongcho.png` |
| 금령초 | 재료 | 고급 | `assets/generated/items/geumnyeongcho.png` |
| 토령초 | 재료 | 고급 | `assets/generated/items/tooryeongcho.png` |
| 정련석 | 재료 | 고급 | `assets/generated/items/jeongnyeonseok.png` |
| 법보 조각 | 재료 | 희귀 | `assets/generated/items/beopbojogak.png` |
| 고대 두루마리 | 재료 | 희귀 | `assets/generated/items/godae_dosul.png` |
| 영수 정수 | 재료 | 희귀 | `assets/generated/items/yeongsujeong.png` |
| 선기 결정 | 재료 | 영웅 | `assets/generated/items/seongi_gyeoljeong.png` |
| 영철 | 재료 | 고급 | `assets/generated/items/yeongcheol.png` |
| 회복단 | 소비 | 일반 | `assets/generated/items/hoebokdan.png` |
| 정신단 | 소비 | 일반 | `assets/generated/items/jeongsindan.png` |
| 수명단 | 소비 | 고급 | `assets/generated/items/sumyeongdan.png` |
| 축기단 | 소비 | 고급 | `assets/generated/items/chukgidan.png` |
| 영약 | 소비 | 고급 | `assets/generated/items/yeongyak.png` |
| 비상약 | 소비 | 희귀 | `assets/generated/items/bisangyak.png` |
| 응축단 | 특수 | 특수 | `assets/generated/items/eungnokdan.png` |
| 정화령 | 특수 | 특수 | `assets/generated/items/jeonghwaryeong.png` |
| 원만단 | 특수 | 특수 | `assets/generated/items/wonmandan.png` |
| 혈련단 | 특수 | 특수 | `assets/generated/items/hyeollyeondan.png` |
| 선맥 | 특수 | 희귀 | `assets/generated/items/seonmaek.png` |
| 도행 조각 | 특수 | 희귀 | `assets/generated/items/dohaeng_jogak.png` |

---

## S8. 공법·법술 효과 이펙트 (공법 19 + 법술 24)

이펙트는 캐릭터가 없고 **에너지·소용돌이·입자만** 있는 오버레이용 이미지입니다.

```text
선협(仙俠) 수묵 판타지. 먹선과 한지 질감, 겹겹이 쌓인 안개와 구름, 깊은 남색(#101a2e~#1c2b49) 톤, 금박(#f4d58a)과 청록(#8fe6df) 포인트. 절제되고 고요한 분위기. + {속성} 기운의 소용돌이 이펙트, {기법명}의 형상, 중앙에서 퍼지는 에너지와 입자, 인물 없음, 완전한 검정 또는 남색 단색 배경, 1:1, 텍스트·워터마크·테두리 없음
```

속성 키워드: 불꽃 / 얼음·물 / 바람 / 금속·빛 / 땅·바위 / 번개 / 피·암흑 / 청록 기운

**공법 19종**

| 공법명 | 속성 | 저장 파일 |
|---|---|---|
| 청운결 | 청록 기운 | `assets/generated/effects/art-01.webp` |
| 혈련경 | 불꽃 | `assets/generated/effects/art-02.webp` |
| 태허경 | 청록 기운 | `assets/generated/effects/art-03.webp` |
| 혈련교 | 불꽃 | `assets/generated/effects/art-04.webp` |
| 무극문 | 청록 기운 | `assets/generated/effects/art-05.webp` |
| 태황문 | 청록 기운 | `assets/generated/effects/art-06.webp` |
| 청륜문 | 청록 기운 | `assets/generated/effects/art-07.webp` |
| 월화궁 | 불꽃 | `assets/generated/effects/art-08.webp` |
| 진문당 | 청록 기운 | `assets/generated/effects/art-09.webp` |
| 영시관 | 청록 기운 | `assets/generated/effects/art-10.webp` |
| 청풍비급 | 바람 | `assets/generated/effects/art-11.webp` |
| 혈검비급 | 피·암흑 | `assets/generated/effects/art-12.webp` |
| 태허비급 | 청록 기운 | `assets/generated/effects/art-13.webp` |
| 목령심법 | 청록 기운 | `assets/generated/effects/art-14.webp` |
| 수연경 | 얼음·물 | `assets/generated/effects/art-15.webp` |
| 금강결 | 금속·빛 | `assets/generated/effects/art-16.webp` |
| 적염진 | 불꽃 | `assets/generated/effects/art-17.webp` |
| 만년한 | 얼음·물 | `assets/generated/effects/art-18.webp` |
| 무극진경 | 청록 기운 | `assets/generated/effects/art-19.webp` |

**법술·신통 24종**

| 법술명 | 속성 | 저장 파일 |
|---|---|---|
| 화구술 | 불꽃 | `assets/generated/effects/spell-01.webp` |
| 화염참 | 불꽃 | `assets/generated/effects/spell-02.webp` |
| 적염폭 | 불꽃 | `assets/generated/effects/spell-03.webp` |
| 홍련염화 | 불꽃 | `assets/generated/effects/spell-04.webp` |
| 빙결술 | 얼음·물 | `assets/generated/effects/spell-05.webp` |
| 한랭파 | 얼음·물 | `assets/generated/effects/spell-06.webp` |
| 수연장 | 얼음·물 | `assets/generated/effects/spell-07.webp` |
| 태음수뢰 | 얼음·물 | `assets/generated/effects/spell-08.webp` |
| 풍인술 | 바람 | `assets/generated/effects/spell-09.webp` |
| 풍아 | 바람 | `assets/generated/effects/spell-10.webp` |
| 질풍참 | 바람 | `assets/generated/effects/spell-11.webp` |
| 천풍진 | 바람 | `assets/generated/effects/spell-12.webp` |
| 금광술 | 금속·빛 | `assets/generated/effects/spell-13.webp` |
| 금강참 | 금속·빛 | `assets/generated/effects/spell-14.webp` |
| 백금광 | 금속·빛 | `assets/generated/effects/spell-15.webp` |
| 금적검 | 금속·빛 | `assets/generated/effects/spell-16.webp` |
| 지둔술 | 땅·바위 | `assets/generated/effects/spell-17.webp` |
| 암석추 | 땅·바위 | `assets/generated/effects/spell-18.webp` |
| 산맥진 | 땅·바위 | `assets/generated/effects/spell-19.webp` |
| 지황뢰 | 땅·바위 | `assets/generated/effects/spell-20.webp` |
| 천뢰술 | 번개 | `assets/generated/effects/spell-21.webp` |
| 혈영둔 | 피·암흑 | `assets/generated/effects/spell-22.webp` |
| 오행대둔 | 청록 기운 | `assets/generated/effects/spell-23.webp` |
| 천안술 | 청록 기운 | `assets/generated/effects/spell-24.webp` |

> 이펙트는 CSS `filter`/`mix-blend-mode: screen`으로 겹쳐 쓸 예정이면 배경을 검정으로 뽑으세요.

---

## S9. 이벤트(기연) 일러스트 (35종)

```text
선협(仙俠) 수묵 판타지. 먹선과 한지 질감, 겹겹이 쌓인 안개와 구름, 깊은 남색(#101a2e~#1c2b49) 톤, 금박(#f4d58a)과 청록(#8fe6df) 포인트. 절제되고 고요한 분위기. + {이벤트 제목} 장면, 소품과 분위기에 초점을 둔 짧은 일러스트, 빈 중앙 여백, 인물은 실루엣 1명 이하, 4:3, 텍스트·워터마크·테두리 없음
```

| # | 이벤트 제목 | 저장 파일 |
|---|---|---|
| 1 | 오래된 동굴 | `assets/generated/events/event-01.webp` |
| 2 | 낡은 서적 | `assets/generated/events/event-02.webp` |
| 3 | 안개 낀 계곡 | `assets/generated/events/event-03.webp` |
| 4 | 다친 수련자 | `assets/generated/events/event-04.webp` |
| 5 | 봉인된 상자 | `assets/generated/events/event-05.webp` |
| 6 | 고대 우물 | `assets/generated/events/event-06.webp` |
| 7 | 검은 안개 | `assets/generated/events/event-07.webp` |
| 8 | 함정 발동 | `assets/generated/events/event-08.webp` |
| 9 | 월하의 선기 | `assets/generated/events/event-09.webp` |
| 10 | 도심의 울림 | `assets/generated/events/event-10.webp` |
| 11 | 청풍검결 | `assets/generated/events/event-11.webp` |
| 12 | 인연의 재회 | `assets/generated/events/event-12.webp` |
| 13 | 유적의 수호자 | `assets/generated/events/event-13.webp` |
| 14 | 천안의 눈 | `assets/generated/events/event-14.webp` |
| 15 | 선인의 시험 | `assets/generated/events/event-15.webp` |
| 16 | 업보의 결실 | `assets/generated/events/event-16.webp` |
| 17 | 금제 비술 | `assets/generated/events/event-17.webp` |
| 18 | 천겁의 예감 | `assets/generated/events/event-18.webp` |
| 19 | 고대 유산 | `assets/generated/events/event-19.webp` |
| 20 | 도의 깨달음 | `assets/generated/events/event-20.webp` |
| 21 | 천계의 비밀 | `assets/generated/events/event-21.webp` |
| 22 | 창세의 경전 | `assets/generated/events/event-22.webp` |
| 23 | 천지의 뜻 | `assets/generated/events/event-23.webp` |
| 24 | 태초의 울림 | `assets/generated/events/event-24.webp` |
| 25 | 연허의 인연 | `assets/generated/events/event-25.webp` |
| 26 | 합체의 깨달음 | `assets/generated/events/event-26.webp` |
| 27 | 대승의 문턱 | `assets/generated/events/event-27.webp` |
| 28 | 청운문의 비급 | `assets/generated/events/event-28.webp` |
| 29 | 천검문의 시험 | `assets/generated/events/event-29.webp` |
| 30 | 혈련교의 유산 | `assets/generated/events/event-30.webp` |
| 31 | 태허궁의 깨달음 | `assets/generated/events/event-31.webp` |
| 32 | 무극문의 도 | `assets/generated/events/event-32.webp` |
| 33 | 태황문의 금광 | `assets/generated/events/event-33.webp` |
| 34 | 청륜문의 목기 | `assets/generated/events/event-34.webp` |
| 35 | 영시관의 통찰 | `assets/generated/events/event-35.webp` |

---

## S10. UI 장식 — 생성 불필요 (기존 자산 유지)

아래는 이미 프로젝트 자체 SVG/CSS로 만들어져 있어 **AI 생성이 필요 없습니다.**

| 항목 | 현재 위치 | 비고 |
|---|---|---|
| 구름 장식 | `assets/cloud-ornament.svg` | 패널 배경 |
| 아이콘 17종 | `assets/icons/*.svg` | CC BY 3.0, 이미 금색으로 수정됨 |
| 게이지·패널·입자 | `styles/game.css`, `styles/base.css` | CSS 그라데이션/애니메이션 |

새 장식이 꼭 필요할 때만 아래 프롬프트를 사용하세요.
```text
선협(仙俠) 수묵 판타지. 먹선과 한지 질감, 겹겹이 쌓인 안개와 구름, 깊은 남색(#101a2e~#1c2b49) 톤, 금박(#f4d58a)과 청록(#8fe6df) 포인트. 절제되고 고요한 분위기. + 얇은 금색 선으로 그린 구름과 안개 문양 장식, 투명 배경, 좌우 대칭, 1:1, 텍스트·워터마크 없음
```

---

## S11. 저장 경로 · 검수 체크리스트

| 섹션 | 디렉터리 | 수량 | 포맷 |
|---|---|---|---|
| S1-실전 | `assets/generated/` | 1 | WebP 1600×900 |
| S2 | `assets/generated/bg/` | 8 (39 매핑) | WebP 1600×900 |
| S3 | `assets/generated/monsters/` | 전체 (재사용 제외) | WebP 512×512 |
| S4 | `assets/generated/npc/` | 12 | WebP 512×512 |
| S5 | `assets/generated/sects/` | 8 | PNG 투명 |
| S6 | `assets/generated/treasures/` | 16 | PNG 투명 |
| S7 | `assets/generated/items/` | 24 | PNG 투명 |
| S8 | `assets/generated/effects/` | 43 | WebP 512×512 |
| S9 | `assets/generated/events/` | 35 | WebP 800×600 |

**검수**
- [ ] 텍스트/한글/한자/워터마크/테두리가 들어가지 않았는가
- [ ] 남색·금색·청록 팔레트가 유지됐는가
- [ ] 초상화가 원형 크롭 안에 들어오는가
- [ ] 아이콘 배경이 실제로 투명(알파)인가
- [ ] 같은 시리즈끼리 화풍이 일정한가 (참조 이미지 고정)
- [ ] 파일명이 위 표와 정확히 일치하는가

**운영 주의**
- `assets/ATTRIBUTION.md` 34행에는 현재 "이미지 생성 AI로 만든 파일은 사용하지 않았습니다"라고 적혀 있습니다.
- AI 생성 이미지를 실제로 사용하게 되면 해당 문서를 갱신하고, 이용 중인 생성 도구의 상업적 이용 약관을 확인하세요.

---

## S12. 바로 복사하는 일괄 주문 예시

```text
첨부된 IMAGE_ASSET_BRIEF.md 기준으로 S3 몬스터 초상화를 표의 모든 행에 대해 만들어줘. 보스는 보스 템플릿을 쓰고, '재사용' 표시 항목은 건너뛰어. 512×512 남색 단색 배경, 원형 크롭 안전 영역. 파일명은 표 규칙대로. 한 번에 6개씩 그리드로 출력해줘.
```

```text
IMAGE_ASSET_BRIEF.md의 S6과 S7을 전부 만들어줘. game-icons.net 스타일 금색 선 아이콘, 투명 배경, 256×256, 등급 장식은 표를 따를 것. 글자 절대 없이.
```

```text
IMAGE_ASSET_BRIEF.md의 S2 배경을 테마 8개만 만들어줘. S1 스타일 앵커를 앞에 붙이고, 각 테마 묘사 문구를 그대로 사용할 것. 1600×900, 중앙 상단 여백 유지, 인물 없이.
```
