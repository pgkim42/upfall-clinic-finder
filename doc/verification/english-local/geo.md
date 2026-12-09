# GEO 검증 리포트

- BASE_URL: http://localhost:3100
- 실행 시각: 2026-12-09T17:51:23.080Z
- 요약: 전체 45건, PASS 45건, FAIL 0건

| # | 검사 | 결과 | 상세 |
| --- | --- | --- | --- |
| 1 | sitemap.xml 200 | PASS | status 200 |
| 2 | sitemap <loc> = 한국어와 영어의 홈, 목록, 전체 상세 URL | PASS | loc 24개; 누락 []; 초과 []; 중복 [] |
| 3 | robots.txt 200 | PASS | status 200 |
| 4 | robots.txt Allow: / | PASS | Allow: / 줄 확인 |
| 5 | robots.txt Sitemap 줄 | PASS | Sitemap: http://localhost:3100/sitemap.xml |
| 6 | sitemap 각 URL 200 | PASS | 24개 URL 모두 200 |
| 7 | 24개 페이지 HTML 수집 200 | PASS | 24개 페이지 200 |
| 8 | <html lang>이 URL의 언어와 일치 | PASS | 24개 일치 |
| 9 | <title> 존재 | PASS | 24개 페이지 title 있음 |
| 10 | meta description 존재 | PASS | 24개 페이지 description 있음 |
| 11 | <title> 24개 간 고유 | PASS | 24개 모두 고유 |
| 12 | meta description 24개 간 고유 | PASS | 24개 모두 고유 |
| 13 | canonical = BASE_URL + path | PASS | 24개 canonical 일치 |
| 14 | hreflang에 두 언어의 같은 페이지 URL이 하나씩 존재 | PASS | 24개 일치 |
| 15 | / 공유 링크의 canonical에는 쿼리 없음 | PASS | http://localhost:3100 |
| 16 | /en 공유 링크의 canonical에는 쿼리 없음 | PASS | http://localhost:3100/en |
| 17 | meta robots noindex | PASS | 24개 페이지 meta robots noindex |
| 18 | X-Robots-Tag 헤더 noindex | PASS | 24개 응답 헤더 noindex |
| 19 | 가상기관 notice 문구 포함 | PASS | 24개 페이지에 해당 언어의 notice 포함 |
| 20 | 상세 20개 JSON-LD 정확히 1개, 파싱 성공 | PASS | 20개 모두 1개, 파싱 성공 |
| 21 | JSON-LD @type MedicalClinic | PASS | 20개 MedicalClinic |
| 22 | JSON-LD name = 해당 언어의 표시 이름 | PASS | 20개 일치 |
| 23 | JSON-LD address = 해당 언어의 표시 주소와 원본의 국가 | PASS | 20개 일치 |
| 24 | JSON-LD geo lat/lng = data | PASS | 20개 일치 |
| 25 | JSON-LD openingHoursSpecification = data | PASS | 20개 일치 (토요일은 데이터가 있을 때만 존재) |
| 26 | JSON-LD url = canonical = BASE_URL + path | PASS | 20개 일치 |
| 27 | JSON-LD @id는 언어와 관계없이 같은 지점을 가리킴 | PASS | 20개 일치 |
| 28 | JSON-LD 주차 = 원본 및 해당 언어 이름 | PASS | 20개 일치 |
| 29 | JSON-LD medicalSpecialty (내과 없음, 피부과 Dermatology, 치과 Dentistry) | PASS | 20개 일치 |
| 30 | 상세 <main> 텍스트에 이름, 주소 표시 | PASS | 20개 일치 |
| 31 | 상세 <main> 텍스트에 평일/토요일 시간 표시 | PASS | 20개 일치 |
| 32 | 상세 HTML에 해당 언어의 내부 링크 | PASS | 20개 모두 존재 |
| 33 | 영어 상세 원본의 진료과, 토요일 휴무, 주차와 FAQ 3쌍 | PASS | 영어 상세 10개 일치 |
| 34 | 영어 상세의 G1 근거 | PASS | /en/clinics/c01: Weekdays (Mon-Fri) 09:00-18:00 |
| 35 | 영어 상세의 G2 근거 | PASS | /en/clinics/c02: Saturday Closed |
| 36 | 영어 상세의 G3 근거 | PASS | /en/clinics/c03: Parking Available |
| 37 | 영어 상세의 G4 근거 | PASS | /en/clinics/c04: Specialty Dentistry |
| 38 | 영어 상세의 G5 근거 | PASS | /en/clinics/c08: Seoul Station fictional branch C08, Jung-gu, Seoul (not a real address) |
| 39 | /clinics/c99 404 | PASS | status 404 |
| 40 | /en/clinics/c99 404 | PASS | status 404 |
| 41 | /en/missing 404 | PASS | status 404 |
| 42 | /api/clinics/C99 404 | PASS | status 404 |
| 43 | /api/clinics?lat=91 400 | PASS | status 400 |
| 44 | 400 응답 본문에 스택/경로 노출 없음 | PASS | 금지 문자열 없음 |
| 45 | html-validate 오류 0건 (24개 페이지) | PASS | 검증 24개 페이지, error 0건 |

## html-validate

설정: `.htmlvalidate.json` (`html-validate:recommended` 확장). 완화한 규칙과 근거:

- `void-style`: React/Next serialise void elements as `<meta charSet="utf-8"/>`; the recommended "omit" style would flag every page.
- `attribute-boolean-style`: React serialises boolean attributes as `async=""`/`hidden=""`; the recommended "omit" style would flag framework output.
- `no-inline-style`: Next/React inject `style` attributes (e.g. hidden/measurement helpers) that the app does not author.
- `attr-case`: React serialises DOM props in camelCase (`charSet`, `fetchPriority`, `noModule`); HTML attribute names are case-insensitive.
- `attribute-empty-style`: React renders its Suspense placeholder as `<div hidden="">`.
- `valid-id (relaxed, not off)`: Turbopack emits `<script id="_R_">`; HTML5 allows any non-space id, so the rule stays on in relaxed mode for app-authored ids.

| 페이지 | error | warning | 규칙 |
| --- | --- | --- | --- |
| / | 0 | 0 | - |
| /clinics | 0 | 0 | - |
| /clinics/c01 | 0 | 0 | - |
| /clinics/c02 | 0 | 0 | - |
| /clinics/c03 | 0 | 0 | - |
| /clinics/c04 | 0 | 0 | - |
| /clinics/c05 | 0 | 0 | - |
| /clinics/c06 | 0 | 0 | - |
| /clinics/c07 | 0 | 0 | - |
| /clinics/c08 | 0 | 0 | - |
| /clinics/c09 | 0 | 0 | - |
| /clinics/c10 | 0 | 0 | - |
| /en | 0 | 0 | - |
| /en/clinics | 0 | 0 | - |
| /en/clinics/c01 | 0 | 0 | - |
| /en/clinics/c02 | 0 | 0 | - |
| /en/clinics/c03 | 0 | 0 | - |
| /en/clinics/c04 | 0 | 0 | - |
| /en/clinics/c05 | 0 | 0 | - |
| /en/clinics/c06 | 0 | 0 | - |
| /en/clinics/c07 | 0 | 0 | - |
| /en/clinics/c08 | 0 | 0 | - |
| /en/clinics/c09 | 0 | 0 | - |
| /en/clinics/c10 | 0 | 0 | - |
