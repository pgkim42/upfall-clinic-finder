# 업폴 데모클리닉 (가상) 지점 찾기

Upfall 개발자 채용 과제 제출물입니다. 공통 데이터의 가상 지점 10곳을 기준 위치에서 가까운 순으로 찾아 주고, 지점마다 고정 URL 상세 페이지를 둡니다. 거리 계산, 필터링, 입력 검증은 서버 API 가 합니다. 상세 페이지에는 GEO(초기 HTML, 메타, JSON-LD, sitemap, robots)를 적용했고, Vercel 에 HTTPS 로 배포했습니다.

| 항목 | 내용 |
|---|---|
| 접속 URL | https://upfall-clinic-finder-ebon.vercel.app |
| GitHub 저장소 | https://github.com/pgkim42/upfall-clinic-finder |
| 제출 커밋 | 제출 메일에 전체 SHA를 적습니다. 제출 직전에 `git ls-remote origin refs/heads/main`으로 원격 `main`의 SHA를 확인합니다 |
| 마지막으로 확인한 CI | `2efad4e`: [타입 검사, 린트, 단위 및 API 테스트, 빌드 통과](https://github.com/pgkim42/upfall-clinic-finder/actions/runs/48372563042) |
| 마지막으로 검증한 운영 배포 | `eb5e0e6`: [모바일과 PC 브라우저 회귀 42건, GEO 검사 45건 통과](#운영-배포-검증) |
| 영문 페이지 | [영문 검색](https://upfall-clinic-finder-ebon.vercel.app/en)에서 검색, 전체 목록, 지점 상세 10개를 이용할 수 있습니다 |

GitHub 저장소는 제출 준비 중에는 비공개로 두고 제출 시 공개합니다. 운영 사이트는 저장소 열람 권한 없이 접속할 수 있습니다. 과거 전체 커밋 이력의 비밀값 패턴 검사 결과는 [저장소 검증 기록](doc/verification/repo.md)에 있습니다. 2026-12-09에는 과제 원문과 연구용 외부 사이트 사본을 저장소 이력에서 제거했습니다.

이 사이트의 기관, 주소, 운영정보는 모두 과제용 가상 데이터입니다. 모든 페이지에 가상기관 안내를 표시하고 `noindex` 를 유지합니다. 운영 전환 방법은 아래 "GEO 적용과 noindex 운영 전환"에 있습니다.

목차: [실행](#실행), [배포](#배포), [아키텍처](#아키텍처), [기능/API 명세](#기능api-명세), [GEO 적용과 noindex 운영 전환](#geo-적용과-noindex-운영-전환), [정보 변경 방법](#정보-변경-방법), [주요 결정과 이유](#주요-결정과-이유), [평가 기준 대응표](#평가-기준-대응표), [미완료 항목과 알려진 한계](#미완료-항목과-알려진-한계), [투입 시간](#투입-시간), [문서 색인](#문서-색인)

## 실행

필요한 버전: Node.js 24 이상(`package.json` 의 `engines`), pnpm 11.1.2(`packageManager`). 로컬에서 CI 와 같은 환경을 재현하려면 Node.js 24.x 를 사용하세요. 개발에 쓴 버전은 `doc/verification/setup.md`, CI 설정은 `.github/workflows/ci.yml` 에 있습니다.

```bash
pnpm install --frozen-lockfile
pnpm dev                     # http://localhost:3000

pnpm typecheck               # next typegen && tsc --noEmit
pnpm lint
pnpm test                    # vitest: tests/unit, tests/api (S1-S6 자동 테스트 포함)
pnpm build && pnpm start     # 프로덕션 빌드 실행

pnpm test:e2e                # Playwright (mobile-390, desktop-1440). 빌드 후 3100 포트로 서버를 직접 띄움
BASE_URL=https://upfall-clinic-finder-ebon.vercel.app pnpm test:e2e   # 배포본 대상 E2E

pnpm verify:geo http://localhost:3000   # 초기 HTML, 메타, JSON-LD 대 데이터, html-validate (서버 실행 중일 때)
node scripts/verify-geo.mjs https://upfall-clinic-finder-ebon.vercel.app --out report.md   # 배포본 검증 리포트
```

배포 URL을 대상으로 검사할 때는 그 배포의 커밋을 체크아웃한 뒤 실행하세요. 현재 검증기는 한국어와 영어 URL 24개를 기대하므로, 영문 페이지가 없는 이전 운영 배포용 검증기와 결과가 다릅니다.

로컬 실행에는 `.env.local`이 필요하지 않습니다. `.env.example`을 복사해 쓴다면 예시의 `SITE_URL`은 운영 주소이므로, 로컬에서 실행할 때는 `http://localhost:3000`으로 바꾸세요. 로컬 서버 포트를 바꿨다면 `SITE_URL`과 GEO 검사에 넘기는 주소도 같은 포트로 맞추세요. E2E에 필요한 Chromium이 없다면 `pnpm exec playwright install chromium`으로 설치합니다.

## 배포

- 호스팅: Vercel (Hobby), 프로젝트 `pgkim42s-projects/upfall-clinic-finder`. GitHub 저장소 `main` 푸시가 Production 자동 배포로 이어집니다.
- 설정 파일: `vercel.json` (`framework: nextjs`, `regions: ["icn1"]`). 빌드 명령과 출력 설정은 Vercel 의 Next.js 기본값을 씁니다.
- 환경변수 예시: `.env.example`. 비밀값(API 키, 토큰)은 없습니다. Vercel 이 연결 시 만드는 `.env.local`(OIDC 토큰)은 `.gitignore` 대상이라 커밋되지 않습니다.

| 변수 | 용도 | Production 값 | 비고 |
|---|---|---|---|
| `SITE_URL` | canonical, sitemap, robots, JSON-LD 의 기준 주소 | `https://upfall-clinic-finder-ebon.vercel.app` | 비우면 `VERCEL_PROJECT_PRODUCTION_URL`, 그것도 없으면 `http://localhost:3000`. `.env.example` 에는 이 배포의 실제 배정 도메인이 들어 있으며, 다른 Vercel 프로젝트로 배포하면 그 프로젝트의 도메인으로 바꿈 |
| `SITE_INDEXABLE` | 검색엔진 노출 여부 | `false` | `true` 일 때만 noindex 메타와 `X-Robots-Tag` 가 빠짐. Preview 도 `false` |
| `NEXT_PUBLIC_MAP_TILE_URL` | 지도 타일 주소(선택) | 설정하지 않음 | 비우면 코드 기본값 OpenStreetMap 표준 타일 주소. API 키 불필요 |

아래 절차 중 재배포, 로그 확인, 롤백은 `doc/verification/deploy.md` 에 실제 수행 기록이 남아 있습니다.

1. 재배포: 변경을 `main` 에 푸시하면 자동 배포됩니다. 로컬에서 직접 올릴 때는 `vercel deploy --prod`. 배포 후 `node scripts/verify-geo.mjs <배포 URL>` 로 확인합니다.
2. 환경변수 변경: Vercel 대시보드 또는 `vercel env add <이름> production`. 값은 다음 배포부터 반영되므로 변경 뒤 재배포가 필요합니다. 첫 배포 때 `SITE_URL` 을 추정 도메인으로 넣어 sitemap 이 다른 도메인을 가리킨 일이 있었고, 실제 도메인으로 고쳐 재배포했습니다.
3. 로그 확인: `vercel logs -e production -s 10m -n 20`(또는 대시보드 Logs). API 는 한 줄 JSON 로그를 남기며 400 은 `{"route":"/api/clinics","status":400,"fields":["lat"]}` 처럼 필드 이름만 적고 좌표 원값은 남기지 않습니다.
4. 롤백: `vercel rollback <이전 배포 URL>` 로 이전 프로덕션 배포로 되돌리고, 복구는 `vercel promote <최신 배포 URL>`. 2026-12-08 20:52 KST 리허설에서 롤백 후 `/clinics/c01` 이 404(그 배포에는 상세 페이지가 없음)가 되고 promote 후 200 으로 돌아온 것을 확인했습니다. Hobby 요금제는 직전 프로덕션 배포로만 롤백할 수 있고, 롤백 뒤에는 git 푸시의 프로덕션 자동 배정이 멈추므로 `vercel promote` 로 되돌려야 합니다.
5. 익명 HTTPS 접근: `curl -I` 로 `HTTP/2 200`, `strict-transport-security`, `x-robots-tag: noindex, nofollow` 를 확인했습니다(`doc/verification/deploy.md`).

[GitHub Actions CI](.github/workflows/ci.yml)는 푸시와 PR에서 잠금 파일 기준 의존성 설치, 타입 검사, 린트, 단위 및 API 테스트, 빌드를 실행합니다. 운영 브라우저 및 GEO 검사는 CI와 별개입니다. 최신 결과는 아래에, 이전 배포 기록은 [검증 증거 색인](doc/verification/README.md)에 있습니다.

### 운영 배포 검증

2026-12-10 KST에 에이전트가 공개 운영 URL의 배포 ID `dpl_CU69ncZkYPupw6wDmiMxta28kdeQ`를 커밋 `eb5e0e6712a03983c9116bc1ea7141a88d2eb971`과 대조한 뒤 검사했습니다. 운영 `/en`은 HTTPS 200으로 응답했고 HSTS와 `X-Robots-Tag: noindex, nofollow` 헤더를 확인했습니다.

이후 `2efad4e`는 README와 AI 활용 기록만 갱신했습니다. 해당 커밋의 CI 통과와 아래 운영 검증은 별개입니다.

| 검사 | 결과 |
|---|---|
| 브라우저 회귀 | Chromium 모바일 390px과 PC 1440px에서 42건 통과, 프로젝트별 제외 6건. 검색, 상세 진입과 뒤로가기, 언어 전환, 키보드 이동을 확인했습니다. |
| 드롭다운 | 두 언어에서 라벨을 눌러 반경과 진료과 메뉴를 열었습니다. Chromium의 5개 화면 크기에서 20개 조합 모두 옵션 4개가 보였고 마지막 항목을 선택했습니다. macOS WebKit의 390×600과 1440×900에서도 라벨 클릭과 키보드 선택을 확인했습니다. |
| 영문 화면 | `한국어` 전환 링크는 44×44px이었습니다. 390px과 1440px의 강남점과 서울역점 상세에서 `Weekdays (Mon-Fri)`가 한 줄에 표시됐고 FAQ 종료 시각만 다음 줄에 남지 않았습니다. |
| 원본 HTTP | GEO 검사 45건 통과. 한국어와 영어 URL 24개가 sitemap과 일치했고 HTML 유효성 검사 오류는 0건이었습니다. |

```bash
export BASE_URL=https://upfall-clinic-finder-ebon.vercel.app
pnpm exec playwright test design.spec.ts english.spec.ts site-nav.spec.ts \
  a11y-keyboard.spec.ts --timeout=14000
pnpm verify:geo "$BASE_URL"
```

이 배포에서 iPhone과 Android 실기기, 운영 전체 E2E, 영문 LLM 검증은 실행하지 않았습니다. [영문 추가 당시 로컬 검증](doc/verification/english-local.md)과 [지원자가 직접 확인한 이전 배포](doc/verification/manual-checks.md#지원자-직접-확인)는 별도 기록입니다.

## 아키텍처

### 디렉터리

```
data/clinics.json            단일 원본(지점 10개, 기준 위치 3개, 가상기관 안내문)
data/cases.json              공통 검색, 예외, GEO 질문 사례 (과제 제공)
src/lib/clinics.ts           데이터 로드와 zod 검증(형식 오류면 빌드와 서버가 즉시 실패). 원본 JSON 을 읽는 유일한 앱 모듈
src/lib/geo.ts               Haversine 거리 (지구 반경 6,371km)
src/lib/search.ts            필터, 거리순(동률은 ID 오름차순) 정렬, 주변 지점
src/lib/search-query.ts      쿼리 파라미터 검증과 변환(서버 API 와 서버 렌더가 같이 씀)
src/lib/search-url.ts        화면용 DTO, 폼 상태와 URL 변환(공유 링크)
src/lib/en-clinic-labels.json  지점명, 지역, 진료과, 기준점의 영어 표기
src/lib/clinic-copy.ts       지점 표시와 영어 FAQ 문형, 운영 사실은 원본에서 읽음
src/lib/jsonld.ts            MedicalClinic JSON-LD 생성
src/lib/site.ts              SITE_URL, SITE_INDEXABLE, 절대 URL
src/app/api/clinics/route.ts          GET /api/clinics
src/app/api/clinics/[id]/route.ts     GET /api/clinics/{id}
src/app/(ko)/                한국어 주소 /, /clinics, /clinics/[slug]
src/app/en/                  영어 주소 /en, /en/clinics, /en/clinics/[slug]
src/app/_site-layout.tsx     공통 문서 셸과 언어별 html lang
src/app/sitemap.ts, src/app/robots.ts
src/components/pages/        두 언어의 공통 검색, 목록, 상세 화면
src/components/search/       검색 폼, 결과, 상태 안내, 링크 복사
src/components/map/          지도(선택 기능)
tests/unit, tests/api, tests/e2e      단위, API(S1-S6), Playwright
scripts/verify-geo.mjs       GEO 검증, scripts/extract-main-text.mjs 본문 추출
DESIGN.md                    디자인 시스템과 승인 기록
doc/                         결정, AI 활용, 시간 기록, 검증 증거, 리뷰 준비
```

### 데이터 흐름

```
data/clinics.json
      │  (zod 검증, 서버 시작과 빌드 때 한 번)
      ▼
src/lib/clinics.ts ──► src/lib/search-query.ts ─► src/lib/search.ts (geo.ts: Haversine)
      │                         │                          │
      │                         ▼                          ▼
      │                 GET /api/clinics ◄──────── / (첫 화면 서버 렌더도 같은 함수 호출)
      │                 GET /api/clinics/{id}
      ├──► /clinics/[slug]  (SSG, 빌드 때 10개 생성) ──► src/lib/jsonld.ts ─► <script type="application/ld+json">
      ├──► /clinics         (전체 지점 목록)
      └──► sitemap.xml, robots.txt (updatedAt 이 lastmod)
```

좌표, 진료과, 시간표, 주차 여부와 갱신일은 두 언어 화면, API, 상세 HTML, JSON-LD, sitemap이 모두 `data/clinics.json`에서 읽습니다. 영문 표기만 별도로 관리합니다. 운영시간을 수정한 예는 [변경 검증 기록](doc/verification/change-rehearsal.md)에 있습니다.

### 렌더링 방식

| 경로 | 방식 | 근거 |
|---|---|---|
| `/`, `/en` | 동적 SSR. 공유 URL을 열면 서버가 결과 목록을 초기 HTML에 그림 | `src/components/pages/ClinicSearchPage.tsx`, `tests/e2e/share.spec.ts`, `tests/e2e/english.spec.ts` |
| `/clinics`, `/en/clinics` | 정적 생성 | `src/components/pages/ClinicDirectoryPage.tsx` |
| `/clinics/[slug]`, `/en/clinics/[slug]` | 언어별로 10개 정적 생성. 없는 slug는 404 | `src/components/pages/ClinicDetailPage.tsx` |
| `/api/clinics`, `/api/clinics/{id}` | 동적(`force-dynamic`), `Cache-Control: no-store` | `src/app/api/clinics/route.ts` |
| `/sitemap.xml`, `/robots.txt` | Next 메타데이터 라우트 | `src/app/sitemap.ts`, `src/app/robots.ts` |

## 기능/API 명세

### 기능 명세: 필수 기능

- 기준 위치: 현재 위치(브라우저 Geolocation) 또는 제공된 기준 위치 3곳(강남, 서울역, 홍대) 중 선택.
- 조건: 반경 1, 3, 5, 10km, 진료과(내과, 피부과, 치과), 토요일 운영. 모두 AND 로 결합. 반경 안쪽은 `거리 <= 반경`(경계 포함).
- 정렬: 반올림 전 거리 오름차순, 같은 거리면 지점 ID 오름차순. 화면은 소수 둘째 자리까지 표시.
- 검색 방식(혼합형): 첫 검색은 검색 버튼으로 한다. 결과를 한 번 본 뒤에는 기준점, 반경, 진료과, 토요일 조건을 바꾸면 입력이 400ms 멈춘 뒤 자동으로 다시 조회한다(방향키로 기준점을 지나가는 동안에는 요청하지 않음). 현재 위치는 위치 권한을 묻기 때문에 항상 검색 버튼으로만 조회한다. 자동 조회는 포커스를 옮기지 않고 결과 개수를 상태 문장으로 알린다.
- 위치 거절: 거절 안내와 함께 기준 위치 3곳으로 바로 검색하는 버튼을 보여 주고 포커스를 첫 기준점으로 보냄. 반경과 진료과 조건은 유지.
- 상태: 처음(안내), 위치 확인 중, 로딩, 결과, 결과 없음(반경 넓히기와 조건 풀기 버튼), 위치 거절, 잘못된 입력(한국어는 API 문구, 영어는 오류 필드에 맞는 안내), 오류(다시 시도 버튼).
- 상세(`/clinics/c01` 등 고정 URL): 주소, 진료과, 평일과 토요일 운영시간, 주차, 안내 FAQ 3개, 가까운 다른 지점, 내부 링크. JavaScript 없이 받은 HTML 에 모두 있음.
- 접근성과 반응형: 390px, 1440px(320px 리플로는 첫 화면과 상세 페이지에서 확인), 폼 라벨, 키보드만으로 검색부터 상세 진입, 검색 폼과 결과의 44px 이상 터치 대상(지도 확대, 축소 버튼도 44px).
- 모든 페이지에 가상기관 안내와 noindex.

### 기능 명세: 선택 기능

| 기능 | 상태 | 근거 |
|---|---|---|
| 검색 조건 URL 공유 | 구현 | 검색하면 주소창이 `/?preset=gangnam&radiusKm=3` 처럼 바뀌고, 그 주소를 열면 서버가 같은 결과를 그림. 현재 위치 검색은 `origin=current` 만 남기고 좌표는 URL 에 넣지 않음. `tests/e2e/share.spec.ts`, `doc/verification/search-ssr.md` |
| 지도(결과 지도, 상세 지도) | 구현. 보조 수단이며 목록이 1차 정보원 | OpenStreetMap 표준 타일을 사용하며 화면에 출처를 표시합니다. 타일 로드에 실패해도 목록과 상세는 그대로입니다. `tests/e2e/map.spec.ts`, [지도 검증 기록](doc/verification/map.md) |
| 영문 페이지 | 운영 배포 및 검증 | 헤더의 `English` 또는 `한국어` 링크로 전환하면 적용한 기준점 검색 조건과 상세 지점이 유지됩니다. 현재 위치 검색은 좌표 없이 조건만 복원하므로 다시 검색해야 합니다. [운영 배포 검증](#운영-배포-검증) |

### API 명세

기준 URL: `https://upfall-clinic-finder-ebon.vercel.app`. 응답은 `application/json; charset=utf-8`, `Cache-Control: no-store`.

#### `GET /api/clinics`

서버가 거리 계산, 필터링, 입력 검증을 모두 수행합니다. 기준 위치는 `preset` 과 (`lat`, `lng`) 중 하나만 지정해야 합니다.

| 파라미터 | 타입 | 허용값 | 기본값 |
|---|---|---|---|
| `preset` | 문자열 | `gangnam`, `seoul-station`, `hongdae` | 없음. `preset` 또는 `lat`+`lng` 중 하나 필수 |
| `lat` | 숫자 문자열 | -90 이상 90 이하(`-?\d+(\.\d+)?` 형식) | 없음. `lng` 와 함께 지정 |
| `lng` | 숫자 문자열 | -180 이상 180 이하 | 없음. `lat` 와 함께 지정 |
| `radiusKm` | 정수 문자열 | `1`, `3`, `5`, `10` | 없음(필수). 화면 폼의 초기값만 3 |
| `specialty` | 문자열 | `내과`, `피부과`, `치과`. 비우면 전체 | 전체 |
| `saturday` | 문자열 | `true`, `false`. `true` 면 토요일 운영 지점만. 빈 값(`saturday=`)은 400 (`specialty=` 빈 값은 전체로 처리하는 것과 다름) | 파라미터가 없으면 `false` |

같은 파라미터를 두 번 보내면 400 입니다.

200 응답 예시(`preset=gangnam&radiusKm=3&specialty=내과&saturday=true`, 결과 두 건 중 첫 건만 표시):

```json
{
  "origin": { "type": "preset", "id": "gangnam", "label": "강남 기준점", "latitude": 37.4979, "longitude": 127.0276 },
  "filters": { "radiusKm": 3, "specialty": "내과", "saturdayOnly": true },
  "count": 2,
  "results": [
    {
      "id": "C01", "slug": "c01", "name": "업폴 데모클리닉 강남점 (가상)", "specialty": "내과",
      "address": { "display": "서울특별시 강남구 강남 가상지점 C01 (실제 주소 아님)", "district": "강남구", "city": "서울특별시" },
      "latitude": 37.4979, "longitude": 127.0276, "distanceKm": 0,
      "openingHours": { "weekdays": { "opens": "09:00", "closes": "18:00" }, "saturday": { "opens": "09:00", "closes": "13:00" }, "sunday": null },
      "saturdayOpen": true, "parking": true, "url": "/clinics/c01"
    }
  ]
}
```

`distanceKm` 는 반올림하지 않은 값이고 화면에서만 소수 둘째 자리로 표시합니다. 결과가 없으면 `count: 0`, `results: []` 와 200 입니다.

#### `GET /api/clinics/{id}`

지점 ID(`C01`-`C10`, 대문자)로 전체 레코드를 반환합니다: `{ "clinic": { ... FAQ 3개 포함 }, "url": "/clinics/c01" }`.

식별자 구분: 상세 API 는 데이터의 `id`(`/api/clinics/C01`), 화면 상세 경로는 `slug`(`/clinics/c01`)를 씁니다. API 에 slug 를 넣으면(`/api/clinics/c01`) 404 입니다.

#### 오류

본문은 항상 `{ "error": { "code", "message" } }` 형태이고 스택, 파일 경로, 내부 값은 담지 않습니다.

| 상태 | `code` | 조건 |
|---|---|---|
| 400 | `INVALID_QUERY` | 범위 밖 좌표, 허용되지 않은 `radiusKm`, `specialty`, `saturday` 값, 기준 위치 누락 또는 중복 지정, 같은 파라미터 반복. `error.issues` 에 `{ field, message }` 목록 |
| 404 | `NOT_FOUND` | `/api/clinics/{id}` 에서 없는 ID |
| 500 | `INTERNAL_ERROR` | 처리되지 않은 예외. 본문은 고정 문구이고 상세는 서버 로그에만 남김 |

#### 예제 요청과 프로덕션 실행 결과

2026-12-08 에 아래 요청을 프로덕션(`https://upfall-clinic-finder-ebon.vercel.app`)에 그대로 실행해 관찰한 상태 코드입니다.

```bash
P=https://upfall-clinic-finder-ebon.vercel.app

# S1 강남 3km 전체 -> 200, 결과 C01, C02, C07, C06, C03
curl -s "$P/api/clinics?preset=gangnam&radiusKm=3"

# S2 강남 3km 내과 + 토요일 -> 200, 결과 C01, C03
curl -s "$P/api/clinics?preset=gangnam&radiusKm=3&specialty=%EB%82%B4%EA%B3%BC&saturday=true"

# 좌표 검색(현재 위치와 같은 방식) -> 200, origin.type 이 coordinates, 결과 C01, C02, C07, C06, C03
curl -s "$P/api/clinics?lat=37.4979&lng=127.0276&radiusKm=3"

# S3 서울역 1km 피부과 -> 200, count 0
curl -s "$P/api/clinics?preset=seoul-station&radiusKm=1&specialty=%ED%94%BC%EB%B6%80%EA%B3%BC"

# S5 잘못된 입력 -> 400 INVALID_QUERY (두 요청 모두)
curl -s "$P/api/clinics?lat=91&lng=127&radiusKm=3"
curl -s "$P/api/clinics?preset=gangnam&radiusKm=-1"

# 지점 상세 -> 200
curl -s "$P/api/clinics/C01"

# S6 없는 지점 -> 404 NOT_FOUND
curl -s "$P/api/clinics/C99"
```

| 요청 | 관찰한 상태 코드 |
|---|---|
| S1 `preset=gangnam&radiusKm=3` | 200 |
| S2 `preset=gangnam&radiusKm=3&specialty=내과&saturday=true` | 200 |
| 좌표 `lat=37.4979&lng=127.0276&radiusKm=3` | 200 |
| S3 `preset=seoul-station&radiusKm=1&specialty=피부과` | 200 (count 0) |
| S5 `lat=91&lng=127&radiusKm=3` | 400 |
| S5 `preset=gangnam&radiusKm=-1` | 400 |
| `/api/clinics/C01` | 200 |
| S6 `/api/clinics/C99` | 404 |

## GEO 적용과 noindex 운영 전환

### 적용 내역

- 초기 HTML: 지점 상세를 SSG 로 만들어 JavaScript 없이도 주소, 진료과, 운영시간, 주차, FAQ 3개가 HTTP 응답에 있음(`doc/verification/detail-html.md`, `tests/e2e/no-js.spec.ts`).
- 메타: 페이지별 고유한 `title`과 `description`, 자기 주소를 가리키는 `canonical`, 두 언어의 대응 페이지를 연결하는 `hreflang`. [운영 24개 URL 확인](#운영-배포-검증).
- 내부 링크: 상세에서 목록, 검색, 가까운 다른 지점으로, 목록에서 각 상세로.
- 발견 경로: `sitemap.xml`은 한국어와 영어 각각 검색, 목록, 상세 10개를 포함합니다. `lastmod`는 원본 `updatedAt`에서 읽습니다. `robots.txt`가 `Allow: /`와 sitemap 주소를 제공합니다.
- JSON-LD: 상세마다 `MedicalClinic` 하나. 이름, 주소, 좌표, 시간, URL 이 화면과 같은 데이터에서 나오며 `scripts/verify-geo.mjs` 가 데이터와 화면 대조를 자동 확인. schema.org 에 대응 값이 없는 내과는 `medicalSpecialty` 를 생략하고 설명 문구에만 적음.
- 검증: [운영 GEO 검사](#운영-배포-검증)는 두 언어의 HTML과 구조화 데이터를 대조했습니다. [외부 스키마 검사](doc/verification/schema-validator.md)와 [본문만 준 LLM 확인](doc/verification/llm-body-check.md)은 이전 한국어 배포 기준입니다. 영어는 G1-G5의 근거 문장을 초기 HTML에서 확인했습니다.
- 가상기관 데모: 모든 페이지에 `<meta name="robots" content="noindex, nofollow">` 와 `X-Robots-Tag: noindex, nofollow`. `robots.txt` 는 크롤을 막지 않습니다. 크롤러가 noindex 를 읽으려면 접근할 수 있어야 하기 때문입니다.

### 운영 전환 절차 (실제 의료기관으로 쓸 때)

1. `data/clinics.json`의 가상 데이터를 검증된 실제 정보로 교체하고 `updatedAt`을 갱신합니다. 두 언어의 가상기관 안내와 지점 표기도 바꿉니다.
2. `pnpm test` 와 `pnpm build` 로 확인합니다(기존 테스트에는 10개 지점 전제가 있어 지점 수가 바뀌면 함께 고칩니다).
3. Vercel Production 환경변수 `SITE_URL` 을 실제 운영 도메인으로, `SITE_INDEXABLE` 을 `true` 로 바꾸고 재배포합니다. 이 변수 하나로 noindex 메타와 `X-Robots-Tag` 가 함께 빠집니다(로컬에서 `curl -sI` 로 헤더 없음, 메타 `index, follow` 확인: `doc/verification/shell-checks.md`).
4. `node scripts/verify-geo.mjs <운영 URL>`을 다시 실행합니다. 이 검사는 데모의 noindex를 기대하므로, 실제 운영에서는 메타와 응답 헤더 검사 기대값을 바꿉니다.
5. Google Search Console 에 사이트를 등록하고 sitemap 을 제출합니다. 실제 색인과 순위는 이 과제에서 평가하지 않으며 이 문서도 보장하지 않습니다.

## 정보 변경 방법

작은 정보 변경은 원본 데이터 한 곳을 고치면 됩니다. 아래 절차는 2026-12-08 에 C01 평일 종료 시각을 18:00 에서 18:30 으로 바꿔 보며 확인한 것입니다(`doc/verification/change-rehearsal.md`, 프로덕션에는 배포하지 않음).

1. `data/clinics.json` 의 해당 지점 필드를 수정하고 `updatedAt` 을 바꿉니다. 같은 값이 FAQ 답변 문구에 있으면 함께 고칩니다(데이터에 문장으로 들어 있음). 새 글자(예: 새 주소의 한글)가 들어가면 `pnpm test` 의 글꼴 검사가 실패하므로 `node scripts/fonts/build-font-subset.mjs` 로 본문 글꼴 서브셋을 다시 만듭니다(네트워크와 `uvx` 필요). 다시 만들지 않아도 화면은 깨지지 않고 그 글자만 시스템 글꼴로 보입니다.
2. 지점명, 지역명, 진료과처럼 영어 표기가 필요한 값도 바뀌면 `src/lib/en-clinic-labels.json`을 확인합니다. 영문 FAQ의 운영시간과 주차 답변은 원본 필드를 읽으므로 따로 수정하지 않습니다. `pnpm test` 후 `pnpm build && pnpm start`를 실행합니다. `/api/clinics/C01`, `/clinics/c01`, `/en/clinics/c01`, `/sitemap.xml`에서 값과 `lastmod`를 확인합니다.
3. 커밋 후 `git push`. Vercel 이 프로덕션에 자동 배포합니다.
4. `node scripts/verify-geo.mjs https://upfall-clinic-finder-ebon.vercel.app` 로 화면과 JSON-LD 일치를 다시 확인합니다.
5. 문제가 있으면 `vercel rollback`(위 "배포" 절차).

## 주요 결정과 이유

전체 목록과 근거는 `doc/decisions.md` 에 있습니다.

| 결정 | 이유 | 버린 대안 |
|---|---|---|
| Next.js 16 App Router + TypeScript | SSG 상세, Route Handler API, sitemap/robots, 메타를 한 앱에서 처리 | Astro, SvelteKit |
| 호스팅 Vercel | 어댑터 없이 배포, HTTPS, 로그, 롤백 기본 제공 | Cloudflare Workers + @opennextjs/cloudflare (어댑터 변환 단계, 환경변수 이중 설정) |
| 데이터는 `data/clinics.json` 하나를 import (DB 없음) | 쓰기 기능이 없고 단일 원본이라 리뷰 변경이 한 파일로 끝남 | SQLite, 관리형 DB |
| 검색과 정렬을 순수 함수 `rankClinics` 로 분리 | 동률(ID 오름차순) 규칙을 가짜 데이터로 테스트 | `searchClinics` 안에 내장 |
| 반경 경계 `distance <= radius` | "반경 안쪽"으로 해석하고, 경계 근처 유일 사례(서울역 기준 C10 5.0392km)는 어느 해석이든 제외 | `<` |
| 모든 페이지 noindex 메타와 `X-Robots-Tag`, `robots.txt` 는 Allow | 크롤러가 noindex 를 읽으려면 크롤을 허용해야 함 | `robots.txt` Disallow |
| JSON-LD `medicalSpecialty` 는 피부과 Dermatology, 치과 Dentistry, 내과는 생략 | schema.org `MedicalSpecialty` 열거에 내과에 대응하는 값이 없음 | 임의 값 사용 |
| 공유 URL 에 현재 위치 좌표를 넣지 않음(`origin=current`만) | 위치 개인정보가 링크로 퍼지는 것을 방지 | 좌표 포함 |
| 디자인 확정 단계를 구현 앞에 두고 렌더한 시안을 지원자가 승인: Perplexity 구조 + NerdWallet 비교 목록 | 1차 시안이 사내 관리 도구처럼 보여 병원 검색 사이트의 신뢰감이 없었음 | 구현하면서 디자인 결정, IBM Carbon 계열 1차 시안 |
| 초기 제출본 이후 화면 정리: 결과를 흰 패널 하나 안의 행 목록으로, 거리는 16px 한 줄로, 상태 아이콘과 민트 히어로 면 제거, 검색 뒤 히어로 축소 | 검토에서 템플릿 같다는 의견이 나왔고, 연구(`doc/super-research/01a254fd-aa80-7524-be8c-807a38a00556/SYNTHESIS.md`)에서 원인을 기본값의 묶음으로 짚었음. 390px 에서 공유 링크로 열면 첫 화면에 결과가 하나도 안 보이던 문제도 함께 고침(`DESIGN.md` G11-G14) | 새 색 체계로 다시 디자인, 목록과 지도 나란히 배치 |
| 본문 글꼴은 Pretendard 를 이 사이트 글자로만 줄인 서브셋(Upfall Sans, 약 77 KB, `next/font/local`)으로 직접 제공 | 시스템 글꼴만 쓰면 OS 마다 모양이 다르고 기본값 인상이 강하다. 사이트 글자만 남기면 CDN 동적 서브셋(279 KiB)이나 전체 파일(2 MB)보다 훨씬 작다. OFL 예약 이름 때문에 글꼴 이름을 바꿨다 | 시스템 글꼴만 쓰기(처음 결정), KS X 1001 한글 2,350자 서브셋(426 KB), CDN 동적 서브셋 |
| 지도는 필수 검증이 끝난 뒤에만 착수(2026-12-08 21:08 KST 판정, 조건 충족) | 과제 문서가 "선택 기능 가점 없음, 필수 완성도 우선"이라고 함 | 필수로 포함, 제외로 닫기 |
| 초기 제출본에서는 영문 페이지 제외 | 필수 검증 우선. 이후 두 언어가 화면과 검색 API를 공유하도록 구현 | 초기에 두 언어를 따로 구현 |
| 마감을 12/10(목) 16:00 KST 로 해석 | 메일(16:00)과 assignment.md(18:00) 중 이른 쪽 | 18:00 |

## 평가 기준 대응표

판정은 근거를 실제로 확인한 범위만 적었습니다. "근거 위치"의 경로는 저장소 기준이고, 배포 URL 은 `https://upfall-clinic-finder-ebon.vercel.app` 입니다. 평가 기준은 과제 문서의 표를 그대로 옮겼습니다(과제 문서는 저장소에 넣지 않음).

| 항목 | 세부항목 | 근거 위치(파일 경로, 배포 URL, 테스트 이름) | 확인 방법(명령 또는 절차) |
|---|---|---|---|
| 기능 정확성 | 거리·정렬 | 충족: `src/lib/geo.ts`, `src/lib/search.ts`. `tests/api/clinics.test.ts` "S1-S4: 결과 ID 순서와 거리가 cases.json과 일치한다", `tests/e2e/search.spec.ts` "S1-S4: 실제 검색 폼으로 cases.json 기대 결과와 거리가 나온다". 기록 `doc/verification/api-tests.txt`, `doc/verification/e2e-prod.txt` | `pnpm test`, 배포 확인은 위 API 예제의 S1 (`/api/clinics?preset=gangnam&radiusKm=3`) |
| 기능 정확성 | 필터 조합 | 충족: `src/lib/search.ts` `rankClinics`(진료과, 토요일, 반경 AND). S2(내과+토요일), S3(피부과 결과 없음), S4(치과)가 `tests/api/clinics.test.ts` 와 `tests/e2e/search.spec.ts` 에서 통과 | `pnpm test`, S2 curl 예제(200, C01과 C03) |
| 기능 정확성 | 상세·FAQ | 충족: `src/components/pages/ClinicDetailPage.tsx`, `src/components/FaqList.tsx`. 한국어 `tests/e2e/no-js.spec.ts`, 영어 [로컬 원본 검사](doc/verification/english-local/geo.md) | `curl -s https://upfall-clinic-finder-ebon.vercel.app/clinics/c01` 본문에서 주소, 운영시간, 주차, FAQ 질문 3개 확인 |
| 기능 정확성 | 예외 처리 | 충족: S5(400), S6(404)는 `tests/api/clinics.test.ts`. 위치 거절, API 오류 후 재시도, 로딩, 결과 없음은 [지원자 직접 확인](doc/verification/manual-checks.md#지원자-직접-확인) 및 `tests/e2e/fallback.spec.ts`, `tests/e2e/error.spec.ts`, `tests/e2e/search.spec.ts` 참조 | S5, S6 curl 예제(400, 404). 브라우저 재현은 수동 기록의 조작 순서 참조 |
| 프런트 디자인 | 반응형 | 충족: `tests/e2e/responsive.spec.ts`(390, 1440 가로 스크롤 없음, 320px 리플로 home 과 상세), 스크린샷 `doc/verification/screenshots/`. 짧은 화면에서의 필터 선택은 [운영 모바일 회귀 검증](doc/verification/manual-checks.md#운영-배포-모바일-회귀-검증) 참조 | `pnpm test:e2e` 또는 운영 회귀 검증에 적힌 명령 |
| 프런트 디자인 | 정보 위계와 일관성 | 현행 토큰과 상태는 `DESIGN.md` 참조. 이전 승인 시안은 `doc/design/screenshots/`, 이전 비교와 대비 기록은 `doc/verification/design-parity.md`와 `doc/verification/computed-contrast.txt` 참조. | `node scripts/design-tokens/contrast.mjs src/app/globals.css scripts/design-tokens/pairs.json` |
| 프런트 디자인 | 키보드·라벨 | 충족(자동 검사 범위 한정): `tests/e2e/a11y-keyboard.spec.ts` "폼 컨트롤이 접근 가능한 이름으로 찾아진다", "키보드만으로 서울역 5km 검색 후 첫 상세 링크까지 이동한다", `tests/e2e/design.spec.ts` 포커스 윤곽선과 44px 검사. 한계는 `doc/verification/wcag.md` 의 UNVERIFIED 항목(폼 밖 포커스 윤곽선, 글자 간격 등)이며 스크린 리더 확인은 하지 않음 | `pnpm test:e2e`, `doc/verification/wcag.md` 표 |
| 백엔드·데이터 | 서버 처리·입력 검증 | 충족: `src/lib/search-query.ts`(zod, 범위, 열거, 중복, 조합 검증), `src/app/api/clinics/route.ts`, `src/lib/api-response.ts`(500 도 고정 문구). 로그에 좌표 원값 없음(`tests/api/clinics.test.ts` "S5: 400 로그에는 원본 좌표 값이 남지 않는다") | S5 curl 예제(400), `pnpm test` |
| 백엔드·데이터 | 데이터 일관성·구조 | 충족: `data/clinics.json` 단일 원본, `src/lib/clinics.ts` 스키마 검증. 원본 JSON 을 읽는 앱 코드는 `src/lib/clinics.ts` 하나이고, 진료과와 기준 위치 ID 도 하드코딩 없이 데이터에서 온다(스키마의 브랜드 타입). API, 화면, JSON-LD, sitemap 이 같은 원본 사용. 변경 리허설 `doc/verification/change-rehearsal.md` (한 파일 수정으로 네 곳이 함께 바뀜). JSON-LD 대 데이터 대조 `doc/verification/geo-prod.md` 검사 18-22 | `grep -rn "data/clinics.json" src` (import 는 clinics.ts 한 곳), `node scripts/verify-geo.mjs https://upfall-clinic-finder-ebon.vercel.app` |
| 인프라·배포 | HTTPS 서비스 | 충족: https://upfall-clinic-finder-ebon.vercel.app (200, HSTS 헤더). `doc/verification/deploy.md`, 배포본 E2E `doc/verification/e2e-prod.txt`(96 통과, 4 건너뜀, 배포 커밋 [이전 SHA 생략]) | `curl -sI https://upfall-clinic-finder-ebon.vercel.app/` |
| 인프라·배포 | 배포 재현 | 충족: `vercel.json`, `.env.example`, `package.json` 스크립트, `.github/workflows/ci.yml`, 이 README 의 "배포" 절. 첫 배포와 git 자동 배포 이력은 `doc/verification/deploy.md` | README "실행"과 "배포"를 순서대로 따라 하기 |
| 인프라·배포 | 비밀값·로그·복구 | 충족: 비밀값 없음(`.env.example` 은 변수명과 예시, 추적 파일 비밀값 패턴 검사 0건: `doc/verification/repo.md`). 로그 확인과 롤백, promote 실행 기록 `doc/verification/deploy.md` | `vercel logs -e production -s 10m -n 20`, `vercel rollback`, `vercel promote` |
| GEO·검증 | 초기 HTML | 충족: `src/components/pages/ClinicDetailPage.tsx`(SSG), `tests/e2e/no-js.spec.ts`, `doc/verification/detail-html.md`, `doc/verification/geo-prod.md` 검사 24-26 | `curl -s https://upfall-clinic-finder-ebon.vercel.app/clinics/c02` 에서 "토요일은 운영하지 않습니다" 확인 |
| GEO·검증 | JSON-LD | 충족: `src/lib/jsonld.ts`, `tests/unit/jsonld.test.ts`, `scripts/verify-geo.mjs`(이름, 주소, 좌표, 시간, URL 대조), Schema Markup Validator 10페이지 오류 0 경고 0 `doc/verification/schema-validator.md`([이전 SHA 생략] 기준. 이후 배포 재검사는 검사기 차단으로 못 했고 JSON-LD 무변경 근거 포함) | `node scripts/verify-geo.mjs <URL>`, `doc/verification/schema-validator.md` |
| GEO·검증 | 메타·발견 경로 | 충족: `src/app/_site-layout.tsx`, `src/app/sitemap.ts`, `src/app/robots.ts`. [한국어와 영어 운영 URL 24개 대조](#운영-배포-검증) | `pnpm verify:geo <검증할 버전을 실행한 URL>` |
| GEO·검증 | 근거 검증 | 충족: G1-G5 답과 근거 URL `doc/verification/geo-answers.md`, 본문만 준 LLM 확인 `doc/verification/llm-body-check.md`(질문 5개를 3회씩 물어 15회 중 15회 기대 사실 일치와 인용 본문 포함, 회차마다 모델 `anthropic/claude-opus-5-5` 기록) | `node scripts/extract-main-text.mjs <상세 URL>` 로 본문 추출 후 질문 재현 |
| AI 활용·인수 | 단계별 활용 | [AI 활용 기록](AI_WORKFLOW.md#2-단계별-활용)의 단계별 표에 AI가 맡은 일과 지원자의 결정 및 직접 확인을 구분함 | 문서 열람 |
| AI 활용·인수 | 수정 근거 | [검토 후 수정한 사례](AI_WORKFLOW.md#4-검토-후-수정한-사례): Vercel 주소 오판, 모바일 필터와 뒤로가기 수정 | 사례에 연결한 배포 기록과 회귀 테스트 대조 |
| AI 활용·인수 | 재사용 지침 | [재사용 가능한 작업 지침](AI_WORKFLOW.md#5-재사용-가능한-작업-지침) | 문서 열람 |
| AI 활용·인수 | 리뷰·변경 | [AI의 로컬 변경 검증](doc/verification/change-rehearsal.md)에서 운영시간 변경이 API, 화면, JSON-LD, sitemap에 반영되는지 확인함. 지원자의 20분 리뷰 수행 기록은 아님 | "아키텍처"와 "정보 변경 방법" 참조 |

## 미완료 항목과 알려진 한계

- 최신 [운영 배포](#운영-배포-검증)의 모바일은 Chromium 터치 에뮬레이션과 좁은 macOS WebKit 창에서 확인했습니다. iPhone 및 Android 실기기로 확인한 결과는 아닙니다. 영문 오류 주소는 HTTP 404를 반환하며, 오류 안내는 JavaScript가 실행된 브라우저에서 확인했습니다.
- 지도: 구현했지만 보조 기능입니다. 지도 타일은 외부 서버(OpenStreetMap)에 의존하므로 타일이 막히면 지도 배경이 비고, 이 경우에도 목록과 상세 텍스트는 정상입니다. 증거는 `doc/verification/map.md`(스크린샷 4장 포함)에 있습니다.
- 수동 확인 범위: [지원자 직접 확인](doc/verification/manual-checks.md#지원자-직접-확인)에 검색과 상세, 위치 거절, 로딩, 오류 후 재시도, 결과 없음의 관찰 결과를 남겼습니다. 화면 폭 390px와 1440px 기록은 별도의 에이전트 Chromium 확인에 해당합니다.
- 접근성: 자동 검사로 잡지 못한 항목(폼 밖 포커스 윤곽선, 글자 간격, 일부 링크 크기, 상태 메시지 live region 속성)은 `doc/verification/wcag.md` 에 UNVERIFIED 로 남겼습니다. 스크린 리더로 읽어 본 적은 없습니다.
- LLM 본문 확인: 본문 기반 답변 확인이며 검색엔진 색인과 AI 노출은 확인 대상이 아닙니다(`doc/verification/llm-body-check.md`, 모델 `anthropic/claude-opus-5-5`).
- 스키마 검사기 결과는 [이전 SHA 생략] 배포 기준입니다. 이후 배포의 재검사는 검사기가 Google 자동화 확인(302)으로 막아 하지 못했고, JSON-LD 무변경 근거를 `doc/verification/schema-validator.md` 에 적었습니다.
- Google Rich Results Test 는 noindex 데모라 실행하지 않았고, schema.org 어휘 검사만 했습니다.
- 내과 지점은 JSON-LD `medicalSpecialty` 가 없습니다(schema.org 에 대응 값이 없어 의도적으로 생략).
- Hobby 요금제 롤백 제약(직전 프로덕션 배포로만 이동, 롤백 뒤 `vercel promote` 필요)을 그대로 안고 있습니다.
- 운영 전체 E2E 기록(`doc/verification/e2e-prod.txt`)은 이전 배포 기준입니다. `37ab9ef`의 [이전 모바일 회귀 검증](doc/verification/manual-checks.md#운영-배포-모바일-회귀-검증)은 에이전트가 Chromium 에뮬레이션과 시스템 WebKit에서 수행했습니다. 지원자는 이후 본인 휴대폰으로 확인했다고 보고했으나, 기종과 브라우저 버전은 기록하지 않았습니다.

## 투입 시간

**총 투입 시간은 약 9시간 45분입니다.** 작업 중 기록한 6시간 26분과 세션 기록으로 추정한 후속 작업 약 3시간 17분을 더해 5분 단위로 반올림했습니다.

작업 중 기록한 시간은 12월 8일 18:26부터 12월 9일 00:52까지의 경과 시간입니다. 겹치는 구간은 한 번만 셌고, 휴식은 따로 빼지 않았습니다. 초기 제출본 준비까지는 4시간 27분입니다. 계획 구간의 시작과 종료는 지원자가 확인했습니다.

| 구간 | 시작 (KST) | 종료 (KST) | 경과 | 내용 |
|---|---|---|---|---|
| 계획 | 2026-12-08 18:26 | 2026-12-08 19:20 | 54분 | 과제 분석, 결정 수집, 계획서 작성, 독립 검토 r1-r5 |
| 실행 1구간 | 2026-12-08 19:20 | 2026-12-08 20:52 | 1시간 32분 | T1-T6, T10, T14 (디자인 반려 2회와 토큰 연구 반영 포함) |
| 실행 2구간 | 2026-12-08 20:52 | 2026-12-08 21:15 | 23분 | T8, T9, T11, T12 (배포, 로그와 롤백 리허설, E2E, GEO, 스키마, LLM 확인, 수동 확인, 변경 리허설) |
| 실행 3구간 | 2026-12-08 21:08 | 2026-12-08 21:43 | 35분 (실행 2구간과 7분 겹침) | T7 지도, 최종 검토(F1-F4)와 수정, T13 제출 문서 |
| 초기 제출본 준비 | 2026-12-08 21:43 | 2026-12-08 22:53 | 1시간 10분 | AI 활용 기록 작성, 커밋 이력 정리, 초기 제출본 준비 (`882096b`) |
| 초기 제출본 보완 | 2026-12-08 22:53 | 2026-12-09 00:52 | 1시간 59분 | 반경 토큰과 데이터 로더 정리, LLM 본문 확인, 로딩 상태 확인, 문서 정리, 변경 리허설 (`05deef4`까지 반영) |

### 세션 기록으로 추정한 후속 작업

검색과 화면 개선, 모바일 오류 수정, 영문 페이지 추가, 운영 재검증과 제출 문서 정리에 든 시간을 추정했습니다. 12월 9일 00:52 이후부터 12월 10일 03:20 KST까지, 실제 조사나 변경 또는 검증을 수행한 요청 65건의 요청 시각부터 결과 보고까지를 합산했습니다.

요청 사이의 공백, 확인할 수 있는 승인 대기, 시작과 종료가 남지 않은 세션 밖 작업은 제외했습니다. AI 실행과 빌드 및 배포 대기는 포함하므로, 지원자가 직접 작업한 시간만을 뜻하지는 않습니다. 누가 무엇을 확인했는지는 [AI 활용 기록](AI_WORKFLOW.md#검증-결과의-범위)에 구분했습니다.

## 문서 색인

- [검증 증거 색인과 요약 표](doc/verification/README.md)
- [AI 활용 기록](AI_WORKFLOW.md)
- 결정 기록: `doc/decisions.md`
- 디자인 시스템: `DESIGN.md`
