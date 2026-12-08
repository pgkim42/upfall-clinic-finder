# 공통 질문 G1-G5 답과 근거 URL (2026-12-08 20:58 KST)

| ID | 질문 | 답 | 근거 URL | 페이지에서 찾을 위치 |
|---|---|---|---|---|
| G1 | 강남점은 평일 몇 시부터 몇 시까지 운영하나요? | 평일(월-금) 09:00-18:00 | https://upfall-clinic-finder-ebon.vercel.app/clinics/c01 | 운영시간 표 "평일 (월요일부터 금요일)", FAQ 첫 답, JSON-LD openingHoursSpecification |
| G2 | 역삼점은 토요일에도 운영하나요? | 토요일 운영하지 않음(휴무) | https://upfall-clinic-finder-ebon.vercel.app/clinics/c02 | 운영시간 표 토요일 행 "휴무", FAQ 둘째 답 |
| G3 | 선릉점에서 주차할 수 있나요? | 주차 가능 | https://upfall-clinic-finder-ebon.vercel.app/clinics/c03 | 지점 정보 "주차: 주차 가능", FAQ 셋째 답, JSON-LD amenityFeature |
| G4 | 삼성점의 진료과는 무엇인가요? | 치과 | https://upfall-clinic-finder-ebon.vercel.app/clinics/c04 | 제목 옆 배지, 지점 정보 "진료과", JSON-LD medicalSpecialty Dentistry |
| G5 | 서울역점은 어느 지역에 있나요? | 서울특별시 중구 (과제용 가상 주소) | https://upfall-clinic-finder-ebon.vercel.app/clinics/c08 | 지점 정보 "주소: 서울특별시 중구 서울역 가상지점 C08 (실제 주소 아님)", JSON-LD address |

모든 답은 JavaScript 없이 받은 초기 HTML 에 있다(doc/verification/detail-html.md, tests/e2e/no-js.spec.ts). LLM 이 본문만으로 같은 답을 낸 기록은 llm-body-check.md.
