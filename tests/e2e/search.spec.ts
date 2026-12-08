import { expect, test } from '@playwright/test';
import {
  caseById,
  cardIds,
  expectCases,
  fillSearch,
  gotoHome,
  optionsOf,
  preset,
  region,
  searchWith,
  submitSearch,
  waitForResults,
} from './helpers';

for (const id of ['S1', 'S2', 'S3', 'S4']) {
  test(`${id}: 실제 검색 폼으로 cases.json 기대 결과와 거리가 나온다`, async ({ page }) => {
    const c = caseById(id);
    await gotoHome(page);
    await searchWith(page, optionsOf(c));
    await expectCases(page, c);
  });
}

test('현재 위치 허용: 강남 좌표를 제공하면 S1 결과가 나온다', async ({ page, context }) => {
  const gangnam = preset('gangnam');
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation({ latitude: gangnam.latitude, longitude: gangnam.longitude });
  const c = caseById('S1');
  await gotoHome(page);
  await searchWith(page, { ...optionsOf(c), origin: 'current' });
  await expect(region(page)).toHaveAttribute('data-state', 'results');
  expect(await cardIds(page)).toEqual(c.expectedIds);
});

test('결과 카드의 "상세 보기" 링크가 상세 페이지로 이동한다', async ({ page }) => {
  await gotoHome(page);
  await fillSearch(page, optionsOf(caseById('S1')));
  await submitSearch(page);
  await waitForResults(page);
  await page
    .locator('[data-clinic-id="C01"]')
    .getByRole('link', { name: /^상세 보기/ })
    .click();
  await expect(page).toHaveURL(/\/clinics\/c01$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('강남점');
});
