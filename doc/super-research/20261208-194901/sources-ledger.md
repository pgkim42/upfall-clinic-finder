# Sources ledger

접근일은 모두 2026-12-08 KST. 원본 바이트는 `source-snapshots/S<n>/raw` 에 고정했다. 수집 경로: 워커가 `read` 도구(리더 텍스트) 또는 curl, GitHub API 로 받은 내용을 `raw/` 에 원문 그대로 저장했다.

[S1] https://www.krds.go.kr/html/site/style/style_02.html | KRDS 색상 | 신뢰도 높음(정부 1차 문서) | 앵커: 매직넘버 50 - 명도 대비 4.5:1
[S2] https://www.krds.go.kr/html/site/style/style_03.html | KRDS 타이포그래피 | 높음 | 앵커: 17px을 기본 크기로 사용한다
[S3] https://www.krds.go.kr/html/site/style/style_05.html | KRDS 레이아웃과 간격 | 높음 | 앵커: 8-point grid system
[S4] https://www.krds.go.kr/html/site/style/style_04.html | KRDS 형태(래디어스) 절 발췌 | 높음 | 앵커: 컨테이너 높이 X 비율 1/8
[S5] https://raw.githubusercontent.com/KRDS-uiux/krds-uiux/main/resources/css/component/component.css | KRDS component.css 발췌(input, select, chip, badge) | 높음(1차 코드) | 앵커: --krds-input--padding-x
[S6] https://raw.githubusercontent.com/KRDS-uiux/krds-uiux/main/resources/css/common/common.css | KRDS common.css 발췌 | 높음 | 앵커: --krds-box-shadow-outline
[S7] https://designsystem.digital.gov/design-tokens/color/overview/ | USWDS Using color | 높음(미국 정부 1차 문서) | 앵커: A magic number of 50+
[S8] https://service-manual.nhs.uk/design-system/styles/colour | NHS 서비스 매뉴얼 색 | 높음(의료 공공 1차 문서) | 앵커: recommends dark text on a light, but not white, background
[S9] https://service-manual.nhs.uk/design-system/styles/typography | NHS 타이포그래피와 nhsuk-frontend 스케일 | 높음 | 앵커: 19px on large screens and 16px on small screens
[S10] https://raw.githubusercontent.com/nhsuk/nhsuk-frontend/main/packages/nhsuk-frontend/src/nhsuk/components/card/_settings.scss | NHS 카드 설정 SCSS | 높음(1차 코드) | 앵커: $nhsuk-card-border-width
[S11] https://getdesign.md/perplexity/design-md | Perplexity DESIGN.md (getdesign.md 제3자 분석) | 보통(제3자 분석, 핵심 색은 S13 으로 교차 확인) | 앵커: Graphite {colors.primary} is the only filled action color
[S12] https://getdesign.md/nerdwallet/design-md | NerdWallet DESIGN.md (getdesign.md 제3자 분석) | 보통(핵심 색은 S14 로 교차 확인) | 앵커: Don't add drop shadows to cards
[S13] https://pplx-next-static-public.perplexity.ai/_spa/assets/style__v2-BgT2kdGk.css | Perplexity 공식 CSS 에서 찾은 줄 | 높음(1차 CSS, curl HTTP 200) | 앵커: --shiva-light-600:#016a71
[S14] https://www.nerdwallet.com/ | NerdWallet 홈페이지 인라인 CSS 에서 찾은 줄 | 높음(1차 CSS, curl HTTP 200) | 앵커: --color-green-default:#008254
[S15] https://upfall.co.kr/icon.svg | 업폴 공식 로고 SVG 와 head 링크 | 높음(1차) | 앵커: fill="#1A1B1C"
[S16] https://upfall.co.kr/ | 업폴 공식 사이트 HTML 과 CSS 조사 결과 | 높음(1차 CSS, 워커 추출 출력) | 앵커: --color-primary-600:#3762f2
[S17] https://www.w3.org/TR/2024/REC-WCAG22-20241212/ | WCAG 2.2 W3C 권고안 | 높음(표준) | 앵커: Success Criterion 2.4.13 Focus Appearance
[S18] https://a11ykr.github.io/kwcag22 | KWCAG 2.2 (KS X OT0003:2022) HTML 사본 | 보통 이상(원문 미러, 원본 PDF 미확인) | 앵커: 4.5 대 1 이상
[S19] https://www.designtokens.org/tr/2025.10/format/ | Design Tokens Format Module 2025.10 | 높음(커뮤니티 그룹 최종 보고서) | 앵커: $value is the only required property
[S20] https://github.com/orioncactus/pretendard | Pretendard README 발췌 | 높음(1차) | 앵커: SIL 오픈 폰트 라이선스
[S21] https://api.github.com/repos/orioncactus/pretendard/contents/packages/pretendard/dist/web/variable | Pretendard woff2 크기(GitHub API) | 높음 | 앵커: PretendardVariable.woff2 2057688
[S22] https://nextjs.org/docs/app/api-reference/components/font | Next.js Font Module API | 높음(1차) | 앵커: The default is `true`
[S23] https://web.dev/articles/font-best-practices | web.dev 글꼴 모범 사례 | 높음 | 앵커: The fastest font to deliver is a font that isn't requested
[S24] https://www.w3.org/TR/css-fonts-4/ | CSS Fonts Module Level 4 굵기 매칭 절 | 높음(W3C WD) | 앵커: If the desired weight is greater than 500
[S25] https://learn.microsoft.com/en-us/typography/font-list/malgun-gothic | Microsoft Learn 맑은 고딕 | 높음(1차) | 앵커: Semilight
[S26] https://developer.mozilla.org/en-US/docs/Web/CSS/word-break | MDN word-break | 높음 | 앵커: keep-all
[S30] </Users/pgkim/projects/upfall_candidate_assignment/doc/super-research/20261208-194901/verify-work/contrast.out> | 실행 결과: tools/contrast.mjs tokens.css tools/pairs.json (Node v24.22.3) | 로컬 계산 | 앵커: 조합 39개, 미달 0개
[S31] </Users/pgkim/projects/upfall_candidate_assignment/doc/super-research/20261208-194901/verify-work/magic-number.out> | 실행 결과: tools/magic-number-check.mjs tokens.css | 로컬 계산 | 앵커: 규칙 위반 0건
[S32] </Users/pgkim/projects/upfall_candidate_assignment/doc/super-research/20261208-194901/verify-work/font-subset-cost.out> | 실행 결과: tools/font-subset-cost.mjs 와 pyftsubset (fonttools 4.69.1) | 로컬 실측 | 앵커: 필요한 조각: 11개
[S33] </Users/pgkim/projects/upfall_candidate_assignment/doc/super-research/20261208-194901/verify-work/render-specimen.out> | 실행 결과: tools/render-specimen.mjs (Playwright Chromium) | 로컬 실측 | 앵커: 가로 넘침 또는 오류가 있는 화면: 0개
[S34] </Users/pgkim/projects/upfall_candidate_assignment/doc/super-research/20261208-194901/verify-work/grade-palette.out> | 실행 결과: tools/grade-palette.mjs | 로컬 계산 | 앵커: 등급 판정 60 (공식 값 그대로)
[S35] </Users/pgkim/projects/upfall_candidate_assignment/doc/decisions.md> | 저장소 결정 기록 | 1차(저장소) | 앵커: Perplexity(검색 화면 구조
[S36] </Users/pgkim/projects/upfall_candidate_assignment/assignment/assignment.md> | 과제 요구사항 | 1차(과제) | 앵커: 모바일 390px와 데스크톱 1440px
[S37] </Users/pgkim/projects/upfall_candidate_assignment/doc/super-research/20261208-194901/local-sources/run-stats.txt> | 실행 통계: 저널 파일을 명령으로 센 값 | 로컬 계산 | 앵커: 연구 축 6개
[S38] </Users/pgkim/projects/upfall_candidate_assignment/doc/super-research/20261208-194901/tokens.css> | 이 연구의 토큰 제안 파일(머리 주석의 등급 규칙) | 로컬 설계 기록(ASSUMED 와 DERIVED 의 근거) | 앵커: 글자는 60 이상
[S39] </Users/pgkim/projects/upfall_candidate_assignment/doc/super-research/20261208-194901/verify-work/magic-number.out> | 실행 결과 2판: tools/magic-number-check.mjs tokens.css (결과 줄 사이 빈 줄, 값은 S31 과 같음. S31 은 이 판으로 대체됨) | 로컬 계산 | 앵커: 규칙 위반 0건
