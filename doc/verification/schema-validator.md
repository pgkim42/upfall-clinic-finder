# Schema Markup Validator 결과 (2026-12-08 20:59 KST)

- 도구: validator.schema.org (Schema.org 공식 검사기). 웹 화면이 호출하는 같은 엔드포인트 `POST https://validator.schema.org/validate` 에 각 상세 페이지 URL 을 넣었다.
- 대상: 프로덕션 https://upfall-clinic-finder-ebon.vercel.app/clinics/c01 ~ c10
- 판정 기준: 응답의 공식 합계 `totalNumErrors`, `totalNumWarnings` 와 최상위 `errors` 배열.

| 페이지 | HTTP | 타입 | 오류 | 경고 | 인식된 속성 |
|---|---|---|---|---|---|
| https://upfall-clinic-finder-ebon.vercel.app/clinics/c01 | 200 | MedicalClinic | 0 | 0 | name, url, description, address, geo, openingHoursSpecification, amenityFeature |
| https://upfall-clinic-finder-ebon.vercel.app/clinics/c02 | 200 | MedicalClinic | 0 | 0 | name, url, description, medicalSpecialty, address, geo, openingHoursSpecification, amenityFeature |
| https://upfall-clinic-finder-ebon.vercel.app/clinics/c03 | 200 | MedicalClinic | 0 | 0 | name, url, description, address, geo, openingHoursSpecification, amenityFeature |
| https://upfall-clinic-finder-ebon.vercel.app/clinics/c04 | 200 | MedicalClinic | 0 | 0 | name, url, description, medicalSpecialty, address, geo, openingHoursSpecification, amenityFeature |
| https://upfall-clinic-finder-ebon.vercel.app/clinics/c05 | 200 | MedicalClinic | 0 | 0 | name, url, description, medicalSpecialty, address, geo, openingHoursSpecification, amenityFeature |
| https://upfall-clinic-finder-ebon.vercel.app/clinics/c06 | 200 | MedicalClinic | 0 | 0 | name, url, description, address, geo, openingHoursSpecification, amenityFeature |
| https://upfall-clinic-finder-ebon.vercel.app/clinics/c07 | 200 | MedicalClinic | 0 | 0 | name, url, description, medicalSpecialty, address, geo, openingHoursSpecification, amenityFeature |
| https://upfall-clinic-finder-ebon.vercel.app/clinics/c08 | 200 | MedicalClinic | 0 | 0 | name, url, description, address, geo, openingHoursSpecification, amenityFeature |
| https://upfall-clinic-finder-ebon.vercel.app/clinics/c09 | 200 | MedicalClinic | 0 | 0 | name, url, description, medicalSpecialty, address, geo, openingHoursSpecification, amenityFeature |
| https://upfall-clinic-finder-ebon.vercel.app/clinics/c10 | 200 | MedicalClinic | 0 | 0 | name, url, description, medicalSpecialty, address, geo, openingHoursSpecification, amenityFeature |

결과: 10개 페이지 모두 MedicalClinic 으로 인식되었고 오류 0건, 경고 0건이다.

참고: 이 검사는 schema.org 어휘 적합성만 본다. Google 리치 결과 자격(Rich Results Test)은 noindex 데모라 검사하지 않았다. 진료과가 내과인 지점은 schema.org 에 맞는 값이 없어 medicalSpecialty 를 생략했다(decisions.md).

## 이후 배포 재검사 시도 ([이전 SHA 생략], [이전 SHA 생략])
- 2026-12-08 21:20 KST 경 같은 엔드포인트로 다시 검사하려 했으나 validator.schema.org 가 `302 Moved` 로 Google 자동화 확인 페이지(`https://www.google.com/sorry/index?...`)로 보내 JSON 을 받지 못했다. 그래서 위 표는 [이전 SHA 생략] 배포 기준이다.
- 최종 배포 [이전 SHA 생략] (dpl_9wdcC2Ayq4vd3ZNp9MaCgQcRwRcD) 에서 21:40 KST 경 다시 시도했지만 첫 요청부터 같은 302 로 막혔다.
- 대신 [이전 SHA 생략]..[이전 SHA 생략] 사이 JSON-LD 가 바뀌지 않았음을 확인했다: `git diff --stat [이전 SHA 생략]..[이전 SHA 생략] -- src/lib/jsonld.ts src/lib/clinics.ts data` 변경 0건, 상세 페이지 변경은 지도 섬 추가와 위치 이동뿐이고 JSON-LD 관련 줄 없음. 최종 배포의 `node scripts/verify-geo.mjs` 는 JSON-LD 와 데이터, 화면 대조 항목 포함 31/31 PASS (geo-prod.md).
- 제출 뒤 2026-12-09 00:14 KST 에 제출 커밋 배포(dpl_FmouZyLTr6ZPzEDVtcL7cJFKmyS7, 커밋 [이전 SHA 생략])로 다시 시도했지만 첫 요청부터 같은 302 로 막혔다.
- 남은 한계: 최종 배포 HTML 자체를 공식 검사기에 다시 넣은 기록은 없다. 리뷰 전 브라우저로 https://validator.schema.org/ 에 c01 URL 을 넣어 한 번 더 확인하면 닫힌다.
