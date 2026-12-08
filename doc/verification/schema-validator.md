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
