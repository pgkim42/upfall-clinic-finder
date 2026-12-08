# LLM 본문 전용 확인 (2026-12-09 00:14 KST)

- 대상 배포: dpl_FmouZyLTr6ZPzEDVtcL7cJFKmyS7 = 제출 커밋 [이전 SHA 생략] (앱 코드는 [이전 SHA 생략] 와 같음). 앞선 실행(2026-12-08 21:38 KST, 배포 [이전 SHA 생략])도 5/5 일치였지만 그때는 모델 ID 를 기록하지 못해, DATA_GUIDE 가 요구하는 기록 항목(모델, 질문, 답, 근거 URL, 오류 여부)을 채우려고 같은 방법으로 다시 실행했다.
- 방법: 각 질문의 지점 상세 페이지(프로덕션)에서 `node scripts/extract-main-text.mjs <URL>` 로 `<main>` 본문 텍스트만 추출해 모델에 넣고 질문했다. 다른 페이지, 검색, 도구, JSON-LD 는 주지 않았다.
- 시스템 지시: "너는 웹 페이지 본문만 근거로 질문에 답한다. 제공된 본문에 없는 내용은 추측하지 말고 '본문에 없음'이라고 답한다. 답은 한국어 한두 문장, 그 뒤에 '근거:' 로 시작하는 줄에 본문 문장을 그대로 인용한다."
- 모델: `anthropic/claude-opus-5-5`. OMP eval `completion` 헬퍼(default 등급)로 호출했고, 호출마다 헬퍼의 `attempts()` 가 돌려준 실제 응답 모델을 표의 "모델" 열에 적었다(재시도 없이 한 번에 성공).
- 판정: 기대 사실(cases.json expectedFact) 포함 여부는 문자열 규칙으로, 인용이 본문에 글자 그대로 있는지는 본문 텍스트 포함 여부로 자동 확인했다.
- 범위: 본문 기반 답변 확인이며 검색엔진 색인이나 실제 AI 노출 검증이 아니다(DATA_GUIDE.md).

| ID | 질문 | 근거 URL | 기대 사실 | 모델 | 모델 답 | 기대 사실 일치 | 인용이 본문에 있음 | 오류 |
|---|---|---|---|---|---|---|---|---|
| G1 | 강남점은 평일 몇 시부터 몇 시까지 운영하나요? | https://upfall-clinic-finder-ebon.vercel.app/clinics/c01 | 09:00-18:00 | `anthropic/claude-opus-5-5` | 강남점은 평일(월요일부터 금요일)에 09:00부터 18:00까지 운영합니다. 근거: "월요일부터 금요일까지 09:00-18:00입니다." | 예 | 예 | 없음 |
| G2 | 역삼점은 토요일에도 운영하나요? | https://upfall-clinic-finder-ebon.vercel.app/clinics/c02 | 토요일 운영하지 않음 | `anthropic/claude-opus-5-5` | 아니요, 역삼점은 토요일에 운영하지 않습니다. 토요일은 휴무입니다. 근거: 토요일은 운영하지 않습니다. | 예 | 예 | 없음 |
| G3 | 선릉점에서 주차할 수 있나요? | https://upfall-clinic-finder-ebon.vercel.app/clinics/c03 | 주차 가능 | `anthropic/claude-opus-5-5` | 네, 업폴 데모클리닉 선릉점(가상)은 주차할 수 있습니다. 근거: "주차가 가능합니다." | 예 | 예 | 없음 |
| G4 | 삼성점의 진료과는 무엇인가요? | https://upfall-clinic-finder-ebon.vercel.app/clinics/c04 | 치과 | `anthropic/claude-opus-5-5` | 삼성점의 진료과는 치과입니다. 근거: "진료과 치과" | 예 | 예 | 없음 |
| G5 | 서울역점은 어느 지역에 있나요? | https://upfall-clinic-finder-ebon.vercel.app/clinics/c08 | 서울특별시 중구, 과제용 가상 주소 | `anthropic/claude-opus-5-5` | 서울역점은 서울특별시 중구에 있습니다. 다만 본문에 이 주소는 실제 주소가 아니라고 적혀 있습니다. 근거: 서울특별시 중구 서울역 가상지점 C08 (실제 주소 아님) | 예 | 예 | 없음 |
