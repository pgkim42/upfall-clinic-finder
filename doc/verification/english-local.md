# 영문 페이지 로컬 검증

2026-12-10 KST에 에이전트가 `73981f8` 위 로컬 변경을 Next.js 프로덕션 모드로 빌드해 `http://localhost:3100`에서 확인했습니다. 운영 배포, GitHub CI 또는 지원자의 직접 확인 기록이 아닙니다.

| 검사 | 결과 |
|---|---|
| 린트, 타입 검사, 프로덕션 빌드 | 통과. 빌드에서 언어별 상세 10개를 정적 생성 |
| Vitest 단위 및 API | 102건 통과. 기존 검색 및 API 계약과 영문 표기, FAQ, 공유 주소를 확인 |
| Playwright 회귀 | 139건 통과, 프로젝트별 조건에 따라 9건 건너뜀, 실패 0건 |
| [GEO 원본 HTTP 보고서](english-local/geo.md) | 45건 통과. 두 언어의 주소 24개, 상세 JSON-LD 20개, 영문 FAQ와 G1-G5 근거 문장을 대조. HTML 유효성 오류 0건 |
| 시각 확인 | Chromium 390×844, 1440×900 CSS 픽셀에서 검색, 결과, 목록, 강남점 상세를 열어 캡처. 가로 잘림이나 헤더 링크 겹침 없음 |
| 모바일 조회와 필터 | 강남 3km 공유 링크의 첫 지점 제목이 390×844 화면 안에 표시됨. 진료과 메뉴의 네 옵션이 화면 안에 열렸고 `Internal medicine`을 선택한 뒤 글자가 잘리지 않음 |
| 키보드 | 한국어 첫 화면에서 Tab과 Enter만으로 영어 전환, 검색, C01 상세 진입을 확인 |

화면 증거: [390px 검색 결과](english-local/mobile-results.jpg), [진료과 메뉴 열림](english-local/mobile-specialty-open.jpg), [선택 후](english-local/mobile-specialty-selected.jpg), [1440px 상세](english-local/desktop-detail.jpg).

## 재현

저장소 루트에서 실행합니다. 브라우저 검사를 실행하기 전에 Chromium을 설치하세요.

```bash
pnpm lint
pnpm typecheck
pnpm exec vitest run tests/unit tests/api
SITE_URL=http://localhost:3100 pnpm build
SITE_URL=http://localhost:3100 pnpm start -p 3100
```

서버가 실행 중일 때 다른 터미널에서 검사합니다.

```bash
pnpm verify:geo http://localhost:3100
BASE_URL=http://localhost:3100 pnpm exec playwright test \
  english.spec.ts no-js.spec.ts share.spec.ts site-nav.spec.ts fallback.spec.ts \
  error.spec.ts map.spec.ts a11y-keyboard.spec.ts design.spec.ts responsive.spec.ts \
  search.spec.ts auto-search.spec.ts --timeout=12000
```

## 확인 범위

- 영문 오류 주소 두 곳은 원본 HTTP에서 404였습니다. 오류 안내와 영어 검색 및 목록 링크는 JavaScript 실행 후 브라우저에서 확인했습니다. 정상 상세 10개의 지점 정보와 FAQ는 JavaScript가 없는 원본 응답에 있습니다.
- 모바일은 Chromium 터치 에뮬레이션입니다. iPhone Safari나 Android 실기기의 OS 선택 메뉴는 확인하지 않았습니다.
- 영문 G1-G5는 원본 HTML 검사입니다. LLM을 새로 호출하거나 외부 구조화 데이터 검사기, 운영 배포를 검증하지 않았습니다. 이전 한국어 배포의 결과는 해당 기록에 남아 있습니다.
