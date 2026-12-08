# 지도 (선택 기능, T7) 검증 기록 (2026-12-08 21:14 KST)

## 착수 판정
- 2026-12-08 21:08 KST: T12 완료(필수 검증 전부 통과), 판정 시각이 2026-12-10 10:00 KST 이전 → 착수 (doc/decisions.md). 10:00 은 과제가 정한 시각이 아니라, 계획에서 마감(메일 기준 12/10 16:00)의 6시간 전으로 스스로 정한 착수 시한이다.

## 구현
- leaflet 1.9.4, react-leaflet 5.0.0, OpenStreetMap 표준 타일(API 키 없음). 타일 주소는 `NEXT_PUBLIC_MAP_TILE_URL`(선택, 비우면 OSM 기본값). Vercel 환경변수는 추가하지 않았다(기본값과 같음).
- src/components/map/ClinicMap.tsx (클라이언트), ClinicMapLazy.tsx (`next/dynamic` ssr:false, 같은 높이 자리 표시로 레이아웃 이동 없음)
- 검색 결과: 기준점, 반경 원(점선, 채움 없음), 지점 번호(목록 순번과 같음), 팝업의 상세 링크. 모든 폭에서 결과 목록 아래, 높이 280px(1024px 이상 400px). 상세: 지점 마커 하나(기준점, 반경 없음, 팝업은 이름만), FAQ 뒤.
- 접근성: 지도 컨테이너 role=region 과 aria-label("지도: 강남 기준점 주변 검색 결과 5곳" 형식), 지도 아래 "지도 정보는 위 목록과 같습니다". 목록과 본문이 1차 정보원이다.
- 색은 CSS 변수(토큰)로만 지정. Leaflet 기본 CSS(반투명 출처 바탕, 팝업 그림자, 다른 글꼴, 30px 확대 버튼)는 `.clinic-map__canvas` 안에서 토큰으로 덮어썼다(출처 링크 밑줄, 44px 확대/축소, 한국어 제목 "확대", "축소"). 타일 이미지 자체의 색(빨간 도로 등)은 제3자 이미지라 DESIGN.md 6절 수용 한계로 적었다. 이미지 마커 아이콘 없음.

## 검증 (지도 추가 시점 [이전 SHA 생략], 2026-12-08 21:14 KST)

아래 숫자는 그 시점 값이다. 최종 검토 수정([이전 SHA 생략]) 뒤 단위와 API 테스트는 78개로 늘었다(아래 "최종 검토 후 수정" 절).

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
(지도 첫 추가 때 측정, 2열 배치) 390: 지도 356x278 / 1440: 지도 372x558. 최종 검토 수정 후 재측정: 390 가로 넘침 0, 지도 356x278 / 1440 가로 넘침 0, 지도 958x398 (목록 아래), 번호 1-5
```

## 구현 중 발견하고 고친 결함 2건
1. 하위 에이전트가 마커 class 를 `pathOptions={{ className }}` 로 넘겼는데, Leaflet 은 className 을 SVG path 생성 시에만 붙이고 이후 setStyle 로는 붙이지 않아 class 가 비어 있었다(실제 DOM 의 path class 가 `leaflet-interactive` 뿐인 것으로 확인). 생성 옵션 `className` 으로 옮겼다.
2. 결과 지도에서 페이지 오류 "Cannot read properties of undefined (reading 'layerPointToLatLng')": 지도에 붙이지 않은 `L.circle().getBounds()` 를 호출했기 때문. `LatLng.toBounds(반경 x 2)` 로 좌표에서 직접 경계를 만들도록 고쳤다.

## 스크린샷 (실제 OSM 타일 로드, 로컬 빌드)
- ![](map/results-390.png) ![](map/results-1440.png) ![](map/detail-c01-390.png) ![](map/detail-c01-1440.png)

타일 차단 상태에서도 목록과 상세 본문이 정상인지는 map.spec.ts 의 "타일이 막혀도 목록과 상세 본문은 그대로 나온다" 로 확인했다.

## 최종 검토 후 수정 (F2, F4 지적, 2026-12-08 21:39 KST)
- 1440 에서 2열(목록 3fr, 지도 2fr) 배치가 카드 폭을 줄여 토요일 시간이 두 줄로 꺾였다 → 2열 제거, 지도는 모든 폭에서 목록 아래. 1440 지도 958x398, 가로 넘침 0, 토요일 시간 한 줄(results-1440.png).
- 지도 컨테이너가 포커스를 받지만 바깥 포커스 링이 overflow: hidden 에 잘렸다 → 안쪽 링(outline-offset -3px). 실측 computed style: solid 3px, offset -3px, 화면에서 보임.
- 폼 값을 바꿀 때마다 새 markers 배열로 지도 위치가 초기화됐다 → 결과 데이터 기준으로 메모이즈.
- 상세 지도의 가려진 기준점 마커와 현재 페이지로 가는 팝업 링크 → 반경이 있을 때만 기준점과 원, 상세 팝업은 이름 텍스트만.
- 확대/축소 버튼 30px, 영어 제목, 출처 링크 밑줄 없음 → 44x44, "확대"/"축소", 밑줄(실측).
- 검증: pnpm typecheck, pnpm lint 통과, pnpm test 78 passed, pnpm test:e2e 82 passed(map.spec 에 지도가 마지막 카드 아래에 있는지, 상세 기준점 0, 팝업에 링크 없음 단언 추가).
