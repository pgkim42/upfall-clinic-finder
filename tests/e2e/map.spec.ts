import { expect, test } from '@playwright/test';
import { cardIds, gotoHome, waitForResults } from './helpers';

// 타일 서버에는 요청이 나가지 않게 막는다. 지도는 보조 정보라 타일이 없어도 목록과 본문이 그대로여야 한다.
test.beforeEach(async ({ page }) => {
  await page.route('https://tile.openstreetmap.org/**', (route) => route.abort());
});

test('결과 지도: 컨테이너, 마커 수(결과 수 + 기준점), 출처 표기', async ({ page }) => {
  await gotoHome(page, '/?preset=gangnam&radiusKm=3');
  await waitForResults(page);

  const ids = await cardIds(page);
  expect(ids.length).toBeGreaterThan(0);

  const map = page.getByRole('region', { name: /^지도: .* 주변 검색 결과 \d+곳$/ });
  await expect(map.locator('.leaflet-container')).toHaveCount(1);
  await expect(map.locator('path.clinic-map__marker')).toHaveCount(ids.length);
  await expect(map.locator('path.clinic-map__origin')).toHaveCount(1);
  await expect(map.locator('path.clinic-map__radius')).toHaveCount(1);
  await expect(map.locator('.leaflet-tooltip.clinic-map__num')).toHaveCount(ids.length);
  await expect(map.locator('.leaflet-control-attribution')).toContainText('OpenStreetMap');
  await expect(page.getByText('지도 정보는 위 목록과 같습니다')).toBeVisible();

  // 지도는 모든 폭에서 결과 목록 아래에 놓인다.
  const lastCard = await page.getByTestId('result-list').locator('> li').last().boundingBox();
  const mapBox = await map.boundingBox();
  expect(lastCard).not.toBeNull();
  expect(mapBox).not.toBeNull();
  expect(mapBox!.y).toBeGreaterThanOrEqual(lastCard!.y + lastCard!.height);
});

test('상세 지도: 지도 하나, 마커 하나, 기준점과 반경 원 없음, 팝업에 자기 링크 없음', async ({ page }) => {
  await page.goto('/clinics/c01');
  await expect(page.locator('.leaflet-container')).toHaveCount(1);
  await expect(page.getByRole('region', { name: /^지도: .+ 위치$/ })).toBeVisible();
  await expect(page.locator('path.clinic-map__marker')).toHaveCount(1);
  await expect(page.locator('path.clinic-map__origin')).toHaveCount(0);
  await expect(page.locator('path.clinic-map__radius')).toHaveCount(0);
  await page.locator('path.clinic-map__marker').click({ force: true });
  await expect(page.locator('.leaflet-popup-content')).toBeVisible();
  await expect(page.locator('.leaflet-popup-content a')).toHaveCount(0);
  await expect(page.locator('.leaflet-control-attribution')).toContainText('OpenStreetMap');
  await expect(page.getByText('지도 정보는 위 지점 정보와 같습니다')).toBeVisible();
});

test('타일이 막혀도 목록과 상세 본문은 그대로 나온다', async ({ page }) => {
  await gotoHome(page, '/?preset=gangnam&radiusKm=3');
  await waitForResults(page);
  expect((await cardIds(page)).length).toBeGreaterThan(0);
  await expect(page.getByTestId('result-summary')).toBeVisible();

  await page.goto('/clinics/c01');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('region', { name: '운영시간' })).toBeVisible();
});
