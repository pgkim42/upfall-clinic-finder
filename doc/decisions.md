# 결정 기록

형식: `결정 | 이유 | 버린 대안 | 근거 파일/URL`. 추가만 한다(append-only). 실행 리드만 쓴다.

## 계획 단계 (2026-12-08)

### 지원자(owner) 결정

| 결정 | 이유 | 버린 대안 | 근거 |
|---|---|---|---|
| 스택: Next.js 16 App Router + TypeScript | SSG 상세, Route Handler API, sitemap/robots, 메타를 한 앱에서 처리 | Astro, SvelteKit | doc/drafts/clinic-geo-site.md Decisions |
| 호스팅: Vercel | 어댑터 없이 배포, HTTPS, 로그, 롤백 기본 제공 | Cloudflare Workers + @opennextjs/cloudflare 1.20.20 (어댑터 변환 단계, 빌드/실행 환경변수 이중 설정, 무료 3MiB 제한) | https://opennext.js.org/cloudflare , https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/ |
| 저장소: pgkim42/upfall-clinic-finder, Private + 평가자 초대 | 지원자 선택 | Public | doc/drafts/clinic-geo-site.md |
| 선택 기능: 검색 조건 URL 공유 포함 | 테스트, 근거 URL에 도움 | 미포함 | doc/drafts/clinic-geo-site.md |
| 지도: 선택, 후순위(필수 검증 완료 + 2026-12-10 10:00:00 KST 미만일 때만) | 과제 문서 "선택 기능 가점 없음, 필수 완성도 우선" | 필수로 포함 | assignment/assignment.md |
| 영문 페이지 제외 | 필수 완성도 우선 | 포함 | assignment/assignment.md |
| 디자인 확정 단계(T14)를 구현 전에 둠 | 병원 검색 사이트에 맞는 정보 위계와 일관성, 디자인 단계 AI 활용 기록 | 구현하면서 디자인 결정 | doc/drafts/clinic-geo-site.md |
| 마감 12/10(목) 16:00 KST로 해석 | 메일(16:00)과 assignment.md(18:00) 중 이른 쪽 | 18:00 | 메일, assignment/assignment.md |

### 근거 기반 기본값(planner)

| 결정 | 이유 | 버린 대안 | 근거 |
|---|---|---|---|
| 반경 포함 경계 `distance <= radius` | "반경 안쪽"; 경계 근처 유일 사례 서울역→C10 5.0392km는 어느 해석이든 제외 | `<` | assignment/DATA_GUIDE.md, 계획 단계 Haversine 재현 |
| 데이터는 data/clinics.json 하나를 import (DB 없음) | 쓰기 기능 불필요, 단일 원본, 리뷰 변경이 1파일 | SQLite, 관리형 DB | assignment/DATA_GUIDE.md |
| 모든 페이지 noindex 메타 + X-Robots-Tag, robots.txt는 Allow + Sitemap | 크롤러가 noindex를 읽으려면 크롤 허용 필요 | robots.txt Disallow | assignment/DATA_GUIDE.md |
| JSON-LD medicalSpecialty: 피부과 Dermatology, 치과 Dentistry, 내과는 생략(설명 문구로 표기) | schema.org MedicalSpecialty 열거에 내과 대응값 없음 | 임의 값 사용 | https://schema.org/MedicalSpecialty |
| 공유 URL에 현재 위치 좌표를 넣지 않음(origin=current만) | 위치 개인정보 노출 방지 | 좌표 포함 | 계획 T6 |
| 디자인 방향: 신뢰와 가독성 우선 정보 전달형, 렌더한 HTML 시안 승인 | 의료기관 검색은 연출보다 빠른 판독이 중요 | 이미지 생성 시안, 연출형 랜딩 | skill://frontend 라우터 |

## 실행 단계

| 결정 | 이유 | 버린 대안 | 근거 |
|---|---|---|---|
| (T1) next.config의 create-next-app 기본 `cacheComponents`, `partialPrefetching` 제거 | searchParams를 쓰는 동적 페이지에 Suspense 경계를 강제, 계획에 불필요 | 기본값 유지 | next.config.ts |
| (T1) pnpm 11의 sharp, unrs-resolver 빌드 스크립트 비허용 유지 | next/image 최적화를 쓰지 않음 | 허용 | pnpm-workspace.yaml |
| (T1 검증) typecheck = `next typegen && tsc --noEmit` | Next 16 전역 타입(LayoutProps)은 typegen이 생성, CI에서 build 전에 typecheck가 실패했음 | tsc 단독 | doc/verification/setup.md |
| (T2) 검색 정렬과 필터를 `rankClinics` 순수 함수로 분리 | 동률(ID 오름차순) 규칙을 가짜 데이터로 테스트 | searchClinics 안에 내장 | src/lib/search.ts, tests/unit/search.test.ts |
| (T14 재시도, 지원자 결정 19:58 KST) 디자인 레퍼런스를 getdesign.md의 Perplexity(검색 화면 구조, 청록 남색 글자색, 청록 포인트) + NerdWallet(비교 결과 카드, 민트 면, 얇은 선)로 교체, 첫 화면은 큰 검색창 + 기준 위치와 필터 알약 버튼(왼쪽 박스 폼 제거) | 1차 시안(IBM Carbon 계열)이 사내 관리 도구처럼 보여 병원 검색 사이트의 신뢰감과 첫인상이 없음 | getdesign.md 헬스케어 항목(Letters, Hims, Impilo, Patch, Healthy Together, Alike: 유료이고 마케팅 랜딩 분석), Oura 따뜻한 바탕, NerdWallet 단독, 왼쪽 폼 유지 | https://getdesign.md/perplexity/design-md , https://getdesign.md/nerdwallet/design-md |
| (T14, 지원자 결정 20:20 KST) 실행 버튼 색을 청록 #016A71(연구안 teal-60)로, 링크 밑줄 유지 | 브랜드 색이 더 드러남; 대비 통과 | 남색 #0B2833(Perplexity 흑연 버튼 원칙) | doc/super-research/20261208-194901/SYNTHESIS.md, HANDOFF.md 5절 |
| (T14, 지원자 결정 20:20 KST) 반경: 카드 12px, 컨트롤 8px, 태그 4px, 알약 999px | KRDS 10px, Perplexity 12px, NerdWallet 8px; 4px 카드 레퍼런스 없음 | 현행 4px | 같은 근거 |
| (T14, 연구 반영) 색 등급 규칙(등급 차 50→4.5:1, 40→3:1), 컨트롤 테두리 #788A8F→#6f777a, 굵기 400/700 두 개, 반투명 면과 선을 불투명 값으로, 대비 스크립트를 scripts/design-tokens/ 로 | 테두리가 3.09:1로 기준에 붙어 있었음; 맑은 고딕에 600 없음; 대비 표를 명령 하나로 재현 | 현행 유지 | doc/super-research/20261208-194901/HANDOFF.md 4절 |
| (T14) 칩 높이 44px, 글자 크기, 컨테이너 1024px, 바탕 #FBFBFB 는 현행 유지 | 연구도 바꿀 필요 낮음으로 판단 | 칩 40px, KRDS 크기표, 1200px, 흰 바탕 | HANDOFF.md 5절 |
| (T14 승인, 20:30 KST) 디자인 시안 3차 승인: Perplexity 구조 + NerdWallet 결과 카드 + 토큰 연구 반영, 라이트 테마만, 결과 한 열, 링크는 "상세 보기" 하나, 모바일 검색 버튼은 필터 아래 | 지원자가 doc/design/screenshots/ 16장(search 6상태, clinics, clinic-c01 x 390/1440) 확인 후 승인 | 1차 IBM 시안(반려), 2차 시안(토큰 연구 전) | DESIGN.md 7절, doc/design/screenshots/ |
| (T4 준비) globals.css 는 승인된 mockup.css 를 토큰 블록과 공용 컴포넌트 클래스까지 그대로 옮기고, 페이지는 시안의 클래스 이름을 그대로 쓴다 | 승인 시안과 구현의 차이를 최소화(시안 대비 비교가 쉬움), CSS Modules로 다시 쪼개면 리뷰 설명과 시간 비용 증가 | 컴포넌트별 CSS Modules | DESIGN.md, doc/design/mockups/mockup.css |
| (T7 판정, 2026-12-08 21:08 KST) 지도 착수: T12 완료(필수 검증 전부 통과), 판정 시각이 기한 2026-12-10 10:00 KST 이전이라 계획 조건 충족. leaflet 1.9.4 + react-leaflet 5.0.0 + OSM 표준 타일로 결과/상세 지도 구현. Vercel 환경변수 NEXT_PUBLIC_MAP_TILE_URL 은 추가하지 않음(코드 기본값이 같은 OSM URL 이라 불필요, 별도 승인 회피) | 계획 T7 착수 조건, 목록이 1차 정보원이고 지도는 보조 | 제외로 닫기 | doc/plans/clinic-geo-site.md T7 |

## 제출 후 점검

| 결정 | 이유 | 버린 대안 | 근거 |
|---|---|---|---|
| (리드, 2026-12-08 23:58 KST) 진료과와 기준 위치 ID 를 zod 스키마의 브랜드 타입으로 만들고 `Specialty`, `PresetId` 타입을 스키마에서 뽑는다. 원본 JSON 을 읽는 앱 코드는 `src/lib/clinics.ts` 하나로 둔다 | 진료과나 기준 위치를 추가할 때 JSON 만 고치면 되고, 검증된 데이터를 거친 값만 타입에 들어가 `as` 캐스트가 필요 없다 | 일반 `string` 타입(캐스트는 없어지지만 'current' 와 기준 위치 ID 구분 같은 타입 검사가 사라짐), 하드코딩 목록 유지(데이터와 코드 이중 관리) | `src/lib/clinics.ts`, `src/lib/search-url.ts` |
| (리드, 2026-12-08 23:58 KST) 화면 기본 기준 위치는 데이터의 첫 기준 위치로 한다(현재 데이터에서는 강남역으로 이전과 같음) | 기본값 `'gangnam'` 리터럴을 브랜드 타입에 넣으려면 캐스트가 필요하고, 그 ID 가 데이터에서 바뀌면 조용히 400 이 된다. 첫 항목 규칙은 폼의 첫 라디오와도 같다 | `'gangnam' as PresetId` 캐스트 한 곳 유지, 데이터에 기본값 필드 추가(과제 데이터는 그대로 써야 함) | `src/lib/search-url.ts` `defaultForm`, 변경 전후 응답 비교 |
| (리드, 2026-12-09 00:19 KST) 과제 메일과 첨부 파일 대조 정정: 계획 단계 "저장소: Private + 평가자 초대" 행의 "평가자 초대"는 지원자 결정이 아니다. 지원자가 정한 것은 Private(18:35 양식 응답)이고, 초대는 과제 문서에 없는 단계를 비공개 저장소에서 계획이 추론해 붙였다. 최종 결정은 제출 때 공개 전환, 초대 없음 | 과제 문서의 제출 항목(`assignment/assignment.md`)에 초대 절차가 없다 | 원래 행 수정(이 파일은 추가만 함) | 세션 기록의 18:35 양식 응답(visibility: private), `doc/verification/repo.md` |
| (리드, 2026-12-09 00:19 KST) 같은 대조 정정: 계획 단계 "지도" 행의 시한 2026-12-10 10:00:00 KST 는 과제 문서가 정한 것이 아니라 마감(메일 기준 16:00)의 6시간 전으로 계획이 정한 자체 조건이다. 그 행의 근거 `assignment/assignment.md` 는 "선택 기능 가점 없음, 필수 완성도 우선" 부분에만 해당한다 | 과제가 정한 조건과 계획이 정한 조건을 구분 | 원래 행 수정 | `assignment/assignment.md` 선택 구현 문단, `doc/plans/clinic-geo-site.md` 머리 정정 블록 |
| (리드, 2026-12-09 00:19 KST) LLM 본문 확인을 모델 ID 와 함께 다시 실행했다(`anthropic/claude-opus-5-5`, 5/5) | DATA_GUIDE 가 LLM 확인 기록에 모델을 요구하는데 이전 기록은 모델을 적지 못했다. `completion` 헬퍼의 `attempts()` 가 실제 응답 모델을 돌려준다는 것을 확인했다 | "확인 불가"로 두기 | `doc/verification/llm-body-check.md` |
| (지원자 요청) 청록을 잉크 블루 `#2948A6`로 바꾸고 안내 면은 회색으로 통일 | 버튼, 링크, 선택 필터, 지도 표시에 같은 강조색을 쓴다. 가능과 성공의 초록, 오류의 빨강은 유지한다 | 버튼만 교체, 레이아웃까지 변경 | `DESIGN.md` 2절, `src/app/globals.css` |
| (지원자 요청) StyleGallery의 Form Flow와 Main With Rail을 적용해 검색과 지점 화면을 진료 안내 색인으로 재구성 | 검색 조건은 입력 순서대로 고르고, 지점은 운영시간과 주차를 행으로 비교한다. 종이색과 짙은 파랑으로 정보 구획을 구분한다 | 청록으로 복귀, 병원 사진이나 장식용 카드 추가, 앱 런타임에 StyleGallery 설치 | `DESIGN.md` 1절, `src/app/globals.css` |
| (Visual QA 수정) 첫 방문의 검색 버튼 위치를 유지하고, 진행 중인 조회에는 12초 제한을 둔다. 검색 메뉴는 기본 조건으로 돌아간다 | 첫 검색에서 버튼이 모바일 157px 위로 움직였고, 진행 중에 변경한 반경과 결과가 달랐다. 검색 메뉴로 복귀할 때는 주소와 화면이 일치해야 한다 | 검색 시작 때 화면 축약, 이전 조회를 계속 표시, 무기한 대기 | `DESIGN.md` 1절, `tests/e2e/error.spec.ts`, `tests/e2e/site-nav.spec.ts` |
