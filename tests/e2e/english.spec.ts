import { expect, test, type Page } from '@playwright/test';
import { API_PATTERN, cardIds, caseById, clinicsData, denyGeolocation, preset, region } from './helpers';

const s1 = caseById('S1');
const s2 = caseById('S2');
const s3 = caseById('S3');
const shared = '/en?preset=gangnam&radiusKm=3&specialty=%EB%82%B4%EA%B3%BC&saturday=true';
const form = (page: Page) => page.getByRole('search');
const submit = (page: Page) => form(page).locator('button[type="submit"]');

test.beforeEach(async ({ page }) => {
  await page.route('https://tile.openstreetmap.org/**', (route) => route.abort());
});

test.use({ locale: 'en-US' });

test('English search, filters, language round trip, detail and Back preserve the selected results', async ({ page }) => {
  await page.goto('/');
  const english = page.getByRole('link', { name: 'English', exact: true });
  await english.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/en$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(form(page)).toHaveAccessibleName(/clinic/i);

  await submit(page).click();
  await expect(region(page)).toHaveAttribute('data-state', 'results');
  expect(await cardIds(page)).toEqual(s1.expectedIds);

  await form(page).getByLabel(/specialty/i).selectOption({ label: 'Internal medicine' });
  await form(page).getByRole('checkbox', { name: /Saturday/i }).check();
  await expect(page).toHaveURL(new URL(shared, page.url()).href);
  await expect.poll(() => cardIds(page)).toEqual(s2.expectedIds);
  const korean = page.getByRole('link', { name: '한국어', exact: true });
  // Use the link before reloading: it must also follow client-side replaceState.
  await expect(korean).toHaveAttribute('href', shared.replace('/en', '/'));
  await korean.click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'ko');
  expect(await cardIds(page)).toEqual(s2.expectedIds);
  await english.click();
  await expect(page).toHaveURL(new URL(shared, page.url()).href);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByTestId('result-list')).toBeVisible();
  expect(await cardIds(page)).toEqual(s2.expectedIds);
  await page.reload();
  expect(await cardIds(page)).toEqual(s2.expectedIds);

  const detail = page.getByTestId('result-list').locator('[data-clinic-id="C01"]').getByRole('link');
  await detail.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/en\/clinics\/c01$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Gangnam');
  await expect(page.getByTestId('opening-hours')).toContainText('09:00-18:00');
  await expect(page.getByTestId('faq-list').getByRole('heading')).toHaveCount(3);
  await expect(korean).toHaveAttribute('href', '/clinics/c01');
  await page.goBack();
  await expect(page.getByTestId('result-list')).toBeVisible();
  expect(await cardIds(page)).toEqual(s2.expectedIds);
});

test('the English directory links to all 10 details and the switch keeps the directory', async ({ page }) => {
  await page.goto('/en/clinics');
  await expect(page.getByRole('heading', { name: 'All clinics', exact: true })).toBeVisible();
  const hrefs = await page.locator('main article[data-clinic-id] a').evaluateAll((links) =>
    links.map((link) => link.getAttribute('href')).sort(),
  );
  expect(hrefs).toEqual(clinicsData.clinics.map(({ slug }) => `/en/clinics/${slug}`).sort());
  const languageLink = page.getByRole('link', { name: '한국어', exact: true });
  await expect(languageLink).toHaveAttribute('href', '/clinics');
  const touchTarget = await languageLink.boundingBox();
  expect(touchTarget?.width).toBeGreaterThanOrEqual(44);
  expect(touchTarget?.height).toBeGreaterThanOrEqual(44);
});

test('a preset link shows the first English result in the initial viewport', async ({ page }) => {
  await page.goto('/en?preset=gangnam&radiusKm=3');
  await page.evaluate(() => document.fonts.ready);
  const first = page.getByTestId('result-list').getByRole('heading', { level: 3 }).first();
  await expect(first).toContainText('Gangnam');
  const box = await first.boundingBox();
  expect(box!.y + box!.height).toBeLessThanOrEqual(page.viewportSize()!.height);
});

test('the English specialty menu fits 390px and a visible option can be tapped', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'The 390px project verifies touch and viewport placement');
  await page.goto('/en');
  const specialty = page.getByLabel('Specialty');
  await specialty.tap();
  await expect(page.locator('#specialty:open')).toHaveCount(1);
  for (const name of ['All', 'Internal medicine', 'Dentistry', 'Dermatology']) {
    const option = page.getByRole('option', { name, exact: true });
    await expect(option).toBeInViewport({ ratio: 1 });
  }
  await page.getByRole('option', { name: 'Internal medicine' }).tap();
  await expect(specialty.locator('option:checked')).toHaveText('Internal medicine');
  await expect(page.locator('#specialty:open')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test('unknown English paths return 404 and render English links back to search and directory', async ({ page }) => {
  for (const path of ['/en/clinics/c99', '/en/missing']) {
    const response = await page.goto(path);
    expect(response?.status()).toBe(404);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
    await expect(page.getByRole('main').getByRole('link', { name: 'Search clinics' })).toHaveAttribute('href', '/en');
    await expect(page.getByRole('main').getByRole('link', { name: 'Browse all clinics' })).toHaveAttribute('href', '/en/clinics');
  }
});

test('the English GET form and an English share link work with JavaScript disabled', async ({ browser }, testInfo) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL: testInfo.project.use.baseURL });
  try {
    const page = await context.newPage();
    await page.goto('/en');
    await form(page).getByLabel(/specialty/i).selectOption({ label: 'Internal medicine' });
    await form(page).getByRole('checkbox', { name: /Saturday/i }).check();
    await submit(page).click();
    expect(new URL(page.url()).pathname).toBe('/en');
    expect(await cardIds(page)).toEqual(s2.expectedIds);
    await page.goto(shared);
    expect(await cardIds(page)).toEqual(s2.expectedIds);
    await expect(page.getByRole('link', { name: '한국어', exact: true }))
      .toHaveAttribute('href', shared.replace('/en', '/'));
    await page.goto('/en?radiusKm=1&preset=seoul-station&specialty=%ED%94%BC%EB%B6%80%EA%B3%BC');
    await expect(region(page)).toHaveAttribute('data-state', 'empty');
    expect(await cardIds(page)).toEqual(s3.expectedIds);
    await expect(page.getByTestId('empty-notice')).toBeVisible();
  } finally {
    await context.close();
  }
});

test('the English copy fallback exposes the same-language URL and map markers link to English details', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: () => Promise.reject(new Error('clipboard blocked')) },
    });
  });
  await page.goto(shared);
  await page.getByRole('button', { name: /copy.*link/i }).click();
  await expect(page.getByRole('textbox')).toHaveAttribute('readonly', '');
  await expect(page.getByRole('textbox')).toHaveValue(new URL(shared, page.url()).href);
  await expect(page.locator('.leaflet-control-attribution')).toContainText('OpenStreetMap');
  await expect(page.locator('.leaflet-control-zoom-in')).toHaveAttribute('title', /zoom in/i);
  await page.locator('path.clinic-map__marker').last().click({ force: true });
  await expect(page.locator('.leaflet-popup-content a')).toHaveAttribute('href', /^\/en\/clinics\/c0[13]$/);
});

test('English location denial and a failed API call can both recover', async ({ page }) => {
  await denyGeolocation(page);
  await page.goto('/en');
  await form(page).getByRole('radio', { name: 'Use my location' }).check();
  await submit(page).click();
  const denied = page.getByTestId('location-denied');
  await expect(denied).toBeVisible();
  await expect(denied).toContainText(/location/i);
  await page.route(API_PATTERN, (route) => route.abort('failed'), { times: 1 });
  await denied.getByRole('button', { name: /Gangnam/i }).click();
  await expect(page.getByTestId('error-notice')).toBeVisible();
  await page.getByRole('button', { name: /retry|try again/i }).click();
  await expect(region(page)).toHaveAttribute('data-state', 'results');
  expect(await cardIds(page)).toEqual(s1.expectedIds);
});

test('English validation does not repeat the Korean API message', async ({ page }) => {
  await page.goto('/en');
  await page.route(API_PATTERN, (route) => route.fulfill({
    status: 400,
    json: { error: { issues: [{ field: 'radiusKm', message: '반경이 올바르지 않습니다.' }] } },
  }), { times: 1 });
  await submit(page).click();
  await expect(region(page)).toHaveAttribute('data-state', 'invalid');
  await expect(region(page)).toContainText(/radius/i);
  await expect(region(page)).not.toContainText('반경이 올바르지 않습니다.');
});

test('current-location searches send coordinates only to the API and return to an idle form when switched', async ({ page, context }) => {
  const seoul = preset('seoul-station');
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation({ latitude: seoul.latitude, longitude: seoul.longitude });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: () => Promise.reject(new Error('clipboard blocked')) },
    });
  });
  await page.goto('/en');
  await form(page).getByRole('radio', { name: 'Use my location' }).check();
  const requested = page.waitForRequest(API_PATTERN);
  await submit(page).click();
  const apiParams = new URL((await requested).url()).searchParams;
  expect(apiParams.get('lat')).toBe(String(seoul.latitude));
  expect(apiParams.get('lng')).toBe(String(seoul.longitude));
  await expect(page).toHaveURL(/\/en\?origin=current&radiusKm=3$/);
  await page.getByRole('button', { name: /copy.*link/i }).click();
  await expect(page.getByRole('textbox')).toHaveValue(new URL('/en?origin=current&radiusKm=3', page.url()).href);
  const korean = page.getByRole('link', { name: '한국어', exact: true });
  await expect(korean).toHaveAttribute('href', '/?origin=current&radiusKm=3');
  await korean.click();
  await expect(page.getByRole('radio', { name: '현재 위치 사용' })).toBeChecked();
  await expect(region(page)).toHaveAttribute('data-state', 'idle');
});
