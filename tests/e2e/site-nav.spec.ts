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

test('지역 바로가기로 해당 지역 제목에 이동한다', async ({ page }) => {
  await page.goto('/clinics');
  const index = page.getByRole('navigation', { name: '지역 바로가기' });
  const district = index.getByRole('link', { name: '마포구' });
  const heading = page.getByRole('heading', { name: /^마포구 / });

  await district.focus();
  await page.keyboard.press('Enter');
  await expect(heading).toBeFocused();
  await expect(heading).toBeInViewport();

  const fragment = new URL(page.url()).hash;
  expect(decodeURIComponent(fragment)).toBe('#district-마포구');
  await page.goBack();
  await expect(page).toHaveURL(/\/clinics$/);
  await page.goto(`/clinics${fragment}`);
  await expect(heading).toBeInViewport();
});

test('공유 결과에서 지점 검색 메뉴로 돌아가면 기본 검색을 시작한다', async ({ page }) => {
  await page.goto('/?preset=gangnam&radiusKm=5');
  await expect(page.getByTestId('result-summary')).toContainText('5km');

  await page.getByRole('navigation', { name: '주요 메뉴' }).getByRole('link', { name: '지점 검색' }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByTestId('search-prompt')).toBeVisible({ timeout: 1500 });
  await expect(page.getByLabel('반경')).toHaveValue('3');
});

test('방금 검색한 결과에서 로고를 누르면 기본 검색으로 돌아간다', async ({ page }) => {
  await page.goto('/');
  const radius = page.getByLabel('반경');
  await radius.selectOption('5');
  await page.getByRole('button', { name: '검색', exact: true }).click();
  await expect(page.getByTestId('result-summary')).toContainText('5km');
  await expect(page).toHaveURL(/radiusKm=5/);

  await page.getByRole('link', { name: '업폴 데모클리닉', exact: true }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByTestId('search-prompt')).toBeVisible();
  await expect(radius).toHaveValue('3');
});

test('검색 결과의 상세에서 뒤로 가면 기존 검색 조건과 카드가 복원된다', async ({ page }) => {
  await page.goto('/');
  const seoul = page.getByRole('radio', { name: '서울역 기준점' });
  const radius = page.getByLabel('반경');
  await seoul.check();
  await radius.selectOption('5');
  await page.getByRole('button', { name: '검색', exact: true }).click();

  const summary = page.getByTestId('result-summary');
  const firstCard = page.getByTestId('result-list').locator('[data-clinic-id="C08"]').first();
  await expect(summary).toContainText('서울역 기준점에서 5km');
  await firstCard.getByRole('link', { name: /^상세 보기/ }).click();
  await expect(page).toHaveURL(/\/clinics\/c08$/);

  await page.goBack();
  await expect(page).toHaveURL(/\/\?preset=seoul-station&radiusKm=5$/);
  await expect(seoul).toBeChecked({ timeout: 2000 });
  await expect(radius).toHaveValue('5');
  await expect(summary).toContainText('서울역 기준점에서 5km');
  await expect(firstCard).toBeVisible();
});
