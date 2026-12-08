# 지도 (선택 기능, T7) 검증 기록 (2026-12-08 21:14 KST)

## 착수 판정
- 2026-12-08 21:08 KST: T12 완료(필수 검증 전부 통과), 판정 시각이 2026-12-10 10:00 KST 이전 → 착수 (doc/decisions.md).

## 구현
- leaflet 1.9.4, react-leaflet 5.0.0, OpenStreetMap 표준 타일(API 키 없음). 타일 주소는 `NEXT_PUBLIC_MAP_TILE_URL`(선택, 비우면 OSM 기본값). Vercel 환경변수는 추가하지 않았다(기본값과 같음).
- src/components/map/ClinicMap.tsx (클라이언트), ClinicMapLazy.tsx (`next/dynamic` ssr:false, 같은 높이 자리 표시로 레이아웃 이동 없음)
- 검색 결과: 기준점, 반경 원, 지점 번호(목록 순번과 같음), 팝업의 상세 링크. 390px 목록 아래 280px, 1024px 이상 목록 오른쪽 sticky 560px. 상세: 지점 하나, 240px, 본문 정보 아래.
- 접근성: 지도 컨테이너 role=region 과 aria-label("지도: 강남 기준점 주변 검색 결과 5곳" 형식), 지도 아래 "지도 정보는 위 목록과 같습니다". 목록과 본문이 1차 정보원이다.
- 색은 CSS 변수(토큰)로만 지정. 이미지 마커 아이콘 없음.

## 검증
```
pnpm typecheck, pnpm lint: 통과 / pnpm test: 77 passed
  ✓  13 [mobile-390] › tests/e2e/map.spec.ts:9:1 › 결과 지도: 컨테이너, 마커 수(결과 수 + 기준점), 출처 표기 (414ms)
  ✓  14 [mobile-390] › tests/e2e/map.spec.ts:26:1 › 상세 지도: 지도 하나, 마커 하나, 반경 원 없음 (392ms)
  ✓  15 [mobile-390] › tests/e2e/map.spec.ts:37:1 › 타일이 막혀도 목록과 상세 본문은 그대로 나온다 (150ms)
  ✓  56 [desktop-1440] › tests/e2e/map.spec.ts:9:1 › 결과 지도: 컨테이너, 마커 수(결과 수 + 기준점), 출처 표기 (407ms)
  ✓  57 [desktop-1440] › tests/e2e/map.spec.ts:26:1 › 상세 지도: 지도 하나, 마커 하나, 반경 원 없음 (387ms)
  ✓  58 [desktop-1440] › tests/e2e/map.spec.ts:37:1 › 타일이 막혀도 목록과 상세 본문은 그대로 나온다 (156ms)
  4 skipped
  82 passed (17.1s)
node scripts/verify-geo.mjs http://localhost:3000: 31/31 PASS (지도 추가 후)
원시 hex grep (globals.css 제외): 0건 / globals.css 와 mockup.css (:root 이후) 동일
390: 가로 넘침 0, 지도 356x278, 번호 1-5 / 1440: 가로 넘침 0, 지도 372x558, 번호 1-5
```

## 구현 중 발견하고 고친 결함 2건
1. 하위 에이전트가 마커 class 를 `pathOptions={{ className }}` 로 넘겼는데, Leaflet 은 className 을 SVG path 생성 시에만 붙이고 이후 setStyle 로는 붙이지 않아 class 가 비어 있었다(실제 DOM 의 path class 가 `leaflet-interactive` 뿐인 것으로 확인). 생성 옵션 `className` 으로 옮겼다.
2. 결과 지도에서 페이지 오류 "Cannot read properties of undefined (reading 'layerPointToLatLng')": 지도에 붙이지 않은 `L.circle().getBounds()` 를 호출했기 때문. `LatLng.toBounds(반경 x 2)` 로 좌표에서 직접 경계를 만들도록 고쳤다.

## 스크린샷 (실제 OSM 타일 로드, 로컬 빌드)
- ![](map/results-390.png) ![](map/results-1440.png) ![](map/detail-c01-390.png) ![](map/detail-c01-1440.png)

타일 차단 상태에서도 목록과 상세 본문이 정상인지는 map.spec.ts 의 "타일이 막혀도 목록과 상세 본문은 그대로 나온다" 로 확인했다.
