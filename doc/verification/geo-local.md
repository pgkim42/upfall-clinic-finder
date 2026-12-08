# GEO 검증 리포트

- BASE_URL: http://localhost:3000
- 실행 시각: 2026-12-08T11:54:26.521Z
- 요약: 전체 31건, PASS 31건, FAIL 0건

| # | 검사 | 결과 | 상세 |
| --- | --- | --- | --- |
| 1 | sitemap.xml 200 | PASS | status 200 |
| 2 | sitemap <loc> 12개 = 기대 URL 집합 | PASS | loc 12개; 누락 []; 초과 []; 중복 [] |
| 3 | robots.txt 200 | PASS | status 200 |
| 4 | robots.txt Allow: / | PASS | Allow: / 줄 확인 |
| 5 | robots.txt Sitemap 줄 | PASS | Sitemap: http://localhost:3000/sitemap.xml |
| 6 | sitemap 각 URL 200 | PASS | 12개 URL 모두 200 |
| 7 | 12개 페이지 HTML 수집 200 | PASS | 12개 페이지 200 |
| 8 | <title> 존재 | PASS | 12개 페이지 title 있음 |
| 9 | meta description 존재 | PASS | 12개 페이지 description 있음 |
| 10 | <title> 12개 간 고유 | PASS | 12개 모두 고유 |
| 11 | meta description 12개 간 고유 | PASS | 12개 모두 고유 |
| 12 | canonical = BASE_URL + path | PASS | 12개 canonical 일치 |
| 13 | meta robots noindex | PASS | 12개 페이지 meta robots noindex |
| 14 | X-Robots-Tag 헤더 noindex | PASS | 12개 응답 헤더 noindex |
| 15 | 가상기관 notice 문구 포함 | PASS | 12개 페이지에 data notice 포함 |
| 16 | 상세 10개 JSON-LD 정확히 1개, 파싱 성공 | PASS | 10개 모두 1개, 파싱 성공 |
| 17 | JSON-LD @type MedicalClinic | PASS | 10개 MedicalClinic |
| 18 | JSON-LD name = data | PASS | 10개 일치 |
| 19 | JSON-LD address (streetAddress/addressLocality/addressRegion) = data | PASS | 10개 일치 |
| 20 | JSON-LD geo lat/lng = data | PASS | 10개 일치 |
| 21 | JSON-LD openingHoursSpecification = data | PASS | 10개 일치 (토요일은 데이터가 있을 때만 존재) |
| 22 | JSON-LD url = canonical = BASE_URL + path | PASS | 10개 일치 |
| 23 | JSON-LD medicalSpecialty (내과 없음, 피부과 Dermatology, 치과 Dentistry) | PASS | 10개 일치 |
| 24 | 상세 <main> 텍스트에 이름, 주소 표시 | PASS | 10개 일치 |
| 25 | 상세 <main> 텍스트에 평일/토요일 시간 표시 | PASS | 10개 일치 |
| 26 | 상세 HTML 내부 링크 (/ 또는 /clinics) | PASS | 10개 모두 존재 |
| 27 | /clinics/c99 404 | PASS | status 404 |
| 28 | /api/clinics/C99 404 | PASS | status 404 |
| 29 | /api/clinics?lat=91 400 | PASS | status 400 |
| 30 | 400 응답 본문에 스택/경로 노출 없음 | PASS | 금지 문자열 없음 |
| 31 | html-validate 오류 0건 (12개 페이지) | PASS | 검증 12개 페이지, error 0건 |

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

## 의도적 실패 확인 (검사 자체가 실패를 잡는지)

data/clinics.json 의 C01 평일 closes 를 18:30 으로 임시 변경(서버는 원본 그대로) → `node scripts/verify-geo.mjs http://localhost:3000`:
```
- 요약: 전체 31건, PASS 29건, FAIL 2건
| 21 | JSON-LD openingHoursSpecification = data | FAIL | /clinics/c01: 평일 09:00-18:00 != 09:00-18:30 |
| 25 | 상세 <main> 텍스트에 평일/토요일 시간 표시 | FAIL | /clinics/c01: 평일 09:00-18:30 없음 |
exit 1
```
원복 후 sha256 cb1afa15d407e00df17e9dd49999ccaa667cdcb7652f40b997086e1086233c20 확인, git diff 없음.
