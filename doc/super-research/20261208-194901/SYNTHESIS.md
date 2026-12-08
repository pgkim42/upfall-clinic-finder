# 업폴 데모클리닉 디자인 토큰 연구

연구 실행 요약: “연구 축 6개” [S37]

- “수집 웨이브 2회” [S37]
- “수집 워커 8명” [S37]
- “곁가지 조사 2회” [S37]
- “출처 33개 (웹 도메인 17개, 로컬 실행 결과와 저장소 파일 7개)” [S37]
- “실행 검증 기록 3건” [S37]
- “토론 5라운드” [S37]
- “보고서 작성 시점까지 경과 19분” [S37]

산출물: 토큰 값은 [tokens.css](tokens.css), 적용 견본은 [token-specimen.html](token-specimen.html), 렌더 화면은 [renders/](renders/) 폴더에 있다. 이 연구는 루트 DESIGN.md 와 doc/design 을 고치지 않았다.

## 결론

- 색은 밝기 등급 하나로 관리한다. USWDS 는 두 색의 등급 차이를 매직넘버라 부르고 “A magic number of 50+” 이면 AA 대비라고 정한다 [S7].
- 한국 정부 디자인 시스템도 같은 규칙을 쓴다: “매직넘버 50 - 명도 대비 4.5:1” [S1].
- 그래서 제안 파일의 색 규칙은 한 줄이다: “글자는 60 이상, 면은 10 이하, 컨트롤 테두리와 아이콘은 50 이상만 쓴다.” [S38]
- 이 팔레트의 모든 원시 색 쌍으로 이 규칙을 반증해 본 결과: “규칙 위반 0건” [S39]
- 강조색은 지원자 결정대로 청록이다. Perplexity 공식 CSS 에서 청록이 실제 토큰으로 확인된다: “--shiva-light-600:#016a71” [S13].
- 깊이는 그림자 대신 얇은 선과 민트 면으로 만든다. NerdWallet 분석의 원칙: “Don't add drop shadows to cards” [S12].
- 기본 글꼴은 시스템 한글 글꼴로 두고 Pretendard 는 선택 사항으로 둔다. 비용을 실측했고 근거는 아래 글꼴 절에 있다.
- 제안 토큰은 실행 검증을 통과했다: “조합 39개, 미달 0개” [S30].

## 토큰 제안

### 색: 등급 팔레트

원시 색은 회색, 청록, 빨강, 파랑, 초록 다섯 가족이다. 청록의 두 단계는 Perplexity 공식 값을 그대로 쓰고, 나머지는 같은 색상(hue)을 유지한 채 USWDS 휘도 구간에 맞춰 생성했다(tools/grade-palette.mjs).

- 공식 값 그대로 쓴 청록: “--teal-60: #016a71; /* 휘도 0.115, 등급 판정 60 (공식 값 그대로) */” [S34]
- 등급별 휘도 구간은 USWDS 의 등급별 최소, 최대 휘도 표를 그대로 썼다 [S7].

컴포넌트는 원시 색이 아니라 아래 역할 토큰만 쓴다. 값은 실행 출력에서 그대로 옮겼다.

| 역할 | 토큰과 값 |
|---|---|
| 본문, 제목 | “--color-text = var(--gray-90) -> #061f29” [S30] |
| 보조 글자 | “--color-text-secondary = var(--gray-70) -> #3a474d” [S30] |
| 약한 글자(도움말, 기준점에서) | “--color-text-muted = var(--gray-60) -> #546066” [S30] |
| 페이지 바탕 | “--color-bg-page = var(--white) -> #ffffff” [S30] |
| 보조 면(푸터, 표 머리 칸) | “--color-bg-subtle = var(--gray-5) -> #f3f7f8” [S30] |
| 민트 면(검색 영역, 선택 강조) | “--color-bg-accent = var(--teal-5) -> #e8f9fb” [S30] |
| 진료과 태그 면 | “--color-bg-tag = var(--teal-10) -> #d3eaec” [S30] |
| 컨트롤 테두리(비텍스트 대비 대상) | “--color-border-control = var(--gray-50) -> #6f777a” [S30] |
| 장식 선(카드 테두리, 구분선) | “--color-border-subtle = var(--gray-20) -> #c8ccce” [S30] |
| 주 버튼, 링크, 선택 표시 | “--color-action = var(--teal-60) -> #016a71” [S30] |
| 버튼과 링크 호버 | “--color-action-hover = var(--teal-70) -> #054d52” [S30] |
| 포커스 링 | “--color-focus = var(--teal-80) -> #01363a” [S30] |
| 오류 글자 | “--color-error-text = var(--red-60) -> #b62303” [S30] |
| 안내 글자 | “--color-info-text = var(--blue-60) -> #0661a4” [S30] |
| 성공 글자 | “--color-success-text = var(--green-60) -> #1d6c30” [S30] |

의미색 규칙:

- 빨강은 오류에만 쓴다. 휴무와 주차 불가에는 전용 색 토큰이 없고 글자로 표시한다. KRDS 의 시스템 색 원칙이 같다: “색상만으로 정보를 전달하기보다 아이콘이나 텍스트를 함께 사용하여 시각적 혼동을 최소화한다.” [S1]
- 국내 접근성 지침도 대비 기준을 같은 값으로 둔다: “텍스트 콘텐츠와 배경 간의 명도 대비는 4.5 대 1 이상이어야 한다.” [S18]
- 안내(결과 없음, 위치 권한 거절, 가상기관 안내)는 파랑, 오류는 빨강, 방금 한 동작의 결과(링크 복사됨)는 초록이다. 행동 색(청록)과 안내 색(파랑)이 서로 다른 가족이라 섞이지 않는다.

### 글꼴과 글자 크기

- 글꼴 토큰: “--font-sans = system-ui, -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR", sans-serif” [S30]
- 굵기는 두 개다: “--weight-regular = 400” [S30]
- 굵게: “--weight-bold = 700” [S30]
- 근거 하나, KRDS 도 두 굵기를 쓴다: “regular(400)와 bold(700) 두 가지 두께(font-weight)를 사용한다” [S2]
- 근거 둘, 중간 굵기는 시스템 글꼴에서 구분되지 않는다. CSS Fonts 명세의 매칭 규칙: “If the desired weight is greater than 500, weights greater than or equal to the desired weight are checked in ascending order” [S24]
- 맑은 고딕은 Semilight, Regular, Bold 세 굵기뿐이라 중간 굵기가 없다. Microsoft 문서: “The Semilight weight was added to the Malgun Gothic font family” [S25]

글자 크기는 모바일 값을 기본으로 두고 데스크톱에서 제목과 본문만 키운다. KRDS 도 제목만 PC 와 모바일 크기를 따로 두고, 페이지 제목 제안값은 KRDS heading xlarge 의 PC, 모바일 값과 같다: “xlarge | 40 | 28 | 700” [S2]

| 역할 | 모바일 기본값 |
|---|---|
| 페이지 제목 | “--text-h1 = 1.75rem” [S30] |
| 구역 제목 | “--text-h2 = 1.375rem” [S30] |
| 카드 제목(지점명) | “--text-h3 = 1.1875rem” [S30] |
| 거리 숫자 | “--text-metric = 1.5rem” [S30] |
| 본문 | “--text-body = 1rem” [S30] |
| 보조(태그, 도움말) | “--text-small = 0.9375rem” [S30] |

| 데스크톱 재정의 | 값 |
|---|---|
| 페이지 제목 | “--text-h1 = 2.5rem” [S30] |
| 구역 제목 | “--text-h2 = 1.5rem” [S30] |
| 본문 | “--text-body = 1.0625rem” [S30] |

- 모바일 본문 크기는 NHS 를 따른다: “The default paragraph font size is 19px on large screens and 16px on small screens.” [S9]
- 데스크톱 본문은 KRDS 기본값에 맞춘다: “17px을 기본 크기로 사용한다” [S2]
- 줄 간격: 본문은 “--leading-body = 1.6” [S30]
- 제목 줄 간격: “--leading-heading = 1.35” [S30]
- KRDS 기준: “최소 150% 이상으로 설정하여” [S2]. 본문은 이 기준을 넘는다. 제목은 한두 줄짜리라 더 좁게 두었고, 이것은 KRDS 와 다른 판단(ASSUMED)이다.
- 한글 줄바꿈은 word-break keep-all 로 단어 중간에서 끊지 않는다. MDN 정의: “Word breaks should not be used for Chinese/Japanese/Korean (CJK) text.” [S26]

Pretendard 를 쓸지에 대한 실측(이 저장소의 데이터와 src 코드 글자 기준):

- 동적 서브셋: “필요한 조각: 11개” [S32]
- 그 조각들의 크기: “필요한 조각 바이트 합: 286092 bytes (279.4 KiB)” [S32]
- 단일 가변 파일: “PretendardVariable.woff2 200 2057688 bytes” [S32]
- 쓰는 글자만 남긴 맞춤 서브셋: “custom-subset.woff2 121104 bytes” [S32]
- Next.js 의 next/font 는 preload 기본값이 켜져 있다: “A boolean value that specifies whether the font should be preloaded or not. The default is true.” [S22]
- web.dev 의 반론: “The fastest font to deliver is a font that isn't requested in the first place.” [S23]
- 라이선스는 SIL 오픈 폰트 라이선스라 자체 호스팅에 문제가 없다: “글꼴 단독 판매를 제외한 모든 상업적 행위 및 수정, 재배포가 가능합니다.” [S20]

결정: 기본은 시스템 글꼴(전송 비용 없음). 화면 인상을 더 다듬고 싶으면 Pretendard 동적 서브셋 CSS 를 불러오고 글꼴 토큰 맨 앞에 Pretendard Variable 을 더한다. 맞춤 서브셋은 가장 작지만, 리뷰 중 지점 이름 같은 데이터를 바꾸면 새 글자가 서브셋에 없어 대체 글꼴로 섞일 수 있어 권하지 않는다(서브셋 원리에서 나온 추론, 실행 확인 안 함).

### 반경

- KRDS 원칙: “컨테이너 높이 X 비율 1/8 (0.125) = radius” [S4]
- KRDS 의 버튼, 입력 줄: “Medium 40*40 / 48*48 / 56*56 / 64*64 6px Button Text input Textarea Select Carousel-Number Step indicator Pagination” [S4]
- Perplexity 분석의 반경 원칙: “Pills for modes, tabs and chips; 8px or 12px corners for buttons and cards.” [S11]
- 제안, 컨트롤: “--radius-control = 0.5rem” [S30]
- 제안, 카드: “--radius-card = 0.75rem” [S30]
- 제안, 알약 칩(기준 위치, 반경, 진료과, 토요일): “--radius-pill = 999px” [S30]
- 제안, 진료과 태그: “--radius-tag = 0.25rem” [S30]

알약 칩은 KRDS 표준형 범위를 벗어난다. 지원자가 고른 레퍼런스(알약 필터)를 따른 선택이고, 반경을 KRDS 쪽으로 되돌리려면 이 토큰 하나만 바꾸면 된다.

### 크기, 간격, 컨테이너

- 주 검색 버튼: “--size-search = 3.5rem” [S30]
- 일반 컨트롤: “--size-control = 3rem” [S30]
- 칩: “--size-chip = 2.5rem” [S30]
- WCAG 의 최소 대상 크기는 이보다 훨씬 작다: “at least 24 by 24 CSS pixels” [S17]
- 콘텐츠 최대 폭: “--container-max = 75rem” [S30]
- KRDS 근거: “최대 1200px의 콘텐츠 영역을 사용해 가독성을 높인다.” [S3]
- 간격 토큰 이름의 숫자는 가장 작은 간격 단위의 배수다. 가장 작은 단위: “--space-1 = 0.25rem” [S30]
- KRDS 근거: “모든 간격은 8-point grid system을 기준으로” [S3]

### 깊이

그림자 토큰을 두지 않는다. 카드는 흰 면, 장식 선 테두리, 카드 반경으로만 구분한다.

- NHS 카드도 1px 선을 쓴다: “$nhsuk-card-border-width: 1px;” [S10]
- NerdWallet 분석은 민트 면을 높이 대신 쓴다: “it is the system's substitute for elevation.” [S12]
- NerdWallet 공식 CSS 의 민트: “--color-green-extra-light:#effcf8” [S14]

### 포커스와 모션

- 포커스 링: “--focus-ring = 3px solid var(--color-focus)” [S30]
- 링과 요소 사이 간격: “--focus-offset = 2px” [S30]
- 포커스 외형(Focus Appearance) 기준은 AA 가 아니라 AAA 다: “How to Meet Focus Appearance (Level AAA)” [S17]. 그래도 위 링은 그 기준의 두께 조건을 넘도록 잡았다.
- 모션은 색 전환 하나: “--duration-fast = 150ms” [S30]
- prefers-reduced-motion 에서는 꺼진다: “--duration-fast = 0ms” [S30]

### 토큰 파일 형식

CSS 사용자 정의 속성 하나로 둔다. KRDS 도 토큰을 CSS 사용자 정의 속성으로 배포한다 [S6]. DTCG 형식(JSON)은 CSS 로 바꾸는 변환 단계가 따로 필요하다는 점에서 이 과제에는 이득이 작다고 판단했다(추론).

- DTCG 의 핵심 규칙: “$value is the only required property” [S19]
- 이 과제에는 토큰 변환 빌드가 없으므로, 리뷰 중 작은 변경은 tokens.css 의 한 줄 수정으로 끝나야 한다는 조건을 우선했다.

## 검증 결과

- 대비 계산(tools/contrast.mjs): “조합 39개, 미달 0개” [S30]
- 가장 낮은 글자 조합: “약한 글자 / 비활성 면: --color-text-muted #546066 on --color-bg-disabled #e3e7e8 = 5.20:1 (기준 4.5:1 통과)” [S30]
- 가장 낮은 비텍스트 조합: “컨트롤 테두리 / 민트 면 (비텍스트): --color-border-control #6f777a on --color-bg-accent #e8f9fb = 4.22:1 (기준 3:1 통과)” [S30]
- 매직넘버 반증(글자 대비 기준이 걸리는 쌍): “등급 차 50 이상 쌍 83개, 최소 대비 4.54:1” [S39]
- 매직넘버 반증(비텍스트 대비 기준이 걸리는 쌍): “등급 차 40 이상 50 미만 쌍 34개, 최소 대비 3.62:1” [S39]
- 견본 렌더(Playwright, 모바일과 데스크톱): “가로 넘침 또는 오류가 있는 화면: 0개” [S33]
- 견본 렌더는 첫 렌더에서 견본 CSS 문제 셋(결과 영역 좌우 여백 소실, 모바일 필터 그룹 간격 없음, 데스크톱 검색 버튼 전체 폭)을 화면을 직접 보고 찾았고, 고친 뒤 다시 확인했다. 토큰 값 문제는 아니었다. 기록은 verify-render.md 에 있다.
- 과제 조건 대응: “모바일 390px와 데스크톱 1440px에 대응하고” [S36]

## 반론과 대안

- 흑연 버튼안. Perplexity 분석은 채움 버튼을 흑연 하나로 본다: 흑연 색이 “is the only filled action color; secondary actions are tonal grey or hairline outlines.” [S11]
- 공식 CSS 에도 흑연이 있다: “--odin-light-2000:#252525” [S13]
- 판단: 지원자 결정이 청록 포인트라 청록 버튼을 유지했다. 흑연안으로 바꾸려면 행동 색 역할 토큰 세 개만 회색 가족의 짙은 단계로 바꾼다.
- 업폴 파랑안. 업폴 사이트 CSS 의 주색: “--color-primary-600:#3762f2” [S16]
- 그러나 업폴 로고 자체는 짙은 타일이다: “fill="#1A1B1C"” [S15]. 또 파랑을 행동 색으로 쓰면 안내 알림의 파랑과 섞인다. 그래서 채택하지 않았다.
- 연한 페이지 바탕안. NHS 는 흰 바탕을 피한다: “recommends dark text on a light, but not white, background” [S8]
- 판단: 첫 시안의 연회색 바탕과 흰 카드 반복이 관리 도구처럼 보였다는 지원자 판단(doc/decisions.md) 때문에 흰 바탕을 기본으로 두었다. 바꾸려면 페이지 바탕 역할 토큰을 보조 면 값으로 바꾸면 되고, 그 면 위 글자 조합도 이미 통과했다.
- 웹폰트안. 위 글꼴 절의 실측과 web.dev 반론을 근거로 기본값에서 뺐다.

## 갭, 미해결, 반박된 주장

- 미해결: 청록이 파랑보다 의료 신뢰감에 낫다는 주장은 근거를 찾지 않았다. 결론에 쓰지 않았고, 청록을 고른 이유는 지원자 결정과 레퍼런스 정합성뿐이다.
- 부분 지지: Perplexity 와 NerdWallet 의 사용 원칙(흑연 버튼, 그림자 금지)은 외부 분석 사이트(getdesign.md)의 추정이다. 색 값은 공식 CSS 로 확인했지만 사용 원칙은 공식 문서로 확인하지 못했다.
- 확인 못 한 것: KWCAG 원본 PDF(미러와 국가 기관 기법 문서로 대신함), NHS 지점 찾기 결과 화면(클라이언트 렌더라 정적으로 읽히지 않음), 업폴 apple-icon.png 색, Apple SD Gothic Neo 에 대한 Apple 자체 문서.
- 견본 한정: 렌더 검증은 token-specimen.html 견본에 대한 것이다. 실제 Next.js 화면은 구현 뒤 같은 방법(두 폭 렌더, 가로 넘침 단언, 키보드 포커스)으로 다시 확인해야 한다.
- 글꼴 비용의 범위: 실측은 현재 데이터와 src 코드, 그리고 DESIGN.md 전체를 상한으로 쓴 값이다. 브라우저가 실제로 받는 조각 수는 측정하지 않았다.

## 출처 순위

- 가장 높음, 표준과 정부 시스템 원문: WCAG [S17], KRDS 색 [S1], KRDS 타이포 [S2], KRDS 레이아웃 [S3], KRDS 형태 [S4], USWDS [S7], NHS [S8]
- 높음, 제품사가 직접 배포한 코드: Perplexity CSS [S13], NerdWallet CSS [S14], 업폴 [S15]
- 실행 결과: 대비 [S30], 반증 [S39], 글꼴 비용 [S32], 렌더 [S33]
- 보통, 외부 분석: getdesign.md [S11], [S12]. 값은 제품사 코드로 교차 확인했고 원칙은 부분 지지로만 썼다.

## 수집 경과와 수렴 이유

- 첫 웨이브: 다섯 축을 병렬 수집(KRDS, NHS와 USWDS, 지원자 레퍼런스, 기준과 형식, 한글 글꼴), 저장소 축은 직접 읽었다.
- 사용자 추가 정보(제출 방식, 리뷰 중 작은 변경)로 범위를 좁혔다. 결정을 바꾸지 않는 단서(아이콘 크기, NHS 결과 화면, Apple 자체 문서, KWCAG 원본, DTCG 해석기)는 이유를 적고 닫았다(expansion-log.md).
- 둘째 웨이브: 업폴 브랜드와 글꼴, 레퍼런스 공식 값 검증, KRDS와 NHS 컴포넌트 값과 글꼴 반론. 곁가지 두 개(글꼴 실측, 등급 팔레트 반증)는 실행으로 닫았다.
- 수렴 판단: 답을 바꿀 수 있는 단서는 모두 조사하거나 이유를 적고 닫았고, 지지된 주장은 토론 기록(debate-log.md)의 공격을 거쳤다. 남은 단서는 위 갭 절에 있다. 웨이브를 두 번만 돌았으므로 전수 포화 조사라고 주장하지 않는다.

## DESIGN.md 에 옮길 때

- tokens.css 를 globals.css 의 토큰 블록으로 그대로 옮기고, 컴포넌트 CSS 는 역할 토큰만 쓰게 한다.
- 새 색이 필요하면 tools/grade-palette.mjs 로 등급 휘도에 맞춰 만들고, tools/contrast.mjs 와 tools/magic-number-check.mjs 를 다시 돌린다.
- 리뷰 중 작은 변경 예: 강조색 교체는 청록 가족 값 교체, 반경 성격 교체는 반경 토큰 한 줄, 글꼴 교체는 글꼴 토큰 한 줄이다.
