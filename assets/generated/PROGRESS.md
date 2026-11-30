# 에셋 제작 재개 문서 (2026-11-29 작성)

> 이 문서 하나만 보면 다음 날 이어서 만들 수 있습니다.

## 1. 현재 상태

- 총 266장 중 **90장 완료 / 176장 남음**.
- 스티치 프로젝트: `5990206889380025607` (프로젝트명: 선로 이미지 에셋)
- 중단 이유: `User is over the daily rate limit for screen generations.` (일일 생성 한도)
- **배경은 재생성하지 않습니다.**첨부한 이미지 자료를 잘라/재사용해 이미 완료했습니다.

| 섹션 | 내용 | 완료 | 남음 |
|---|---|---|---|
| S2 | 타이틀·지역 배경 (첨부 자료 재사용) | 9 | 0 |
| S3 | 몬스터 초상화 | 81 | 38 |
| S4 | 인연 NPC 초상화 | 0 | 12 |
| S5 | 문파 엠블럼 | 0 | 8 |
| S6 | 법보 아이콘 | 0 | 16 |
| S7 | 아이템 아이콘 | 0 | 24 |
| S8 | 공법·법술 이펙트 | 0 | 43 |
| S9 | 이벤트 일러스트 | 0 | 35 |

## 2. 게임에 이미 적용된 것

- 타이틀 배경: `assets/generated/title-bg.jpg` (첨부 산수화)
- 지역 배경: `assets/generated/bg/{테마}.jpg` 8종. 지역 진입 시 `REGION_THEMES`에 따라 `--region-bg`가 자동 전환됩니다.
- 몬스터 초상화: 전투 화면의 적 아바타에 `PORTRAITS` 매핑으로 자동 표시됩니다. 없는 몬스터는 기존 `妖` 텍스트로 폴백합니다.
- 폰트: 본문 `Gowun Batang`, 타이틀·공법·컷신 `Solmoe KimDaeGeon` 적용 중

## 3. 내일 재개 절차

1. 스티치 일일 한도가 초기화됐는지 확인합니다.
2. OpenCode 세션에서 아래 문구를 그대로 보냅니다.

```text
어제 만든 IMAGE_ASSET_BRIEF.md와 assets/generated/manifest.json을 보고 남은 에셋을 이어서 만들어줘. 스티치 프로젝트 5990206889380025607에 생성하고, 완료된 파일은 assets/generated/에 저장한 뒤 마지막에 ZIP으로 묶어줘. S2 배경은 이미 첨부 자료로 완료했으니 다시 만들지 마.
```

3. 생성 도구는 manifest.json의 `prompt` 필드를 그대로 사용하고, `file` 필드를 저장 경로로 씁니다.
4. 이미 저장된 파일은 건너뛰어야 합니다. (`PROGRESS.md`의 완료 목록 기준)
5. 전부 끝나거나, 생성한도에 도달하면, 완료된 이미지를 게임에 적용하고, 이 문서를 최신 상태로 갱신합니다.

## 4. 남은 파일 전체 목록 (176장)

| 섹션 | 항목 | 저장 경로 |
|---|---|---|
| S3 | 성화 수호자 | `assets/generated/monsters/seonghwa-1.jpg` |
| S3 | 도조 수사 | `assets/generated/monsters/dojo-1.jpg` |
| S3 | 도조 문주 | `assets/generated/monsters/dojo-3.jpg` |
| S3 | 천하 마신 | `assets/generated/monsters/cheonha-1.jpg` |
| S3 | 마영 | `assets/generated/monsters/cheonha-2.jpg` |
| S3 | 천하 마제 | `assets/generated/monsters/cheonha-3.jpg` |
| S3 | 전하 수사 | `assets/generated/monsters/jeonha-1.jpg` |
| S3 | 전하 검객 | `assets/generated/monsters/jeonha-2.jpg` |
| S3 | 전하 문주 | `assets/generated/monsters/jeonha-3.jpg` |
| S3 | 연허 요정 | `assets/generated/monsters/yeonheo1-1.jpg` |
| S3 | 안개 정령 | `assets/generated/monsters/yeonheo1-2.jpg` |
| S3 | 연허 정원주 | `assets/generated/monsters/yeonheo1-3.jpg` |
| S3 | 안개 수령 | `assets/generated/monsters/yeonheo2-1.jpg` |
| S3 | 호수 요괴 | `assets/generated/monsters/yeonheo2-2.jpg` |
| S3 | 안개 수왕 | `assets/generated/monsters/yeonheo2-3.jpg` |
| S3 | 연허 문주 | `assets/generated/monsters/yeonheo3-1.jpg` |
| S3 | 봉인 수사 | `assets/generated/monsters/yeonheo3-2.jpg` |
| S3 | 연허 대장로 | `assets/generated/monsters/yeonheo3-3.jpg` |
| S3 | 합체 수사 | `assets/generated/monsters/habche1-1.jpg` |
| S3 | 평원 요수 | `assets/generated/monsters/habche1-2.jpg` |
| S3 | 합체 장로 | `assets/generated/monsters/habche1-3.jpg` |
| S3 | 심연 요마 | `assets/generated/monsters/habche2-1.jpg` |
| S3 | 골짜기 마수 | `assets/generated/monsters/habche2-2.jpg` |
| S3 | 심연 마왕 | `assets/generated/monsters/habche2-3.jpg` |
| S3 | 합체 문주 | `assets/generated/monsters/habche3-1.jpg` |
| S3 | 심연 수호병 | `assets/generated/monsters/habche3-2.jpg` |
| S3 | 합체 대장로 | `assets/generated/monsters/habche3-3.jpg` |
| S3 | 대승 수사 | `assets/generated/monsters/daeseung1-1.jpg` |
| S3 | 봉우리 요수 | `assets/generated/monsters/daeseung1-2.jpg` |
| S3 | 대승 장로 | `assets/generated/monsters/daeseung1-3.jpg` |
| S3 | 성화 수호자 | `assets/generated/monsters/daeseung2-1.jpg` |
| S3 | 불꽃 사제 | `assets/generated/monsters/daeseung2-2.jpg` |
| S3 | 성화 대제 | `assets/generated/monsters/daeseung2-3.jpg` |
| S3 | 대승 문주 | `assets/generated/monsters/daeseung3-1.jpg` |
| S3 | 문 수호병 | `assets/generated/monsters/daeseung3-2.jpg` |
| S3 | 대승 대장로 | `assets/generated/monsters/daeseung3-3.jpg` |
| S3 | 연허사 | `assets/generated/monsters/extra-1.jpg` |
| S3 | 철갑호 | `assets/generated/monsters/extra-2.jpg` |
| S4 | 현암 진인 | `assets/generated/npc/hyeonam.jpg` |
| S4 | 청풍자 | `assets/generated/npc/cheongpung.jpg` |
| S4 | 태허 노인 | `assets/generated/npc/taeheo.jpg` |
| S4 | 혈련 사 | `assets/generated/npc/hyeollyeon.jpg` |
| S4 | 낙필 낭자 | `assets/generated/npc/nakpil.jpg` |
| S4 | 검루 주인 | `assets/generated/npc/geomnu.jpg` |
| S4 | 월하 선녀 | `assets/generated/npc/wolha.jpg` |
| S4 | 만리 객 | `assets/generated/npc/manri.jpg` |
| S4 | 도심 문주 | `assets/generated/npc/dosim.jpg` |
| S4 | 선협 노인 | `assets/generated/npc/seonhap.jpg` |
| S4 | 천안 도사 | `assets/generated/npc/cheonan.jpg` |
| S4 | 무명 검수 | `assets/generated/npc/myeong.jpg` |
| S5 | 청운문 | `assets/generated/sects/cheongunmun.jpg` |
| S5 | 천검문 | `assets/generated/sects/cheongeommun.jpg` |
| S5 | 혈련교 | `assets/generated/sects/hyeollyeonkyo.jpg` |
| S5 | 태허궁 | `assets/generated/sects/taeheogung.jpg` |
| S5 | 무극문 | `assets/generated/sects/mugeungmun.jpg` |
| S5 | 태황문 | `assets/generated/sects/taehwangmun.jpg` |
| S5 | 청륜문 | `assets/generated/sects/cheongryunmun.jpg` |
| S5 | 영시관 | `assets/generated/sects/yeongsigwan.jpg` |
| S6 | 청령검 | `assets/generated/treasures/cheongnyeonggeom.jpg` |
| S6 | 청령비검 | `assets/generated/treasures/cheongnyeongbigeom.jpg` |
| S6 | 청령천검 | `assets/generated/treasures/cheongnyeongcheonggeom.jpg` |
| S6 | 선천법보 | `assets/generated/treasures/seoncheonbeopbo.jpg` |
| S6 | 청동탑 | `assets/generated/treasures/cheongdongtab.jpg` |
| S6 | 옥탑 | `assets/generated/treasures/oktab.jpg` |
| S6 | 선탑 | `assets/generated/treasures/seontaep.jpg` |
| S6 | 선천보탑 | `assets/generated/treasures/seoncheonbotap.jpg` |
| S6 | 청옥패 | `assets/generated/treasures/cheongokpae.jpg` |
| S6 | 영옥패 | `assets/generated/treasures/yeongokpae.jpg` |
| S6 | 선옥패 | `assets/generated/treasures/seonokpae.jpg` |
| S6 | 천옥패 | `assets/generated/treasures/cheonokpae.jpg` |
| S6 | 낡은 부적 | `assets/generated/treasures/natteunbuja.jpg` |
| S6 | 금부적 | `assets/generated/treasures/geumbujeok.jpg` |
| S6 | 선부적 | `assets/generated/treasures/seonbujeok.jpg` |
| S6 | 천부적 | `assets/generated/treasures/cheonbujeok.jpg` |
| S7 | 청령초 | `assets/generated/items/cheongnyeongcho.jpg` |
| S7 | 화령초 | `assets/generated/items/hwaryeongcho.jpg` |
| S7 | 목령초 | `assets/generated/items/mongnyeongcho.jpg` |
| S7 | 수령초 | `assets/generated/items/suryeongcho.jpg` |
| S7 | 금령초 | `assets/generated/items/geumnyeongcho.jpg` |
| S7 | 토령초 | `assets/generated/items/tooryeongcho.jpg` |
| S7 | 정련석 | `assets/generated/items/jeongnyeonseok.jpg` |
| S7 | 법보 조각 | `assets/generated/items/beopbojogak.jpg` |
| S7 | 고대 두루마리 | `assets/generated/items/godae_dosul.jpg` |
| S7 | 영수 정수 | `assets/generated/items/yeongsujeong.jpg` |
| S7 | 선기 결정 | `assets/generated/items/seongi_gyeoljeong.jpg` |
| S7 | 영철 | `assets/generated/items/yeongcheol.jpg` |
| S7 | 회복단 | `assets/generated/items/hoebokdan.jpg` |
| S7 | 정신단 | `assets/generated/items/jeongsindan.jpg` |
| S7 | 수명단 | `assets/generated/items/sumyeongdan.jpg` |
| S7 | 축기단 | `assets/generated/items/chukgidan.jpg` |
| S7 | 영약 | `assets/generated/items/yeongyak.jpg` |
| S7 | 비상약 | `assets/generated/items/bisangyak.jpg` |
| S7 | 응축단 | `assets/generated/items/eungnokdan.jpg` |
| S7 | 정화령 | `assets/generated/items/jeonghwaryeong.jpg` |
| S7 | 원만단 | `assets/generated/items/wonmandan.jpg` |
| S7 | 혈련단 | `assets/generated/items/hyeollyeondan.jpg` |
| S7 | 선맥 | `assets/generated/items/seonmaek.jpg` |
| S7 | 도행 조각 | `assets/generated/items/dohaeng_jogak.jpg` |
| S8 | 청운결 | `assets/generated/effects/art-01.jpg` |
| S8 | 혈련경 | `assets/generated/effects/art-02.jpg` |
| S8 | 태허경 | `assets/generated/effects/art-03.jpg` |
| S8 | 혈련교 | `assets/generated/effects/art-04.jpg` |
| S8 | 무극문 | `assets/generated/effects/art-05.jpg` |
| S8 | 태황문 | `assets/generated/effects/art-06.jpg` |
| S8 | 청륜문 | `assets/generated/effects/art-07.jpg` |
| S8 | 월화궁 | `assets/generated/effects/art-08.jpg` |
| S8 | 진문당 | `assets/generated/effects/art-09.jpg` |
| S8 | 영시관 | `assets/generated/effects/art-10.jpg` |
| S8 | 청풍비급 | `assets/generated/effects/art-11.jpg` |
| S8 | 혈검비급 | `assets/generated/effects/art-12.jpg` |
| S8 | 태허비급 | `assets/generated/effects/art-13.jpg` |
| S8 | 목령심법 | `assets/generated/effects/art-14.jpg` |
| S8 | 수연경 | `assets/generated/effects/art-15.jpg` |
| S8 | 금강결 | `assets/generated/effects/art-16.jpg` |
| S8 | 적염진 | `assets/generated/effects/art-17.jpg` |
| S8 | 만년한 | `assets/generated/effects/art-18.jpg` |
| S8 | 무극진경 | `assets/generated/effects/art-19.jpg` |
| S8 | 화구술 | `assets/generated/effects/spell-01.jpg` |
| S8 | 화염참 | `assets/generated/effects/spell-02.jpg` |
| S8 | 적염폭 | `assets/generated/effects/spell-03.jpg` |
| S8 | 홍련염화 | `assets/generated/effects/spell-04.jpg` |
| S8 | 빙결술 | `assets/generated/effects/spell-05.jpg` |
| S8 | 한랭파 | `assets/generated/effects/spell-06.jpg` |
| S8 | 수연장 | `assets/generated/effects/spell-07.jpg` |
| S8 | 태음수뢰 | `assets/generated/effects/spell-08.jpg` |
| S8 | 풍인술 | `assets/generated/effects/spell-09.jpg` |
| S8 | 풍아 | `assets/generated/effects/spell-10.jpg` |
| S8 | 질풍참 | `assets/generated/effects/spell-11.jpg` |
| S8 | 천풍진 | `assets/generated/effects/spell-12.jpg` |
| S8 | 금광술 | `assets/generated/effects/spell-13.jpg` |
| S8 | 금강참 | `assets/generated/effects/spell-14.jpg` |
| S8 | 백금광 | `assets/generated/effects/spell-15.jpg` |
| S8 | 금적검 | `assets/generated/effects/spell-16.jpg` |
| S8 | 지둔술 | `assets/generated/effects/spell-17.jpg` |
| S8 | 암석추 | `assets/generated/effects/spell-18.jpg` |
| S8 | 산맥진 | `assets/generated/effects/spell-19.jpg` |
| S8 | 지황뢰 | `assets/generated/effects/spell-20.jpg` |
| S8 | 천뢰술 | `assets/generated/effects/spell-21.jpg` |
| S8 | 혈영둔 | `assets/generated/effects/spell-22.jpg` |
| S8 | 오행대둔 | `assets/generated/effects/spell-23.jpg` |
| S8 | 천안술 | `assets/generated/effects/spell-24.jpg` |
| S9 | 오래된 동굴 | `assets/generated/events/event-01.jpg` |
| S9 | 낡은 서적 | `assets/generated/events/event-02.jpg` |
| S9 | 안개 낀 계곡 | `assets/generated/events/event-03.jpg` |
| S9 | 다친 수련자 | `assets/generated/events/event-04.jpg` |
| S9 | 봉인된 상자 | `assets/generated/events/event-05.jpg` |
| S9 | 고대 우물 | `assets/generated/events/event-06.jpg` |
| S9 | 검은 안개 | `assets/generated/events/event-07.jpg` |
| S9 | 함정 발동 | `assets/generated/events/event-08.jpg` |
| S9 | 월하의 선기 | `assets/generated/events/event-09.jpg` |
| S9 | 도심의 울림 | `assets/generated/events/event-10.jpg` |
| S9 | 청풍검결 | `assets/generated/events/event-11.jpg` |
| S9 | 인연의 재회 | `assets/generated/events/event-12.jpg` |
| S9 | 유적의 수호자 | `assets/generated/events/event-13.jpg` |
| S9 | 천안의 눈 | `assets/generated/events/event-14.jpg` |
| S9 | 선인의 시험 | `assets/generated/events/event-15.jpg` |
| S9 | 업보의 결실 | `assets/generated/events/event-16.jpg` |
| S9 | 금제 비술 | `assets/generated/events/event-17.jpg` |
| S9 | 천겁의 예감 | `assets/generated/events/event-18.jpg` |
| S9 | 고대 유산 | `assets/generated/events/event-19.jpg` |
| S9 | 도의 깨달음 | `assets/generated/events/event-20.jpg` |
| S9 | 천계의 비밀 | `assets/generated/events/event-21.jpg` |
| S9 | 창세의 경전 | `assets/generated/events/event-22.jpg` |
| S9 | 천지의 뜻 | `assets/generated/events/event-23.jpg` |
| S9 | 태초의 울림 | `assets/generated/events/event-24.jpg` |
| S9 | 연허의 인연 | `assets/generated/events/event-25.jpg` |
| S9 | 합체의 깨달음 | `assets/generated/events/event-26.jpg` |
| S9 | 대승의 문턱 | `assets/generated/events/event-27.jpg` |
| S9 | 청운문의 비급 | `assets/generated/events/event-28.jpg` |
| S9 | 천검문의 시험 | `assets/generated/events/event-29.jpg` |
| S9 | 혈련교의 유산 | `assets/generated/events/event-30.jpg` |
| S9 | 태허궁의 깨달음 | `assets/generated/events/event-31.jpg` |
| S9 | 무극문의 도 | `assets/generated/events/event-32.jpg` |
| S9 | 태황문의 금광 | `assets/generated/events/event-33.jpg` |
| S9 | 청륜문의 목기 | `assets/generated/events/event-34.jpg` |
| S9 | 영시관의 통찰 | `assets/generated/events/event-35.jpg` |

## 5. 완료 파일 목록 (90장)

| 섹션 | 항목 | 저장 경로 |
|---|---|---|
| S2 | title | `assets/generated/title-bg.jpg` |
| S2 | mountain | `assets/generated/bg/mountain.jpg` |
| S2 | cave_ruin | `assets/generated/bg/cave_ruin.jpg` |
| S2 | garden | `assets/generated/bg/garden.jpg` |
| S2 | mist | `assets/generated/bg/mist.jpg` |
| S2 | water | `assets/generated/bg/water.jpg` |
| S2 | fire | `assets/generated/bg/fire.jpg` |
| S2 | tower_gate | `assets/generated/bg/tower_gate.jpg` |
| S2 | desert | `assets/generated/bg/desert.jpg` |
| S3 | 청목요수 | `assets/generated/monsters/cheongun-1.jpg` |
| S3 | 흑암토끼 | `assets/generated/monsters/cheongun-2.jpg` |
| S3 | 청운산주 | `assets/generated/monsters/cheongun-3.jpg` |
| S3 | 동부 수호영 | `assets/generated/monsters/giyeon-1.jpg` |
| S3 | 이끼 도롱뇽 | `assets/generated/monsters/giyeon-2.jpg` |
| S3 | 동굴 군주 | `assets/generated/monsters/giyeon-3.jpg` |
| S3 | 낙필요정 | `assets/generated/monsters/nakpil-1.jpg` |
| S3 | 붓단지 | `assets/generated/monsters/nakpil-2.jpg` |
| S3 | 낙필선녀 | `assets/generated/monsters/nakpil-3.jpg` |
| S3 | 검영 | `assets/generated/monsters/muyeong-1.jpg` |
| S3 | 그림자 늑대 | `assets/generated/monsters/muyeong-2.jpg` |
| S3 | 무영검귀 | `assets/generated/monsters/muyeong-3.jpg` |
| S3 | 회운요수 | `assets/generated/monsters/hoeun-1.jpg` |
| S3 | 구름 사슴 | `assets/generated/monsters/hoeun-2.jpg` |
| S3 | 운곡주 | `assets/generated/monsters/hoeun-3.jpg` |
| S3 | 한담수령 | `assets/generated/monsters/handam-1.jpg` |
| S3 | 얼음 잉어 | `assets/generated/monsters/handam-2.jpg` |
| S3 | 담령 | `assets/generated/monsters/handam-3.jpg` |
| S3 | 혈련귀 | `assets/generated/monsters/hyeollyeon-1.jpg` |
| S3 | 폐허 도적 | `assets/generated/monsters/hyeollyeon-2.jpg` |
| S3 | 혈련교주 | `assets/generated/monsters/hyeollyeon-3.jpg` |
| S3 | 검루수사 | `assets/generated/monsters/geomnu-1.jpg` |
| S3 | 녹슨 검혼 | `assets/generated/monsters/geomnu-2.jpg` |
| S3 | 검루주 | `assets/generated/monsters/geomnu-3.jpg` |
| S3 | 적연마 | `assets/generated/monsters/jeokyeon-1.jpg` |
| S3 | 불꽃 까마귀 | `assets/generated/monsters/jeokyeon-2.jpg` |
| S3 | 적연대왕 | `assets/generated/monsters/jeokyeon-3.jpg` |
| S3 | 태허 수호영 | `assets/generated/monsters/taeheo-1.jpg` |
| S3 | 고대 석상 | `assets/generated/monsters/taeheo-2.jpg` |
| S3 | 태허 진인 | `assets/generated/monsters/taeheo-3.jpg` |
| S3 | 청명수령 | `assets/generated/monsters/cheongmyeong-1.jpg` |
| S3 | 거울 물고기 | `assets/generated/monsters/cheongmyeong-2.jpg` |
| S3 | 호수 정령 | `assets/generated/monsters/cheongmyeong-3.jpg` |
| S3 | 만리요마 | `assets/generated/monsters/manri-1.jpg` |
| S3 | 안개 유령 | `assets/generated/monsters/manri-2.jpg` |
| S3 | 만리마 | `assets/generated/monsters/manri-3.jpg` |
| S3 | 화신요마 | `assets/generated/monsters/seonhapji-1.jpg` |
| S3 | 선협 수사 | `assets/generated/monsters/seonhapji-2.jpg` |
| S3 | 선협 노인 | `assets/generated/monsters/seonhapji-3.jpg` |
| S3 | 고원요수 | `assets/generated/monsters/hwashin-1.jpg` |
| S3 | 바람 매 | `assets/generated/monsters/hwashin-2.jpg` |
| S3 | 고원 군주 | `assets/generated/monsters/hwashin-3.jpg` |
| S3 | 도심수사 | `assets/generated/monsters/dosim-1.jpg` |
| S3 | 문지기 석상 | `assets/generated/monsters/dosim-2.jpg` |
| S3 | 도심 문주 | `assets/generated/monsters/dosim-3.jpg` |
| S3 | 천운 수호영 | `assets/generated/monsters/cheonun-1.jpg` |
| S3 | 운기 요정 | `assets/generated/monsters/cheonun-2.jpg` |
| S3 | 천운 탑주 | `assets/generated/monsters/cheonun-3.jpg` |
| S3 | 황금 전갈 | `assets/generated/monsters/hwanggeum-1.jpg` |
| S3 | 모래 도마뱀 | `assets/generated/monsters/hwanggeum-2.jpg` |
| S3 | 황금 사막왕 | `assets/generated/monsters/hwanggeum-3.jpg` |
| S3 | 명화 요정 | `assets/generated/monsters/myeonghwa-1.jpg` |
| S3 | 꽃 수호벌 | `assets/generated/monsters/myeonghwa-2.jpg` |
| S3 | 정원 주인 | `assets/generated/monsters/myeonghwa-3.jpg` |
| S3 | 금선 수사 | `assets/generated/monsters/geumseon-1.jpg` |
| S3 | 금빛 검혼 | `assets/generated/monsters/geumseon-2.jpg` |
| S3 | 금선 문주 | `assets/generated/monsters/geumseon-3.jpg` |
| S3 | 백석 석상 | `assets/generated/monsters/baekseok-1.jpg` |
| S3 | 유적 파수꾼 | `assets/generated/monsters/baekseok-2.jpg` |
| S3 | 백석 거신 | `assets/generated/monsters/baekseok-3.jpg` |
| S3 | 천령수 | `assets/generated/monsters/cheonryeong-1.jpg` |
| S3 | 거울 물고기 | `assets/generated/monsters/cheonryeong-2.jpg` |
| S3 | 호수 정령왕 | `assets/generated/monsters/cheonryeong-3.jpg` |
| S3 | 태을 수호신 | `assets/generated/monsters/taeul-1.jpg` |
| S3 | 궁의 시종 | `assets/generated/monsters/taeul-2.jpg` |
| S3 | 태을 궁주 | `assets/generated/monsters/taeul-3.jpg` |
| S3 | 월비 요마 | `assets/generated/monsters/wolbit-1.jpg` |
| S3 | 그림자 늑대 | `assets/generated/monsters/wolbit-2.jpg` |
| S3 | 월비 마왕 | `assets/generated/monsters/wolbit-3.jpg` |
| S3 | 직광 마인 | `assets/generated/monsters/jikwang-1.jpg` |
| S3 | 빛기사 | `assets/generated/monsters/jikwang-2.jpg` |
| S3 | 직광 패왕 | `assets/generated/monsters/jikwang-3.jpg` |
| S3 | 대라 문지기 | `assets/generated/monsters/daera-1.jpg` |
| S3 | 성문 수호병 | `assets/generated/monsters/daera-2.jpg` |
| S3 | 대라 문주 | `assets/generated/monsters/daera-3.jpg` |
| S3 | 무적 검수 | `assets/generated/monsters/mujik-1.jpg` |
| S3 | 방랑 검객 | `assets/generated/monsters/mujik-2.jpg` |
| S3 | 무적 검성 | `assets/generated/monsters/mujik-3.jpg` |
| S3 | 불꽃 사제 | `assets/generated/monsters/seonghwa-2.jpg` |
| S3 | 성화 대제 | `assets/generated/monsters/seonghwa-3.jpg` |
| S3 | 도심 검객 | `assets/generated/monsters/dojo-2.jpg` |

## 6. 주의사항

- 스티치 `generate_screen_from_text`는 호출당 1장이며 일일 한도가 있습니다. 한도 오류가 나면 중단하고 다음 날 재개합니다.
- 아이콘/이펙트는 배경이 남색 또는 검정 단색이어야 합니다. UI·글자·테두리가 들어간 결과는 사용하지 않습니다.
- `assets/ATTRIBUTION.md`에는 아직 AI 이미지 미사용으로 적혀 있습니다. 실제 사용 시 갱신이 필요합니다.
