import { expect, test } from '@playwright/test';
import {
  caseById,
  cardIds,
  denyGeolocation,
  fillSearch,
  gotoHome,
  optionsOf,
  region,
  submitSearch,
  waitForResults,
} from './helpers';

const s1 = caseById('S1');

async function triggerDenied(page: import('@playwright/test').Page) {
  await denyGeolocation(page);
  await gotoHome(page);
  await fillSearch(page, { ...optionsOf(s1), origin: 'current' });
  await submitSearch(page);
  await expect(region(page)).toHaveAttribute('data-state', 'locationDenied');
}

test('S7: 위치 거절 시 안내가 나오고 포커스가 첫 기준점 라디오로 간다', async ({ page }) => {
  await triggerDenied(page);
  const notice = page.getByTestId('location-denied');
  await expect(notice).toBeVisible();
  await expect(notice).toHaveAttribute('role', 'alert');
  await expect(notice).toContainText('현재 위치를 사용할 수 없습니다');
  await expect(page.getByRole('radio', { name: '강남 기준점' })).toBeFocused();
  await expect(page.getByTestId('search-prompt')).toBeVisible();
});

test('S7: 안내의 "강남 기준점으로 검색" 버튼으로 S1 결과가 나온다', async ({ page }) => {
  await triggerDenied(page);
  await page.getByRole('button', { name: '강남 기준점으로 검색' }).click();
  await waitForResults(page);
  expect(await cardIds(page)).toEqual(s1.expectedIds);
  await expect(page.getByTestId('location-denied')).toHaveCount(0);
});

test('S7: 강남 기준점을 직접 고르고 검색해도 S1 결과가 나온다', async ({ page }) => {
  await triggerDenied(page);
  await page.getByRole('radio', { name: '강남 기준점' }).check();
  await submitSearch(page);
  await waitForResults(page);
  expect(await cardIds(page)).toEqual(s1.expectedIds);
});
