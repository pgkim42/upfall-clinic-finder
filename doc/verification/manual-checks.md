# S7, S8, 결과 없음 화면 상태 확인 (프로덕션, 2026-12-08 21:07 KST)

- 대상: https://upfall-clinic-finder-ebon.vercel.app. 처음 실행은 dpl_BAgBjNNCQMZJJVpKR81JyiKEMVS7 (커밋 [이전 SHA 생략]), 지도 추가 뒤 dpl_HkRaQwqiEGfLtTq5Y3hZAAcwPV4K (커밋 [이전 SHA 생략]) 에서 같은 스크립트로 다시 실행해 결과가 같음을 확인했다
- 수행 방식: 지원자 승인(21:10 KST)에 따라 에이전트가 별도로 띄운 Chromium(Playwright, 지원자 탭 아님)으로 390px, 1440px 에서 수행했다. 스크립트 원문은 아래에 있다.
- 계획과 다른 점: 계획은 사람이 DevTools Network "Block request URL" 로 /api/clinics 를 막는 절차였다. 여기서는 같은 효과(요청 실패)를 `page.route(..., abort('failed'))` 로 만들었고, 해제한 뒤 "다시 시도" 를 눌렀다. 위치 거절은 권한을 주지 않은 실제 브라우저 컨텍스트에서 Geolocation API 가 거절하도록 했다(모킹 아님).

## 관찰 결과
```
S7 390 거절 안내: "현재 위치를 사용할 수 없습니다아래 기준 위치 중 하나를 선택해 검색하세요. 반경과 진료과 조건은 그대로 남아 있습니다.강남 기준점으로 검색서울역 기준점으로 검색홍대 기준점으로 검색" | 포커스: INPUT[gangnam]
S7 390 다음 행동 후 결과: ["C01","C02","C07","C06","C03"] | 주소: ?preset=gangnam&radiusKm=3
S8 390 오류 안내: "검색 결과를 불러오지 못했습니다네트워크 상태를 확인한 뒤 같은 조건으로 다시 시도해 주세요. 입력한 조건은 그대로 남아 있습니다.다시 시도"
S8 390 차단 해제 후 다시 시도 결과: ["C01","C02","C07","C06","C03"]
S3 390 결과 없음 안내: "검색 결과조건에 맞는 지점이 없습니다서울역 기준점에서 1km 이내에 피부과 지점이 없습니다. 반경을 넓히거나 조건을 풀어 보세요.반경 3km로 넓히기반경 5km로 넓히기반경 10km로 넓히기진료과 조건 풀기"
S7 1440 거절 안내: "현재 위치를 사용할 수 없습니다아래 기준 위치 중 하나를 선택해 검색하세요. 반경과 진료과 조건은 그대로 남아 있습니다.강남 기준점으로 검색서울역 기준점으로 검색홍대 기준점으로 검색" | 포커스: INPUT[gangnam]
S7 1440 다음 행동 후 결과: ["C01","C02","C07","C06","C03"] | 주소: ?preset=gangnam&radiusKm=3
S8 1440 오류 안내: "검색 결과를 불러오지 못했습니다네트워크 상태를 확인한 뒤 같은 조건으로 다시 시도해 주세요. 입력한 조건은 그대로 남아 있습니다.다시 시도"
S8 1440 차단 해제 후 다시 시도 결과: ["C01","C02","C07","C06","C03"]
S3 1440 결과 없음 안내: "검색 결과조건에 맞는 지점이 없습니다서울역 기준점에서 1km 이내에 피부과 지점이 없습니다. 반경을 넓히거나 조건을 풀어 보세요.반경 3km로 넓히기반경 5km로 넓히기반경 10km로 넓히기진료과 조건 풀기"
```

| 시나리오 | 기대 | 390 | 1440 | 스크린샷 |
|---|---|---|---|---|
| S7 위치 거절 | 거절 안내 + 기준 위치 다음 행동, 포커스가 첫 기준점 | PASS | PASS | manual/s7-denied-390.png, manual/s7-denied-1440.png |
| S7 다음 행동 | "강남 기준점으로 검색" → S1 결과 C01,C02,C07,C06,C03 | PASS | PASS | - |
| S8 API 실패 | 오류 안내(입력 유지 문구) + "다시 시도" | PASS | PASS | manual/s8-error-390.png, manual/s8-error-1440.png |
| S8 재시도 | 차단 해제 후 다시 시도 → S1 결과 | PASS | PASS | - |
| S3 결과 없음 | 조건 설명 + 반경 넓히기, 조건 풀기 버튼 | PASS | PASS | manual/s3-empty-390.png, manual/s3-empty-1440.png |

s7-denied-390.png 는 눈으로 확인했다: 안내 상자(정보 아이콘, 초록 계열 면, 빨강 아님), 기준점 버튼 세 개, 반경과 진료과 값이 남아 있음.

## 스크립트
```js
const { chromium } = require('/Users/pgkim/projects/upfall_candidate_assignment/node_modules/@playwright/test');
const P = 'https://upfall-clinic-finder-ebon.vercel.app';
const OUT = '/Users/pgkim/projects/upfall_candidate_assignment/doc/verification/manual/';
const ids = (p) => p.$$eval('[data-clinic-id]', (e) => e.map((x) => x.dataset.clinicId));
const txt = async (p, sel) => (await p.textContent(sel)).replace(/\s+/g, ' ').trim();

(async () => {
  const b = await chromium.launch();
  const log = [];
  const L = (...a) => log.push(a.join(' '));
  for (const [w, h, tag] of [[390, 844, '390'], [1440, 900, '1440']]) {
    // S7: geolocation permission not granted -> browser denies
    let c = await b.newContext({ viewport: { width: w, height: h } });
    await c.clearPermissions();
    let p = await c.newPage();
    await p.goto(P + '/');
    await p.getByRole('radio', { name: /현재 위치/ }).check();
    await p.getByRole('button', { name: '검색', exact: true }).click();
    await p.waitForSelector('[data-testid=location-denied]', { timeout: 15000 });
    const focus = await p.evaluate(() => {
      const a = document.activeElement;
      return a.tagName + '[' + (a.getAttribute('value') || a.textContent.trim().slice(0, 20)) + ']';
    });
    L('S7', tag, '거절 안내:', JSON.stringify(await txt(p, '[data-testid=location-denied]')), '| 포커스:', focus);
    await p.screenshot({ path: OUT + `s7-denied-${tag}.png`, fullPage: true });
    await p.getByRole('button', { name: '강남 기준점으로 검색' }).click();
    await p.waitForSelector('[data-testid=results-region][data-state=results]');
    L('S7', tag, '다음 행동 후 결과:', JSON.stringify(await ids(p)), '| 주소:', new URL(p.url()).search);
    await c.close();

    // S8: block /api/clinics (same effect as DevTools "Block request URL"), then unblock and retry
    c = await b.newContext({ viewport: { width: w, height: h } });
    p = await c.newPage();
    await p.goto(P + '/');
    await p.route('**/api/clinics?**', (r) => r.abort('failed'));
    await p.getByRole('button', { name: '검색', exact: true }).click();
    await p.waitForSelector('[data-testid=error-notice]');
    L('S8', tag, '오류 안내:', JSON.stringify(await txt(p, '[data-testid=error-notice]')));
    await p.screenshot({ path: OUT + `s8-error-${tag}.png`, fullPage: true });
    await p.unroute('**/api/clinics?**');
    await p.getByRole('button', { name: '다시 시도' }).click();
    await p.waitForSelector('[data-testid=results-region][data-state=results]');
    L('S8', tag, '차단 해제 후 다시 시도 결과:', JSON.stringify(await ids(p)));
    await c.close();

    // S3: no results
    c = await b.newContext({ viewport: { width: w, height: h } });
    p = await c.newPage();
    await p.goto(P + '/?preset=seoul-station&radiusKm=1&specialty=%ED%94%BC%EB%B6%80%EA%B3%BC');
    await p.waitForSelector('[data-testid=results-region][data-state=empty]');
    L('S3', tag, '결과 없음 안내:', JSON.stringify((await txt(p, '[data-testid=results-region]')).slice(0, 160)));
    await p.screenshot({ path: OUT + `s3-empty-${tag}.png`, fullPage: true });
    await c.close();
  }
  console.log(log.join('\n'));
  await b.close();
})().catch((e) => {
  console.error('ERR', e.message);
  process.exit(1);
});
```

## 지원자 직접 확인

- 결과 전달일: 2026-12-10 (KST)
- 확인 대상: [프로덕션 사이트](https://upfall-clinic-finder-ebon.vercel.app/). 결과 전달 당시 프로덕션 커밋은 `d306e302e0f8dc0431cba63ba0f4bec804364094` (Vercel 배포 `dpl_3mLP8FTQCJbcboqMkfXmUdbJWJ8A`).
- 확인 방식: 지원자가 본인 브라우저에서 아래 다섯 항목을 직접 실행했고, 모두 기대한 대로 동작했다고 보고했다. 앞선 에이전트 Chromium 확인과 별개다. 브라우저 버전과 화면 폭은 기록하지 않았다.

| 항목 | 직접 한 조작 | 관찰 결과 |
|---|---|---|
| 검색과 상세 | 강남 기준점에서 3km로 검색하고 첫 지점 열기 | 가까운 순으로 5곳이 나왔고 첫 지점은 C01이었다. 상세에 주소, 진료과, 운영시간, 주차, FAQ 3개가 표시됐다. |
| 위치 권한 거절 (S7) | 현재 위치 권한을 거절한 뒤 강남 기준점으로 검색 | 권한 안내와 대체 검색 버튼이 표시됐고, 기준점으로 검색하자 5곳이 나왔다. |
| 로딩 | DevTools에서 네트워크 속도를 낮춘 뒤 검색 | `검색 중입니다…` 안내가 나타났고 응답 뒤 사라졌다. |
| API 오류와 재시도 (S8) | DevTools에서 검색 API 요청을 차단하고 검색한 뒤, 차단을 해제하고 다시 시도 | 오류 안내와 재시도 버튼이 표시됐고, 다시 시도하자 같은 조건의 결과가 돌아왔다. |
| 결과 없음 (S3) | 서울역 기준점에서 1km, 피부과로 검색 | 결과 없음 안내와 반경 확대 및 조건 해제 선택지가 표시됐다. |

## 운영 배포 모바일 회귀 검증

- 실행일: 2026-12-10 KST. [운영 주소](https://upfall-clinic-finder-ebon.vercel.app/)가 커밋 `37ab9ef9c8195b36c4c73c1cef294f74097d9b8b`의 Vercel 배포 `dpl_GmP5Jg4ardR2fB2HwCL74sNVa77Q`를 가리키는지 확인한 뒤 실행했습니다.
- Playwright `mobile-390`: 기존 크기 드롭다운, 375×667과 390×600의 짧은 화면 드롭다운, 서울역 5km 검색 뒤 상세에서 뒤로가기까지 4건 모두 통과했습니다.
- 별도 Chromium 터치 에뮬레이션: 320×700, 375×667, 390×600, 390×700, 390×844, 430×932 모두 반경과 진료과 옵션이 각각 4개 보였습니다. 강남 1km와 피부과를 선택해 검색한 뒤 역삼점(C02) 상세에서 돌아오면, 새로고침 없이 같은 필터와 카드가 다시 나타났습니다. 시스템 WebKit에서도 390×600에서 같은 흐름을 확인했습니다.
- 이 기록은 에이전트가 실행한 모바일 회귀 검증입니다. 위 지원자 직접 확인과 별개이며, 이 배포의 전체 E2E, GEO 검사, iPhone과 Android 실기기 검증을 뜻하지 않습니다.

```bash
BASE_URL=https://upfall-clinic-finder-ebon.vercel.app \
  pnpm exec playwright test tests/e2e/site-nav.spec.ts tests/e2e/design.spec.ts \
  --project=mobile-390 --grep '카드가 복원|짧은 모바일|각 필터에 붙어'
```

## 로딩 상태 확인 (제출 커밋 배포, 2026-12-09 00:15 KST)

- 대상: https://upfall-clinic-finder-ebon.vercel.app, 배포 dpl_FmouZyLTr6ZPzEDVtcL7cJFKmyS7 (커밋 [이전 SHA 생략], 앱 코드는 [이전 SHA 생략] 와 같음).
- 이유: DATA_GUIDE 는 S7, S8 과 화면 상태의 확인 기록을 요구한다. 위 기록에는 오류와 결과 없음은 있었지만 로딩 상태가 빠져 있었다.
- 수행 방식: 위와 같은 에이전트 Chromium(사람 수동 확인 아님). `/api/clinics` 응답을 로딩 안내가 보일 때까지 붙잡아 두고(DevTools 네트워크 지연과 같은 효과), 확인 뒤 응답을 흘려보냈다. 스크린샷 `manual/loading-390.png` 는 눈으로 확인했다: 검색 버튼이 "검색 중" 과 회전 표시로 바뀌고, 결과 자리에 "검색 중입니다…" 안내와 카드 자리 표시 3개가 보인다.

```
로딩 390 안내: "검색 중입니다…\n\n강남 기준점에서 3km 이내 지점을 찾고 있습니다." | role=status | 검색 버튼 disabled: true
로딩 390 응답 뒤 결과: ["C01","C02","C07","C06","C03"] | 남은 로딩 안내 수: 0
로딩 1440 안내: "검색 중입니다…\n\n강남 기준점에서 3km 이내 지점을 찾고 있습니다." | role=status | 검색 버튼 disabled: true
로딩 1440 응답 뒤 결과: ["C01","C02","C07","C06","C03"] | 남은 로딩 안내 수: 0
```

| 시나리오 | 기대 | 390 | 1440 | 스크린샷 |
|---|---|---|---|---|
| 로딩 | role=status 의 "검색 중입니다…" 안내, 검색 버튼 비활성, 응답 뒤 안내가 사라지고 S1 결과 | PASS | PASS | manual/loading-390.png, manual/loading-1440.png |

스크립트:
```js
// Loading-state check on production, same agent-browser method as doc/verification/manual-checks.md.
const { chromium } = require('/Users/pgkim/projects/upfall_candidate_assignment/node_modules/@playwright/test');
const P = 'https://upfall-clinic-finder-ebon.vercel.app';
const OUT = '/Users/pgkim/projects/upfall_candidate_assignment/doc/verification/manual/';
const ids = (p) => p.$$eval('[data-clinic-id]', (e) => e.map((x) => x.dataset.clinicId));
const txt = async (p, sel) => (await p.textContent(sel)).replace(/\s+/g, ' ').trim();

(async () => {
  const b = await chromium.launch();
  const log = [];
  const L = (...a) => log.push(a.join(' '));
  for (const [w, h, tag] of [[390, 844, '390'], [1440, 900, '1440']]) {
    const c = await b.newContext({ viewport: { width: w, height: h } });
    const p = await c.newPage();
    await p.goto(P + '/');
    // Hold the API response until the loading state has been observed (same effect as DevTools throttling).
    let release;
    const gate = new Promise((r) => (release = r));
    await p.route('**/api/clinics?**', async (r) => {
      await gate;
      await r.continue();
    });
    await p.getByRole('button', { name: '검색', exact: true }).click();
    const notice = p.getByRole('status').filter({ hasText: '검색 중입니다' });
    await notice.waitFor({ timeout: 15000 });
    const button = p.getByRole('button', { name: /검색/ }).first();
    L('로딩', tag, '안내:', JSON.stringify(await notice.innerText()), '| role=status | 검색 버튼 disabled:', await button.isDisabled());
    await p.screenshot({ path: OUT + `loading-${tag}.png`, fullPage: true });
    release();
    await p.waitForSelector('[data-testid=results-region][data-state=results]');
    L('로딩', tag, '응답 뒤 결과:', JSON.stringify(await ids(p)), '| 남은 로딩 안내 수:', await notice.count());
    await c.close();
  }
  console.log(log.join('\n'));
  await b.close();
})().catch((e) => {
  console.error('ERR', e.message);
  process.exit(1);
});
```
