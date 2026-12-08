# 제출 확인 기록 (2026-12-08 21:41 KST)

대상 배포: dpl_9wdcC2Ayq4vd3ZNp9MaCgQcRwRcD = 커밋 [이전 SHA 생략]

## README 필수 헤딩
- ## 실행: 1
- ## 배포: 1
- ## 아키텍처: 1
- ## 기능/API 명세: 1
- ## 미완료 항목: 1
- ## 투입 시간: 1

## AI_WORKFLOW.md 필수 요소
- 사용 도구: 1
- 핵심 프롬프트 2개: 1
- 검토 후 수정한 사례: 1
- 재사용 가능한 작업 지침: 1

## 평가 기준 대응표 (assignment.md 문구와 대조)
- 기대 20행, 발견 20행, 누락 []
- 판정 분포: {'충족': 19, '부분 충': 1}

## 인용 경로 존재 확인 (README, AI_WORKFLOW, review-prep, verification/README)
- 누락 0 건

## README curl 예제 재실행
| 요청 | README 기재 | 관찰 |
|---|---|---|
| /api/clinics?preset=gangnam&radiusKm=3 | 200 | 200 |
| /api/clinics?preset=gangnam&radiusKm=3&specialty=%EB%82%B4%EA%B3%BC&saturday=true | 200 | 200 |
| /api/clinics?lat=37.4979&lng=127.0276&radiusKm=3 | 200 | 200 |
| /api/clinics?preset=seoul-station&radiusKm=1&specialty=%ED%94%BC%EB%B6%80%EA%B3%BC | 200 | 200 |
| /api/clinics?lat=91&lng=127&radiusKm=3 | 400 | 400 |
| /api/clinics?preset=gangnam&radiusKm=-1 | 400 | 400 |
| /api/clinics/C01 | 200 | 200 |
| /api/clinics/C99 | 404 | 404 |
| / | 200 | 200 |
| /clinics | 200 | 200 |
| /clinics/c01 | 200 | 200 |
| /clinics/c99 | 404 | 404 |
| /sitemap.xml | 200 | 200 |
| /robots.txt | 200 | 200 |
