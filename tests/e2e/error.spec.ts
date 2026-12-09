import { expect, test, type Page } from '@playwright/test';
import {
  API_PATTERN,
  caseById,
  cardIds,
  deferApi,
  fillSearch,
  gotoHome,
  optionsOf,
  region,
  searchButton,
  submitSearch,
  waitForResults,
} from './helpers';

const s1 = caseById('S1');

async function holdFirstSearch(page: Page) {
  // 실제 요청은 앱의 제한 시간 또는 조건 변경으로 끝난다. 취소된 라우트에 응답하지 않는다.
  await page.route(API_PATTERN, () => undefined, { times: 1 });
  return { requested: page.waitForRequest(API_PATTERN) };
}

test('S8: 네트워크 실패 후 "다시 시도"로 S1 결과가 나온다', async ({ page }) => {
  await gotoHome(page);
  await fillSearch(page, optionsOf(s1));
  await page.route(API_PATTERN, (route) => route.abort('failed'));
  await submitSearch(page);
  await expect(region(page)).toHaveAttribute('data-state', 'error');
  await expect(page.getByTestId('error-notice')).toBeVisible();
  await page.unroute(API_PATTERN);
  await page.getByRole('button', { name: '다시 시도' }).click();
  await waitForResults(page);
  expect(await cardIds(page)).toEqual(s1.expectedIds);
});

test('S8: 서버 500 INTERNAL_ERROR 후 "다시 시도"로 S1 결과가 나온다', async ({ page }) => {
  await gotoHome(page);
  await fillSearch(page, optionsOf(s1));
  await page.route(API_PATTERN, (route) =>
    route.fulfill({
      status: 500,
      contentType: 'application/json',
      body: JSON.stringify({ error: { code: 'INTERNAL_ERROR', message: '서버 오류' } }),
    }),
  );
  await submitSearch(page);
  await expect(page.getByTestId('error-notice')).toBeVisible();
  await expect(page.getByRole('button', { name: '다시 시도' })).toBeVisible();
  await page.unroute(API_PATTERN);
  await page.getByRole('button', { name: '다시 시도' }).click();
  await waitForResults(page);
  expect(await cardIds(page)).toEqual(s1.expectedIds);
});

test('응답이 오지 않으면 검색을 끝내고 같은 조건으로 다시 시도할 수 있다', async ({ page }) => {
  await page.clock.install();
  await gotoHome(page);
  const { requested } = await holdFirstSearch(page);
  await submitSearch(page);
  await requested;
  await page.clock.fastForward(15_000);
  const retry = page.getByRole('button', { name: '다시 시도' });
  await expect(retry).toBeVisible({ timeout: 1500 });
  await retry.click();
  await waitForResults(page);
  expect(await cardIds(page)).toEqual(s1.expectedIds);
});

test('첫 요청 중에 반경을 바꾸면 새 반경으로 결과와 주소가 갱신된다', async ({ page }) => {
  await gotoHome(page);
  const { requested } = await holdFirstSearch(page);
  await submitSearch(page);
  await requested;
  await page.getByLabel('반경').selectOption('5');
  await expect(page.getByTestId('result-summary')).toContainText('5km', { timeout: 1500 });
  await expect(page).toHaveURL(/radiusKm=5/);
});

test('진행 중에 현재 위치를 고르면 기준점 요청을 취소하고 제출을 기다린다', async ({ page }) => {
  await gotoHome(page);
  const { requested } = await holdFirstSearch(page);
  await submitSearch(page);
  await requested;
  await page.getByLabel('반경').selectOption('5');
  await page.getByRole('radio', { name: '현재 위치 사용' }).check();
  await expect(searchButton(page)).toHaveText('검색');
  await expect(page).toHaveURL(/\/$/);
  await expect(region(page)).toHaveAttribute('data-state', 'idle');
});

test('첫 검색 중에 진행 표시가 보이고 검색 버튼의 위치와 크기가 변하지 않는다', async ({ page }) => {
  await gotoHome(page);
  await fillSearch(page, optionsOf(s1));
  const button = searchButton(page);
  const idleBox = await button.boundingBox();
  expect(idleBox).not.toBeNull();

  const deferred = await deferApi(page);
  try {
    await submitSearch(page);
    await deferred.requested;
    await expect(region(page)).toHaveAttribute('data-state', 'loading');
    await expect(region(page)).toHaveAttribute('aria-busy', 'true');
    await expect(region(page)).toContainText('검색 중입니다');
    await expect(button).toHaveAttribute('aria-busy', 'true');
    await expect(button).toHaveAttribute('aria-disabled', 'true');
    await expect(button).toHaveText('검색 중');
    const loadingBox = await button.boundingBox();
    expect(loadingBox).toEqual(idleBox);
  } finally {
    deferred.release();
  }
  await waitForResults(page);
  expect(await cardIds(page)).toEqual(s1.expectedIds);
  await expect(region(page)).toHaveAttribute('aria-busy', 'false');
});

test('결과가 나온 뒤 다시 검색하면 로딩 중에도 검색 버튼의 위치와 크기가 그대로다', async ({ page }) => {
  await gotoHome(page);
  await fillSearch(page, optionsOf(s1));
  await submitSearch(page);
  await waitForResults(page);
  const button = searchButton(page);
  const resultsBox = await button.boundingBox();

  const deferred = await deferApi(page);
  try {
    await submitSearch(page);
    await deferred.requested;
    await expect(button).toHaveAttribute('aria-busy', 'true');
    expect(await button.boundingBox()).toEqual(resultsBox);
  } finally {
    deferred.release();
  }
  await waitForResults(page);
});

test('400 INVALID_QUERY: 서버가 준 이슈 문구가 안내에 나온다', async ({ page }) => {
  const message = '반경은 1, 3, 5, 10km 중 하나여야 합니다.';
  await gotoHome(page);
  await fillSearch(page, optionsOf(s1));
  await page.route(API_PATTERN, (route) =>
    route.fulfill({
      status: 400,
      contentType: 'application/json',
      body: JSON.stringify({
        error: { code: 'INVALID_QUERY', message: '검색 조건이 올바르지 않습니다.', issues: [{ field: 'radiusKm', message }] },
      }),
    }),
  );
  await submitSearch(page);
  await expect(region(page)).toHaveAttribute('data-state', 'invalid');
  await expect(page.getByTestId('invalid-notice')).toContainText(message);
});

test('잘못된 공유 링크는 주소의 필드명 대신 반경을 안내한다', async ({ page }) => {
  await gotoHome(page, '/?preset=gangnam&radiusKm=7');
  const notice = page.getByTestId('invalid-notice');
  await expect(notice).toContainText('반경');
  await expect(notice).not.toContainText('radiusKm');
  await notice.getByRole('button', { name: '기본 조건으로 검색' }).click();
  await expect(page.getByTestId('result-summary')).toContainText('3km');
});
