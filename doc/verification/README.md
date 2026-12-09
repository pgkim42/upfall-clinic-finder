# 검증 증거 색인

이 폴더의 모든 파일은 실행 중에 만든 기록입니다. 아래는 어느 파일이 무엇을 증명하는지, 그리고 과제의 공통 사례별 결과를 한 장으로 모은 것입니다. 표의 결과는 각 파일에 적힌 내용만 옮겼습니다.

## 커밋과 배포

| 항목 | 값 |
|---|---|
| 접속 URL | https://upfall-clinic-finder-ebon.vercel.app |
| 최신 운영 모바일 검증 | 커밋 `37ab9ef9c8195b36c4c73c1cef294f74097d9b8b`, Vercel 배포 `dpl_GmP5Jg4ardR2fB2HwCL74sNVa77Q`. [뒤로가기와 드롭다운 회귀 테스트 4건 통과](manual-checks.md#운영-배포-모바일-회귀-검증) |
| 지원자 직접 확인 | 이전 커밋 `d306e30`, Vercel 배포 `dpl_3mLP8FTQCJbcboqMkfXmUdbJWJ8A`. [지원자 직접 확인 5건](manual-checks.md#지원자-직접-확인) |
| 이전 전체 E2E 및 GEO | Vercel 배포 `dpl_HfdwCMrgiyTeemZUXqTsZMdJjT85`. [전체 E2E 96건 통과, 4건 제외](e2e-prod.txt), [GEO 검사 31건 통과](geo-prod.md). `37ab9ef`에서 전체 E2E와 GEO를 다시 실행한 기록은 아님 |
| 영문 추가 로컬 검증 | [두 언어의 브라우저 회귀와 GEO](english-local.md). `73981f8` 위 로컬 변경을 빌드해 실행했으며 Vercel 배포 기록이 아님 |
| 제출 커밋 | 이 파일을 담은 `main`의 마지막 커밋. SHA는 제출 메일에 기재하며 `git log -1 --format=%H origin/main`으로 확인합니다 |

2026-12-09에는 데이터 로더, 혼합형 검색, 글꼴, 결과 화면을 보완했고, 15:48 KST에 이전 전체 E2E와 GEO 검사를 재실행했습니다. 그 배포에서 위치 거절, API 오류, 키보드와 지도 흐름은 자동 E2E로 확인했습니다. 에이전트 브라우저 확인(`manual-checks.md`, `f3-manual-qa.md`), LLM 본문 확인(`llm-body-check.md`)과 스키마 검사(`schema-validator.md`)의 실행 배포와 제한은 각 파일에 따로 기록했습니다.

## 요약 표: 공통 사례 S1-S8

| ID | 사례 | 결과 | 근거 파일 |
|---|---|---|---|
| S1 | 강남 3km: C01, C02, C07, C06, C03 | PASS (API 테스트, 로컬과 배포본 E2E) | `api-tests.txt`, `e2e-prod.txt`(search.spec S1), `e2e-local.txt` |
| S2 | 강남 3km 내과 + 토요일: C01, C03 | PASS | 같음 (search.spec S2), 공유 URL 검증 `tests/e2e/share.spec.ts` |
| S3 | 서울역 1km 피부과: 결과 없음 | PASS (결과 없음 화면도 에이전트 브라우저로 확인) | `api-tests.txt`, `e2e-prod.txt`, `manual-checks.md` |
| S4 | 홍대 3km 치과: C10 | PASS | `api-tests.txt`, `e2e-prod.txt` |
| S5 | 잘못된 입력은 400, 내부 정보 미노출 | PASS (`lat=91`, `radiusKm=-1` 모두 400, 로그에 좌표 원값 없음) | `api-tests.txt`, `deploy.md`(로그 확인), `geo-prod.md` 검사 29, 30 |
| S6 | 없는 지점은 404 | PASS (API와 페이지 모두) | `api-tests.txt`, `geo-prod.md` 검사 27, 28, `e2e-prod.txt`(no-js.spec) |
| S7 | 위치 권한 거절 후 기준 위치로 검색 | PASS (자동 E2E 3건과 에이전트 브라우저 확인, 390px와 1440px) | `e2e-prod.txt`(fallback.spec), `manual-checks.md` |
| S8 | 검색 API 실패 시 오류 안내와 재시도 | PASS (자동 E2E와 에이전트 브라우저 확인) | `e2e-prod.txt`(error.spec), `manual-checks.md` |

S1~S6은 자동 테스트(`tests/api/clinics.test.ts`, 12건)가 다룹니다. S7과 S8 및 화면 상태는 에이전트 Chromium 확인과 별도로 [지원자가 본인 브라우저에서 직접 확인](manual-checks.md#지원자-직접-확인)했습니다.

## 요약 표: GEO 질문 G1-G5

기준: 답과 근거 URL 은 데이터 기준(배포와 무관), LLM 확인은 배포 [이전 SHA 생략] 에서 질문당 3회 반복(2026-12-09 11:57 KST, 회차마다 모델 ID 기록). 생성형 모델의 답은 실행마다 달라질 수 있어 결과를 빈도로 적는다. 답, 근거 URL, 페이지에서 찾을 위치는 `geo-answers.md`, 페이지 본문만 모델에 준 확인은 `llm-body-check.md`.

| ID | 질문 | 기대 사실 | 근거 URL(프로덕션) | 본문만 준 LLM 확인 |
|---|---|---|---|---|
| G1 | 강남점 평일 운영시간 | 09:00-18:00 | https://upfall-clinic-finder-ebon.vercel.app/clinics/c01 | 3회 중 3회 기대 사실 일치, 인용이 본문에 있음, 오류 0회 |
| G2 | 역삼점 토요일 운영 여부 | 토요일 운영하지 않음 | https://upfall-clinic-finder-ebon.vercel.app/clinics/c02 | 3회 중 3회 기대 사실 일치, 인용이 본문에 있음, 오류 0회 |
| G3 | 선릉점 주차 | 주차 가능 | https://upfall-clinic-finder-ebon.vercel.app/clinics/c03 | 3회 중 3회 기대 사실 일치, 인용이 본문에 있음, 오류 0회 |
| G4 | 삼성점 진료과 | 치과 | https://upfall-clinic-finder-ebon.vercel.app/clinics/c04 | 3회 중 3회 기대 사실 일치, 인용이 본문에 있음, 오류 0회 |
| G5 | 서울역점 지역 | 서울특별시 중구, 과제용 가상 주소 | https://upfall-clinic-finder-ebon.vercel.app/clinics/c08 | 3회 중 3회 기대 사실 일치, 인용이 본문에 있음, 오류 0회 |

모델: `anthropic/claude-opus-5-5`(OMP `eval` 의 `completion` 헬퍼가 호출마다 돌려준 실제 응답 모델). 한계: 본문 기반 답변 확인이며 검색엔진 색인이나 실제 AI 노출 검증이 아닙니다.

## 요약 표: 이전 배포의 HTML과 스키마

아래 표의 12개 URL은 한국어만 있던 버전의 기록입니다. [현재 로컬 GEO 보고서](english-local/geo.md)는 24개 URL을 다룹니다.

| 검증 | 결과 | 근거 파일 |
|---|---|---|
| 초기 HTML(JavaScript 미실행)에 주소, 진료과, 평일과 토요일 시간, 주차, FAQ 3개 | 10개 상세 모두 누락 없음(`missing=[]`), G1-G5 기대 문구 포함 | `detail-html.md`(로컬), `e2e-prod.txt`(no-js.spec 10건), `geo-prod.md` 검사 24-26 |
| 메타(title, description, canonical), robots 메타, X-Robots-Tag | 12개 페이지 모두 고유, canonical 일치, noindex | `geo-prod.md` 검사 8-15 |
| sitemap.xml, robots.txt | loc 12개가 기대 집합과 같음, 각 URL 200, `Allow: /` 와 Sitemap 줄 | `geo-prod.md` 검사 1-7 |
| JSON-LD 화면 일치 | 이름, 주소, 좌표, 시간, URL, 진료과가 데이터와 일치(10개). 의도적으로 데이터를 틀리게 해 FAIL 2건이 잡힘을 확인 | `geo-prod.md` 검사 16-23, `geo-local.md` 의도적 실패 확인 |
| HTML 유효성(html-validate) | 12개 페이지 오류 0 (프레임워크 출력에 한해 규칙 완화, 이유는 `geo-local.md` 에 적음) | `geo-prod.md` 검사 31 |
| 스키마 검증(validator.schema.org) | 10개 상세 모두 `MedicalClinic`, 오류 0, 경고 0 | `schema-validator.md`(기준 배포 [이전 SHA 생략], 최종 배포 재검사는 검사기 차단으로 미실행, 파일에 근거와 한계) |
| 요약 | GEO 검증 스크립트 31건 중 31 PASS, FAIL 0 (배포본, 커밋 [이전 SHA 생략]) | `geo-prod.md` |

## 파일 색인

| 파일 | 내용 | 기준 |
|---|---|---|
| `setup.md` | 스캐폴드와 데이터 해시, typecheck, lint, build 확인 | 로컬, 19:27 |
| `unit-tests.txt` | 단위 테스트 실행 출력(66건 통과) | 로컬, 커밋 [이전 SHA 생략] |
| `api-tests.txt` | API 테스트 12건(S1-S6, 응답 키 고정 포함) 출력 | 로컬, 커밋 [이전 SHA 생략] |
| `shell-checks.md` | sitemap, robots, noindex 헤더와 메타, 404, 운영 전환(`SITE_INDEXABLE=true`) 확인 | 로컬 |
| `detail-html.md` | 상세 10개 HTML 의 title, canonical, JSON-LD, G1-G5 문구 | 로컬 |
| `search-ssr.md` | 검색 화면 서버 렌더(공유 URL, 결과 없음, 잘못된 링크) | 로컬 |
| `repo.md` | 저장소 생성, 첫 커밋, 과거 비밀값 패턴 검사와 CI, 현재 비공개 상태 | 각 확인 일자 참조 |
| `deploy.md` | Vercel 설정, 환경변수, HTTPS 응답, 로그 확인, 롤백과 promote 리허설 | 20:52 |
| `geo-local.md` | GEO 검증 스크립트 로컬 31/31, html-validate 설정 근거, 의도적 실패 확인 | 로컬 |
| `geo-prod.md` | GEO 검증 스크립트 배포본 31/31 | 배포 [이전 SHA 생략] |
| `e2e-local.txt` | 로컬 Playwright 82 통과, 4 건너뜀(프로젝트 범위) | 로컬, 지도 포함 |
| `e2e-prod.txt` | 배포본 Playwright 96 통과, 4 건너뜀 | 배포 [이전 SHA 생략] |
| `schema-validator.md` | validator.schema.org 10페이지 결과 | 배포 [이전 SHA 생략] (최종 배포 재검사 시도 기록 포함) |
| `geo-answers.md` | G1-G5 답과 근거 URL | 데이터 기준 (모든 배포에서 같음) |
| `llm-body-check.md` | 페이지 본문만 준 LLM 확인을 질문당 3회 반복한 결과(15회 중 15회 일치), 회차별 모델 ID와 답, 프롬프트와 한계 | 배포 [이전 SHA 생략](상세 페이지 코드는 [이전 SHA 생략] 와 같음). 이전 1회 실행([이전 SHA 생략], [이전 SHA 생략], [이전 SHA 생략], [이전 SHA 생략])도 모두 5/5 |
| `manual-checks.md` | 에이전트 Chromium 확인 및 스크립트 원문, [지원자 직접 확인 5건](manual-checks.md#지원자-직접-확인), [운영 모바일 회귀 검증](manual-checks.md#운영-배포-모바일-회귀-검증) | 확인별 대상 배포는 해당 기록 참조 |
| `manual/` | 에이전트 Chromium 확인 스크린샷 8장(`s3-empty`, `s7-denied`, `s8-error`, `loading`, 390과 1440) | 이전 배포 |
| `screenshots/` | E2E 가 찍은 화면 8장(home, results, clinics, clinic-c01, 390과 1440) | 로컬 |
| `design-parity.md` | 승인 시안과 구현 스크린샷 8쌍 비교와 차이 판정. 그 뒤 화면 변경과 시안과의 차이는 `DESIGN.md` 갭 기록 G11-G14 | 로컬 |
| `computed-contrast.txt` | 실제 빌드 페이지에서 읽은 색 대비 계산값 | 로컬 |
| `wcag.md` | WCAG 2.2 AA 항목별 PASS, UNVERIFIED, N/A 표와 발견과 수정 2건(실제 결함 1건, 테스트 결함 1건) | 위 기록 인용 |
| `change-rehearsal.md` | C01 평일 종료 시각 변경으로 API, 화면, JSON-LD, sitemap 동시 반영 확인 | 로컬 |
| `map.md` | 지도 착수 판정, 구현, 검증, 구현 중 고친 결함, 스크린샷 | 로컬, 최종 검토 수정 후 재측정 |
| `map/` | 지도 스크린샷 4장(결과와 상세, 390과 1440) | 로컬 |
| `f3-manual-qa.md` | 실제 사용 흐름(키보드만으로 검색과 상세 진입, 지도 마커 수, 팝업 링크) 프로덕션 확인과 스크립트 원문 | 배포 [이전 SHA 생략] |
| `submission.md` | 제출 확인: README 필수 헤딩, AI_WORKFLOW 요소, 대응표 20행, 인용 경로 존재, README curl 예제 재실행 결과 | 배포 [이전 SHA 생략] |

관련 문서: `../decisions.md`(결정), 저장소 루트의 `README.md`, `AI_WORKFLOW.md`, `DESIGN.md`.

## 하지 않았거나 확인하지 못한 것

- 지원자 직접 확인의 브라우저 버전과 화면 폭은 기록하지 않았습니다.
- 스크린 리더로 읽어 본 확인은 없고, `wcag.md` 의 UNVERIFIED 항목은 그대로 남아 있습니다.
- Google Rich Results Test 는 noindex 데모라 실행하지 않았습니다.
- iPhone과 Android 실기기에서는 모바일 회귀 테스트를 실행하지 않았습니다.
- GitHub 저장소는 비공개이며 열람 권한이 필요합니다. 운영 사이트에는 별도 권한 없이 접속할 수 있습니다.
