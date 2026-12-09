import { expect, test } from '@playwright/test';

test.use({
  launchOptions: {
    ignoreDefaultArgs: ['--hide-scrollbars'],
    args: ['--disable-features=OverlayScrollbar,FluentOverlayScrollbar'],
  },
});

test('스크롤바가 생기고 사라져도 주요 메뉴 위치가 유지된다', async ({ page, isMobile }) => {
  test.skip(isMobile, '페이지 폭을 차지하는 데스크톱 스크롤바를 재현한다');
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);

  const nav = page.getByRole('navigation', { name: '주요 메뉴' });
  const links = nav.getByRole('link');
  const currentLink = nav.locator('[aria-current="page"]');
  const positions = () =>
    links.evaluateAll((elements) =>
      elements.map((element) => {
        const { x, y } = element.getBoundingClientRect();
        return { x, y };
      }),
    );
  const scrollMetrics = () =>
    page.evaluate(() => ({
      gutter: window.innerWidth - document.documentElement.clientWidth,
      overflows: document.documentElement.scrollHeight > window.innerHeight,
    }));

  await expect(currentLink).toHaveText('지점 검색');
  expect((await scrollMetrics()).overflows).toBe(false);
  const initialPositions = await positions();

  await nav.getByRole('link', { name: '전체 지점' }).click();
  await expect(currentLink).toHaveText('전체 지점');
  const listMetrics = await scrollMetrics();
  expect(listMetrics.overflows).toBe(true);
  expect(listMetrics.gutter).toBeGreaterThan(0);
  expect(await positions()).toEqual(initialPositions);

  await nav.getByRole('link', { name: '지점 검색' }).click();
  await expect(currentLink).toHaveText('지점 검색');
  expect((await scrollMetrics()).overflows).toBe(false);
  expect(await positions()).toEqual(initialPositions);
});

test('다른 메뉴에 마우스를 올려도 현재 메뉴에만 밑줄이 있다', async ({ page, isMobile }) => {
  test.skip(isMobile, '마우스 호버는 데스크톱에서 검사한다');
  await page.goto('/');

  const nav = page.getByRole('navigation', { name: '주요 메뉴' });
  const search = nav.getByRole('link', { name: '지점 검색' });
  const clinics = nav.getByRole('link', { name: '전체 지점' });
  const expectCurrentUnderline = async (current: typeof search, other: typeof search) => {
    await expect(current).toHaveAttribute('aria-current', 'page');
    await expect(current).toHaveCSS('text-decoration-line', 'underline');
    await expect(current).toHaveCSS('text-decoration-thickness', '3px');
    await expect(other).toHaveCSS('text-decoration-line', 'none');
  };

  await clinics.hover();
  await expectCurrentUnderline(search, clinics);

  await clinics.click();
  await search.hover();
  await expectCurrentUnderline(clinics, search);
});
