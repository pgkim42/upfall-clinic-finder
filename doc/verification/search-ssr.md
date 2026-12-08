# T6 검색 화면 서버 렌더(URL 공유) 검증 (2026-12-08 20:45 KST)

```
/?preset=gangnam&radiusKm=3 card order: C01,C02,C07,C06,C03
/?seoul-station 1km 피부과 empty text: true
/?lat=91 status 200, invalid notice: true, text: 공유 링크의 조건이 올바르지 않습니다 lat을 쓰려면 lng도 함께 지정해야 합니다
/ title=가까운 지점 찾기 canonical=http://localhost:3000
```

- 검증 중 수정: src/lib/search-url.ts DEFAULT_FORM 타입을 FormState & { origin: PresetId } 로 좁힘(tsc TS2769, useRef<PresetId> 초기값).
