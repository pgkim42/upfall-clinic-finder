# 시안 대비 구현 비교

승인된 시안 스크린샷(`doc/design/screenshots/`)과 실제 구현 스크린샷(`doc/verification/screenshots/`, `responsive.spec.ts` 가 전체 화면으로 캡처)을 8쌍(4 화면 x 2 폭) 나란히 열어 눈으로 비교했다. 새로 테스트나 빌드를 돌리지 않았고, 아래 차이는 모두 이 이미지 16장을 보고 적은 것이다. 링크가 가리키는 주소와 다른 지점의 "다른 조건으로 지점 검색" 문구는 이미지에서 보이지 않아 소스와 `DESIGN.md` 기준으로만 적었다.

대응: 구현 `home` 은 시안 `search-initial`, 구현 `results` 는 시안 `search-results`, `clinics` 와 `clinic-c01` 은 이름이 같다.

## 모든 쌍에 공통인 차이

| 차이 | 판정 | 이유 |
|---|---|---|
| 푸터에 한 줄이 더 있다: "검색엔진 노출을 막아 둔 데모입니다(noindex)." 이 때문에 구현 이미지가 시안보다 약 21px 길다(예: results 390 시안 2888px, 구현 2909px, clinics 390 4235px 대 4256px, c01 390 2489px 대 2510px) | 의도된 차이 | 사이트를 검색엔진에서 막은 데모임을 푸터에 밝힌다. 시안에는 없던 문구이고 나머지 푸터 첫 줄은 같다 |
| 링크의 도착지가 실제 경로(`/`, `/clinics`, `/clinics/cNN`)다. 시안은 `clinics.html#clinic-c06` 같은 정적 파일 링크다 | 의도된 차이 | 시안은 HTML 목업이고 구현은 Next 라우트다. 이미지에는 보이지 않는 차이이며 소스(`doc/design/mockups/clinic-c01.html` 의 href)와 구현 라우트를 비교한 결과다 |

## 1. 첫 화면 (home ↔ search-initial), 390

![시안 search-initial 390](../design/screenshots/search-initial-390.png)
![구현 mobile-390-home](screenshots/mobile-390-home.png)

- DemoNotice, 헤더(지점 검색 밑줄), 제목 두 줄, 리드, 기준 위치 알약 4개, 도움말 문구, 반경과 진료과와 토요일 필터, 전체 폭 검색 버튼, 첫 화면 안내 패널, "전체 지점 보기" 버튼의 배치, 글자, 색이 눈으로 구별되지 않을 만큼 같다.
- 차이 1건: 푸터의 noindex 줄. 판정은 위 공통 표와 같다(의도된 차이).

## 2. 첫 화면 (home ↔ search-initial), 1440

![시안 search-initial 1440](../design/screenshots/search-initial-1440.png)
![구현 desktop-1440-home](screenshots/desktop-1440-home.png)

- 히어로 제목 한 줄, 큰 검색 막대 오른쪽 위의 검색 버튼, 구분선 아래 필터 알약 3개, 안내 패널의 위치와 크기가 같다. 기준 위치 알약 문구도 한 줄로 나온다(`DESIGN.md` 7절 G1 수정이 유지됨).
- 차이 1건: 푸터의 noindex 줄(의도된 차이).

## 3. 결과 (results ↔ search-results), 390

![시안 search-results 390](../design/screenshots/search-results-390.png)
![구현 mobile-390-results](screenshots/mobile-390-results.png)

- 요약 제목 "강남 기준점에서 3km 이내 5곳, 가까운 순", 조건 문구, "검색 조건 링크 복사" 버튼, 카드 5장의 순번, 지점명, 진료과 배지, 거리, 평일과 토요일과 주차 줄, "상세 보기" 순서와 값이 같다(0.00km, 0.84km, 1.25km, 1.88km, 2.03km).
- 차이 1건: 푸터의 noindex 줄(의도된 차이).

## 4. 결과 (results ↔ search-results), 1440

![시안 search-results 1440](../design/screenshots/search-results-1440.png)
![구현 desktop-1440-results](screenshots/desktop-1440-results.png)

- 한 열 카드, 카드 안의 평일, 토요일, 주차, 상세 보기 가로 배열, 오른쪽 큰 거리 숫자, 요약 줄 오른쪽의 링크 복사 버튼이 같다. 카드 5장의 값도 같다.
- 차이 1건: 푸터의 noindex 줄(의도된 차이).

## 5. 전체 지점 (clinics), 390

![시안 clinics 390](../design/screenshots/clinics-390.png)
![구현 mobile-390-clinics](screenshots/mobile-390-clinics.png)

- 머리 밴드, 구별 제목과 카드 구성은 같다.
- 차이 1 (수정됨): 처음 비교 때 구 순서가 시안(강남, 송파, 서초, 중, 마포)과 달리 구현이 강남, 서초, 송파, 중, 마포 순이었다. **결함(경미) → 수정.** `src/app/clinics/page.tsx` 의 `DISTRICT_ORDER` 를 시안 순서로 고쳤고, 재실행한 E2E 의 새 캡처(이 문서의 구현 이미지)에서 시안 순서를 확인했다.
- 차이 2: 푸터의 noindex 줄(의도된 차이).

## 6. 전체 지점 (clinics), 1440

![시안 clinics 1440](../design/screenshots/clinics-1440.png)
![구현 desktop-1440-clinics](screenshots/desktop-1440-clinics.png)

- 두 열 카드 배치, 구별 제목, 카드 안 값이 같다.
- 차이 1 (수정됨): 5번과 같은 구 순서 차이. 같은 수정으로 해결.
- 차이 2: 푸터의 noindex 줄(의도된 차이).

## 7. 지점 상세 (clinic-c01), 390

![시안 clinic-c01 390](../design/screenshots/clinic-c01-390.png)
![구현 mobile-390-clinic-c01](screenshots/mobile-390-clinic-c01.png)

- 브레드크럼, 제목과 배지, 지점 정보, 운영시간 표, FAQ 3개, 가까운 다른 지점(역삼 0.84km, 교대 1.25km, 서초 1.88km), 같은 진료과 지점(선릉, 서초, 서울역), 다른 조건으로 지점 검색 세 링크의 순서와 문구가 같다.
- 차이 1: 헤더의 "전체 지점"에 구현만 굵은 밑줄이 있다. 시안에는 상세 화면에서 어느 메뉴도 밑줄이 없다. **의도된 차이로 본다.** `DESIGN.md` 320줄이 현재 위치를 `aria-current` 와 밑줄로 표시하라고 정했고, 구현은 상세 페이지를 "전체 지점" 아래로 본다. 다만 이 상세 페이지 처리는 문서에 따로 적혀 있지 않아 판단은 추론이다.
- 차이 2: "다른 조건으로 지점 검색"의 첫 링크. 구현은 지점에서 가장 가까운 기준점 프리셋을 계산해 쓰고, 시안은 강남 기준점으로 고정이다. 이 스크린샷의 c01은 강남점이라 계산 결과가 강남이어서 문구가 같다("강남 기준점 3km 이내 지점"). 다른 지점에서의 차이는 이 이미지로는 확인할 수 없다. 의도된 차이다.
- 차이 3: 푸터의 noindex 줄(의도된 차이).

## 8. 지점 상세 (clinic-c01), 1440

![시안 clinic-c01 1440](../design/screenshots/clinic-c01-1440.png)
![구현 desktop-1440-clinic-c01](screenshots/desktop-1440-clinic-c01.png)

- 왼쪽 열(지점 정보, 운영시간, FAQ)과 오른쪽 열(가까운 다른 지점, 같은 진료과 지점, 다른 조건으로 지점 검색)의 배치, 크기, 문구가 같다.
- 차이 1: 헤더 "전체 지점" 밑줄(7번과 같음, 의도된 차이로 판단).
- 차이 2: "다른 조건으로 지점 검색"의 가장 가까운 프리셋 계산(7번 차이 2와 같음, 의도된 차이).
- 차이 3: 푸터의 noindex 줄(의도된 차이).

## 요약

| 화면 | 폭 | 일치 여부 | 비고 |
|---|---|---|---|
| 첫 화면 | 390 | 일치 | 푸터 noindex 한 줄만 추가(의도) |
| 첫 화면 | 1440 | 일치 | 푸터 noindex 한 줄만 추가(의도) |
| 결과 | 390 | 일치 | 푸터 noindex 한 줄만 추가(의도) |
| 결과 | 1440 | 일치 | 푸터 noindex 한 줄만 추가(의도) |
| 전체 지점 | 390 | 일치 | 구 순서 결함은 수정됨(DISTRICT_ORDER). 푸터 noindex(의도) |
| 전체 지점 | 1440 | 일치 | 구 순서 결함은 수정됨. 푸터 noindex(의도) |
| 지점 상세 | 390 | 일치 | 헤더 현재 메뉴 밑줄, 가장 가까운 프리셋, 푸터 noindex는 의도된 차이 |
| 지점 상세 | 1440 | 일치 | 위와 같음 |

처음 비교에서 찾은 결함은 `/clinics` 구 순서 한 건이었고 수정 후 재확인했다. 이미지로 확인할 수 없는 항목(다른 지점 상세에서 가장 가까운 프리셋 계산, 링크 도착지)은 이 비교의 범위 밖이다.
