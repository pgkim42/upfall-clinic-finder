// 시안 8개를 390x844와 1440x900에서 렌더링해 가로 넘침을 단언하고 전체 화면 PNG를 저장한다.
// 실행: node scripts/render-mockups.mjs (저장소 루트 기준, 하나라도 실패하면 종료 코드 1)
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const mockupDir = path.join(root, 'doc', 'design', 'mockups');
const screenshotDir = path.join(root, 'doc', 'design', 'screenshots');

const pages = [
  'search-initial',
  'search-results',
  'search-loading',
  'search-empty',
  'search-location-denied',
  'search-error',
  'clinics',
  'clinic-c01',
];

const viewports = [
  { width: 390, height: 844 },
  { width: 1440, height: 900 },
];

await mkdir(screenshotDir, { recursive: true });

const failures = [];
const browser = await chromium.launch();
try {
  for (const name of pages) {
    for (const viewport of viewports) {
      const context = await browser.newContext({
        viewport,
        reducedMotion: 'reduce',
      });
      try {
        const page = await context.newPage();
        const file = `${name}.html`;
        await page.goto(pathToFileURL(path.join(mockupDir, file)).href);
        await page.evaluate(() => document.fonts.ready);

        const { scrollWidth, innerWidth } = await page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
        }));
        if (scrollWidth > innerWidth) {
          throw new Error(
            `${file} @${viewport.width}: 가로 넘침 scrollWidth=${scrollWidth} > innerWidth=${innerWidth}`,
          );
        }

        await page.screenshot({
          path: path.join(screenshotDir, `${name}-${viewport.width}.png`),
          fullPage: true,
        });
        console.log(`OK ${name}-${viewport.width}.png (scrollWidth ${scrollWidth} <= ${innerWidth})`);
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        failures.push(message);
        console.error(`FAIL ${message}`);
      } finally {
        await context.close();
      }
    }
  }
} finally {
  await browser.close();
}

if (failures.length > 0) {
  console.error(`\n${failures.length}건 실패`);
  process.exit(1);
}
console.log(`\n${pages.length * viewports.length}장 저장: ${path.relative(root, screenshotDir)}`);
