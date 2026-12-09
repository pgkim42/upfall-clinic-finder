# 업폴 데모클리닉 (가상) 지점 찾기

Upfall 개발자 채용 과제 제출물입니다. 공통 데이터의 가상 지점 10곳을 기준 위치에서 가까운 순으로 찾아 주고, 지점마다 고정 URL 상세 페이지를 둡니다. 거리 계산, 필터링, 입력 검증은 서버 API 가 합니다. 상세 페이지에는 GEO(초기 HTML, 메타, JSON-LD, sitemap, robots)를 적용했고, Vercel 에 HTTPS 로 배포했습니다.

| 항목 | 내용 |
|---|---|
| 접속 URL | https://upfall-clinic-finder-ebon.vercel.app |
| 저장소(공개) | https://github.com/pgkim42/upfall-clinic-finder |
| 제출 커밋 | 이 README 를 담은 `main` 의 마지막 커밋. 커밋은 자기 SHA 를 담을 수 없어 SHA 는 제출 메일에 적습니다. `git log -1 --format=%H origin/main` 으로 확인합니다 |
| 배포본 검증 기준 | 커밋 [이전 SHA 생략] 의 프로덕션 배포. 앱 코드는 [이전 SHA 생략] 에서 마지막으로 바뀌었고, 그 뒤 커밋은 문서만 바꿉니다. 이전 검증 기록과 제출 뒤 바뀐 내용은 `doc/verification/README.md` 에 있습니다 |

저장소는 작업 중에는 지원자 선택으로 비공개였고 제출하면서 공개로 바꿨습니다. 공개 전에 전체 커밋 이력에서 비밀값을 검사했고 0건이었습니다. 2026-12-09 에는 과제 원문과 연구용 외부 사이트 사본을 저장소 이력에서 지웠고, 이 때문에 모든 커밋 SHA 가 바뀌었습니다. 문서의 SHA 는 새 값으로 고쳤고, 옛 SHA 와의 대응은 `이력 정리 기록` 에 있습니다.

이 사이트의 기관, 주소, 운영정보는 모두 과제용 가상 데이터입니다. 모든 페이지에 가상기관 안내를 표시하고 `noindex` 를 유지합니다. 운영 전환 방법은 아래 "GEO 적용과 noindex 운영 전환"에 있습니다.

목차: [실행](#실행), [배포](#배포), [아키텍처](#아키텍처), [기능/API 명세](#기능api-명세), [GEO 적용과 noindex 운영 전환](#geo-적용과-noindex-운영-전환), [정보 변경 방법](#정보-변경-방법), [주요 결정과 이유](#주요-결정과-이유), [평가 기준 대응표](#평가-기준-대응표), [미완료 항목과 알려진 한계](#미완료-항목과-알려진-한계), [투입 시간](#투입-시간), [문서 색인](#문서-색인)

## 실행

필요한 버전: Node.js 20.9 이상(`package.json` 의 `engines`; 개발과 CI 는 Node 24), pnpm 11.1.2(`packageManager`). 개발에 쓴 버전은 `doc/verification/setup.md`, CI 설정은 `.github/workflows/ci.yml` 에 있습니다.

```bash
pnpm install                 # 의존성 설치
cp .env.example .env.local   # 선택. 비워 두면 SITE_URL 은 http://localhost:3000, noindex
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

E2E 를 처음 돌릴 때 브라우저가 없으면 `pnpm exec playwright install chromium` 이 필요할 수 있습니다. 이 저장소 기록에는 해당 설치 실행이 남아 있지 않습니다.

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

CI(`.github/workflows/ci.yml`)는 푸시마다 `pnpm install --frozen-lockfile`, `typecheck`, `lint`, `test`, `build` 를 실행합니다.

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
src/lib/jsonld.ts            MedicalClinic JSON-LD 생성
src/lib/site.ts              SITE_URL, SITE_INDEXABLE, 절대 URL
src/app/api/clinics/route.ts          GET /api/clinics
src/app/api/clinics/[id]/route.ts     GET /api/clinics/{id}
src/app/page.tsx             검색 화면(동적 SSR)
src/app/clinics/page.tsx     전체 지점 목록
src/app/clinics/[slug]/page.tsx       지점 상세(SSG), 메타, JSON-LD, 내부 링크
src/app/sitemap.ts, src/app/robots.ts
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

화면, API, 상세 HTML, JSON-LD, sitemap 이 모두 `data/clinics.json` 한 파일에서 나옵니다. 지점 정보를 고치면 코드 변경 없이 모두 함께 바뀝니다(`doc/verification/change-rehearsal.md`).

### 렌더링 방식

| 경로 | 방식 | 근거 |
|---|---|---|
| `/` | 동적 SSR(`force-dynamic`). 공유 URL 로 열면 서버가 결과 목록을 HTML 에 그림 | `src/app/page.tsx`, `tests/e2e/share.spec.ts` |
| `/clinics` | 정적(빌드 때 생성) | `src/app/clinics/page.tsx` |
| `/clinics/[slug]` | SSG(`generateStaticParams`, `dynamicParams = false`). 없는 slug 는 404 | `src/app/clinics/[slug]/page.tsx` |
| `/api/clinics`, `/api/clinics/{id}` | 동적(`force-dynamic`), `Cache-Control: no-store` | `src/app/api/clinics/route.ts` |
| `/sitemap.xml`, `/robots.txt` | Next 메타데이터 라우트 | `src/app/sitemap.ts`, `src/app/robots.ts` |

## 기능/API 명세

### 기능 명세: 필수 기능

- 기준 위치: 현재 위치(브라우저 Geolocation) 또는 제공된 기준 위치 3곳(강남, 서울역, 홍대) 중 선택.
- 조건: 반경 1, 3, 5, 10km, 진료과(내과, 피부과, 치과), 토요일 운영. 모두 AND 로 결합. 반경 안쪽은 `거리 <= 반경`(경계 포함).
- 정렬: 반올림 전 거리 오름차순, 같은 거리면 지점 ID 오름차순. 화면은 소수 둘째 자리까지 표시.
- 검색 방식(혼합형): 첫 검색은 검색 버튼으로 한다. 결과를 한 번 본 뒤에는 기준점, 반경, 진료과, 토요일 조건을 바꾸면 입력이 400ms 멈춘 뒤 자동으로 다시 조회한다(방향키로 기준점을 지나가는 동안에는 요청하지 않음). 현재 위치는 위치 권한을 묻기 때문에 항상 검색 버튼으로만 조회한다. 자동 조회는 포커스를 옮기지 않고 결과 개수를 상태 문장으로 알린다.
- 위치 거절: 거절 안내와 함께 기준 위치 3곳으로 바로 검색하는 버튼을 보여 주고 포커스를 첫 기준점으로 보냄. 반경과 진료과 조건은 유지.
- 상태: 처음(안내), 위치 확인 중, 로딩, 결과, 결과 없음(반경 넓히기와 조건 풀기 버튼), 위치 거절, 잘못된 입력(서버가 준 이슈 문구 표시), 오류(다시 시도 버튼).
- 상세(`/clinics/c01` 등 고정 URL): 주소, 진료과, 평일과 토요일 운영시간, 주차, 안내 FAQ 3개, 가까운 다른 지점, 내부 링크. JavaScript 없이 받은 HTML 에 모두 있음.
- 접근성과 반응형: 390px, 1440px(320px 리플로는 첫 화면과 상세 페이지에서 확인), 폼 라벨, 키보드만으로 검색부터 상세 진입, 검색 폼과 결과의 44px 이상 터치 대상(지도 확대, 축소 버튼도 44px).
- 모든 페이지에 가상기관 안내와 noindex.

### 기능 명세: 선택 기능

| 기능 | 상태 | 근거 |
|---|---|---|
| 검색 조건 URL 공유 | 구현 | 검색하면 주소창이 `/?preset=gangnam&radiusKm=3` 처럼 바뀌고, 그 주소를 열면 서버가 같은 결과를 그림. 현재 위치 검색은 `origin=current` 만 남기고 좌표는 URL 에 넣지 않음. `tests/e2e/share.spec.ts`, `doc/verification/search-ssr.md` |
| 지도(결과 지도, 상세 지도) | 구현. 보조 수단이며 목록이 1차 정보원 | `src/components/map/ClinicMap.tsx`, `src/components/map/ClinicMapLazy.tsx`, `tests/e2e/map.spec.ts`, 증거 `doc/verification/map.md`. leaflet 1.9.4, react-leaflet 5.0.0, OpenStreetMap 표준 타일(API 키 없음), 화면 안에 OpenStreetMap 출처 표기, 타일 로드가 실패해도 영향은 지도 영역에만 있고 목록과 상세 텍스트는 그대로(타일을 막은 E2E). 최신 프로덕션 배포(커밋 [이전 SHA 생략])에서 배포본 E2E 96 통과, GEO 검증 31/31 PASS(`doc/verification/e2e-prod.txt`, `doc/verification/geo-prod.md`). 착수 판정은 `doc/decisions.md` 의 T7 행 |
| 영문 페이지 | 미구현 | 아래 "미완료 항목" |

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
- 메타: 페이지마다 고유한 `title`, `description`, `canonical`(12개 페이지 모두 고유, `doc/verification/geo-prod.md`).
- 내부 링크: 상세에서 목록, 검색, 가까운 다른 지점으로, 목록에서 각 상세로.
- 발견 경로: `sitemap.xml`(메인, 목록, 상세 10개 = 12개 URL, `lastmod` 는 데이터의 `updatedAt`), `robots.txt`(`Allow: /` 와 Sitemap 줄).
- JSON-LD: 상세마다 `MedicalClinic` 하나. 이름, 주소, 좌표, 시간, URL 이 화면과 같은 데이터에서 나오며 `scripts/verify-geo.mjs` 가 데이터와 화면 대조를 자동 확인. schema.org 에 대응 값이 없는 내과는 `medicalSpecialty` 를 생략하고 설명 문구에만 적음.
- 검증: 공통 사례 S1-S6 자동 테스트, html-validate, Schema Markup Validator 10페이지 오류 0 경고 0, G1-G5 답과 근거 URL, 페이지 본문만 준 LLM 확인. 모두 `doc/verification/README.md` 에서 찾을 수 있음.
- 가상기관 데모: 모든 페이지에 `<meta name="robots" content="noindex, nofollow">` 와 `X-Robots-Tag: noindex, nofollow`. `robots.txt` 는 크롤을 막지 않습니다. 크롤러가 noindex 를 읽으려면 접근할 수 있어야 하기 때문입니다.

### 운영 전환 절차 (실제 의료기관으로 쓸 때)

1. `data/clinics.json` 의 가상 데이터를 검증된 실제 정보로 교체하고 `updatedAt` 을 갱신합니다. 가상기관 안내 문구와 "(가상)" 이름도 정리합니다.
2. `pnpm test` 와 `pnpm build` 로 확인합니다(기존 테스트에는 10개 지점 전제가 있어 지점 수가 바뀌면 함께 고칩니다).
3. Vercel Production 환경변수 `SITE_URL` 을 실제 운영 도메인으로, `SITE_INDEXABLE` 을 `true` 로 바꾸고 재배포합니다. 이 변수 하나로 noindex 메타와 `X-Robots-Tag` 가 함께 빠집니다(로컬에서 `curl -sI` 로 헤더 없음, 메타 `index, follow` 확인: `doc/verification/shell-checks.md`).
4. `node scripts/verify-geo.mjs <운영 URL>` 을 다시 실행합니다(검사 13, 14 의 noindex 기대값은 운영에서는 반대로 바뀌므로 해당 검사를 함께 수정합니다).
5. Google Search Console 에 사이트를 등록하고 sitemap 을 제출합니다. 실제 색인과 순위는 이 과제에서 평가하지 않으며 이 문서도 보장하지 않습니다.

## 정보 변경 방법

작은 정보 변경은 원본 데이터 한 곳을 고치면 됩니다. 아래 절차는 2026-12-08 에 C01 평일 종료 시각을 18:00 에서 18:30 으로 바꿔 보며 확인한 것입니다(`doc/verification/change-rehearsal.md`, 프로덕션에는 배포하지 않음).

1. `data/clinics.json` 의 해당 지점 필드를 수정하고 `updatedAt` 을 바꿉니다. 같은 값이 FAQ 답변 문구에 있으면 함께 고칩니다(데이터에 문장으로 들어 있음). 새 글자(예: 새 주소의 한글)가 들어가면 `pnpm test` 의 글꼴 검사가 실패하므로 `node scripts/fonts/build-font-subset.mjs` 로 본문 글꼴 서브셋을 다시 만듭니다(네트워크와 `uvx` 필요). 다시 만들지 않아도 화면은 깨지지 않고 그 글자만 시스템 글꼴로 보입니다.
2. `pnpm test` 후 `pnpm build && pnpm start`. 로컬에서 `/api/clinics/C01`, `/clinics/c01`, `/sitemap.xml` 세 곳에서 새 값과 `lastmod` 를 확인합니다. 기록에서는 API, 상세 화면 텍스트, JSON-LD, sitemap `lastmod` 가 모두 같이 바뀌었고 코드 변경은 0이었습니다.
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
| 제출 뒤 화면 정리: 결과를 흰 패널 하나 안의 행 목록으로, 거리는 16px 한 줄로, 상태 아이콘과 민트 히어로 면 제거, 검색 뒤 히어로 축소 | 검토에서 템플릿 같다는 의견이 나왔고, 연구(`doc/super-research/01a254fd-aa80-7524-be8c-807a38a00556/SYNTHESIS.md`)에서 원인을 기본값의 묶음으로 짚었음. 390px 에서 공유 링크로 열면 첫 화면에 결과가 하나도 안 보이던 문제도 함께 고침(`DESIGN.md` G11-G14) | 새 색 체계로 다시 디자인, 목록과 지도 나란히 배치 |
| 본문 글꼴은 Pretendard 를 이 사이트 글자로만 줄인 서브셋(Upfall Sans, 약 77 KB, `next/font/local`)으로 직접 제공 | 시스템 글꼴만 쓰면 OS 마다 모양이 다르고 기본값 인상이 강하다. 사이트 글자만 남기면 CDN 동적 서브셋(279 KiB)이나 전체 파일(2 MB)보다 훨씬 작다. OFL 예약 이름 때문에 글꼴 이름을 바꿨다 | 시스템 글꼴만 쓰기(처음 결정), KS X 1001 한글 2,350자 서브셋(426 KB), CDN 동적 서브셋 |
| 지도는 필수 검증이 끝난 뒤에만 착수(2026-12-08 21:08 KST 판정, 조건 충족) | 과제 문서가 "선택 기능 가점 없음, 필수 완성도 우선"이라고 함 | 필수로 포함, 제외로 닫기 |
| 영문 페이지 제외 | 필수 완성도 우선 | 포함 |
| 마감을 12/10(목) 16:00 KST 로 해석 | 메일(16:00)과 assignment.md(18:00) 중 이른 쪽 | 18:00 |

## 평가 기준 대응표

판정은 근거를 실제로 확인한 범위만 적었습니다. "근거 위치"의 경로는 저장소 기준이고, 배포 URL 은 `https://upfall-clinic-finder-ebon.vercel.app` 입니다. 평가 기준은 과제 문서의 표를 그대로 옮겼습니다(과제 문서는 저장소에 넣지 않음).

| 항목 | 세부항목 | 근거 위치(파일 경로, 배포 URL, 테스트 이름) | 확인 방법(명령 또는 절차) |
|---|---|---|---|
| 기능 정확성 | 거리·정렬 | 충족: `src/lib/geo.ts`, `src/lib/search.ts`. `tests/api/clinics.test.ts` "S1-S4: 결과 ID 순서와 거리가 cases.json과 일치한다", `tests/e2e/search.spec.ts` "S1-S4: 실제 검색 폼으로 cases.json 기대 결과와 거리가 나온다". 기록 `doc/verification/api-tests.txt`, `doc/verification/e2e-prod.txt` | `pnpm test`, 배포 확인은 위 API 예제의 S1 (`/api/clinics?preset=gangnam&radiusKm=3`) |
| 기능 정확성 | 필터 조합 | 충족: `src/lib/search.ts` `rankClinics`(진료과, 토요일, 반경 AND). S2(내과+토요일), S3(피부과 결과 없음), S4(치과)가 `tests/api/clinics.test.ts` 와 `tests/e2e/search.spec.ts` 에서 통과 | `pnpm test`, S2 curl 예제(200, C01과 C03) |
| 기능 정확성 | 상세·FAQ | 충족: `src/app/clinics/[slug]/page.tsx`, `src/components/FaqList.tsx`. https://upfall-clinic-finder-ebon.vercel.app/clinics/c01 (200). `tests/e2e/no-js.spec.ts` "C01~C10: JS 없이도 상세 정보가 HTML 에 있다", `doc/verification/detail-html.md` | `curl -s https://upfall-clinic-finder-ebon.vercel.app/clinics/c01` 본문에서 주소, 운영시간, 주차, FAQ 질문 3개 확인 |
| 기능 정확성 | 예외 처리 | 충족: S5(400), S6(404)는 `tests/api/clinics.test.ts`, S7(위치 거절)과 S8(API 실패 후 다시 시도)은 `tests/e2e/fallback.spec.ts`, `tests/e2e/error.spec.ts` 와 수동 기록 `doc/verification/manual-checks.md`(스크린샷 `doc/verification/manual/`). 결과 없음은 S3 | S5, S6 curl 예제(400, 404). 수동은 `doc/verification/manual-checks.md` 의 스크립트와 스크린샷 |
| 프런트 디자인 | 반응형 | 충족: `tests/e2e/responsive.spec.ts`(390, 1440 가로 스크롤 없음, 320px 리플로 home 과 상세), 스크린샷 `doc/verification/screenshots/`. 시안 대비 `doc/verification/design-parity.md` | `pnpm test:e2e` 또는 스크린샷 8장 확인 |
| 프런트 디자인 | 정보 위계·일관성 | 충족: `DESIGN.md`(토큰, 컴포넌트, 상태표, 제출 뒤 바뀐 점은 갭 기록 G11-G14), 승인 시안 `doc/design/screenshots/`, 시안과 구현 비교 `doc/verification/design-parity.md`, 대비 계산 `doc/verification/computed-contrast.txt`, 화면 정리 근거 연구 `doc/super-research/01a254fd-aa80-7524-be8c-807a38a00556/SYNTHESIS.md` | `node scripts/design-tokens/contrast.mjs doc/design/mockups/mockup.css scripts/design-tokens/pairs.json` 및 위 문서 열람 |
| 프런트 디자인 | 키보드·라벨 | 충족(자동 검사 범위 한정): `tests/e2e/a11y-keyboard.spec.ts` "폼 컨트롤이 접근 가능한 이름으로 찾아진다", "키보드만으로 서울역 5km 검색 후 첫 상세 링크까지 이동한다", `tests/e2e/design.spec.ts` 포커스 윤곽선과 44px 검사. 한계는 `doc/verification/wcag.md` 의 UNVERIFIED 항목(폼 밖 포커스 윤곽선, 글자 간격 등)이며 스크린 리더 확인은 하지 않음 | `pnpm test:e2e`, `doc/verification/wcag.md` 표 |
| 백엔드·데이터 | 서버 처리·입력 검증 | 충족: `src/lib/search-query.ts`(zod, 범위, 열거, 중복, 조합 검증), `src/app/api/clinics/route.ts`, `src/lib/api-response.ts`(500 도 고정 문구). 로그에 좌표 원값 없음(`tests/api/clinics.test.ts` "S5: 400 로그에는 원본 좌표 값이 남지 않는다") | S5 curl 예제(400), `pnpm test` |
| 백엔드·데이터 | 데이터 일관성·구조 | 충족: `data/clinics.json` 단일 원본, `src/lib/clinics.ts` 스키마 검증. 원본 JSON 을 읽는 앱 코드는 `src/lib/clinics.ts` 하나이고, 진료과와 기준 위치 ID 도 하드코딩 없이 데이터에서 온다(스키마의 브랜드 타입). API, 화면, JSON-LD, sitemap 이 같은 원본 사용. 변경 리허설 `doc/verification/change-rehearsal.md` (한 파일 수정으로 네 곳이 함께 바뀜). JSON-LD 대 데이터 대조 `doc/verification/geo-prod.md` 검사 18-22 | `grep -rn "data/clinics.json" src` (import 는 clinics.ts 한 곳), `node scripts/verify-geo.mjs https://upfall-clinic-finder-ebon.vercel.app` |
| 인프라·배포 | HTTPS 서비스 | 충족: https://upfall-clinic-finder-ebon.vercel.app (200, HSTS 헤더). `doc/verification/deploy.md`, 배포본 E2E `doc/verification/e2e-prod.txt`(96 통과, 4 건너뜀, 배포 커밋 [이전 SHA 생략]) | `curl -sI https://upfall-clinic-finder-ebon.vercel.app/` |
| 인프라·배포 | 배포 재현 | 충족: `vercel.json`, `.env.example`, `package.json` 스크립트, `.github/workflows/ci.yml`, 이 README 의 "배포" 절. 첫 배포와 git 자동 배포 이력은 `doc/verification/deploy.md` | README "실행"과 "배포"를 순서대로 따라 하기 |
| 인프라·배포 | 비밀값·로그·복구 | 충족: 비밀값 없음(`.env.example` 은 변수명과 예시, 추적 파일 비밀값 패턴 검사 0건: `doc/verification/repo.md`). 로그 확인과 롤백, promote 실행 기록 `doc/verification/deploy.md` | `vercel logs -e production -s 10m -n 20`, `vercel rollback`, `vercel promote` |
| GEO·검증 | 초기 HTML | 충족: `src/app/clinics/[slug]/page.tsx`(SSG), `tests/e2e/no-js.spec.ts`, `doc/verification/detail-html.md`, `doc/verification/geo-prod.md` 검사 24-26 | `curl -s https://upfall-clinic-finder-ebon.vercel.app/clinics/c02` 에서 "토요일은 운영하지 않습니다" 확인 |
| GEO·검증 | JSON-LD | 충족: `src/lib/jsonld.ts`, `tests/unit/jsonld.test.ts`, `scripts/verify-geo.mjs`(이름, 주소, 좌표, 시간, URL 대조), Schema Markup Validator 10페이지 오류 0 경고 0 `doc/verification/schema-validator.md`([이전 SHA 생략] 기준. 이후 배포 재검사는 검사기 차단으로 못 했고 JSON-LD 무변경 근거 포함) | `node scripts/verify-geo.mjs <URL>`, `doc/verification/schema-validator.md` |
| GEO·검증 | 메타·발견 경로 | 충족: `src/app/layout.tsx`, `src/app/sitemap.ts`, `src/app/robots.ts`. https://upfall-clinic-finder-ebon.vercel.app/sitemap.xml (200), https://upfall-clinic-finder-ebon.vercel.app/robots.txt (200). `doc/verification/geo-prod.md` 검사 1-15 | `curl -s https://upfall-clinic-finder-ebon.vercel.app/sitemap.xml` 에서 `<loc>` 12개 |
| GEO·검증 | 근거 검증 | 충족: G1-G5 답과 근거 URL `doc/verification/geo-answers.md`, 본문만 준 LLM 확인 `doc/verification/llm-body-check.md`(질문 5개를 3회씩 물어 15회 중 15회 기대 사실 일치와 인용 본문 포함, 회차마다 모델 `anthropic/claude-opus-5-5` 기록) | `node scripts/extract-main-text.mjs <상세 URL>` 로 본문 추출 후 질문 재현 |
| AI 활용·인수 | 단계별 활용 | 충족: `AI_WORKFLOW.md` 의 단계별 표(설계, 디자인, 구현, 배포, 검증), `AI 활용 기록`, `doc/decisions.md` | 문서 열람 |
| AI 활용·인수 | 수정 근거 | 충족: `AI 활용 기록` 의 계획 단계 5건, 실행 단계 11건, 최종 검증 1건, 제출 후 점검 3건(AI 제안, 문제, 수정, 근거), 대표 사례는 `AI_WORKFLOW.md` 의 "검토 후 수정한 사례" | `AI 활용 기록` 의 근거 열 파일을 열어 대조 |
| AI 활용·인수 | 재사용 지침 | 충족: `AI_WORKFLOW.md` 의 "재사용 가능한 작업 지침" 체크리스트 | 문서 열람 |
| AI 활용·인수 | 리뷰·변경 | 준비 완료: 변경 리허설로 데이터 한 곳 수정이 API, 화면, JSON-LD, sitemap 에 반영됨을 확인(`doc/verification/change-rehearsal.md`). 구조 설명은 이 README 의 "아키텍처", 변경 절차는 "정보 변경 방법". 실제 확인은 제출 후 20분 리뷰에서 | "정보 변경 방법" 절차를 로컬에서 따라 하기 |

## 미완료 항목과 알려진 한계

- 영문 페이지: 구현하지 않았습니다(선택 기능, 필수 완성도 우선).
- 지도: 구현했지만 보조 기능입니다. 지도 타일은 외부 서버(OpenStreetMap)에 의존하므로 타일이 막히면 지도 배경이 비고, 이 경우에도 목록과 상세 텍스트는 정상입니다. 증거는 `doc/verification/map.md`(스크린샷 4장 포함)에 있습니다.
- 수동 확인 범위: DATA_GUIDE 가 수동 확인 기록을 요구하는 S7(위치 거절), S8(API 실패)과 화면 상태(로딩, 오류, 결과 없음)는 에이전트가 띄운 별도 Chromium 에서 390px, 1440px 로 수행한 기록입니다(`doc/verification/manual-checks.md`). 사람이 손으로 한 확인이나 지원자 본인의 브라우저 DevTools 로 직접 재현한 기록은 아닙니다.
- 접근성: 자동 검사로 잡지 못한 항목(폼 밖 포커스 윤곽선, 글자 간격, 일부 링크 크기, 상태 메시지 live region 속성)은 `doc/verification/wcag.md` 에 UNVERIFIED 로 남겼습니다. 스크린 리더로 읽어 본 적은 없습니다.
- LLM 본문 확인: 본문 기반 답변 확인이며 검색엔진 색인과 AI 노출은 확인 대상이 아닙니다(`doc/verification/llm-body-check.md`, 모델 `anthropic/claude-opus-5-5`).
- 스키마 검사기 결과는 [이전 SHA 생략] 배포 기준입니다. 이후 배포의 재검사는 검사기가 Google 자동화 확인(302)으로 막아 하지 못했고, JSON-LD 무변경 근거를 `doc/verification/schema-validator.md` 에 적었습니다.
- Google Rich Results Test 는 noindex 데모라 실행하지 않았고, schema.org 어휘 검사만 했습니다.
- 내과 지점은 JSON-LD `medicalSpecialty` 가 없습니다(schema.org 에 대응 값이 없어 의도적으로 생략).
- Hobby 요금제 롤백 제약(직전 프로덕션 배포로만 이동, 롤백 뒤 `vercel promote` 필요)을 그대로 안고 있습니다.
- 배포본 검증(`doc/verification/e2e-prod.txt`, `doc/verification/geo-prod.md`)은 커밋 [이전 SHA 생략] 배포 기준입니다. 에이전트 브라우저 확인(`doc/verification/manual-checks.md`, `doc/verification/f3-manual-qa.md`)은 그 전 배포에서 한 것이고, 같은 흐름은 [이전 SHA 생략] 에서 자동 E2E 로 다시 확인했습니다.

## 투입 시간

권장 투입은 8-12시간이며, 아래는 `투입 시간 기록` 의 실제 기록입니다(KST, 경과 시간이며 휴식 시간은 따로 빼지 않았습니다). 계획 구간의 시작과 종료는 지원자가 확인했습니다.

| 구간 | 시작 | 종료 | 경과 | 내용 |
|---|---|---|---|---|
| 계획 | 2026-12-08 18:26 | 2026-12-08 19:20 | 54분 | 과제 분석, 결정 수집, 계획서 작성, 독립 검토 r1-r5 |
| 실행 1구간 | 2026-12-08 19:20 | 2026-12-08 20:52 | 1시간 32분 | T1-T6, T10, T14 (디자인 반려 2회와 토큰 연구 반영 포함) |
| 실행 2구간 | 2026-12-08 20:52 | 2026-12-08 21:15 | 23분 | T8, T9, T11, T12 (배포, 로그와 롤백 리허설, E2E, GEO, 스키마, LLM 확인, 수동 확인, 변경 리허설) |
| 실행 3구간 | 2026-12-08 21:08 | 2026-12-08 21:43 | 2구간과 겹침 | T7 지도, 최종 검토(F1-F4)와 수정, T13 제출 문서 |
| 제출 마무리 | 2026-12-08 21:43 | 2026-12-08 22:53 | 1시간 10분 | AI 활용 기록 작성(커밋 22:08), 커밋 이력 정리, 저장소 공개 전환, 첫 제출 커밋 [이전 SHA 생략](22:53) |
| 제출 후 보완 | 2026-12-08 22:53 | 2026-12-09 00:52 | 1시간 59분 | 반경 토큰 조정, 평가 기준별 자체 채점 검토, 데이터 로더 정리, 과제 메일과 첨부 대조 정정, LLM 확인 재실행, 로딩 상태 확인, 문서 모순 정리와 변경 리허설 재실행, 로컬 커밋 |

총 투입 시간: **6시간 26분** (2026-12-08 18:26 부터 2026-12-09 00:52 KST 까지 연속 시간, 휴식 미차감). 그중 첫 제출 커밋까지는 4시간 27분(18:26-22:53)입니다. 2구간 종료와 3구간 시작이 겹치는 이유는 `투입 시간 기록` 정정 줄에 있습니다. 계획 구간의 시작은 지원자가 직접 적은 값이고 종료는 지원자가 확인했습니다. 실행 구간 이후는 작업 중 기록한 시각, 커밋 시각, 세션 기록의 메시지 시각이며, 실행 후반 일부 시각은 어림값이었다가 정정했습니다(`AI 활용 기록` "시각 정정"). 이전 판의 합계 3시간 17분은 21:43 까지만 센 값이라, 그 뒤의 제출 마무리와 보완 작업을 빠뜨렸습니다.

## 문서 색인

- 검증 증거 색인과 요약 표: `doc/verification/README.md`
- AI 활용: `AI_WORKFLOW.md`, `AI 활용 기록`
- 결정 기록: `doc/decisions.md`
- 커밋 SHA 대응(이력 재작성 전후): `이력 정리 기록`
- 디자인 시스템: `DESIGN.md`
