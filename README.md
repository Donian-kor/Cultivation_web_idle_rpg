# 선로(仙路) — 선협 방치 RPG

브라우저에서 동작하는 한국어 선협 방치 RPG입니다. 서버나 DB 없이 정적 파일로 제공되며, 진행 상황은 `localStorage`에 저장됩니다.

[웹에서 바로 플레이하기](https://donian-kor.github.io/Cultivation_web_idle_rpg/)

## 프로젝트 소개

`선로(仙路)`는 수련으로 영력을 모으고 경지를 돌파한 뒤, 환생으로 더 강해지는 한국어 선협 방치형 RPG입니다. 39개 지역을 탐험하며 몬스터와 보스를 상대하고, 공법·법술·법보·동부·연단·문파를 육성할 수 있습니다.

### 웹페이지 OG 이미지

웹페이지 공유 미리보기에는 모바일에서도 잘 보이도록 제작한 1200 × 630px 이미지를 사용합니다.

- 이미지 경로: [`img/og-image.png`](img/og-image.png)
- 적용 페이지: [GitHub Pages 웹게임](https://donian-kor.github.io/Cultivation_web_idle_rpg/)

![선로(仙路) 한국어 선협 방치형 RPG OG 이미지](img/og-image.png)

## 핵심 게임 플레이

- **자동 수련** — 영력이 시간에 따라 쌓이고, `운기`로 추가 영력을 얻습니다.
- **승급과 경지 돌파** — 12성을 채워 다음 경지에 도전합니다. 돌파에는 성공과 실패가 있으며, 실패하면 다시 수련해 재도전합니다.
- **환생과 내실** — 대승 12성 이후 환생해 경지와 지역을 다시 시작하고, 도행과 내실의 유산으로 다음 생을 강화합니다.
- **전투와 탐험** — 39개 지역에서 일반 몬스터·정예·보스와 싸우며 영석, 장비, 단약을 얻습니다.
- **성장 콘텐츠** — 공법, 법술, 법보, 동부, 연단, 인연, 문파를 육성하고 수련 기록과 성장 그래프로 진행을 확인합니다.

## 게임 화면

### 수련 화면

수련 화면에서 영력, 경지, 오행, 생명력과 지역 진행도를 확인하며 `운기`와 승급을 관리합니다.

![선로 수련 화면 데스크톱 스크린샷](docs/screenshots/gameplay-desktop.webp)

### 모바일 타이틀 화면

모바일 화면에서도 캐릭터 슬롯과 수련 시작 버튼을 한 화면에서 사용할 수 있습니다.

![선로 모바일 타이틀 화면 스크린샷](docs/screenshots/title-mobile.png)

- **현재 버전**: `1.4.1-alpha` (메인 헤더에 `alpha 1.4`로 표기)
- **실행 환경**: 최신 Chrome/Edge/Firefox 권장

## 실행

```bash
npm run serve
```

`http://localhost:8000` 접속. 별도 빌드 과정은 없습니다.

## 게임 개요

- **수련** — 영력이 자동으로 쌓이고, `운기`로 추가 획득할 수 있습니다.
- **승급·돌파** — 12성을 채우고 경지를 돌파합니다. 돌파 시 **천겁(天劫)** 연출이 재생되며, 성공/실패가 판정됩니다.
- **환생(還生)** — 대승 12성에서 환생할 수 있습니다. 환생하면 경지·성·영력·영석·장비·공법·법술·패시브·동부·지역·해금이 초기화되고, **내실의 유산**을 계승합니다 (기본 1칸, 도행으로 확장 구매 — 최대 5칸).
- **전투** — 지역별 몬스터·정예·보스와 싸우고 영석·장비·단약을 획득합니다. 환생할수록 몬스터도 강해집니다.
- **성장** — 공법·법술·법보·동부·연단·인연·문파를 육성합니다.
- **기록** — 일지·도감·그래프·시스템(밸런스 실험실)을 제공합니다.

## 밸런스 목표

- **순수 수련 기준 1생(대승 12성) ≈ 7일**
- **패시브·공법·법보 육성 시 1생 ≈ 3~5일**
- 환생할수록 요구량도 증가해 1생 길이가 줄어들지 않도록 수렴합니다.
- 환생 1회당 몬스터 HP/ATK +8% (상한 1.5배)
- 오프라인(폐관수련) 효율: 활성 수련의 **80%**, 최대 8시간

## 탭 구성

사이드바는 4개 탭으로 구성됩니다.

| 탭 | 포함된 화면 |
|---|---|
| 수련 | 수련 · 일일 수련 |
| 전투 | 전투 · 비무 · 유적 · 일일던전 · 일일보스 |
| 성장 | 공법 · 법술 · 법보 · 동부 · 연단 · 인연 · 문파 |
| 기록 | 일지 · 도감 · 그래프 · 시스템 |

## 주요 시스템

### 수련·승급·돌파
- 영력은 초당 자동으로 쌓입니다.
- `운기` 쿨타임은 1~5분 랜덤이며, 쿨타임이 길수록 더 많은 영력을 얻습니다.
- 12성에서 경지 돌파가 가능합니다. 돌파 시 **천겁** 연출(7~9초) 후 성공/실패가 판정됩니다.
- 돌파 실패 시 **소경계 2성 하락**, 60초 쿨다운, 연속 실패 카운트가 증가합니다.
- 기본 성공 확률은 경지에 따라 달라집니다(연기 75%에서 경지당 5%p 감소, 하한 5%). 인과·환생·연속 실패 보너스가 더해져 최대 95%가 됩니다.
- 연속 실패할수록 다음 돌파 확률이 조금씩 오르지만(최대 +15%p), 100% 성공 보장은 없습니다.

### 환생·내실의 유산
- 환생 진입: **대승 12성**
- 환생 리셋: 경지·성·영력·영석·장비·공법·법술·동부·지역·해금
- 유지: 도행(dao)·도감·인연·문파·stats·도행 패시브·도인·천관·기억 조각·보관함·연단 상태
- **내실의 유산**: 환생 전 장비/공법/동부 중 선택한 것들을 다음 생으로 계승 (기본 1칸 · 확장 슬롯은 환생 횟수 자격 + 도행 2배수 비용으로 구매, 최대 5칸)
- 환생 추가 게이트: 보스 1회 이상 처치, 하루 12회 제한 (도감·정복 지역·최소 플레이타임은 상수로 비활성)

### 전투·성장
- 지역별 몬스터·정예·보스, 비무·유적·일일던전·일일보스
- 공법·법술·법보·동부·연단·인연·문파
- **인과(因果)** 자원: 처치·환생으로 획득, 치명타·드랍률 보너스, 시간에 따라 자연 감쇠

### 기록·시스템
- 일지·도감·그래프
- **밸런스 실험실**: 영력 배율·소요량 배율 슬라이더로 시뮬레이션 (미리보기 전용)

## 폴더 구조

```text
.
├── index.html              앱 셸 (상단 바 · 탭 레일 · 작업공간 · 장부 · 기록창)
├── manifest.webmanifest    PWA 메타
├── sw.js                   서비스워커 (오프라인 캐시)
├── favicon.png
├── icon-192.png
├── icon-512.png
├── package.json            실행 스크립트 · 버전(1.4.1-alpha)
├── README.md
├── .gitignore
├── .nojekyll
│
├── css/                    스타일
│   ├── base.css            변수 · 타이포 · 레이아웃 · 한지 질감 · 천겁 연출
│   ├── components.css      버튼 · 패널 · 전투 피드 · 인벤토리
│   ├── title.css           타이틀 화면 · 아바타 · 장부
│   └── views.css           화면별 배치
│
├── data/
│   └── content/            게임 데이터 JSON (balance · furnace · gongfa · items · materials · pills · rarities · recipes · resources · slots · spells · yakjeon)
│
├── js/
│   ├── main.js             부트스트랩 · 게임 루프 · 액션 디스패치
│   ├── tribulation-fx.js   천겁 연출
│   ├── core/               audio · log · runtime · save · state · util · version
│   ├── data/               cave · content.generated · daeins · events · items · patches · realms · regions · story · techniques · world
│   ├── systems/            alchemy · cave · combat · daily · devtools · economy · events · fire-effect · graph · logbook · progression · story · world
│   ├── ui/                 pager · shell · tips · title-screen · views-alchemy · views-cave · views-combined · views-cultivate · views-daily · views-graph · views-growth · views-logbook · views-patches · views-share · views-system · views-world
│   └── vendor/             three.module.js · THREE-LICENSE.txt
│
├── img/                    게임 이미지
│   ├── *.webp / *.png      배경 · 보스 · 주인공 · 타이틀 · 아바타
│   ├── fabao/              법보·재료 이미지 119장
│   ├── lightning/          번개 이펙트 프레임 28장 (frame01~18 + 원본)
│   ├── monsters/           지역별 몬스터·보스 초상 156장 (r0~r38)
│   ├── npc/                NPC 초상 45장
│   ├── sect/               문파 이미지 6장
│   └── yaodonglu/          약동로 이미지 7장
│
├── dist/                   배포용 정적 파일 (index.html · css · js · img · sw.js 등)
├── docs/                   기획서·검토 문서 (참고용, 게임 실행과 무관)
├── output/                 생성물/출력 폴더
├── scripts/                build.mjs · gen-content.mjs
└── tests/                  alchemy · cave-cap · daeins · fragments · life-pill · lifespan · regressions 테스트
```

## 개발·디버그

- 밸런스 실험실(`시스템` 탭)에서 영력 배율·소요량 배율을 조정해 시뮬레이션할 수 있습니다. (실제 진행에는 영향 없음)
- 브라우저 콘솔에서 `window.__seonro`로 상태를 확인할 수 있습니다.

## 에셋·라이선스

- 폰트: 자체 호스팅
  - 제목·큰 분류: **솔뫼 김대건 Light** (`fonts/SsolmweKimDaegeon-Light.ttf`)
  - 본문·기본 문자열: **Gowun Batang** (`fonts/GowunBatang-Regular.ttf`)
  - 두 폰트 모두 무료 오픈소스 폰트입니다.
- 배경·몬스터 이미지: `img/` 폴더 참고 (프로젝트 내 에셋)
- 번개 이펙트: `img/lightning/` 프레임 시퀀스

이미지에는 글씨나 도장이 포함되지 않습니다.
