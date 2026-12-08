# 변경 리허설 (리뷰의 "작은 정보 변경" 대비, 2026-12-08 20:58 KST)

목표: 지점 정보 하나를 원본 데이터 한 곳에서 고치면 API, 상세 화면, JSON-LD, sitemap lastmod 가 함께 바뀌는지 확인.

## 바꾼 것 (data/clinics.json 한 파일)
```diff
-          "closes": "18:00"
+          "closes": "18:30"
-      "updatedAt": "2026-12-08",
+      "updatedAt": "2026-12-09",
-          "answer": "월요일부터 금요일까지 09:00-18:00입니다."
+          "answer": "월요일부터 금요일까지 09:00-18:30입니다."
```
`git diff --stat`: data/clinics.json | 6 +++--- (코드 변경 0)

## 확인 (pnpm test → 77 passed, pnpm build && pnpm start)
```
API /api/clinics/C01 weekdays: {"opens":"09:00","closes":"18:30"}
상세 화면 텍스트 09:00-18:30 포함: 1
JSON-LD 평일: {"opens":"09:00","closes":"18:30"}
sitemap c01 lastmod: 2026-12-09
S1 검색 결과(시간과 무관): ["C01","C02","C07","C06","C03"]
```

## 원복
백업으로 되돌린 뒤 sha256 cb1afa15d407e00df17e9dd49999ccaa667cdcb7652f40b997086e1086233c20 (원본과 동일), 원본 데이터로 다시 빌드. 프로덕션에는 배포하지 않았다.

## 리뷰에서의 절차 (프로덕션 반영)
1. data/clinics.json 해당 필드와 updatedAt 수정 (FAQ 문구에 같은 값이 있으면 함께)
2. `pnpm test` → `pnpm build` → 로컬에서 /api/clinics/<ID>, /clinics/<slug>, /sitemap.xml 확인
3. 커밋, `git push` → Vercel 이 main 푸시를 프로덕션으로 자동 배포 (deploy.md 의 배포 이력 참고)
4. `node scripts/verify-geo.mjs https://upfall-clinic-finder-ebon.vercel.app` 로 화면과 JSON-LD 일치 재확인
5. 문제가 있으면 `vercel rollback` (deploy.md 롤백 리허설 참고)
