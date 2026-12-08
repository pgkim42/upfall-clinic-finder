# F3 실제 사용 흐름 확인 (프로덕션, 2026-12-08 21:23 KST)

- 대상: https://upfall-clinic-finder-ebon.vercel.app (dpl_HkRaQwqiEGfLtTq5Y3hZAAcwPV4K = 커밋 [이전 SHA 생략]), 실제 OSM 타일 로드, 별도 Chromium (지원자 탭 아님)
- 흐름: 첫 화면 → 키보드 Tab 만으로 검색 버튼 → Enter → 결과 요약 제목으로 포커스 이동 → Tab 으로 첫 "상세 보기" → 지도 마커 1 클릭 → 팝업 링크 → 상세 페이지

```
390 Tab 으로 검색 버튼 도달: true | 결과 후 포커스: results-h | 첫 상세 보기까지 Tab 2 회, 그 사이 지도 안 포커스 0 회
390 지도 마커 5 / 카드 5 | OSM 출처 표기 true | 가로 넘침 0
390 지도 팝업 링크 "업폴 데모클리닉 강남점 (가상)" → /clinics/c01 | h1: "업폴 데모클리닉 강남점 (가상)"
390 페이지 오류 없음
1440 Tab 으로 검색 버튼 도달: true | 결과 후 포커스: results-h | 첫 상세 보기까지 Tab 2 회, 그 사이 지도 안 포커스 0 회
1440 지도 마커 5 / 카드 5 | OSM 출처 표기 true | 가로 넘침 0
1440 지도 팝업 링크 "업폴 데모클리닉 강남점 (가상)" → /clinics/c01 | h1: "업폴 데모클리닉 강남점 (가상)"
1440 페이지 오류 없음
```

- 해석: 결과 후 첫 "상세 보기" 까지 Tab 2회이며 지도는 그 사이에 끼지 않는다(지도는 목록 뒤). 마커 수 = 카드 수. 가로 넘침 0. 페이지 오류 없음.
- 첫 실행 기록: 지도 로드를 기다리지 않고 재어 마커 0 이 나왔다(측정 시점 문제). 마커가 나타날 때까지 기다리도록 고친 뒤 위 결과를 얻었다.
- 스크린샷: manual/f3-detail-from-map-390.png, manual/f3-detail-from-map-1440.png

## 스크립트
```js
const { chromium } = require('/Users/pgkim/projects/upfall_candidate_assignment/node_modules/@playwright/test');
const P = 'https://upfall-clinic-finder-ebon.vercel.app';
const OUT = '/Users/pgkim/projects/upfall_candidate_assignment/doc/verification/manual/';

(async () => {
  const b = await chromium.launch();
  const log = [];
  const L = (...a) => log.push(a.join(' '));
  for (const [w, h, tag] of [[390, 844, '390'], [1440, 900, '1440']]) {
    const c = await b.newContext({ viewport: { width: w, height: h } });
    const p = await c.newPage();
    const errs = [];
    p.on('pageerror', (e) => errs.push(e.message));

    // Keyboard only: from page load, Tab to the search button, press Enter, then Tab until the first "상세 보기".
    await p.goto(P + '/');
    let reachedSearch = false;
    for (let i = 0; i < 25; i++) {
      await p.keyboard.press('Tab');
      const name = await p.evaluate(() => document.activeElement?.textContent?.trim());
      if (name === '검색') { reachedSearch = true; break; }
    }
    await p.keyboard.press('Enter');
    await p.waitForSelector('[data-testid=results-region][data-state=results]');
    const focusAfter = await p.evaluate(() => document.activeElement?.id || document.activeElement?.tagName);
    const order = [];
    for (let i = 0; i < 40; i++) {
      await p.keyboard.press('Tab');
      const d = await p.evaluate(() => {
        const a = document.activeElement;
        const inMap = !!a.closest('.leaflet-container');
        return { t: (a.getAttribute('aria-label') || a.textContent || '').trim().slice(0, 24), inMap, tag: a.tagName };
      });
      order.push(d);
      if (d.t.startsWith('상세 보기')) break;
    }
    const firstDetailIdx = order.findIndex((d) => d.t.startsWith('상세 보기'));
    const mapStopsBeforeFirstDetail = order.slice(0, firstDetailIdx).filter((d) => d.inMap).length;
    L(tag, 'Tab 으로 검색 버튼 도달:', reachedSearch, '| 결과 후 포커스:', focusAfter, '| 첫 상세 보기까지 Tab', firstDetailIdx + 1, '회, 그 사이 지도 안 포커스', mapStopsBeforeFirstDetail, '회');

    await p.waitForSelector('path.clinic-map__marker');
    // Map: count markers, attribution, and that list still works when tiles load normally.
    const m = await p.evaluate(() => ({
      markers: document.querySelectorAll('path.clinic-map__marker').length,
      cards: document.querySelectorAll('[data-clinic-id]').length,
      attribution: document.querySelector('.leaflet-control-attribution')?.textContent?.includes('OpenStreetMap'),
      overflow: document.documentElement.scrollWidth - innerWidth,
    }));
    L(tag, '지도 마커', m.markers, '/ 카드', m.cards, '| OSM 출처 표기', m.attribution, '| 가로 넘침', m.overflow);

    // Popup link works: click marker 1, follow its link.
    await p.locator('path.clinic-map__marker').first().click({ force: true });
    const popupLink = p.locator('.leaflet-popup a').first();
    await popupLink.waitFor();
    const linkText = (await popupLink.textContent()).trim();
    await popupLink.click();
    await p.waitForURL(/\/clinics\/c\d\d$/);
    L(tag, '지도 팝업 링크', JSON.stringify(linkText), '→', new URL(p.url()).pathname, '| h1:', JSON.stringify((await p.textContent('h1')).trim()));
    await p.screenshot({ path: OUT + `f3-detail-from-map-${tag}.png`, fullPage: true });
    L(tag, '페이지 오류', errs.length ? errs.join(' / ') : '없음');
    await c.close();
  }
  console.log(log.join('\n'));
  await b.close();
})().catch((e) => { console.error('ERR', e.message); process.exit(1); });
```
