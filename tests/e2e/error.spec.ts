import { expect, test } from '@playwright/test';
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

test('로딩 상태: 요청이 끝나기 전까지 진행 표시가 보이고 검색 버튼 크기가 변하지 않는다', async ({ page }) => {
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
    // 첫 검색에서는 히어로가 줄어 버튼 위치가 한 번 올라간다(DESIGN.md G14). 크기만 같아야 한다.
    const loadingBox = await button.boundingBox();
    expect({ width: loadingBox!.width, height: loadingBox!.height }).toEqual({
      width: idleBox!.width,
      height: idleBox!.height,
    });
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
