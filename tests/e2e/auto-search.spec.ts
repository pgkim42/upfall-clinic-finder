import { expect, test, type Page } from '@playwright/test';
import { AUTO_SEARCH_DELAY_MS } from '../../src/lib/search-url';
import { cardIds, caseById, gotoHome, region, submitSearch, waitForResults } from './helpers';

declare global {
  interface Window {
    __apiCalls?: string[];
    __geoCalls?: number;
  }
}

const S1_PATH = '/?preset=gangnam&radiusKm=3';

/** 검색 API 호출과 위치 조회를 호출되는 순간 동기적으로 센다. 실제 호출은 그대로 통과시킨다. */
async function recordCalls(page: Page): Promise<void> {
  await page.addInitScript(() => {
    window.__apiCalls = [];
    window.__geoCalls = 0;
    const realFetch = window.fetch.bind(window);
    window.fetch = (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
      if (url.includes('/api/clinics?')) window.__apiCalls?.push(url);
      return realFetch(input, init);
    };
    const geo = navigator.geolocation;
    const realGet = geo.getCurrentPosition.bind(geo);
    geo.getCurrentPosition = (success, error, options) => {
      window.__geoCalls = (window.__geoCalls ?? 0) + 1;
      realGet(success, error, options);
    };
  });
}

function apiCalls(page: Page): Promise<string[]> {
  return page.evaluate(() => window.__apiCalls ?? []);
}

/** 첫 결과가 있는 화면에서 시작한다. 시계는 가짜라 자동 조회 대기는 runFor 로만 흐른다. */
async function openResults(page: Page): Promise<void> {
  await recordCalls(page);
  await page.clock.install();
  await gotoHome(page, S1_PATH);
  await expect(region(page)).toHaveAttribute('data-state', 'results');
}

test('결과가 나온 뒤 반경을 바꾸면 검색 버튼 없이 다시 조회하고 포커스는 반경에 남는다', async ({ page }) => {
  await openResults(page);
  const s1 = caseById('S1');
  const within1km = s1.expectedIds.filter((id) => s1.expectedDistanceKm[id] <= 1);
  const radius = page.getByLabel('반경');
  await radius.focus();

  await radius.selectOption({ label: '1km' });
  await page.clock.runFor(AUTO_SEARCH_DELAY_MS);

  await expect(page.getByTestId('result-list').locator('[data-clinic-id]')).toHaveCount(within1km.length);
  expect(await cardIds(page)).toEqual(within1km);
  await expect(radius).toBeFocused();
  await expect(page).toHaveURL(/radiusKm=1/);
  await expect(page.getByTestId('search-announcement')).toHaveText(
    `조건에 맞는 지점 ${within1km.length}곳을 찾았습니다.`,
  );
});

test('결과가 나온 뒤 방향키로 기준 위치를 여러 번 옮기면 멈춘 뒤 마지막 기준 위치로 한 번만 조회한다', async ({
  page,
}) => {
  await openResults(page);
  await page.getByRole('radio', { name: '강남 기준점' }).focus();

  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('radio', { name: '홍대 기준점' })).toBeChecked();
  expect(await apiCalls(page)).toEqual([]);

  await page.clock.runFor(AUTO_SEARCH_DELAY_MS);
  const calls = await apiCalls(page);
  expect(calls).toHaveLength(1);
  expect(new URL(calls[0] ?? '', page.url()).searchParams.get('preset')).toBe('hongdae');
  await expect(page).toHaveURL(/preset=hongdae/);
  await expect(page.getByRole('radio', { name: '홍대 기준점' })).toBeFocused();
});

test('결과가 나온 뒤 현재 위치를 고르면 위치 권한을 묻거나 조회하지 않고 이전 결과를 둔다', async ({ page }) => {
  await openResults(page);

  await page.getByRole('radio', { name: '현재 위치 사용' }).check();
  await page.clock.runFor(AUTO_SEARCH_DELAY_MS * 2);

  expect(await apiCalls(page)).toEqual([]);
  expect(await page.evaluate(() => window.__geoCalls)).toBe(0);
  await expect(region(page)).toHaveAttribute('data-state', 'results');
  expect(await cardIds(page)).toEqual(caseById('S1').expectedIds);
});

test('첫 결과 전에는 조건을 바꿔도 조회하지 않고 검색 버튼을 눌러야 조회한다', async ({ page }) => {
  await recordCalls(page);
  await page.clock.install();
  await gotoHome(page);

  await page.getByRole('radio', { name: '서울역 기준점' }).check();
  await page.getByLabel('반경').selectOption({ label: '1km' });
  await page.clock.runFor(AUTO_SEARCH_DELAY_MS * 2);
  expect(await apiCalls(page)).toEqual([]);

  await submitSearch(page);
  await waitForResults(page);
  const calls = await apiCalls(page);
  expect(calls).toHaveLength(1);
  const params = new URL(calls[0] ?? '', page.url()).searchParams;
  expect([params.get('preset'), params.get('radiusKm')]).toEqual(['seoul-station', '1']);
});
