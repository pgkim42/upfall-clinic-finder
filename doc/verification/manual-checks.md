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
