# T5 상세 HTML 검증 (2026-12-08 20:45 KST, pnpm build && pnpm start, JS 미실행 fetch)

```
c01 200 title="업폴 데모클리닉 강남점 (가상) 내과 운영시간, 주차 안내 | 업폴 데모클리닉 (가상)" missing=[] jsonld=MedicalClinic canonical=http://localhost:3000/clinics/c01
c02 200 title="업폴 데모클리닉 역삼점 (가상) 피부과 운영시간, 주차 안내 | 업폴 데모클리닉 (가상)" missing=[] jsonld=MedicalClinic canonical=http://localhost:3000/clinics/c02
c03 200 title="업폴 데모클리닉 선릉점 (가상) 내과 운영시간, 주차 안내 | 업폴 데모클리닉 (가상)" missing=[] jsonld=MedicalClinic canonical=http://localhost:3000/clinics/c03
c04 200 title="업폴 데모클리닉 삼성점 (가상) 치과 운영시간, 주차 안내 | 업폴 데모클리닉 (가상)" missing=[] jsonld=MedicalClinic canonical=http://localhost:3000/clinics/c04
c05 200 title="업폴 데모클리닉 잠실점 (가상) 피부과 운영시간, 주차 안내 | 업폴 데모클리닉 (가상)" missing=[] jsonld=MedicalClinic canonical=http://localhost:3000/clinics/c05
c06 200 title="업폴 데모클리닉 서초점 (가상) 내과 운영시간, 주차 안내 | 업폴 데모클리닉 (가상)" missing=[] jsonld=MedicalClinic canonical=http://localhost:3000/clinics/c06
c07 200 title="업폴 데모클리닉 교대점 (가상) 치과 운영시간, 주차 안내 | 업폴 데모클리닉 (가상)" missing=[] jsonld=MedicalClinic canonical=http://localhost:3000/clinics/c07
c08 200 title="업폴 데모클리닉 서울역점 (가상) 내과 운영시간, 주차 안내 | 업폴 데모클리닉 (가상)" missing=[] jsonld=MedicalClinic canonical=http://localhost:3000/clinics/c08
c09 200 title="업폴 데모클리닉 홍대점 (가상) 피부과 운영시간, 주차 안내 | 업폴 데모클리닉 (가상)" missing=[] jsonld=MedicalClinic canonical=http://localhost:3000/clinics/c09
c10 200 title="업폴 데모클리닉 합정점 (가상) 치과 운영시간, 주차 안내 | 업폴 데모클리닉 (가상)" missing=[] jsonld=MedicalClinic canonical=http://localhost:3000/clinics/c10
unique titles: 10/10
/clinics/c99 -> 404
G1 c01 contains "09:00-18:00": true
G2 c02 contains "토요일 휴무": true
G3 c03 contains "주차 가능": true
G4 c04 contains "치과": true
G5 c08 contains "서울특별시 중구": true
/clinics cards: 10, title=전체 지점 | 업폴 데모클리닉 (가상)
```

각 상세 HTML(script/style 제거한 텍스트)에 주소 display, 진료과, 평일 시간, 토요일 시간 또는 휴무, 주차 문구, FAQ 질문 3개가 모두 있음(missing=[]).
