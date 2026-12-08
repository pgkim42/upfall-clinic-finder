---
slug: clinic-geo-site
status: approved
intent: clear
review_required: true
plan_path: doc/plans/clinic-geo-site.md
plan_sha256: 31fa5046669d72eec89e675713b71e751c28ba39d44ec8493e1dc0b51125d9d2
review_round_id: r5-20261208
review_round_limit: null
pending-action: user execution request (/super-run doc/plans/clinic-geo-site.md); commits, push, deploy, rollback drill, invite each need separate approval
review:
  plan_reviewer:
    status: approved
    workspace_root: /Users/pgkim/projects/upfall_candidate_assignment
    runtime_home: null
    target: doc/plans/clinic-geo-site.md
    round_id: r5-20261208
    plan_sha256: 31fa5046669d72eec89e675713b71e751c28ba39d44ec8493e1dc0b51125d9d2
    launch_id: r5-20261208-l1
    session: PlanReviewR5
    result: approved (B1-B3 still closed, no new blockers)
approach: Next.js 16 App Router (TypeScript) single app; clinics.json as the only data source imported by a pure domain module (haversine/filter/sort/validate) shared by Route Handlers (/api/clinics, /api/clinics/[id]) and SSG detail pages (generateStaticParams, dynamicParams=false); client search UI calls the API; metadata API for title/description/canonical/robots noindex; app/sitemap.ts + app/robots.ts; MedicalClinic JSON-LD built from the same record; Vitest for S1-S6, Playwright for viewport/S7/S8/HTML evidence; deploy to Vercel (HTTPS) from GitHub.
---

# Draft: clinic-geo-site

## Affected user and ideal state

Consumers: (a) 평가자/리뷰어 (제출물, 배포 URL, 20분 리뷰), (b) 사이트 방문자 (390px 모바일, 1440px 데스크톱, 키보드 사용자), (c) 검색엔진/LLM 수집기 (JS 실행 전 HTML, JSON-LD), (d) 김평기 본인 (리뷰에서 구조 설명과 작은 변경 수행).

| IS | ideal-state property | reason |
|---|---|---|
| IS-1 | 현재 위치 또는 기준 위치 3곳 중 하나 + 반경(1/3/5/10km) + 진료과 + 토요일 운영 AND 조합으로, 반올림 전 거리 오름차순(동률 ID 오름차순) 결과를 본다 | assignment.md 필수 기능, DATA_GUIDE 필터/정렬 규칙 |
| IS-2 | 위치 권한 거절 시 기준 위치로 정상 검색된다 (S7) | assignment.md, cases.json S7 |
| IS-3 | 서버 API가 거리 계산, 필터링, 입력 검증을 수행하고 잘못된 입력은 400, 없는 ID는 404, 스택/비밀값 미노출 (S5, S6) | assignment.md 백엔드, cases.json S5/S6 |
| IS-4 | 10개 지점 고정 URL 상세 페이지에 주소, 진료과, 운영시간, 주차, FAQ 3개가 JS 실행 전 HTML에 있다 | assignment.md GEO, DATA_GUIDE |
| IS-5 | 로딩, 오류(재시도 수단 포함, S8), 결과 없음 상태가 명확히 표시된다 | assignment.md, cases.json S8 |
| IS-6 | 390px, 1440px에서 레이아웃이 깨지지 않고, 폼 라벨과 키보드 조작이 가능하다 | assignment.md 프런트 |
| IS-7 | 고유 title/description/canonical, 내부 링크, sitemap.xml(메인/목록 + 10 상세), robots.txt, 모든 페이지 noindex 유지 + 가상기관 표시 | assignment.md GEO, DATA_GUIDE |
| IS-8 | MedicalClinic JSON-LD의 이름, 주소, 좌표, 시간, URL이 화면과 같은 원본에서 나와 일치한다 | assignment.md GEO |
| IS-9 | HTTPS 배포, 배포 설정 파일, .env.example, 재배포/로그/롤백 절차가 재현 가능하게 문서화된다 | assignment.md 인프라 |
| IS-10 | 검증 결과(S1-S6 자동 테스트, S7-S8 수동 기록, HTML/스키마 검증, G1-G5 답+근거 URL, LLM 본문 전용 확인 기록)가 저장소에 있다 | assignment.md GEO와 검증, DATA_GUIDE |
| IS-11 | README(실행, 배포, 아키텍처, 기능/API 명세와 예제 요청, 미완료 항목, 투입 시간)와 AI_WORKFLOW.md(도구, 핵심 프롬프트 2개, 검토 후 수정 사례 1개, 재사용 지침)가 사실대로 작성된다 | assignment.md AI 활용, 메일 |
| IS-12 | 리뷰에서 "작은 정보 변경"(예: 지점 운영시간 수정)이 데이터 1곳 수정 → 화면, API, JSON-LD 동시 반영으로 끝난다 | DATA_GUIDE 20분 리뷰, 단일 원본 요구 |

GAP-n: 저장소가 비어 있으므로(과제 파일 5개만 존재) IS-1..IS-12 전부가 gap이다. GAP-k = IS-k 미존재.

## Components (topology ledger)

| id | outcome | status | evidence path |
|---|---|---|---|
| K1 | 도메인 모듈: 데이터 로드, Haversine, 필터, 정렬, 입력 검증 | active | clinics.json, DATA_GUIDE.md |
| K2 | API: GET /api/clinics (검색), GET /api/clinics/[id] (상세) | active | cases.json S1-S6 |
| K3 | 검색 화면 (클라이언트 상호작용, 상태 처리) | active | assignment.md |
| K4 | 상세 페이지 SSG + 메타 + JSON-LD | active | assignment.md GEO |
| K5 | sitemap/robots/noindex/가상기관 배너 | active | DATA_GUIDE.md |
| K6 | 테스트와 검증 산출물 | active | cases.json |
| K7 | 배포(GitHub + 호스팅) | active | assignment.md 인프라 |
| K8 | 제출 문서(README, AI_WORKFLOW, .env.example, VERIFICATION) | active | 메일 |

## Open assumptions (announced defaults)

| assumption | adopted default | rationale | reversible? |
|---|---|---|---|
| 마감 | 12/10(목) 16:00 KST | 메일(16:00)과 assignment.md(18:00) 불일치, 이른 쪽 채택 | yes |
| 반경 포함 경계 | distance <= radius | "반경 안쪽"; 서울역→C10 5.0392km만 5km 경계 근처이며 어느 해석이든 제외 | yes |
| 데이터 저장 | clinics.json을 저장소에 그대로 두고 import (DB 없음) | 쓰기 기능 불필요, 단일 원본, 리뷰 변경이 1파일 | yes |
| 현재 위치 입력 | 브라우저 Geolocation 좌표를 lat/lng 쿼리로 API에 전달; 서버는 preset 또는 lat/lng 중 정확히 하나 요구 | S5가 latitude 입력 검증을 요구 | yes |
| API 파라미터 | preset, lat, lng, radiusKm(1,3,5,10만 허용), specialty(내과/피부과/치과 또는 생략), saturday(true/false) | DATA_GUIDE: 경로/구조 자유, README에 명시 | yes |
| 상세 URL | /clinics/{slug} (c01..c10), 없는 slug 404 (dynamicParams=false) | 고정 URL, S6 | yes |
| 거리 표시 | 소수 둘째 자리 km, 정렬은 반올림 전 값 | DATA_GUIDE | yes |
| JSON-LD 시간 | OpeningHoursSpecification (Mo-Fr, Sa 있을 때만) | schema.org MedicalClinic | yes |
| noindex | robots meta noindex,nofollow 전 페이지 + X-Robots-Tag; robots.txt는 크롤 허용(Allow: /) + Sitemap 표기 | noindex를 크롤러가 읽으려면 크롤 허용 필요; 운영 전환은 env 1개 | yes |
| 운영 전환 | NEXT_PUBLIC_SITE_URL, SITE_INDEXABLE=false 환경변수 | .env.example 요구 | yes |
| 테스트 | Vitest(도메인+Route Handler 직접 호출로 S1-S6), Playwright(390/1440 스크린샷, S7 위치 거절, S8 API 실패 재현, JS 비활성 HTML) | 자동화 + 수동 기록 증거 | yes |
| HTML/스키마 검증 | 스크립트로 배포 URL HTML 수집 → JSON-LD 파싱/필드 대조; validator.schema.org와 W3C Nu HTML Checker 수동 결과 기록 | validator.schema.org 공식 API 없음 | yes |
| LLM 본문 전용 확인 | 상세 페이지 본문 텍스트만 추출해 모델에 G1-G5 질문, 모델명/질문/답/근거 URL/오류 기록 | DATA_GUIDE | yes |
| 디자인 | 별도 UI 라이브러리 없이 CSS Modules; 구체 토큰과 화면은 T14(DESIGN.md + 승인 시안)에서 확정 | 의존성 최소, 리뷰 설명 용이 | yes |

## Findings (cited - path:lines)

- assignment.md: 필수 기능, 반경 1/3/5/10, 위치 거절 대체, 상세 필드, 3 상태, 390/1440, 서버 검증, HTTPS, GEO 항목, S1-S6 자동 + G1-G5 + LLM 본문 기록, noindex 유지, 평가표(100점).
- DATA_GUIDE.md: Haversine R=6371, 허용오차 0.05km, AND 필터, 정렬 규칙, API 자유, 단일 원본, FAQPage/llms.txt 불요, sitemap 범위, 20분 리뷰 구성.
- clinics.json: 10지점 동일 스키마(id, slug, name, address{country,city,district,display}, latitude, longitude, specialty, openingHours{weekdays,saturday|null,sunday:null}, parking, source, updatedAt, faq[3]); presets 3개(gangnam, seoul-station, hongdae); 진료과 3종(내과, 피부과, 치과).
- cases.json: S1-S4 기대 ID/거리, S5-S8 예외, G1-G5 질문/기대 사실.
- 재현 검증(eval): 표준 Haversine으로 S1-S4 순서와 거리 모두 일치(허용오차 내). 경계 근처 유일 사례 seoul-station/C10 = 5.0392km.
- 도구: node 24.22.3, pnpm 11.1.2, gh 2.106.0 (활성 계정 pgkim42, git user pgkim42), vercel CLI 54.9.1 (로그인 안 됨), npm latest next 16.5.1, vitest 5.1.2, @playwright/test 1.65.2.
- 작업 폴더는 git 저장소가 아님.

## Decisions (with rationale)

Owner (ask 응답, 2026-12-08):
- 스택: Next.js 16 App Router + TypeScript.
- 호스팅: Vercel. 로그인(`vercel login`)은 사용자가 직접 수행.
- (2026-12-08 재확인) 호스팅 대안 Cloudflare Workers 검토 후 Vercel 유지. 버린 대안: Cloudflare Workers + @opennextjs/cloudflare 1.20.20 (peer next >=16.4.5, App Router/Route Handler/SSG/SSR 지원, `wrangler rollback` 최근 100개 버전). 버린 이유: 어댑터 변환 단계가 늘어 실패 지점 증가, 빌드 시점 SITE_URL 변수를 빌드용과 실행용으로 따로 설정해야 해 canonical 오류 위험, 무료 Worker 압축 3MiB 제한, 리뷰 설명 비용. 근거: https://opennext.js.org/cloudflare , https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/ , npm view @opennextjs/cloudflare. 계획서 변경 없음.
- (2026-12-08 범위 수정) 디자인 확정 단계 추가 승인(사용자 "일단 넣어봐"): T14 = DESIGN.md(토큰, 대비값, 컴포넌트 상태, 검색 화면 상태표), 상태별 정적 HTML 시안을 390/1440으로 렌더, 지원자 승인 후 T4/T5/T6 착수. 방향은 신뢰와 가독성 우선 정보 전달형(planner 근거: skill://frontend 라우터의 operational 분류), 이미지 생성 시안 대신 렌더한 HTML 시안. T8에 WCAG 2.2 AA 표와 시안 대비 비교 추가. IS-18 추가.
- GitHub: pgkim42/upfall-clinic-finder, Private + 평가자 초대 (평가자 GitHub ID는 제출 시 사용자 제공).
  - 제출 후 정정(2026-12-09): Private 는 지원자 선택이 맞지만 "평가자 초대"는 과제 문서(`assignment/assignment.md` 제출 항목)에 없는 단계를 비공개 저장소에서 추론해 붙인 것이다. 실제로는 제출 때 공개로 바꿔 초대하지 않았다.
- 선택 기능: 검색 조건 URL 공유 + 지도. 영문 페이지 OUT.
- 투입 시간 시작: 2026-12-08 18:26 KST.
- 다음 단계: 최종 계획서 작성 + 독립 계획 검토까지만, 구현 미승인.
- (2026-12-08 범위 수정) "채용과제" 관점 반영 승인: 증거(결정, AI 활용, 투입 시간)를 작업 중 상시 기록, README 평가 기준 대응표, 리뷰 준비 문서(doc/review-prep.md)와 지원자 직접 리허설, AI_WORKFLOW 프롬프트는 원문 대신 요지만 기록, 지도를 선택 후순위로 강등(착수 조건: T12 완료 + 2026-12-10 10:00 KST 이전, 아니면 제외하고 README 미완료 항목 기재). 10:00 컷오프는 planner 기본값(마감 6시간 전, 지도 구현과 재검증 여유).

Planner (근거 기반 기본값):
- 지도: Leaflet 1.9.4 + react-leaflet 5.0.0 (peer react ^19), OSM 표준 타일, 키 불필요. 출처: npm view; https://operations.osmfoundation.org/policies/tiles/ (HTTPS URL, 가시적 저작권 표기, 제한적 Referrer-Policy 금지, 봇/사전 다운로드 금지, 타일 URL 하드코딩 지양) → 타일 URL env화, 자동화 테스트에서 타일 요청 차단, 마커는 이미지 아이콘 대신 CircleMarker.
- JSON-LD medicalSpecialty: schema.org MedicalSpecialty 열거에 Dermatology, Dentistry는 있고 내과 대응값 없음(https://schema.org/MedicalSpecialty 조회) → 피부과/치과만 열거값, 모든 지점에 화면과 같은 문구의 description("진료과: 내과" 포함).
- URL 공유에서 현재 위치 좌표는 URL에 넣지 않음(origin=current만 기록, 열면 권한 재요청) — 위치 개인정보 노출 방지.
- 문서/검증 산출물 경로는 scaffold와 통일해 doc/ 아래(doc/verification/).

## Scope IN

K1-K8 전부. 데모 noindex 유지와 운영 전환 문서화.

## Scope OUT (Must NOT have)

로그인, 예약, 결제, 진단 챗봇, 관리자/쓰기 기능, 유료 API, FAQPage/리뷰/평점 마크업, llms.txt, 실제 기관 정보, 지도 이동거리 API, Kubernetes/별도 서버. 선택 기능(지도, 영문, URL 공유)은 owner 결정 전까지 OUT.

## Open questions

1. 스택: Next.js 16 App Router (권장) vs 다른 프레임워크 — 리뷰에서 본인이 구조를 설명해야 하므로 owner 결정.
2. 호스팅: Vercel (권장, 로그인은 사용자가 직접) vs 다른 관리형 호스팅.
3. GitHub 저장소 공개 여부와 이름.
4. 선택 기능 포함 여부.
5. 실제 투입 시간 기록 시작 시각.

## Approval gate
status: approved (plan reviewed r5-20261208); implementation not approved

## Review ledger

### Round r1-20261208 (launch r1-20261208-l1, session PlanReviewR1, digest 63723b35ecd62f3ae548fc8b11efb83e59472beba1c809f8b8b200181f4d38a4)
result: changes_requested
accepted blockers (frozen baseline):
- B1 IS-12 proof weaker than statement (updatedAt/sitemap lastmod not exercised, "재배포 후" unproven) -> fixed: IS-12 restated to rebuild + same push pipeline; T12(g) changes updatedAt and checks sitemap lastmod; T4 added to IS-12 delivering todos.
- B2 vitest default include would collect tests/e2e/*.spec.ts -> fixed: T1 vitest include limited to tests/unit and tests/api.
notes folded: T9 depends on T6 + .htmlvalidate.json write; IS-10 evidence lists geo-answers; Playwright webServer port 3100 + reuseExistingServer false; tile URL uses ||; T6 single state source via history.replaceState; first deploy moved to Wave 4/5 (T10 after T1-T4); serial local build/start rule; verified-vs-submission SHA recording in T13; T12 matrix write set aligned.
notes not folded: none material.

### Round r2-20261208 (launch r2-20261208-l1, session PlanReviewR2, digest 1bafc5445dec972a8469d6259d570863f569358720e5ed02f716f89f662792f8)
result: approved
blocker closures: B1 closed, B2 closed; new blockers: none
execution notes (non-blocking, not folded to keep the approved digest):
- T11 rollback drill needs a second production deploy inside T11 (approved redeploy or empty commit) before T12.
- Playwright webServer: set timeout 180000 so a slow build does not hit the 60s default.
- T8 also writes playwright.config.ts (matrix lists it under T1 only).
- T11 sitemap check: only the https://<prod> prefix of <loc>; detail-page 200s are verified in T12 after T5-T9 are pushed.

### Owner scope revision (after r2)
Owner approved the recruiting-assignment lens: continuous evidence logs (decisions/AI 활용 기록/투입 시간 기록, append-only, lead-only), README rubric map (20 rows), doc/review-prep.md + candidate rehearsal, AI_WORKFLOW prompt redaction, map demoted to optional T7 gated on T12 completion and 2026-12-10 10:00 KST (else excluded and documented). Added IS-15..17. r2 execution notes folded: T11 creates its own second deploy for the rollback drill; Playwright webServer timeout 180000 with cited cause; T8 owns final playwright.config.ts; T11 sitemap check limited to prefix. r2 approval is invalidated by digest change (1bafc544... -> ceb078ba9168587513d20d8d034f6594c32e47a7209cd722709926d9cce93e44).

### Round r3-20261208 (launch r3-20261208-l1, session PlanReviewR3, digest ceb078ba9168587513d20d8d034f6594c32e47a7209cd722709926d9cce93e44)
result: changes_requested
accepted blocker (post-revision baseline, eligibility: IS row unreachable):
- B3 T7 exclusion check `git grep -n leaflet` always matches tracked plan/draft docs -> fixed: grep scoped to package.json pnpm-lock.yaml src tests .env.example vercel.json in T7 body, T7 acceptance, IS-13 rows.
notes folded: gate half-open 10:00:00 KST with lead as decider recorded in decisions.md (all occurrences harmonized); T13 acceptance checks rubric sub-item names identical to assignment.md, README exclusion line, fixed 투입 시간 기록 ordering; T12 closes GAP-16; stale react-leaflet ref removed from T1.
notes not folded: T4 OSM reference kept (justifies Referrer-Policy independent of map).

### Round r4-20261208 (launch r4-20261208-l1, session PlanReviewR4, digest 5b09ab74cf825a4b5557dd91d706168d04b56decd4c33ce92a3bb03ec058a131)
result: approved
B3 closed; regressions none; new blockers none. Reviewer spot-checked grammar only; lead ran full check on this digest: 13 todos, F1-F4, GAP-1..17 all in Closes, IS-1..17 all in Success criteria, 0 leftover unscoped grep, 0 leftover "10:00 KST 이전".

### Owner scope revision (after r4): design step
Added T14 design confirmation (Wave 2, blocks T4/T5/T6/T8/T10), IS-18/GAP-18, T8 design.spec + wcag.md + design-parity.md, T1 playwright chromium install, medical UI principles in Must have. r4 approval invalidated by digest change (5b09ab74... -> 31fa5046669d72eec89e675713b71e751c28ba39d44ec8493e1dc0b51125d9d2).

### Round r5-20261208 (launch r5-20261208-l1, session PlanReviewR5, digest 31fa5046669d72eec89e675713b71e751c28ba39d44ec8493e1dc0b51125d9d2)
result: approved
B1-B3 still closed; new blockers none. Lead re-ran grammar on this digest: 14 todos, F1-F4, GAP-1..18 in Closes, IS-1..18 in Success criteria.
execution notes (non-blocking, not folded to keep the approved digest):
- DESIGN.md edits after T14 (T4/T5/T6/T8 "fix DESIGN.md first", accepted limits) go through the execution lead only, like the log files, so parallel T5/T6 never write it concurrently.
- If ask cannot render screenshots inline, list the PNG paths (and open them) for the candidate to view before approving.
- 4 of 10 search states (shared-link result, shared-link error, locating, 400) are specified by the state table only, without a mockup.
- Run the T8 raw-hex grep with `--exclude=globals.css` so the check is mechanical.
