import { expect, test, type Page } from '@playwright/test';
import { waitForResults } from './helpers';

const pages = [
  { name: 'home', path: '/' },
  { name: 'results', path: '/?preset=gangnam&radiusKm=3' },
  { name: 'clinics', path: '/clinics' },
  { name: 'clinic-c01', path: '/clinics/c01' },
] as const;

async function expectNoHorizontalScroll(page: Page) {
  const metrics = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.innerWidth);
}

for (const { name, path } of pages) {
  test(`${name}: 가로 스크롤이 없고 전체 화면 캡처를 남긴다`, async ({ page }, testInfo) => {
    await page.goto(path);
    if (name === 'results') await waitForResults(page);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expectNoHorizontalScroll(page);
    await page.screenshot({
      path: `doc/verification/screenshots/${testInfo.project.name}-${name}.png`,
      fullPage: true,
    });
  });
}

for (const { name, path } of [pages[0], pages[3]]) {
  test(`320px 폭: ${name} 에 가로 스크롤이 없다`, async ({ browser }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop-1440', '320px 검사는 desktop 프로젝트에서만 한 번 실행');
    const context = await browser.newContext({ viewport: { width: 320, height: 800 }, baseURL: testInfo.project.use.baseURL });
    try {
      const page = await context.newPage();
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await expectNoHorizontalScroll(page);
    } finally {
      await context.close();
    }
  });
}
