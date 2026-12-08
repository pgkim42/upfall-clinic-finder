import { expect, test, type Page } from '@playwright/test';
import { gotoHome, region, searchButton } from './helpers';

/** 키보드 Tab 만으로 조건을 만족하는 요소에 도달한다. */
async function tabUntil(page: Page, predicate: string, max = 40): Promise<void> {
  for (let i = 0; i < max; i += 1) {
    await page.keyboard.press('Tab');
    const hit = await page.evaluate((source) => {
      const active = document.activeElement;
      return active ? (new Function('el', `return (${source})(el)`)(active) as boolean) : false;
    }, predicate);
    if (hit) return;
  }
  throw new Error(`Tab ${max}번 안에 도달하지 못했습니다: ${predicate}`);
}

test('폼 컨트롤이 접근 가능한 이름으로 찾아진다', async ({ page }) => {
  await gotoHome(page);
  await expect(page.getByLabel('반경')).toHaveCount(1);
  await expect(page.getByLabel('진료과')).toHaveCount(1);
  await expect(page.getByLabel('토요일 운영')).toHaveCount(1);
  await expect(page.getByRole('search', { name: '지점 검색' })).toBeVisible();
  await expect(page.getByRole('group', { name: '기준 위치' })).toBeVisible();
});

test('키보드만으로 서울역 5km 검색 후 첫 상세 링크까지 이동한다', async ({ page }) => {
  await gotoHome(page);

  // 첫 기준점 라디오까지 Tab. 라디오 그룹은 체크된 항목(강남)에 포커스가 들어온다.
  await tabUntil(page, '(el) => el instanceof HTMLInputElement && el.type === "radio" && el.name === "preset"');
  await expect(page.getByRole('radio', { name: '강남 기준점' })).toBeFocused();

  // 방향키로 서울역 기준점 선택.
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('radio', { name: '서울역 기준점' })).toBeChecked();
  await expect(page.getByRole('radio', { name: '서울역 기준점' })).toBeFocused();

  // 반경 select 로 이동, Shift+Tab 으로 돌아왔다가 다시 Tab.
  await page.keyboard.press('Tab');
  await expect(page.getByLabel('반경')).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(page.getByRole('radio', { name: '서울역 기준점' })).toBeFocused();
  await page.keyboard.press('Tab');
  const radius = page.getByLabel('반경');
  await expect(radius).toBeFocused();

  // 키보드 포커스를 가진 select 에서 5km 선택(타입어헤드). 플랫폼이 거부하면 포커스 상태에서 selectOption.
  await page.keyboard.type('5');
  if ((await radius.inputValue()) !== '5') {
    await radius.selectOption({ label: '5km' });
  }
  await expect(radius).toHaveValue('5');

  // 제출 버튼까지 Tab 후 Enter.
  await tabUntil(page, '(el) => el instanceof HTMLButtonElement && el.type === "submit"', 6);
  await expect(searchButton(page)).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(region(page)).toHaveAttribute('data-state', 'results');

  // 결과 요약 제목에 포커스가 간다.
  await expect(page.getByTestId('result-summary')).toBeFocused();
  await expect(page).toHaveURL(/preset=seoul-station&radiusKm=5/);

  // Tab 으로 첫 "상세 보기" 링크에 도달해 Enter.
  await tabUntil(page, '(el) => el instanceof HTMLAnchorElement && (el.getAttribute("aria-label") ?? el.textContent ?? "").trim().startsWith("상세 보기")', 8);
  const href = await page.evaluate(() => (document.activeElement as HTMLAnchorElement).getAttribute('href'));
  expect(href).toMatch(/^\/clinics\/c\d{2}$/);
  const firstLink = page.getByTestId('result-list').getByRole('link', { name: /^상세 보기/ }).first();
  await expect(firstLink).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(new RegExp(`${href}$`));
});
