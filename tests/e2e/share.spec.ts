import { expect, test } from '@playwright/test';
import {
  caseById,
  cardIds,
  fillSearch,
  gotoHome,
  optionsOf,
  preset,
  searchWith,
  waitForResults,
  submitSearch,
} from './helpers';

const s2 = caseById('S2');

test('S2 검색 뒤 주소창에 공유 가능한 검색 조건이 남는다', async ({ page }) => {
  await gotoHome(page);
  await searchWith(page, optionsOf(s2));
  await expect.poll(() => new URL(page.url()).search).not.toBe('');
  const params = new URL(page.url()).searchParams;
  expect(Object.fromEntries(params)).toEqual({
    preset: 'gangnam',
    radiusKm: '3',
    specialty: '내과',
    saturday: 'true',
  });
});

test('공유 URL 을 JS 없는 새 컨텍스트에서 열면 서버가 그린 S2 카드가 있다', async ({ page, browser }, testInfo) => {
  await gotoHome(page);
  await searchWith(page, optionsOf(s2));
  await expect.poll(() => new URL(page.url()).search).not.toBe('');
  const sharedUrl = page.url();

  const context = await browser.newContext({ javaScriptEnabled: false, baseURL: testInfo.project.use.baseURL });
  try {
    const fresh = await context.newPage();
    await fresh.goto(sharedUrl);
    expect(await cardIds(fresh)).toEqual(s2.expectedIds);
  } finally {
    await context.close();
  }
});

test('현재 위치 검색의 주소는 origin=current 이며 좌표가 없다', async ({ page, context }) => {
  const seoul = preset('seoul-station');
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation({ latitude: seoul.latitude, longitude: seoul.longitude });
  await gotoHome(page);
  await fillSearch(page, { origin: 'current', radius: 3, specialty: null, saturday: false });
  await submitSearch(page);
  await waitForResults(page);
  await expect.poll(() => new URL(page.url()).searchParams.get('origin')).toBe('current');
  const url = new URL(page.url());
  expect(url.searchParams.get('radiusKm')).toBe('3');
  expect(url.searchParams.has('lat')).toBe(false);
  expect(url.searchParams.has('lng')).toBe(false);
  expect(url.searchParams.has('latitude')).toBe(false);
  expect(url.searchParams.has('longitude')).toBe(false);
  expect(page.url()).not.toContain(String(seoul.latitude));
  expect(page.url()).not.toContain(String(seoul.longitude));
});

test('링크 복사 성공: 상태 문구가 나오고 클립보드에 공유 주소가 들어간다', async ({ page, context }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop-1440', '클립보드 권한 검증은 desktop 프로젝트에서만');
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await gotoHome(page, '/?preset=gangnam&radiusKm=3');
  await waitForResults(page);
  await page.getByRole('button', { name: '검색 조건 링크 복사' }).click();
  await expect(page.getByRole('status').filter({ hasText: '링크를 복사했습니다' })).toBeVisible();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toBe(`${new URL(page.url()).origin}/?preset=gangnam&radiusKm=3`);
});

test('링크 복사 실패: 읽기 전용 입력에 주소가 나온다', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: () => Promise.reject(new Error('clipboard blocked')) },
    });
  });
  await gotoHome(page, '/?preset=gangnam&radiusKm=3');
  await waitForResults(page);
  await page.getByRole('button', { name: '검색 조건 링크 복사' }).click();
  const input = page.getByLabel('검색 조건 링크 주소');
  await expect(input).toBeVisible();
  await expect(input).toHaveAttribute('readonly', '');
  await expect(input).toHaveValue(`${new URL(page.url()).origin}/?preset=gangnam&radiusKm=3`);
});
