# clinic-geo-site - Work Plan

> **제출 후 정정 (2026-12-09, 과제 메일과 첨부 파일 대조).** 이 계획은 승인된 원문을 그대로 두고, 과제가 요구한 것처럼 읽히는 아래 내용만 여기서 바로잡는다.
> 1. 평가자 GitHub 초대(Risk, Wave 8, T13, 승인 대상 목록): 과제 문서의 제출 항목(`assignment/assignment.md`)은 GitHub 저장소, 제출 커밋, 접속 URL 을 낼 것을 정할 뿐 초대 절차는 없다. 초대는 비공개 저장소(지원자 선택)에서 계획이 추론해 넣은 단계이고, 실제로는 제출 때 저장소를 공개로 바꿔 초대하지 않았다.
> 2. 지도 착수 시한 2026-12-10 10:00: 과제가 정한 시각이 아니라, 마감(메일 기준 12/10 16:00)의 6시간 전으로 계획이 스스로 정한 조건이다.
> 3. TL;DR 의 평가자 행동 서술, IS-15(평가자가 대응표에서 근거를 찾음), IS-16(지원자 직접 리허설), IS-18 의 WCAG 2.2 AA 통과는 과제 요구가 아니라 계획의 자체 완료 기준이다. 과제의 프런트엔드 요구는 390px와 1440px 대응, 폼 라벨, 키보드 조작, 명확한 결과 표시다.
> 4. IS-18 근거 열의 "디자인 단계의 AI 활용 기록"은 과제 문구를 그대로 옮긴 것이 아니다. 과제 문구는 설계, 디자인, 구현, 배포, 검증에서 AI 를 어떻게 썼는지 기록하라는 것이다.
> 5. T4 의 가상기관 안내 문장은 계획 초안이다. 실제 화면은 `data/clinics.json` 의 `notice` 문장을 그대로 쓴다.
>
> 이 블록을 더한 뒤의 파일 해시는 승인 기록(`doc/drafts/clinic-geo-site.md` 머리말의 `plan_sha256`)과 다르며, 그 사실은 `doc/super-run/ledger.jsonl` 마지막 이벤트에 적었다.

## TL;DR (For humans)

**Who this is for and what changes for them:** 채용 평가자는 HTTPS 주소 하나로 가상 의료기관 10곳을 위치, 반경, 진료과, 토요일 운영 조건으로 찾아보고, 지점별 상세 페이지를 확인할 수 있게 됩니다. 검색엔진과 LLM은 JavaScript 없이도 같은 정보를 HTML과 구조화 데이터로 읽을 수 있습니다. 이것은 채용과제이므로, 평가자는 채점표 항목마다 근거가 어디 있는지 바로 찾을 수 있고, 지원자는 20분 리뷰에서 구조와 판단 근거를 직접 설명할 준비를 갖춥니다.

**What you'll get:** 배포된 사이트, 비공개 GitHub 저장소, 자동 테스트와 검증 기록, 실행/배포/운영 방법과 AI 활용 과정을 정리한 문서, 채점표 항목별 근거 대응표, 리뷰 준비 문서. 구현 전에 병원 검색 사이트에 맞는 디자인 기준(색, 글꼴, 정보 순서, 화면 상태)을 문서로 정하고, 세 화면의 모바일과 데스크톱 시안을 지원자가 직접 보고 승인한 뒤에 화면을 만듭니다. 결정 이유, AI 활용 사례, 투입 시간은 작업하면서 그때그때 기록합니다. 지도는 필수 항목 검증이 끝나고 시간이 남을 때만 붙입니다.

**Why this approach:** 하나의 Next.js 앱이 같은 원본 데이터 파일로 검색 API, 정적 상세 페이지, 구조화 데이터를 모두 만들기 때문에, 리뷰 중 "정보 하나 바꾸기" 요청이 파일 한 곳 수정으로 화면, API, 구조화 데이터에 함께 반영됩니다. Vercel은 HTTPS, 로그, 롤백을 기본 제공해 인프라 설명이 단순합니다. 채점표 100점 중 35점(AI 활용 20, 배포 재현과 비밀값/로그/복구 10, 근거 검증 5)은 문서와 리뷰에서 나오므로, 그 증거를 마지막에 몰아 쓰지 않고 작업 중에 쌓습니다. 과제 문서가 "선택 기능은 가점 없음, 필수 완성도 우선"이라고 하므로 지도는 맨 뒤로 미룹니다.

**What it will NOT do:** 로그인, 예약, 결제, 챗봇, 관리자 화면, 영문 페이지는 만들지 않습니다. 유료 지도나 길찾기 API를 쓰지 않습니다. 데모는 검색 노출을 막아 둔 상태로 유지합니다.

**Effort:** Large
**Risk:** Medium - 마감(12/10 16:00)과 외부 계정 작업(Vercel 로그인, 평가자 초대)이 사용자 손에 달려 있음
**Decisions to sanity-check:** 마감을 메일 기준 16:00로 잡은 것, 메인(검색)과 별도로 전체 목록 페이지를 두는 것, 내과는 schema.org 진료과 열거값이 없어 설명 문구로만 표기하는 것, 공유 URL에 현재 위치 좌표를 넣지 않는 것, 지도는 필수 검증 완료 후 12/10 10:00 KST 전에 착수할 수 있을 때만 만들고 아니면 미완료 항목으로 적는 것, 디자인은 화려한 연출보다 신뢰와 가독성을 우선하는 정보 전달형으로 잡고 이미지 생성 시안 대신 실제 렌더한 HTML 시안 하나를 승인받는 것.

Your next move: 계획 승인 후 실행을 요청하면 `/super-run doc/plans/clinic-geo-site.md` 로 진행합니다. 커밋, 푸시, 배포, 초대는 실행 중 각 시점에 별도 승인을 받습니다.

---

> TL;DR (machine): Large, Medium risk; Next.js 16 SSG/SSR + Route Handlers on Vercel, Vitest S1-S6 + Playwright S6-S8/viewports/no-JS, GEO verify scripts, DESIGN.md + approved 390/1440 HTML mockups before UI work, continuous decision/AI/time logs, README rubric map + review-prep, AI_WORKFLOW/VERIFICATION docs; Leaflet map optional and last (gated).

## Scope
### Affected user and ideal state

**Affected user:** (a) 채용 평가자/리뷰어: 배포 URL, 저장소, 문서를 보고 20분 리뷰에서 구조 설명과 작은 정보 변경을 지켜봄. (b) 사이트 방문자: 390px 모바일, 1440px 데스크톱, 키보드 사용자. (c) 검색엔진/LLM 수집기: JS 실행 전 HTTP 응답 HTML과 JSON-LD를 읽음. (d) 김평기(지원자): 리뷰 20분(구조 설명 5분, 작은 정보 변경 10분, 판단 근거와 남은 작업 5분)에서 AI가 제안한 세부 결정까지 자기 말로 설명하고 변경을 수행해야 함. 채점표 20개 세부항목(각 5점) 중 7개(AI 활용 4, 배포 재현, 비밀값/로그/복구, 근거 검증)는 코드가 아니라 문서와 리뷰에서 판정됨(assignment.md 평가 기준). 오늘은 과제 파일 5개(assignment.md, assignment.pdf, DATA_GUIDE.md, clinics.json, cases.json)만 있는 비 git 폴더이며 사이트, API, 문서가 없음.

| Row | Statement | Reason |
| --- | --- | --- |
| IS-1 | 현재 위치 또는 기준 위치 3곳(gangnam, seoul-station, hongdae) 중 하나 + 반경 1/3/5/10km + 진료과(전체/내과/피부과/치과) + 토요일 운영 여부를 AND로 조합해, 반올림 전 거리 오름차순(동률은 ID 오름차순) 결과를 본다 | assignment.md 필수 기능; DATA_GUIDE.md 필터/정렬/Haversine R=6371, 허용오차 0.05km |
| IS-2 | 위치 권한을 거절해도 안내를 보고 기준 위치로 바로 정상 검색한다 (S7) | assignment.md; cases.json S7 |
| IS-3 | 서버 API가 거리 계산, 필터링, 입력 검증을 수행하고, 잘못된 입력은 HTTP 400, 없는 지점 ID는 404이며, 응답에 스택이나 비밀값이 없다 (S5, S6) | assignment.md 백엔드; cases.json S5, S6 |
| IS-4 | 10개 지점의 고정 URL 상세 페이지 초기 HTML에 주소, 진료과, 운영시간, 주차, FAQ 3개가 있다 | assignment.md GEO; DATA_GUIDE.md |
| IS-5 | 검색 화면이 로딩, 오류(재시도 버튼 포함, S8), 결과 없음 상태를 명확히 보여 준다 | assignment.md; cases.json S8 |
| IS-6 | 390px와 1440px에서 가로 넘침 없이 읽히고, 모든 폼 컨트롤에 라벨이 있으며 키보드만으로 검색, 결과 이동, 상세 이동이 된다 | assignment.md 프런트; 평가표 반응형, 키보드/라벨 |
| IS-7 | 모든 페이지에 고유 title/description/canonical, 내부 링크, 가상기관 안내, noindex가 있고, sitemap.xml(메인, 목록, 상세 10개)과 robots.txt가 열린다 | assignment.md GEO; DATA_GUIDE.md |
| IS-8 | 상세 페이지의 MedicalClinic JSON-LD 이름, 주소, 좌표, 운영시간, URL이 같은 원본 레코드에서 생성되어 화면과 일치하고 스키마 검증을 통과한다 | assignment.md GEO; 평가표 JSON-LD |
| IS-9 | 사이트가 HTTPS로 익명 접근 가능하고, 배포 설정 파일, .env.example, 재배포/로그 확인/롤백 절차가 재현 가능하게 문서화되어 있다 | assignment.md 인프라; 평가표 인프라 |
| IS-10 | 검증 결과(S1-S6 자동 테스트 결과, S7-S8과 화면 상태 수동 기록, HTML/스키마 검증, G1-G5 답과 근거 URL, LLM 본문 전용 확인 기록)가 저장소에 있다 | assignment.md GEO와 검증; DATA_GUIDE.md |
| IS-11 | README(실행, 배포, 아키텍처, 기능/API 명세와 예제 요청, 미완료 항목, 실제 투입 시간)와 AI_WORKFLOW.md(도구, 핵심 프롬프트 2개, 검토 후 수정 사례 1개, 재사용 지침, 단계별 활용)가 사실대로 있다 | assignment.md AI 활용; 메일 |
| IS-12 | 지점 정보 하나(와 그 레코드의 updatedAt)를 원본 데이터 파일에서 고치면 다시 빌드한 결과의 화면, API, JSON-LD, sitemap lastmod가 함께 바뀐다(프로덕션은 같은 빌드를 git push로 배포) | DATA_GUIDE.md 단일 원본, 20분 리뷰 "작은 정보 변경" |
| IS-13 | (선택, 후순위) 착수 조건을 만족하면: 검색 결과와 상세 페이지에서 지도로 기준점, 반경, 지점 위치를 보고 마커에서 상세로 이동할 수 있으며, 지도가 실패해도 목록과 상세 정보는 온전하다. 착수 조건을 못 맞추면: 배포 대상 경로(package.json, pnpm-lock.yaml, src, tests, .env.example, vercel.json)에 지도 코드, 의존성, 환경변수가 없고, README 미완료 항목에 "지도: 필수 완성도 우선으로 제외"와 이유가 적혀 있다 | owner 선택 기능(지도), owner 결정으로 후순위; assignment.md "선택 기능 가점 없음, 필수 완성도 우선" |
| IS-14 | 기준 위치 검색 조건이 URL에 반영되어 링크를 열면 같은 결과가 초기 HTML에 렌더링되고, 링크 복사 버튼이 있다. 현재 위치 좌표는 URL에 남지 않는다 | owner 선택 기능(URL 공유); 위치 개인정보 |
| IS-15 | 평가자가 README의 "평가 기준 대응표"에서 채점표 20개 세부항목마다 근거 위치(파일 경로, URL, 테스트 이름, 재현 명령)를 한 번에 찾고, 표의 링크와 경로가 모두 실제로 존재한다 | assignment.md 평가 기준(세부항목 각 5점, 근거 없음 0점) |
| IS-16 | 지원자가 `doc/review-prep.md`(5분 구조 설명 대본, 작은 정보 변경 10분 절차 체크리스트, 주요 결정과 이유 Q&A, 남은 작업)를 갖고 있고, 리뷰 전에 직접 읽고 변경 절차를 한 번 손으로 리허설했다 | DATA_GUIDE.md 20분 리뷰 구성; 평가표 "리뷰·변경" |
| IS-17 | 결정 이유, AI 제안을 사람이 바꾼 사례, 사용한 프롬프트, 투입 시간이 작업 중 발생 즉시 `doc/decisions.md`, `AI 활용 기록`, `투입 시간 기록`에 쌓이고, README와 AI_WORKFLOW.md는 이 기록에서만 인용한다(사후 기억으로 쓰지 않음) | 평가표 "단계별 활용, 수정 근거, 재사용 지침"; 실제 투입 시간 기재 요구 |
| IS-18 | 병원 검색 사이트에 맞는 디자인 기준(방향, 색과 글꼴과 간격 토큰, 컴포넌트별 상태, 검색 화면 상태표)이 `DESIGN.md` 에 정해져 있고, 지원자가 승인한 390px/1440px 시안을 따라 화면이 구현되며, 구현 화면은 DESIGN.md 토큰만 쓰고 WCAG 2.2 AA 핵심 항목(대비, 포커스, 터치 영역, 키보드, 리플로우)을 통과한다 | 평가표 프런트 디자인 15점(반응형, 정보 위계와 일관성, 키보드와 라벨); assignment.md "디자인 단계의 AI 활용 기록"; 의료기관 사이트의 신뢰, 가독성 요구 |
| GAP-1..GAP-18 | 저장소가 비어 있어 IS-1..IS-18 각각이 존재하지 않음 (GAP-k = IS-k 미구현) | 과제 제출물 전부가 아직 없음 |

### Must have
- 원본 데이터는 제공 `clinics.json` 바이트 그대로 `data/clinics.json` 한 곳. API, 상세 HTML, JSON-LD, sitemap, 검색 화면 기준 위치 목록이 모두 이 파일에서 파생.
- 거리 계산, 필터링, 입력 검증은 서버(Route Handler, 서버 컴포넌트)에서만. 클라이언트는 API 응답을 표시만 함.
- 모든 페이지 noindex 유지와 가상기관 안내 표시, 운영 전환 방법 문서화.
- 마감 2026-12-10 16:00 KST (메일 기준; assignment.md의 18:00보다 이른 쪽).
- 증거 상시 기록 규칙(모든 todo 공통): 각 todo를 끝낼 때 (1) `doc/decisions.md` 에 그 todo에서 내린 결정마다 `결정 | 이유 | 버린 대안 | 근거 파일/URL` 한 줄, (2) `AI 활용 기록` 에 AI 제안을 사람 또는 검토가 바꾼 사건마다 `시각 | 단계 | AI 제안 | 문제 | 수정 | 근거(커밋/파일)` 한 줄과, 그 단계에서 쓴 핵심 프롬프트 요지, (3) `투입 시간 기록` 에 작업 구간 `시작 | 종료 | todo | 비고`를 추가한다. 세 파일은 추가만 하고(append-only) 실행 리드 한 명만 쓴다(병렬 작업자는 리드에게 내용을 넘김). 기록이 빠진 todo는 완료로 치지 않는다.
- 지도(T7)는 선택 기능이며 맨 뒤에 둔다. 착수 조건: T12가 끝나 필수 검증이 모두 통과했고, 판정 시각이 2026-12-10 10:00:00 KST 미만. 판정자는 실행 리드이며 판정과 시각을 `doc/decisions.md` 에 기록. 조건을 못 맞추면 지도를 만들지 않고 README 미완료 항목에 이유와 함께 적는다. 지도 관련 의존성, 환경변수, 테스트는 T7 안에서만 추가한다.
- 디자인 확정(T14) 전에는 화면 스타일과 화면 컴포넌트(T4의 globals.css 토큰, T5, T6)를 만들지 않는다. T14의 시안은 지원자 승인 후에만 기준이 되며, 승인 내용과 수정 요청은 `doc/decisions.md`, 디자인 단계 AI 활용은 `AI 활용 기록` 에 기록한다.
- 의료기관 화면 원칙: 빨강은 오류 표시에만, 운영/휴무/주차 여부는 색만이 아니라 글자로 표시, 후기, 평점, 효능, 이용자 수 같은 의료 광고성 문구와 가짜 근거 금지, 이모지 아이콘 금지(아이콘이 필요하면 새 의존성 없이 인라인 SVG).

### Must NOT have (guardrails, anti-slop, scope boundaries)
- 로그인, 예약, 결제, 진단 챗봇, 관리자/쓰기 기능, 영문 페이지.
- 유료 API, API 키가 필요한 지도, 지도 이동거리 API, 별도 서버/Kubernetes, DB.
- FAQPage/리뷰/평점 마크업, llms.txt, 화면에 없는 필드의 JSON-LD(전화번호, 가격, 평점 등).
- 실제 진료, 효능, 실제 주소처럼 보이는 정보 추가.
- 비밀값 커밋. `.env*`는 `.env.example`만 커밋.
- 사용자 승인 없는 커밋, 푸시, 배포, 롤백, 저장소 생성, 초대.

## Verification strategy
- Test decision: tests-after per deliverable, 같은 todo 안에서 구현과 테스트를 함께 완성. Vitest 5.x(도메인, Route Handler 직접 호출), Playwright 1.65.x(Chromium, 실제 `next build && next start` 대상), Node 스크립트(HTML 수집/메타/JSON-LD 대조, html-validate).
- Acceptance and real-surface checks:
  - `pnpm typecheck && pnpm lint && pnpm test` 통과 (S1-S6 API 수준 포함).
  - `pnpm build && pnpm start` 후 `pnpm test:e2e` 통과 (S6 페이지 404, S7, S8, 390/1440 넘침 검사, 키보드, JS 비활성 상세 HTML, URL 공유; 지도는 T7을 수행한 경우에만 map.spec 추가).
  - `pnpm verify:geo <BASE_URL>` 가 로컬과 배포 URL 모두에서 전 항목 PASS.
  - 배포 URL에서 `curl -sI https://<prod>/` 가 쿠키 없이 200 + HTTPS.
- Failure controls: 없음. 재시도, 타임아웃, 캡을 새로 도입하지 않음. 검색 화면의 "다시 시도" 버튼은 사용자 조작이지 자동 재시도가 아님. Playwright의 위치 거절은 `addInitScript`로 `navigator.geolocation.getCurrentPosition`을 code 1 오류로 스텁하고, API 실패는 `page.route` 주입으로 재현(실제 장애나 대기 시간 사용 금지). T7을 수행하면 OSM 타일 요청을 자동화에서 `page.route('https://tile.openstreetmap.org/**', r => r.abort())` 로 차단(OSM 정책 4절 봇 요청 금지).
- Evidence: `doc/verification/` (제출물) — 각 todo의 Evidence 경로 참조.

## Execution strategy
### Parallel execution waves
- Wave 1: T1 (스캐폴드, 의존성, 데이터 이동, CI 파일). 모든 후속 작업의 공통 준비.
- Wave 2: T2 (도메인 코어; T3, T4가 소비) ∥ T14 (디자인 확정: DESIGN.md, 상태표, HTML 시안, 지원자 승인; T4, T5, T6이 소비). 쓰는 파일이 겹치지 않음(T14는 DESIGN.md와 doc/design/ 만). T14의 지원자 승인이 늦어지면 T3(API)는 T2만으로 먼저 진행할 수 있고, T4는 승인 후 시작.
- Wave 3: T3 (API) ∥ T4 (사이트 셸, SEO 기반 파일). 쓰는 파일이 겹치지 않음.
- Wave 4: T10 (GitHub 비공개 저장소, 첫 커밋/푸시; 사용자 승인) ∥ T5 (상세/목록 페이지) ∥ T6 (검색 화면). T10은 T1-T4 결과만 푸시해 계정/CI 문제를 일찍 드러냄. T5는 T4 셸, T6은 T3 API 계약과 T4 셸을 소비. 쓰는 파일이 겹치지 않음(T10은 git 상태와 원격만).
- Wave 5: T11 (Vercel 첫 배포; 사용자 `vercel login`, T10 저장소 연결) ∥ T8 (E2E; T5, T6 화면 소비) ∥ T9 (GEO 검증 스크립트; T5, T6 HTML 소비). 셋은 쓰는 파일이 겹치지 않음. T11 이후 커밋은 승인 시 `git push`로 자동 재배포.
- Wave 6: T12 (T5, T6, T8, T9 결과를 푸시해 재배포한 프로덕션 기준 검증, 스키마 검증, LLM 본문 확인, 변경 리허설). 여기까지가 필수 범위 완료.
- Wave 7 (선택, 조건부): T7 지도. 착수 조건(T12 완료 + 2026-12-10 10:00:00 KST 미만)을 만족할 때만. 만족하지 않으면 T7을 "제외"로 닫고 바로 Wave 8.
- Wave 8: T13 (README 대응표, review-prep, AI_WORKFLOW, VERIFICATION 정리, 최종 커밋/푸시/배포, 평가자 초대, 제출 정보). T7이 끝났거나 제외로 닫힌 뒤.
- 증거 상시 기록: 모든 웨이브에서 todo 완료 시 Must have의 "증거 상시 기록 규칙"을 적용(리드 단독, append-only이므로 병렬 웨이브와 쓰기 충돌 없음).
- 공유 로컬 자원: `.next` 빌드 디렉터리와 포트(개발 3000, E2E 3100)는 한 번에 한 작업만 `pnpm build`/`pnpm start` 를 실행한다. 같은 웨이브의 병렬 작업은 코드 작성까지 병렬, 빌드 기반 수용 검사는 직렬.

### Dependency matrix
| Todo | Writes (files, shared state) | Depends on (reason) | Blocks |
| --- | --- | --- | --- |
| T1 | package.json, pnpm-lock.yaml, tsconfig.json, next.config.ts(초기), eslint.config.mjs, vitest.config.ts, playwright.config.ts(초기), .gitignore, data/, assignment/, .github/workflows/ci.yml, doc/decisions.md, AI 활용 기록, 투입 시간 기록(생성과 계획 단계 기록), `git init` 상태 | 없음 | T2-T14 (설치된 의존성(T14는 Playwright로 시안 렌더), 디렉터리 구조, 기록 파일) |
| T2 | src/lib/clinics.ts, src/lib/geo.ts, src/lib/search.ts, src/lib/search-query.ts, src/lib/format.ts, tests/unit/** | T1 (의존성, data/clinics.json 위치) | T3, T4, T5, T6 (도메인 함수와 타입) |
| T3 | src/app/api/clinics/route.ts, src/app/api/clinics/[id]/route.ts, src/lib/api-response.ts, tests/api/** | T2 (search, 검증 함수) | T6 (API 계약), T8, T9 |
| T4 | src/lib/site.ts, src/app/layout.tsx, src/app/globals.css, src/app/not-found.tsx, src/components/SiteHeader.tsx, src/components/SiteFooter.tsx, src/components/DemoNotice.tsx, src/app/sitemap.ts, src/app/robots.ts, next.config.ts(헤더), vercel.json, .env.example | T1 (next.config.ts 초기본 소유권 이전), T2 (sitemap이 clinics 목록 사용), T14 (globals.css 토큰과 헤더, 안내 배너 모양의 원천; 승인된 시안) | T5, T6 (레이아웃, 디자인 토큰), T9 |
| T5 | src/app/clinics/page.tsx, src/app/clinics/[slug]/page.tsx, src/lib/jsonld.ts, src/components/ClinicFacts.tsx, src/components/OpeningHoursTable.tsx, src/components/FaqList.tsx, tests/unit/jsonld.test.ts | T2 (데이터, 거리), T4 (레이아웃, 토큰, site URL), T14 (상세/목록 시안과 컴포넌트 명세) | T7 (상세 지도 삽입 위치), T8, T9 |
| T6 | src/app/page.tsx, src/components/search/** (SearchForm, SearchResults, ResultCard, ShareLinkButton, useClinicSearch) | T3 (API 계약, 오류 형식), T4 (레이아웃), T14 (검색 시안, 상태표, 컴포넌트 상태) | T7 (결과 지도 삽입 위치), T8 |
| T7 (선택) | src/components/map/** (ClinicMap, ClinicMapLazy), T5/T6 페이지 파일의 지도 삽입 부분, leaflet CSS import, package.json/pnpm-lock.yaml(leaflet 의존성), .env.example(NEXT_PUBLIC_MAP_TILE_URL 줄), tests/e2e/map.spec.ts와 tests/e2e 공통 beforeEach(타일 차단), Vercel 환경변수 NEXT_PUBLIC_MAP_TILE_URL, doc/verification/map.md, T12 산출물 갱신(e2e-prod.txt, geo-prod.md, screenshots) | T12 (착수 조건: 필수 검증 완료; 같은 페이지 파일과 T12 검증 산출물을 다시 쓰므로 그 뒤로 직렬), 시각 조건 2026-12-10 10:00:00 KST 미만 | T13 |
| T8 | tests/e2e/**(map.spec 제외), playwright.config.ts(최종), doc/verification/screenshots/**, doc/verification/wcag.md, doc/verification/design-parity.md | T5, T6 (검증 대상 화면), T14 (시안 스크린샷과 토큰 대비값) | T12 |
| T9 | scripts/verify-geo.mjs, scripts/extract-main-text.mjs, .htmlvalidate.json, doc/verification/geo-local.md | T3, T4, T5, T6 (검증 대상 HTML: `/` 메타 포함, API) | T12 |
| T10 | GitHub 원격 pgkim42/upfall-clinic-finder (private), git remote, 첫 커밋 | T1-T4, T14 (CI가 통과하는 첫 코드: 스캐폴드, 도메인, API, 셸, 그리고 승인된 DESIGN.md와 시안), 사용자 승인 | T11 |
| T11 | Vercel 프로젝트, 환경변수 SITE_URL/SITE_INDEXABLE, 배포 상태, doc/verification/deploy.md | T10 (Git 연동), 사용자 `vercel login` | T12 |
| T12 | doc/verification/** (geo-prod.md, e2e-prod.txt, schema-validator.md, llm-body-check.md, geo-answers.md, manual-checks.md, change-rehearsal.md), T5, T6, T8, T9 결과의 커밋/푸시와 재배포 | T8, T9 (도구), T11 (배포 URL) | T7 (착수 조건), T13 |
| T13 | README.md(평가 기준 대응표, 주요 결정과 이유 포함), AI_WORKFLOW.md, doc/review-prep.md, doc/verification/README.md(VERIFICATION 색인), 최종 커밋, 평가자 협업자 초대 | T12 (검증 결과 인용), T7 (완료 또는 제외로 닫힘; README 미완료 항목과 대응표가 그 결과에 의존), doc/decisions.md, AI 활용 기록, 투입 시간 기록 (인용 원천), 사용자 승인과 평가자 GitHub ID | 없음 |
| T14 | DESIGN.md(저장소 루트), doc/design/mockups/**(정적 HTML과 mockup.css), doc/design/screenshots/**, scripts/render-mockups.mjs | T1 (Playwright 설치, data/clinics.json 위치, 기록 파일), 지원자 시안 승인 | T4, T5, T6 (토큰, 컴포넌트 명세, 시안), T8 (시안 대비 화면 비교 기준), T10 (첫 커밋에 포함) |

## Todos

- [x] 1. 프로젝트 스캐폴드, 의존성, 데이터 배치, CI
  What to do / Must NOT do: 작업 폴더 `/Users/pgkim/projects/upfall_candidate_assignment` 가 루트. `create-next-app`은 비어 있지 않은 폴더를 거부할 수 있으므로 `/tmp/cna-scaffold`에 `pnpm create next-app@16.5.1 <tmp> --ts --eslint --app --src-dir --no-tailwind --import-alias "@/*" --use-pnpm --disable-git --yes`(실행 전 `--help`로 플래그 확인)로 생성 후 루트로 복사. 제공 파일 이동: `clinics.json`, `cases.json` → `data/` (내용 변경 금지, 이동 전후 sha256 동일 확인), `assignment.md`, `assignment.pdf`, `DATA_GUIDE.md` → `assignment/`. `doc/drafts`, `doc/plans`는 유지. 의존성: `zod`(v4), dev `vitest`, `@playwright/test`, `html-validate`(지도 의존성은 T7에서만 추가), 그리고 `pnpm exec playwright install chromium`(T14 시안 렌더와 T8 E2E가 사용; CI는 e2e를 돌리지 않으므로 CI에는 넣지 않음). package.json scripts: `dev`, `build`, `start`, `lint`(eslint .), `typecheck`(tsc --noEmit), `test`(vitest run; `vitest.config.ts` 에 `include: ['tests/unit/**/*.test.ts', 'tests/api/**/*.test.ts']` 로 한정해 `tests/e2e/*.spec.ts` 를 vitest가 집지 않게 함, `@/*` 경로 alias 설정), `test:e2e`(playwright test), `verify:geo`(node scripts/verify-geo.mjs). `.gitignore`에 `.env*` 제외하되 `!.env.example`, `.vercel`, `test-results`, `playwright-report`. `.github/workflows/ci.yml`: push/PR에서 pnpm install --frozen-lockfile, typecheck, lint, test, build. `git init -b main` (커밋은 T10). 기록 파일 3개 생성(형식은 Must have "증거 상시 기록 규칙"): `doc/decisions.md`, `AI 활용 기록`, `투입 시간 기록`. 계획 단계 기록을 첫 항목으로 넣는다. 원천은 `doc/drafts/clinic-geo-site.md`(Decisions, Review ledger)와 이 계획서. decisions.md에는 owner 결정(스택, 호스팅, Private 저장소, URL 공유 포함, 지도 후순위, 영문 제외, 마감 16:00 해석)과 planner 기본값(반경 `<=`, noindex+robots 크롤 허용, 내과 medicalSpecialty 생략, 공유 URL 좌표 제외). AI 활용 기록에는 (a) 사람이 AI의 즉시 구현을 멈추고 계획부터 세우게 한 방향 전환, (b) 계획 검토 r1이 블로커 2건(IS-12 증명 부족, vitest가 e2e 스펙을 집는 문제)을 잡아 수정한 일, (c) 채용과제 관점 재검토로 증거 상시 기록, 채점표 대응표, 리뷰 준비 문서를 추가하고 지도를 후순위로 내린 일. 투입 시간 기록에는 시작 2026-12-08 18:26 KST와 계획 구간(종료 시각은 사용자 확인값). 이후 모든 todo가 같은 파일에 추가한다(T13 AI_WORKFLOW, README의 유일한 원천). Must NOT: Tailwind/UI 라이브러리 추가, 데이터 수정.
  Closes: GAP-9 (배포 재현 기반), GAP-17 (기록 파일과 계획 단계 기록), 전 GAP의 선행 조건
  Parallelization: Wave 1 | Blocked by: 없음 | Blocks: T2-T14
  References (executor has NO interview context - be exhaustive): assignment/DATA_GUIDE.md (데이터 그대로 사용), doc/drafts/clinic-geo-site.md Findings(도구 버전: node 24.22.3, pnpm 11.1.2, next 16.5.1, vitest 5.1.2, @playwright/test 1.65.2).
  Acceptance criteria (agent-executable): `pnpm typecheck && pnpm lint && pnpm build` 성공; `shasum -a 256 data/clinics.json data/cases.json` 가 이동 전 값과 동일; `git status` 가 저장소로 인식; `ls assignment data doc` 정상.
  QA scenarios: 기본 Next 페이지가 `pnpm dev`로 200. Evidence doc/verification/setup.md (명령과 sha256 기록)
  Recommended task executor category: setup/mechanical
  Commit: 승인되지 않음 (T10에서 승인 요청)

- [x] 2. 도메인 코어: 데이터 로더, Haversine, 검색, 입력 검증
  What to do / Must NOT do: `src/lib/clinics.ts`: `data/clinics.json` 정적 import, 타입 `Clinic`, `Preset`, `Specialty = '내과'|'피부과'|'치과'`; `getClinics()`, `getClinicById(id)`, `getClinicBySlug(slug)`, `getPresets()`, `getPresetById(id)`, `SPECIALTIES`(데이터에서 파생, 정렬 고정). 모듈 로드 시 zod 스키마로 데이터 형태 검증(틀리면 빌드 실패). `src/lib/geo.ts`: `haversineKm(a, b)` R=6371. `src/lib/search-query.ts`: zod 스키마 `parseSearchQuery(URLSearchParams)` → `{ok:true, value:{origin:{type:'preset',preset}|{type:'coordinates',latitude,longitude}, radiusKm:1|3|5|10, specialty:Specialty|null, saturdayOnly:boolean}} | {ok:false, issues:[{field,message}]}`. 규칙: `preset` 또는 (`lat` 와 `lng`) 중 정확히 하나; lat -90..90, lng -180..180, 유한수; `radiusKm` ∈ {1,3,5,10} 필수; `specialty` 생략/빈 값=전체, 그 외는 3종만; `saturday` ∈ {'true','false'} 생략=false; 같은 키 중복 시 400. 오류 메시지는 한국어, 입력값 반향 없이 필드명과 규칙만. `src/lib/search.ts`: `searchClinics(query)` → `{origin, results:[{clinic, distanceKm}]}`; 필터 `distanceKm <= radiusKm` AND 진료과 일치 AND (saturdayOnly → openingHours.saturday !== null); 정렬 거리 오름차순, 동률 id 오름차순. `src/lib/format.ts`: `formatKm`(소수 둘째 자리), `formatHours`, `saturdayLabel`, `parkingLabel` — 화면과 JSON-LD description, FAQ 외 문구가 같은 함수 사용. Must NOT: 거리 반올림 후 정렬, 현재 시각 기반 판정.
  Closes: GAP-1, GAP-3(검증 로직), GAP-12(단일 원본)
  Parallelization: Wave 2 | Blocked by: T1 | Blocks: T3, T4, T5, T6
  References: data/clinics.json (스키마: id, slug, name, address{country,city,district,display}, latitude, longitude, specialty, openingHours{weekdays{opens,closes}, saturday|null, sunday:null}, parking, source, updatedAt, faq[3]); data/cases.json searchCases S1-S4; assignment/DATA_GUIDE.md 거리/필터/정렬 절; 플래닝 eval에서 표준 Haversine으로 S1-S4 전부 재현 확인, 경계 근접 사례 seoul-station→C10 = 5.0392km(5km 반경 밖).
  Acceptance criteria: `pnpm vitest run tests/unit` 통과. 테스트는 `data/cases.json`을 읽어 S1-S4 각각 ID 순서 일치와 거리 |차| <= 0.05 단언(하드코딩 금지). 추가 단언: seoul-station 5km에 C10 미포함; 동률 정렬(동일 좌표 가짜 레코드로 id 오름차순); 검증 실패 표(lat=91, lng=181, radiusKm=-1, radiusKm=2, radiusKm=abc, preset+lat 동시, 둘 다 없음, lat만, specialty=안과, saturday=yes) 모두 ok:false.
  QA scenarios: 위 표 전부. Evidence doc/verification/unit-tests.txt (vitest 출력)
  Recommended task executor category: core logic
  Commit: 승인되지 않음

- [x] 3. 서버 API: 검색과 상세
  What to do / Must NOT do: `GET /api/clinics` (`src/app/api/clinics/route.ts`): `parseSearchQuery` → 실패 시 400 `{"error":{"code":"INVALID_QUERY","message":"검색 조건이 올바르지 않습니다.","issues":[{field,message}]}}`; 성공 시 200 `{"origin":{type,id?,label?,latitude,longitude},"filters":{radiusKm,specialty,saturdayOnly},"count":n,"results":[{id,slug,name,specialty,address:{display,district,city},latitude,longitude,distanceKm(반올림 전),openingHours,saturdayOpen,parking,url:"/clinics/<slug>"}]}`. `GET /api/clinics/[id]`: `id`는 지점 ID(`C01`) 정확 일치, 없으면 404 `{"error":{"code":"NOT_FOUND","message":"지점을 찾을 수 없습니다."}}`, 있으면 200 지점 전체 레코드 + url. `src/lib/api-response.ts`: `jsonOk`, `jsonError` 와 공통 래퍼 — 예기치 못한 예외는 500 `{"error":{"code":"INTERNAL_ERROR","message":"일시적인 오류가 발생했습니다."}}` 만 반환하고 서버 로그에 `console.error(JSON.stringify({level:'error', route, err: err.message, stack}))`; 400/404는 `console.info` 한 줄 JSON(route, status, issue 필드명만; 좌표 원값 기록 금지). 응답 헤더 `Cache-Control: no-store`(위치 기반 응답), `Content-Type: application/json; charset=utf-8`. Next 16 동적 세그먼트 `params`는 Promise이므로 `await`. Must NOT: 스택, 내부 경로, env 값을 응답에 포함.
  Closes: GAP-3, GAP-1(서버 처리)
  Parallelization: Wave 3 | Blocked by: T2 | Blocks: T6, T8, T9
  References: data/cases.json S1-S6; src/lib/search-query.ts, src/lib/search.ts (T2); Next.js 16 Route Handlers 문서 https://nextjs.org/docs/app/api-reference/file-conventions/route
  Acceptance criteria: `pnpm vitest run tests/api` 통과. 테스트는 Route Handler `GET`을 `new Request('http://localhost/api/clinics?...')`로 직접 호출: S1-S4 (cases.json 입력을 `preset`, `radiusKm`, `specialty`, `saturday` 쿼리로 변환) ID/거리 일치; S5 `lat=91&lng=127&radiusKm=3` 와 `preset=gangnam&radiusKm=-1` 각각 400 + body에 `stack`, `    at `, `/Users/`, `node_modules`, `process.env` 키 값 문자열 미포함; S6 `/api/clinics/C99` 404 와 `/api/clinics/C01` 200.
  QA scenarios: 위 + `curl -s 'localhost:3000/api/clinics?preset=gangnam&radiusKm=3'` 실제 서버 응답 확인. Evidence doc/verification/api-tests.txt
  Recommended task executor category: backend
  Commit: 승인되지 않음

- [x] 4. 사이트 셸, 환경 설정, noindex, sitemap, robots, 배포 설정
  What to do / Must NOT do: `src/lib/site.ts`: `siteUrl` = `process.env.SITE_URL` ?? (`VERCEL_PROJECT_PRODUCTION_URL` 있으면 `https://${...}`) ?? `http://localhost:3000`(끝 슬래시 제거); `isIndexable` = `process.env.SITE_INDEXABLE === 'true'`(기본 false); `SITE_NAME = '업폴 데모클리닉 (가상)'`. `src/app/layout.tsx`: `<html lang="ko">`, `metadataBase: new URL(siteUrl)`, 기본 title 템플릿 `%s | 업폴 데모클리닉 (가상)`, `robots: isIndexable ? {index:true,follow:true} : {index:false,follow:false}`, 건너뛰기 링크("본문으로 건너뛰기" → `#main`), `SiteHeader`(로고 텍스트 → `/`, 내비 "지점 검색" `/`, "전체 지점" `/clinics`), `DemoNotice`(모든 페이지 상단 고정 문구: "이 사이트는 Upfall 채용 과제용 가상 의료기관 데모입니다. 기관, 주소, 운영 정보는 실제가 아닙니다."), `<main id="main">`, `SiteFooter`(데이터 출처 "Upfall 채용 과제 공통 데이터 v1.0", 검색 노출 차단 안내). `next.config.ts` `headers()`: 전 경로 `X-Robots-Tag: noindex, nofollow`(isIndexable false일 때), `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`(브라우저 기본값을 명시; T7 지도를 붙여도 OSM 타일 정책의 Referer 요구를 충족하므로 no-referrer 금지). `src/app/sitemap.ts`: `/`, `/clinics`, `/clinics/<slug>` 10개, 상세 lastModified=레코드 updatedAt — 절대 URL(siteUrl). `src/app/robots.ts`: `User-agent: *`, `Allow: /`(noindex 메타를 읽을 수 있도록 크롤 허용), `Sitemap: <siteUrl>/sitemap.xml`. `src/app/not-found.tsx`: 404 안내 + `/`, `/clinics` 링크. `src/app/globals.css`: 승인된 `DESIGN.md` 의 토큰(색, 글꼴, 글자 크기, 간격, 반경, 포커스 링, 컨테이너 폭)을 CSS 변수로 그대로 옮기고(`doc/design/mockups/mockup.css` 의 토큰 블록과 같은 값), 기본 반응형 컨테이너, `:focus-visible` 포커스 링, `prefers-reduced-motion` 존중을 둔다. SiteHeader, SiteFooter, DemoNotice의 모양은 승인된 시안을 따른다. 새 토큰이 필요하면 DESIGN.md에 먼저 추가하고 decisions.md에 기록. 컴포넌트 CSS Modules는 원시 hex 값이 아닌 `var(--…)` 만 쓴다. `vercel.json`: `{"$schema":"https://openapi.vercel.sh/vercel.json","framework":"nextjs","regions":["icn1"]}`. `.env.example`: `SITE_URL=https://upfall-clinic-finder.vercel.app`, `SITE_INDEXABLE=false` 와 각 줄 설명 주석(지도 변수는 T7을 수행할 때만 추가). Must NOT: robots.txt에서 Disallow로 막기(noindex 메타를 못 읽게 됨), 비밀값 기본값.
  Closes: GAP-7, GAP-9(설정 파일, env 예시), GAP-6(전역 포커스/반응형 토큰)
  Parallelization: Wave 3 | Blocked by: T1, T2, T14 (시안 승인) | Blocks: T5, T6, T9
  References: assignment/DATA_GUIDE.md (noindex 유지, sitemap 범위, robots 접근 가능); Next.js metadata 파일 규약 https://nextjs.org/docs/app/api-reference/file-conventions/metadata/sitemap , /robots; OSM 타일 정책 https://operations.osmfoundation.org/policies/tiles/ 3.1절; Vercel 시스템 env https://vercel.com/docs/environment-variables/system-environment-variables
  Acceptance criteria: `pnpm build && pnpm start` 후 `curl -s localhost:3000/sitemap.xml` 에 `<loc>` 12개; `curl -s localhost:3000/robots.txt` 에 `Sitemap:`; `curl -sI localhost:3000/` 에 `x-robots-tag: noindex, nofollow`; HTML에 `<meta name="robots" content="noindex, nofollow">`; 존재하지 않는 경로 404 + 가상기관 문구.
  QA scenarios: `SITE_INDEXABLE=true pnpm build && pnpm start` 시 noindex 메타와 헤더가 사라짐(운영 전환 증거), 다시 false로 되돌림. Evidence doc/verification/shell-checks.md
  Recommended task executor category: frontend infra
  Commit: 승인되지 않음

- [x] 5. 지점 상세(SSG)와 전체 목록 페이지, 메타, JSON-LD, 내부 링크
  What to do / Must NOT do: 화면 구성, 정보 순서, 컴포넌트 모양은 승인된 `DESIGN.md` 와 `doc/design/mockups/clinics.html`, `clinic-c01.html` 시안을 따른다(시안과 다르게 해야 하면 decisions.md에 이유 기록). `src/app/clinics/[slug]/page.tsx`: `generateStaticParams` = 10개 slug, `export const dynamicParams = false`(미존재 slug → 404), `params` Promise await. `generateMetadata`: title `"{name} {specialty} 운영시간, 주차 안내"`, description `"{address.display}. 진료과 {specialty}, 평일 {opens}-{closes}, 토요일 {운영 시간 또는 휴무}, 주차 {가능/불가}. 과제용 가상 의료기관입니다."`(10개 모두 고유), `alternates.canonical: /clinics/{slug}`, openGraph title/description/url. 본문(시맨틱): breadcrumb(nav, `/` → `/clinics` → 현재), `h1` 이름, 가상기관 배지, `ClinicFacts`(dl: 주소, 진료과, 주차, 데이터 기준일 updatedAt, 출처), `OpeningHoursTable`(caption "운영시간", 행: 평일(월-금), 토요일, 일요일; 휴무 명시), `FaqList`(h2 "자주 묻는 질문", 각 질문 h3 + 답 p — 접힘 없이 본문에 노출), 내부 링크 섹션: "가까운 다른 지점"(같은 원본으로 이 지점 기준 Haversine 상위 3개, 거리 표기), "같은 진료과 지점"(목록), "다른 조건으로 지점 검색" 링크는 `/` 로만(상세 좌표를 검색 URL 파라미터로 넘기지 않음). JSON-LD `src/lib/jsonld.ts` `buildClinicJsonLd(clinic, siteUrl)`: `@context https://schema.org`, `@type MedicalClinic`, `@id {url}#clinic`, `name`, `url`(canonical 절대 URL), `description`(화면 표시와 같은 format 함수로 "진료과: {specialty}" 포함), `address`(PostalAddress: streetAddress=address.display, addressLocality=district, addressRegion=city, addressCountry=country), `geo`(GeoCoordinates lat/lng), `openingHoursSpecification`(Mo-Fr 1건, 토요일 있으면 1건; 일요일 없음), `medicalSpecialty`(피부과→`https://schema.org/Dermatology`, 치과→`https://schema.org/Dentistry`, 내과→속성 생략; schema.org MedicalSpecialty 열거에 내과 대응값 없음), `amenityFeature`(LocationFeatureSpecification name "주차", value boolean). `<script type="application/ld+json">`에 `JSON.stringify(...).replace(/</g,'\\u003c')`. `src/app/clinics/page.tsx`: 전체 10개 지점을 구(district)별로 묶은 정적 목록(이름 링크, 진료과, 평일/토요일 시간, 주차), 고유 title/description/canonical `/clinics`. Must NOT: 화면에 없는 필드를 JSON-LD에 추가, FAQ를 FAQPage 마크업으로, 상세 정보를 클라이언트 렌더링.
  Closes: GAP-4, GAP-7(메타, 내부 링크), GAP-8, GAP-12
  Parallelization: Wave 4 | Blocked by: T2, T4, T14 | Blocks: T7, T8, T9
  References: data/clinics.json; assignment/assignment.md GEO 절; https://schema.org/MedicalClinic, https://schema.org/MedicalSpecialty (Dermatology, Dentistry 존재, 내과 없음 — 플래닝 중 조회); Next.js generateStaticParams/dynamicParams 문서 https://nextjs.org/docs/app/api-reference/functions/generate-static-params
  Acceptance criteria: `tests/unit/jsonld.test.ts`: 10개 지점 각각 JSON-LD name/address.streetAddress/geo/openingHoursSpecification(opens, closes, 요일)/url 이 원본 레코드와 같고, 내과 지점에 medicalSpecialty 없음, `</script>` 주입 불가. 빌드 산출 HTML(`curl -s localhost:3000/clinics/c01`)에 JSON 없이도 주소 display, "내과", "09:00", "18:00", 토요일 "09:00-13:00", "주차 가능", FAQ 질문 3개 문자열 존재; `/clinics/c99` 404; title 10개 고유.
  QA scenarios: G1-G5 기대 사실(cases.json geoQuestions)이 각 상세 HTML 텍스트에 존재(C01 "09:00-18:00", C02 토요일 휴무 문구, C03 주차 가능, C04 치과, C08 "서울특별시 중구"+가상 주소). Evidence doc/verification/detail-html.md
  Recommended task executor category: frontend SSR/SEO
  Commit: 승인되지 않음

- [x] 6. 검색 화면: 폼, 현재 위치, 상태 처리, URL 공유
  What to do / Must NOT do: 화면 구성, 결과 카드 정보 순서, 상태별 화면은 승인된 `DESIGN.md`(검색 화면 상태표 포함)와 `doc/design/mockups/search-*.html` 시안 6개를 따른다. 상태표의 각 행(보이는 것, 다음 행동, 유지/초기화되는 입력과 포커스)이 아래 구현의 계약이며, 달라지면 DESIGN.md를 먼저 고치고 decisions.md에 기록. 검색 버튼은 대기, 로딩 상태에서 크기가 같아야 함(라벨과 로딩 표시를 같은 자리에서 교체). `src/app/page.tsx`(서버 컴포넌트, 동적): `searchParams`(Promise) 를 `parseSearchQuery` 로 해석. preset 기반 유효 쿼리면 서버에서 `searchClinics`로 초기 결과를 계산해 HTML에 렌더(URL 공유 SSR). 쿼리 없음 또는 `origin=current` 이면 초기 결과 없이 안내 문구. 잘못된 쿼리면 폼은 기본값 + "공유 링크의 조건이 올바르지 않습니다" 안내. 메타: 고유 title "가까운 지점 찾기", description, canonical `/`(쿼리 제외). 클라이언트 `SearchForm`: `<form role="search" aria-label="지점 검색">`; fieldset/legend "기준 위치": 라디오 "현재 위치 사용" + 데이터 preset 3개(label 텍스트=preset.label); `<label for>` 연결된 select "반경"(1, 3, 5, 10km, 기본 3), select "진료과"(전체 + SPECIALTIES), checkbox "토요일 운영 지점만"; 제출 버튼 "검색". 제출 흐름: 현재 위치 선택 시 `navigator.geolocation.getCurrentPosition`(timeout 10000ms, maximumAge 60000 — 브라우저 API 옵션, 재시도 아님) → 성공 시 `lat`/`lng` 로 `/api/clinics` 호출; 실패(code 1 거절, 2, 3, API 미지원) 시 `role="alert"` "현재 위치를 사용할 수 없습니다. 아래 기준 위치 중 하나를 선택해 검색하세요." 표시 후 포커스를 첫 preset 라디오로 이동(S7). preset 선택 시 `/api/clinics?preset=…` 호출. 상태: 로딩(결과 영역 `aria-busy="true"`, "검색 중입니다…" 텍스트, 버튼 비활성), 오류(네트워크 실패 또는 비 2xx: `role="alert"` "검색 결과를 불러오지 못했습니다." + "다시 시도" 버튼이 같은 조건 재요청, 400이면 issues 메시지 표시), 결과 없음("조건에 맞는 지점이 없습니다" + 반경 넓히기/조건 해제 제안), 결과(요약 `h2` "{기준 위치}에서 {r}km 이내 {n}곳, 가까운 순" 을 `aria-live="polite"` 영역에 공지; `<ol>` 카드: 순번, 이름 링크 `/clinics/{slug}`, 거리 `formatKm`, 진료과, 평일 시간, 토요일 운영/휴무, 주차). 결과 수신 후 포커스는 요약 heading(tabIndex -1)으로. 상태 단일 출처: 서버 초기 결과는 클라이언트 상태의 초기값으로만 쓰고, 이후 결과는 오직 클라이언트의 `/api/clinics` 응답. URL 공유: 제출 시 `window.history.replaceState(null, '', '/?preset=gangnam&radiusKm=3&specialty=내과&saturday=true')`(Next 14.1+ 네이티브 History API 연동; `router.replace`는 서버 컴포넌트 재렌더로 결과가 이중 갱신되므로 쓰지 않음; 현재 위치면 `origin=current`만, 좌표 미기록), "검색 조건 링크 복사" 버튼(`navigator.clipboard.writeText`, 실패 시 읽기 전용 input에 URL 표시 + 선택), 복사 결과 `aria-live` 공지. 오래된 응답 무시(AbortController로 이전 요청 취소). Must NOT: 클라이언트에서 거리 계산/필터링, 좌표를 URL/로그에 남기기, 자동 재시도.
  Closes: GAP-1(화면), GAP-2, GAP-5, GAP-6(라벨, 키보드), GAP-14
  Parallelization: Wave 4 | Blocked by: T3, T4, T14 | Blocks: T7, T8
  References: T3 API 계약(위 JSON 형태); data/clinics.json presets; cases.json S7, S8; assignment/assignment.md 프런트 절.
  Acceptance criteria: 로컬 서버에서 `/?preset=gangnam&radiusKm=3` HTML(curl)에 C01, C02, C07, C06, C03 이름이 이 순서로 존재; `/?preset=seoul-station&radiusKm=1&specialty=피부과` HTML에 결과 없음 문구; `/?lat=91` 은 오류 안내(500 아님). 인터랙션 단언은 T8.
  QA scenarios: T8 S7, S8, 키보드, URL 공유. Evidence doc/verification/search-ssr.md
  Recommended task executor category: frontend interaction/a11y
  Commit: 승인되지 않음

- [x] 7. (선택, 후순위) 지도 (검색 결과, 상세)
  What to do / Must NOT do: 착수 판정 먼저: T12가 완료(필수 검증 전부 통과)되었고 현재 시각이 2026-12-10 10:00:00 KST 미만인지 확인해 `doc/decisions.md` 에 판정과 시각을 기록. 조건 불충족이면 아래 구현을 하지 않고 "제외"로 닫는다: 지도 코드, 의존성, 환경변수를 추가하지 않았음을 `git grep -n leaflet -- package.json pnpm-lock.yaml src tests .env.example vercel.json` 0건(계획, 기록 문서는 검사 대상 아님)으로 확인하고, T13이 README 미완료 항목에 "지도: 선택 기능, 필수 완성도 우선 원칙에 따라 제외" 와 판정 시각을 적도록 넘긴다. 조건 충족 시 구현: 의존성 `pnpm add leaflet@1.9.4 react-leaflet@5.0.0` 와 dev `@types/leaflet`; `.env.example` 에 `NEXT_PUBLIC_MAP_TILE_URL=https://tile.openstreetmap.org/{z}/{x}/{y}.png` 와 설명 주석; Vercel Production 환경변수 `NEXT_PUBLIC_MAP_TILE_URL` 추가(사용자 승인). `src/components/map/ClinicMap.tsx`(client, react-leaflet 5): props `{center:{lat,lng,label}, radiusKm?, markers:[{id,name,lat,lng,href,index}], height}`; `TileLayer url={process.env.NEXT_PUBLIC_MAP_TILE_URL || 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'}`(빌드 시 인라인되는 값; 빈 문자열도 기본값으로 떨어지도록 `||`) + attribution `&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors`(항상 보이게); 기준점은 구분 색 `CircleMarker`, 반경은 `Circle`(radiusKm*1000 m), 지점은 `CircleMarker` + 번호 Tooltip(목록 순번과 동일) + Popup 내 상세 링크; 반경 원 또는 마커 범위로 `fitBounds`. 이미지 아이콘 사용 금지(번들러 아이콘 경로 문제 회피). `leaflet/dist/leaflet.css` import. `ClinicMapLazy.tsx`: `next/dynamic(..., {ssr:false, loading: 지도 자리 표시})`. 접근성: 지도 컨테이너 `role="region"` `aria-label="지도: {기준 위치} 주변 검색 결과 {n}곳"`, 지도 아래 "지도 정보는 위 목록과 같습니다" 문구; 목록이 1차 정보원. 레이아웃: 390px에서는 목록 아래 높이 280px, 1440px에서는 결과 목록 오른쪽 sticky 컬럼(높이 560px). 상세 페이지: 지점 단일 마커 지도(높이 240px), 상세 텍스트 정보 아래. 타일 로드 실패는 지도 영역만 영향(목록/상세 텍스트 정상). Must NOT: API 키가 필요한 타일, 타일 사전 다운로드, 제한적 Referrer-Policy.
  Closes: GAP-13
  Parallelization: Wave 7 (조건부) | Blocked by: T12 완료, 시각 조건 2026-12-10 10:00:00 KST 미만 | Blocks: T13
  References: https://operations.osmfoundation.org/policies/tiles/ (정책 요약 1-4절), react-leaflet 5 문서 https://react-leaflet.js.org/ , leaflet 1.9.4 (react-leaflet 5.0.0 peer react ^19, 플래닝 중 npm view 확인).
  Acceptance criteria: 제외로 닫는 경우: `doc/decisions.md` 에 판정 기록, `git grep -n leaflet -- package.json pnpm-lock.yaml src tests .env.example vercel.json` 0건(계획, 기록 문서는 검사 대상 아님), `.env.example` 에 지도 변수 없음. 구현하는 경우: `pnpm typecheck && pnpm lint && pnpm test && pnpm build` 성공(SSR에서 window 참조 오류 없음); `tests/e2e/map.spec.ts` 추가(공통 `beforeEach` 에 OSM 타일 차단 `page.route('https://tile.openstreetmap.org/**', r => r.abort())`): 결과 지도 `.leaflet-container` 존재, CircleMarker 수 = 결과 수 + 1, attribution 텍스트 "OpenStreetMap" 보임, 상세 페이지 지도 1개; 지도를 붙인 뒤 전체 `pnpm test:e2e`(responsive 390/1440 넘침 검사 포함) 재통과; 승인 후 커밋/푸시로 재배포한 프로덕션에서 `pnpm verify:geo https://<prod>` FAIL 0 과 `BASE_URL=https://<prod> pnpm test:e2e` 재통과로 T12 산출물(geo-prod.md, e2e-prod.txt, screenshots)을 갱신하고 커밋 SHA 기록.
  QA scenarios: 타일 차단 상태로도 지도 컨테이너와 마커가 렌더되고 목록과 상세 텍스트가 정상. Evidence doc/verification/map.md (판정, 구현 시 테스트 출력과 스크린샷 경로)
  Recommended task executor category: frontend
  Commit: 승인되지 않음

- [x] 8. E2E와 화면 증거 (Playwright)
  What to do / Must NOT do: `playwright.config.ts`: `baseURL = process.env.BASE_URL ?? 'http://localhost:3100'`, BASE_URL 없을 때 `webServer: { command: 'pnpm build && pnpm start --port 3100', port: 3100, reuseExistingServer: false, timeout: 180000 }`(낡은 서버 재사용으로 인한 거짓 통과 방지, 개발 서버 3000과 분리; BASE_URL 기본값도 `http://localhost:3100`; timeout은 webServer 명령에 `next build` 가 포함되어 Playwright 기본 60초를 넘을 수 있으므로 이 한 설정에만 적용), projects: `mobile-390`(viewport 390x844, isMobile, hasTouch), `desktop-1440`(1440x900). 테스트 파일 `tests/e2e/`: (a) `search.spec.ts`: preset 강남 + 3km → 결과 5곳 순서 C01,C02,C07,C06,C03(카드의 data-clinic-id), 강남+내과+토요일 → 2곳, 서울역+1km+피부과 → 결과 없음 문구, 홍대+3km+치과 → C10; 현재 위치 성공: `context.grantPermissions(['geolocation'])` + `setGeolocation(강남 좌표)` → 결과 5곳. (b) `fallback.spec.ts` S7: `addInitScript`로 getCurrentPosition을 `{code:1, PERMISSION_DENIED:1}` 오류 콜백으로 스텁 → "현재 위치 사용" 선택, 검색 → alert 문구, 포커스가 preset 라디오, 강남 선택 후 검색 → 결과 5곳. (c) `error.spec.ts` S8: `page.route('**/api/clinics?**', r => r.abort('failed'))` → alert + "다시 시도" 버튼; `page.unroute` 후 버튼 클릭 → 결과; 500 fulfill 케이스도 동일. 로딩 상태: 응답을 수동 해제하는 route(Promise로 보류) 동안 `aria-busy=true`와 "검색 중" 텍스트 단언 후 해제(타이머 대기 금지). (d) `a11y-keyboard.spec.ts`: Tab/Space/화살표/Enter만으로 preset 선택, 반경 변경, 제출, 첫 결과 링크로 Tab 이동 후 Enter → 상세 도착; 모든 input/select에 접근 가능한 이름(`getByLabel`로 찾기). (e) `responsive.spec.ts`: `/`, 결과 상태, `/clinics`, `/clinics/c01` 에서 `document.documentElement.scrollWidth <= window.innerWidth` 단언 + full-page 스크린샷을 `doc/verification/screenshots/{project}-{page}.png`로 저장. (f) `no-js.spec.ts`: `javaScriptEnabled:false` 컨텍스트로 `/clinics/c01`..`c10` 텍스트에 주소, 진료과, 평일 시간, 주차 문구, FAQ 질문 3개 존재; `/clinics/c99` 응답 status 404 (S6 페이지). (g) `share.spec.ts`: 강남+내과+토요일 검색 후 URL에 `preset=gangnam&radiusKm=3&specialty=…&saturday=true`; 그 URL을 JS 비활성 컨텍스트로 열면 결과 2곳이 HTML에 있음; 현재 위치 검색 후 URL에 `lat`/`lng` 없음. (h) `design.spec.ts`: 검색 버튼의 `getBoundingClientRect()` 폭과 높이가 대기 상태와 로딩 상태(응답 보류 route로 유지)에서 같음; 모든 입력, 선택, 버튼, 결과 링크의 터치 영역이 390px 프로젝트에서 44x44 CSS px 이상; 키보드 포커스 이동 시 각 요소의 `:focus-visible` 외곽선이 보이고 다른 요소에 가려지지 않음; 320px 폭 컨텍스트 하나에서 `/`, `/clinics/c01` 가로 스크롤 없음(WCAG 1.4.10). 이어서 `doc/verification/wcag.md` 에 WCAG 2.2 AA 표(1.4.3/1.4.11 대비: DESIGN.md 토큰 조합의 대비 계산값과 실제 화면 계산 색 일치, 2.4.7/2.4.11 포커스, 2.5.8 터치 영역, 2.1.1/2.1.2 키보드, 1.4.10/1.4.12 리플로우와 글자 간격, 해당 없는 항목은 N/A)를 PASS/FAIL과 근거(테스트 이름, 스크린샷)로 기록하고, `doc/verification/design-parity.md` 에 승인 시안 스크린샷(doc/design/screenshots)과 구현 스크린샷(doc/verification/screenshots)을 화면과 폭별로 나란히 두고 다른 점과 그 이유를 적는다. FAIL은 고치거나 DESIGN.md "수용한 한계" 절에 지원자 승인과 함께 기록. 지도 관련 스펙은 T7이 수행될 때만 T7에서 추가. Must NOT: `waitForTimeout`, 실제 위치/네트워크 장애 의존.
  Closes: GAP-2, GAP-5, GAP-6, GAP-10(S6 페이지, S7, S8 자동 증거), GAP-14, GAP-18(구현 화면의 WCAG와 시안 일치 증거)
  Parallelization: Wave 5 | Blocked by: T5, T6, T14 (시안 대비 비교 기준) | Blocks: T12
  References: cases.json S1-S8; T6 화면 문구; Playwright geolocation/permissions/route/addInitScript 문서 https://playwright.dev/docs/emulation#geolocation , https://playwright.dev/docs/network
  Acceptance criteria: `pnpm test:e2e` 두 프로젝트 모두 통과, 단일 실행에서 재시도 없이(`retries: 0`). 스크린샷 파일 생성. `doc/verification/wcag.md` 에 FAIL 0(또는 DESIGN.md 수용한 한계에 지원자 승인 기록), `doc/verification/design-parity.md` 에 세 화면 x 두 폭 비교 존재. `grep -rnE '#[0-9a-fA-F]{3,8}\b' src --include=*.css --include=*.tsx` 결과가 `src/app/globals.css` 의 토큰 정의 블록뿐.
  QA scenarios: 위 전부. Evidence doc/verification/e2e-local.txt + doc/verification/screenshots/
  Recommended task executor category: QA automation
  Commit: 승인되지 않음

- [x] 9. GEO 검증 스크립트 (HTML 수집, 메타, JSON-LD 대조, HTML 유효성)
  What to do / Must NOT do: `scripts/verify-geo.mjs <BASE_URL> [--out file.md]`: User-Agent `upfall-clinic-finder-verify/1.0`로 `fetch`(JS 실행 없음). 검사: `/sitemap.xml` 200 + `<loc>` 12개 = 기대 URL 집합; `/robots.txt` 200 + `Sitemap:` 줄; sitemap 각 URL 200; 페이지별 `<title>`, `meta description` 존재 + 전 페이지 간 고유; `link rel=canonical` = `BASE_URL + path`(쿼리 없음); `meta robots` noindex + `X-Robots-Tag` 헤더; 가상기관 문구 포함; 상세 10개: JSON-LD 파싱 → `@type MedicalClinic`, name/address/geo/openingHoursSpecification/url 을 `data/clinics.json` 레코드와 대조, 그리고 같은 값이 `<main>` 텍스트에 표시되는지(이름, address.display, 평일/토 시간 문자열) 대조; 상세 HTML에 `/` 또는 `/clinics` 내부 링크 존재; `/clinics/c99` 와 `/api/clinics/C99` 404; `/api/clinics?lat=91&lng=127&radiusKm=3` 400 + 스택 문자열 없음. 각 항목 PASS/FAIL 표를 markdown으로 출력, FAIL 있으면 exit 1. `html-validate` 를 수집한 HTML 문자열에 적용(설정 `html-validate:recommended`, 프레임워크 산출물 특성상 필요한 규칙 완화는 근거 주석과 함께 `.htmlvalidate.json`에 기록)하고 결과 요약 포함. `scripts/extract-main-text.mjs <URL>`: HTML에서 `<main>` 내부 텍스트만 추출(script/style 제거), LLM 본문 전용 확인 입력용. Must NOT: JS 렌더링 브라우저로 HTML 수집(초기 HTML 검증 목적 위반).
  Closes: GAP-10(HTML, 스키마 구조, 메타 검증), GAP-7, GAP-8
  Parallelization: Wave 5 | Blocked by: T3, T4, T5, T6 | Blocks: T12
  References: assignment/DATA_GUIDE.md GEO 확인 절; data/clinics.json; html-validate 문서 https://html-validate.org/
  Acceptance criteria: 로컬 `pnpm build && pnpm start` 상태에서 `pnpm verify:geo http://localhost:3000 --out doc/verification/geo-local.md` exit 0, FAIL 0. 의도적 실패 확인: `data` 사본 대조값 하나를 바꾼 임시 실행에서 해당 항목 FAIL + exit 1(검사 자체가 실패를 잡는지), 원복.
  QA scenarios: 위. Evidence doc/verification/geo-local.md
  Recommended task executor category: verification tooling
  Commit: 승인되지 않음

- [x] 10. GitHub 비공개 저장소 생성과 첫 푸시
  What to do / Must NOT do: 실행 직전 사용자 승인 요청(저장소 생성 + 푸시). 승인 시 `gh auth status` 로 활성 계정 `pgkim42` 확인, 커밋은 eval `commit` 네임스페이스(`commit.draft()` → `d.commit(subject, body)`)로, 메시지는 Conventional Commits. `gh repo create pgkim42/upfall-clinic-finder --private --source . --remote origin --push`. 푸시 후 GitHub Actions CI 결과 확인(`gh run watch` 대신 `gh run list --limit 1` 결과를 완료까지 대기하는 단일 watch 작업). 커밋 전 `git ls-files | grep -E '^\.env'` 결과가 `.env.example`만인지, 비밀값 패턴(`gho_`, `ghp_`, `sk-`, `vercel_`) grep 0건 확인. Must NOT: 다른 계정(pgkim00, olympos-dev)으로 생성, public 생성.
  Closes: GAP-9(저장소)
  Parallelization: Wave 4 | Blocked by: T1-T4, T14, 사용자 승인 | Blocks: T11
  References: doc/drafts/clinic-geo-site.md Decisions(Private, 이름).
  Acceptance criteria: `gh repo view pgkim42/upfall-clinic-finder --json visibility -q .visibility` = `PRIVATE`; CI 최근 실행 conclusion `success`.
  QA scenarios: 비밀값 grep 0건. Evidence doc/verification/repo.md
  Recommended task executor category: delivery
  Commit: 이 todo에서 승인 요청

- [x] 11. Vercel HTTPS 배포, 환경변수, 로그/롤백 리허설
  What to do / Must NOT do: 사용자에게 `vercel login` 직접 실행 요청(대화형 인증; 에이전트가 대신 입력하지 않음). 이후 `vercel whoami` 확인. `vercel link --yes --project upfall-clinic-finder`, Git 연동 `vercel git connect`(Private 저장소 연동 권한은 Vercel GitHub App 설치가 필요하면 사용자에게 안내). 환경변수 Production: `SITE_URL`(최종 프로덕션 도메인, `https://upfall-clinic-finder.vercel.app` 가 다르면 실제 값), `SITE_INDEXABLE=false`(지도 변수는 T7 수행 시에만). 프로덕션 배포(`git push` 트리거 또는 `vercel --prod`), 배포 후 SITE_URL이 실제 도메인과 다르면 수정 후 재배포. 익명 접근 확인(`curl -sI` 200, Deployment Protection이 프로덕션을 막지 않는지). 로그 확인 리허설: `/api/clinics?lat=91&lng=127&radiusKm=3` 호출 후 `vercel logs <deployment-url>`(CLI 버전의 실제 플래그는 `vercel logs --help`로 확인)에서 info 로그 한 줄 관찰. 롤백 리허설(사용자 승인 후): T11 안에서 두 번째 프로덕션 배포를 직접 만든 뒤(승인 후 `vercel redeploy <첫 배포 URL>` 를 프로덕션 대상으로 실행하거나 빈 커밋 푸시; 정확한 플래그는 `vercel redeploy --help` 로 확인) `vercel rollback <이전 배포 URL>` → 확인 → `vercel promote <최신 배포 URL>` 로 복귀, 각 단계 출력 기록. Must NOT: 토큰을 파일/문서에 기록, 프로덕션 보호 해제 외 계정 설정 변경.
  Closes: GAP-9
  Parallelization: Wave 5 | Blocked by: T10, 사용자 `vercel login` | Blocks: T12 (롤백 리허설은 두 번째 프로덕션 배포가 생긴 뒤, T12 전에 수행)
  References: vercel.json(T4); Vercel CLI 54.9.1; https://vercel.com/docs/cli/rollback , https://vercel.com/docs/cli/logs , https://vercel.com/docs/deployments/instant-rollback
  Acceptance criteria: `curl -sI https://<prod>/` HTTP/2 200, `https://<prod>/sitemap.xml` 의 `<loc>` 접두사가 `https://<prod>/` (이 시점에는 상세 페이지가 아직 배포 전일 수 있어 URL별 200 확인은 T12에서); 로그 한 줄과 롤백/복귀 출력 기록.
  QA scenarios: 위. Evidence doc/verification/deploy.md
  Recommended task executor category: delivery/infra
  Commit: 배포는 이 todo에서 승인 요청

- [x] 12. 배포본 검증, 스키마 검증, LLM 본문 확인, 변경 리허설
  What to do / Must NOT do: (a) `pnpm verify:geo https://<prod> --out doc/verification/geo-prod.md` FAIL 0. (b) `BASE_URL=https://<prod> pnpm test:e2e` 통과 → `doc/verification/e2e-prod.txt`. (c) Schema Markup Validator(https://validator.schema.org/) 에 상세 URL 10개(최소, 진료과별 1개씩 C01, C02, C04는 스크린샷 포함) 입력, 오류/경고 수 기록 → `schema-validator.md`; Google Rich Results Test는 MedicalClinic이 리치 결과 유형이 아니므로 참고로만 기록 여부 판단. 브라우저 조작이 필요하면 사용자 탭 사용 승인 또는 사용자 직접 수행 후 결과 기록. (d) LLM 본문 전용 확인: G1-G5 각각 `node scripts/extract-main-text.mjs https://<prod>/clinics/<slug>` 출력만 컨텍스트로 모델에 질문(시스템 지시: "제공된 본문만 근거로 답하고, 근거 문장을 인용하라"), 모델 ID, 질문, 답, 근거 URL, 기대 사실(cases.json expectedFact) 일치 여부, 오류 여부를 `llm-body-check.md` 표로 기록. 실행 수단은 eval `completion`(사용 모델 ID 그대로 기록). (e) G1-G5 답과 근거 URL 표(`geo-answers.md`). (f) S7/S8/화면 상태 수동 확인: 실제 브라우저에서 위치 권한 거절, DevTools Network "Block request URL"로 `/api/clinics` 차단 후 재시도, 결과 없음 — 절차와 결과, 스크린샷 → `manual-checks.md`(사용자가 직접 수행하거나 사용자 승인 하의 브라우저 도구). (g) 변경 리허설(리뷰 대비): 로컬 브랜치에서 C01 평일 closes 18:00→18:30 변경(`data/clinics.json` 의 weekdays.closes, 해당 FAQ 답 문구, C01 updatedAt을 리허설 날짜로) → `pnpm test` 통과(검색 결과와 거리는 시간과 무관하므로 불변), 로컬 build/start 후 `/api/clinics/C01`, `/clinics/c01` 화면 텍스트, JSON-LD openingHoursSpecification 모두 18:30, `/sitemap.xml` 의 c01 `<lastmod>` 가 새 updatedAt 인지 확인 → 원복(프로덕션 배포하지 않음; 프로덕션은 같은 빌드 경로를 git push로 탄다는 점을 T11 배포 기록으로 근거), 수정 파일 1개였음을 `git diff --stat`로 기록 → `change-rehearsal.md`.
  Closes: GAP-10, GAP-12, GAP-8(검증), GAP-16(변경 리허설 절차의 원천)
  Parallelization: Wave 6 | Blocked by: T8, T9, T11 (T5, T6, T8, T9 결과 커밋/푸시는 사용자 승인 후, 재배포된 커밋 SHA를 각 검증 문서 머리에 기록) | Blocks: T7 (착수 조건), T13
  References: cases.json geoQuestions G1-G5; assignment/DATA_GUIDE.md GEO 확인 절(본문만 제공, 기록 항목); https://validator.schema.org/
  Acceptance criteria: 위 파일 7개 존재, geo-prod FAIL 0, e2e-prod 통과, G1-G5 5건 모두 기대 사실 일치 또는 불일치 사유 기록.
  QA scenarios: 위. Evidence doc/verification/*.md
  Recommended task executor category: verification
  Commit: 승인되지 않음

- [x] 13. 제출 문서와 최종 제출
  What to do / Must NOT do: `README.md`(한국어): 개요와 배포 URL, 가상기관/noindex 안내; 실행(요구 버전, `pnpm install`, `pnpm dev`, `pnpm test`, `pnpm test:e2e`, `pnpm verify:geo`); 아키텍처(디렉터리 트리, 데이터 흐름 그림: data/clinics.json → src/lib → API/SSG 상세/JSON-LD/sitemap, 렌더링 방식 표: `/` 동적 SSR, `/clinics` 정적, `/clinics/[slug]` SSG, API 동적); 기능 명세; API 명세(파라미터 표: preset, lat, lng, radiusKm, specialty, saturday — 타입, 허용값, 기본값; 응답 예시; 오류 코드 400/404/500; 예제 요청 curl 4개 이상: S1, S2, 좌표 검색, S5, S6); GEO 적용 내역과 noindex 운영 전환 절차(실정보 교체 → `SITE_INDEXABLE=true` → 재배포 → Search Console 제출); 배포(Vercel 설정, vercel.json, 환경변수 표, 재배포, 로그 확인, 롤백 절차 — T11 실제 명령/출력 근거); 리뷰 대비 "정보 변경 방법"(T12 g); "주요 결정과 이유"(`doc/decisions.md` 에서 리뷰에서 물을 만한 결정 8-12개를 골라 `결정 | 이유 | 버린 대안` 표로, 전체 목록은 링크); "평가 기준 대응표"(assignment.md 평가 기준의 6개 항목 x 세부항목 20행, 열 `항목 | 세부항목 | 근거 위치(파일 경로, 배포 URL, 테스트 이름) | 확인 방법(명령 또는 절차)`, 근거가 없는 행은 비우지 말고 "미충족: 이유"로 적음); 미완료 항목과 알려진 한계(실제 수행 결과 기준, 없는 척 금지; T7을 제외로 닫았다면 "지도: 선택 기능, 필수 완성도 우선 원칙에 따라 제외"와 판정 시각); 실제 투입 시간(`투입 시간 기록` 구간 합계와 구간표, 시작 2026-12-08 18:26 KST, 사용자 확인 받은 값). `AI_WORKFLOW.md`: 사용 도구(하니스, 모델 ID, 사용 MCP/CLI), 단계별 활용(설계/디자인/구현/배포/검증 각각 무엇을 AI에 맡기고 무엇을 사람이 결정했는지 — 이 계획의 owner 결정 목록 근거), 핵심 프롬프트 2개(원문 대신 지시의 요지만 적음), 검토 후 수정 사례 1개 이상(`AI 활용 기록` 항목에서만 선택: 후보는 즉시 구현을 멈추고 계획부터 세운 방향 전환, 계획 검토 r1의 블로커 2건 수정, 채용과제 관점 재검토로 지도 후순위와 증거 상시 기록 도입, 실행 중 생긴 테스트 실패와 수정 커밋), 재사용 가능한 작업 지침(체크리스트 형태: 계획과 독립 검토 먼저, 단일 원본, 서버 검증, noindex, 검증 스크립트 순서, 증거 상시 기록, 선택 기능은 필수 검증 후). `doc/review-prep.md`(지원자 본인용): (1) 5분 구조 설명 대본(데이터 흐름 그림 1개와 디렉터리 순서), (2) 작은 정보 변경 10분 체크리스트(T12 g 리허설 명령 그대로: 어느 파일 어느 필드, `pnpm test`, 로컬 확인 URL 3개, 커밋/푸시, 프로덕션 확인, 롤백 방법), (3) 판단 근거 Q&A(`doc/decisions.md` 에서 "왜 X인가, 왜 Y가 아닌가" 형식으로 10개 내외: Next.js, SSG, JSON 원본, 서버 검증, noindex+크롤 허용, 내과 medicalSpecialty 생략, 공유 URL 좌표 제외, 지도 후순위, 디자인 방향과 결과 카드 정보 순서 등), (4) 남은 작업과 운영 전환 순서. 지원자에게 review-prep.md를 직접 읽고 (2)를 로컬에서 한 번 손으로 따라 해 달라고 요청하고, 수행 시각을 `투입 시간 기록` 에 기록. `doc/verification/README.md`: 검증 산출물 색인과 요약 표(S1-S8, G1-G5, HTML, 스키마). 최종: 사용자 승인 후 커밋/푸시 → 프로덕션 반영 확인 → 제출 커밋 SHA 기록. 사용자에게 평가자 GitHub ID를 받아 `gh api -X PUT repos/pgkim42/upfall-clinic-finder/collaborators/<id> -f permission=pull`(승인 후). 제출 메일용 요약(저장소 링크, 제출 커밋, 접속 URL) 제공. Must NOT: 투입 시간 추정치 기입(사용자 확인값만), 실행하지 않은 검증을 완료로 기재.
  Closes: GAP-11, GAP-9(절차 문서), GAP-15, GAP-16, GAP-17(기록에서 인용)
  Parallelization: Wave 8 | Blocked by: T12, T7(완료 또는 제외로 닫힘), 사용자 승인, 평가자 ID | Blocks: 없음 (문서 커밋은 검증된 코드 커밋 이후이므로 `doc/verification/README.md` 에 "검증한 배포 커밋 SHA"와 "제출 커밋 SHA" 를 함께 적고, 두 커밋 사이 diff가 문서뿐임을 `git diff --stat <verified>..<submission>` 으로 기록)
  References: assignment/assignment.md 제출 절; 메일(README 항목, .env.example, 검증 결과, AI_WORKFLOW.md, 키/토큰 금지); doc/drafts/clinic-geo-site.md Decisions; doc/verification/*.
  Acceptance criteria: README에 요구 6개 항목(실행, 배포, 아키텍처, 기능/API 명세, 미완료 항목, 투입 시간) 헤딩 존재; AI_WORKFLOW.md에 4개 요구 요소(도구, 프롬프트 2개, 수정 사례, 재사용 지침) 존재; 저장소 HEAD = 프로덕션 배포 커밋(`vercel inspect` 또는 대시보드의 커밋 SHA 일치); 평가자 초대 상태 pending/accepted. 평가 기준 대응표: 20행 존재, 항목과 세부항목 이름이 assignment/assignment.md 평가 기준 표의 문구와 동일(6개 항목, 세부항목 4+3+2+3+4+4), 표에 적힌 모든 저장소 경로가 `test -e` 로 존재하고 모든 배포 URL이 `curl -s -o /dev/null -w '%{http_code}'` 로 200(404 근거로 적은 URL은 404)인지 스크립트로 확인한 결과를 submission.md에 기록. review-prep.md에 4개 절 존재, 지원자의 직접 리허설 기록이 투입 시간 기록에 있음. AI_WORKFLOW.md의 수정 사례와 프롬프트가 각각 AI 활용 기록의 항목을 가리키고, 프롬프트는 원문 대신 요지로 적음. 투입 시간은 순서를 고정: 지원자 리허설과 T13 작업 구간을 투입 시간 기록에 먼저 마감 기록한 뒤 README 합계를 쓰고, 이후 제출 커밋까지의 구간은 README에 "제출 마무리" 한 줄로 추가해 최종 README 합계 = 최종 투입 시간 기록 구간 합계. T7을 제외로 닫았다면 README 미완료 항목에 지도 제외 문구와 판정 시각이 있음(`grep` 으로 확인).
  QA scenarios: README의 curl 예제를 프로덕션에 그대로 실행해 문서와 같은 상태 코드. Evidence doc/verification/submission.md
  Recommended task executor category: documentation/delivery
  Commit: 이 todo에서 승인 요청

- [x] 14. 디자인 확정: DESIGN.md, 검색 화면 상태표, 정적 HTML 시안, 지원자 승인 (실행 순서상 Wave 2, T4 앞)
  What to do / Must NOT do: 실행 직전 `skill://frontend` 를 읽고, 그 라우팅에 따라 이번 작업에 해당하는 참고 문서만 전부 읽는다: `references/design/README.md`, `references/design/grounding.md`(이상 상태와 갭 기록), `references/design/design-system-architecture.md`(DESIGN.md 구조), `references/design/_INDEX.md` 로 Layer B 후보 2-3개를 고른 뒤 정확히 하나만 전부 읽기, Layer A는 정보 전달형 화면이므로 `references/design/taste-skill.md`, `references/perfection/craft-floor.md`, `references/perfection/state-and-flow.md`. 색과 글꼴 조회는 `python3 -B "$FRONTEND_DIR/references/ui-ux-db/scripts/search.py" "healthcare clinic finder" --design-system -p "Upfall Clinic Finder"`(FRONTEND_DIR=/Users/pgkim/.local/share/omp-superkit/skills/frontend, `--persist` 쓰지 않음). 읽은 문서, 고른 Layer B와 이유를 DESIGN.md "0. 조사 기록"에 남긴다. 디자인 방향: 신뢰와 가독성을 우선하는 정보 전달형(연출형 랜딩, 글래스, 그라데이션 히어로, 장식용 배지와 통계 타일 금지). `DESIGN.md`(저장소 루트) 내용: (0) 조사 기록; (1) 방향 한두 문장과 기억에 남을 한 가지(예: 결과 카드에서 거리와 운영 여부가 한눈에 읽힘); (2) 토큰: 기본색(차분한 청록 또는 남색 계열 단계값), 중립색 단계값, 의미색(오류는 빨강 계열만, 안내, 성공), 각 글자색/배경색 조합의 대비 계산값(본문 4.5:1 이상, 큰 글자와 컨트롤 테두리 3:1 이상), 글꼴(시스템 한글 글꼴 스택, 새 웹폰트 의존성 없음), 글자 크기 단계(본문 16px 이상), 줄 간격, 간격 단계, 반경, 포커스 링, 컨테이너 폭과 390/1440 레이아웃 규칙; (3) 컴포넌트와 상태: DemoNotice, SiteHeader, SearchForm(기준 위치 라디오 그룹, 반경 select, 진료과 select, 토요일 checkbox, 검색 버튼 대기/로딩/비활성, 크기 고정), ResultSummary, ResultCard(정보 순서: 순번, 지점명, 거리, 진료과, 평일 시간, 토요일 운영 또는 "토요일 휴무" 글자, 주차 가능/불가 글자, 상세 링크), StatusNotice(로딩, 결과 없음과 반경 넓히기/조건 해제 제안, 위치 권한 거절과 기준 위치 선택 안내, 오류와 다시 시도), ShareLinkButton(대기/복사됨/복사 실패 시 URL 표시), ClinicFacts, OpeningHoursTable, FaqList, Breadcrumb, 404; 각 상태의 모양과 포커스 표시; (4) 검색 화면 상태표(`state-and-flow.md` 형식: 상태마다 결정 사실, 보이는 것, 다음 행동, 요청과 효과, 보이면 안 되는 것, 끝나는 조건, 유지되는 입력/선택/포커스와 초기화되는 것): 첫 화면, 공유 링크로 연 결과(서버 렌더), 공유 링크 조건 오류, 위치 확인 중, 위치 권한 거절/불가, 검색 로딩, 결과, 결과 없음, 400 응답, 네트워크/500 오류와 다시 시도; (5) 의료기관 화면 원칙(Must have의 원칙 그대로); (6) 수용한 한계(초기에는 비어 있음); (7) 갭 기록(`grounding.md` 4절 형식, 시안 확인에서 나온 차이와 해결). 정적 HTML 시안: `doc/design/mockups/mockup.css`(DESIGN.md 토큰을 CSS 변수로, T4가 globals.css로 그대로 옮길 블록), 검색 화면은 상태별 파일 6개: `search-initial.html`(첫 화면), `search-results.html`(강남 3km 결과 5곳, 실제 데이터 값), `search-loading.html`, `search-empty.html`(서울역 1km 피부과), `search-location-denied.html`, `search-error.html`(다시 시도 버튼), `clinics.html`(10개 지점 구별 목록), `clinic-c01.html`(C01 상세: 주소, 진료과, 운영시간 표, 주차, FAQ 3개, 내부 링크); 값은 `data/clinics.json` 과 `data/cases.json` S1 기대값을 손으로 옮기되 바꾸지 않음. `scripts/render-mockups.mjs`: Playwright로 각 시안을 390x844와 1440x900에서 full-page 스크린샷 → `doc/design/screenshots/{page}-{390|1440}.png`(검색은 상태별 파일도). 렌더 후 `bun "$FRONTEND_DIR/scripts/perfection/check-draft-guard.ts" doc/design/mockups DESIGN.md` 실행, exit 0이 될 때까지 수정. 시안 확인: 스크린샷을 직접 보고 가로 넘침, 정보 순서, 대비, 상태 표시를 점검해 갭 기록에 적고 고친 뒤, 지원자에게 ask 도구로 스크린샷(이미지)과 요약을 보여 주고 승인 또는 수정 요청을 받는다. 수정 요청은 반영 후 다시 렌더하고 다시 묻는다. 승인 시각과 내용은 `doc/decisions.md`, 지원자가 바꾼 디자인 결정과 AI 제안의 차이는 `AI 활용 기록`(디자인 단계 AI 활용 근거), 구간은 `투입 시간 기록`. Must NOT: 이미지 생성 시안, Tailwind나 UI 라이브러리, 웹폰트 의존성, 이모지 아이콘, 후기/평점/효능/이용자 수 같은 문구, 실제 병원처럼 보이는 로고나 사진, 승인 전 T4/T5/T6 화면 코드 작성.
  Closes: GAP-18, GAP-6(반응형과 포커스, 터치 영역 기준), GAP-5(상태별 화면 정의)
  Parallelization: Wave 2 | Blocked by: T1, 지원자 시안 승인 | Blocks: T4, T5, T6, T8, T10
  References: `skill://frontend` 와 위에 적은 참고 문서(경로는 플래닝 중 존재 확인); assignment/assignment.md 프런트엔드 절과 평가 기준 프런트 디자인; assignment/DATA_GUIDE.md(가상기관 표시, 실제 진료/효능 추가 금지); data/clinics.json; data/cases.json S1, S3, S7, S8; WCAG 2.2 https://www.w3.org/TR/WCAG22/
  Acceptance criteria: `DESIGN.md` 에 (0)-(7) 절 존재, 모든 글자/배경 토큰 조합에 대비 계산값이 있고 기준 미달 0건; 검색 화면 상태표에 위 10개 상태 행 존재; `doc/design/screenshots/` 에 search 상태 6개, clinics, clinic-c01 각각 390과 1440 PNG 존재(총 16장); 시안 HTML에서 `document.documentElement.scrollWidth <= innerWidth`(render-mockups.mjs가 각 렌더에서 단언); draft-guard exit 0; 시안 HTML 파일(`doc/design/mockups/*.html`)에 원시 hex 값 없음(hex는 DESIGN.md 토큰 표와 mockup.css 토큰 블록에만); decisions.md에 지원자 승인 기록(시각, 승인한 스크린샷 목록, 요청한 수정).
  QA scenarios: 390px에서 결과 카드 정보 순서와 "토요일 휴무" 글자가 보임; 오류 상태에만 빨강 계열; 위치 거절 상태에 기준 위치 안내와 다음 행동이 보임. Evidence doc/design/screenshots/, DESIGN.md, doc/decisions.md
  Recommended task executor category: frontend design
  Commit: 승인되지 않음 (T10 첫 커밋에 포함, T10에서 승인 요청)

## Final verification wave
- [x] F1. Plan compliance audit
- [x] F2. Code quality review
- [x] F3. Real manual QA
- [x] F4. Ideal-state fidelity

## Commit strategy
사용자는 현재 계획 작성까지만 승인했다. 커밋, 저장소 생성/푸시, 배포, 롤백 리허설, 협업자 초대는 각각 T10, T11, T13 시점에 별도 승인을 받는다. 승인되면 eval `commit` 네임스페이스로 커밋하고 Conventional Commits 형식을 따른다. 활성 GitHub 계정은 pgkim42여야 한다.

## Success criteria
| IS | Delivering todo(s) | Proving QA scenario | Evidence |
| --- | --- | --- | --- |
| IS-1 | 2, 3, 6 | T2 S1-S4 단위, T3 S1-S4 API, T8 search.spec | doc/verification/unit-tests.txt, api-tests.txt, e2e-local.txt |
| IS-2 | 6 | T8 fallback.spec (S7), T12 f 수동 | doc/verification/e2e-local.txt, manual-checks.md |
| IS-3 | 2, 3 | T3 S5/S6 API 테스트, T9 400/404 검사 | doc/verification/api-tests.txt, geo-prod.md |
| IS-4 | 5 | T5 HTML 문자열 검사, T8 no-js.spec, T9 표시 대조 | doc/verification/detail-html.md, e2e-local.txt, geo-prod.md |
| IS-5 | 6 | T8 error.spec (S8, 로딩), search.spec 결과 없음, T12 f | doc/verification/e2e-local.txt, manual-checks.md |
| IS-6 | 14, 4, 6 (T7 수행 시 7) | T8 responsive.spec, a11y-keyboard.spec, 스크린샷 | doc/verification/screenshots/, e2e-local.txt |
| IS-7 | 4, 5, 6 | T9 sitemap/robots/title/description/canonical/noindex/내부 링크 검사 | doc/verification/geo-prod.md |
| IS-8 | 5 | T5 jsonld.test, T9 JSON-LD 대조, T12 c Schema Markup Validator | doc/verification/geo-prod.md, schema-validator.md |
| IS-9 | 1, 4, 10, 11, 13 | T11 curl HTTPS, 로그/롤백 리허설, README 절차 | doc/verification/deploy.md, README.md |
| IS-10 | 8, 9, 12 | T12 산출물(geo-prod, e2e-prod, schema-validator, llm-body-check, geo-answers, manual-checks, change-rehearsal) | doc/verification/README.md, doc/verification/geo-answers.md |
| IS-11 | 13 | T13 헤딩/요소 검사, curl 예제 재실행 | doc/verification/submission.md |
| IS-12 | 2, 4, 5, 12 | T12 g 변경 리허설 | doc/verification/change-rehearsal.md |
| IS-13 | 7 (선택), 13 (제외 시 README 기재) | 구현 시 T7 map.spec과 전체 e2e/verify:geo 재통과; 제외 시 T7 판정 기록, `git grep -n leaflet -- package.json pnpm-lock.yaml src tests .env.example vercel.json` 0건(계획, 기록 문서는 검사 대상 아님), README 미완료 항목 | doc/verification/map.md, doc/decisions.md, README.md |
| IS-14 | 6 | T8 share.spec, T6 SSR 검사 | doc/verification/search-ssr.md, e2e-local.txt |
| IS-15 | 13 | T13 대응표 20행, 경로 `test -e` 와 URL 상태 코드 스크립트 확인 | README.md, doc/verification/submission.md |
| IS-16 | 12, 13 | T12 g 변경 리허설을 대본화한 review-prep.md 4개 절, 지원자 직접 리허설 기록 | doc/review-prep.md, 투입 시간 기록 |
| IS-17 | 1, 전 todo, 13 | 각 todo 완료 시 기록 규칙 적용(기록 없는 todo는 미완료), T13에서 AI_WORKFLOW 인용이 AI 활용 기록 항목을 가리키고 README 시간 합계 = 투입 시간 기록 합계 | doc/decisions.md, AI 활용 기록, 투입 시간 기록, doc/verification/submission.md |
| IS-18 | 14, 4, 5, 6, 8 | T14 수용 기준(DESIGN.md 절, 대비값, 상태표, 시안 스크린샷, draft-guard, 지원자 승인 기록), T8 design.spec과 wcag.md, design-parity.md, 원시 hex grep | DESIGN.md, doc/design/screenshots/, doc/decisions.md, doc/verification/wcag.md, doc/verification/design-parity.md |
