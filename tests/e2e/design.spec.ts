import { expect, test, type Page } from '@playwright/test';
import {
  cardIds,
  caseById,
  deferApi,
  fillSearch,
  gotoHome,
  optionsOf,
  searchButton,
  submitSearch,
  waitForResults,
  region,
} from './helpers';

test('검색 버튼의 크기가 대기 상태와 로딩 상태에서 같다', async ({ page }) => {
  await gotoHome(page);
  await fillSearch(page, optionsOf(caseById('S1')));
  const button = searchButton(page);
  // 크기만 비교한다: 결과가 나오면 포커스가 요약 제목으로 가며 화면이 스크롤되어 viewport 기준 y 는 바뀐다.
  const size = async () => {
    const box = await button.boundingBox();
    expect(box).not.toBeNull();
    return { width: box!.width, height: box!.height };
  };
  const idle = await size();
  const deferred = await deferApi(page);
  try {
    await submitSearch(page);
    await deferred.requested;
    await expect(region(page)).toHaveAttribute('data-state', 'loading');
    expect(await size()).toEqual(idle);
  } finally {
    deferred.release();
  }
  await waitForResults(page);
  expect(await size()).toEqual(idle);
});

test('모바일 390: 보이는 입력 알약, select, 버튼, 결과 링크가 44x44 이상이다', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile-390', '터치 목표 크기는 모바일 프로젝트에서만 검사');
  await gotoHome(page, '/?preset=gangnam&radiusKm=3');
  await waitForResults(page);

  const targets = await page.evaluate(() => {
    const rect = (el: Element, label: string) => {
      const box = el.getBoundingClientRect();
      return { label, width: box.width, height: box.height };
    };
    const out: { label: string; width: number; height: number }[] = [];
    // 라디오와 체크박스는 시각적으로 숨겨진 입력이므로 그 알약(label)을 잰다.
    document.querySelectorAll('label.pill').forEach((el) => out.push(rect(el, `pill:${el.textContent?.trim()}`)));
    document.querySelectorAll('.pill-select').forEach((el) => out.push(rect(el, `pill-select:${el.textContent?.trim()}`)));
    document.querySelectorAll('select').forEach((el) => out.push(rect(el, `select#${el.id}`)));
    document.querySelectorAll('button').forEach((el) => {
      if (el.getBoundingClientRect().width > 0) out.push(rect(el, `button:${el.textContent?.trim()}`));
    });
    document.querySelectorAll('[data-testid=result-list] a').forEach((el) => out.push(rect(el, `link:${el.textContent?.trim()}`)));
    return out;
  });

  expect(targets.length).toBeGreaterThan(10);
  const tooSmall = targets.filter((t) => t.width < 44 || t.height < 44);
  expect(tooSmall).toEqual([]);
});

async function focusMetrics(page: Page) {
  return page.evaluate(() => {
    const active = document.activeElement as HTMLElement | null;
    if (!active) return null;
    const describe = (el: Element) => {
      const style = getComputedStyle(el);
      return {
        ok: style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) >= 2,
        outline: `${style.outlineStyle} ${style.outlineWidth}`,
      };
    };
    // 숨겨진 라디오/체크박스는 다음 형제 .pill__face, select 는 감싸는 .pill-select 가 링을 그린다.
    const owner =
      active.classList.contains('pill__input')
        ? active.nextElementSibling
        : active.closest('.pill-select');
    const candidates = [describe(active), ...(owner ? [describe(owner)] : [])];
    const ring = candidates.find((c) => c.ok);
    const box = active.getBoundingClientRect();
    const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
    return {
      tag: `${active.tagName.toLowerCase()}${active.id ? `#${active.id}` : ''}`,
      ring: ring ? ring.outline : null,
      outlines: candidates.map((c) => c.outline),
      reachable: !!hit && (hit === active || active.contains(hit)),
    };
  });
}

test('폼을 Tab 으로 순회할 때 모든 포커스 요소에 2px 이상의 윤곽선이 있고 가려지지 않는다', async ({ page }) => {
  await gotoHome(page, '/?preset=gangnam&radiusKm=3');
  await waitForResults(page);
  await page.getByRole('search', { name: '지점 검색' }).getByRole('radio').first().focus();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');

  const visited: string[] = [];
  for (let i = 0; i < 6; i += 1) {
    const metrics = await focusMetrics(page);
    expect(metrics, 'activeElement').not.toBeNull();
    visited.push(metrics!.tag);
    expect(metrics!.ring, `${metrics!.tag} outline ${metrics!.outlines.join(' | ')}`).not.toBeNull();
    expect(metrics!.reachable, `${metrics!.tag} obscured`).toBe(true);
    if (metrics!.tag === 'button' && (await searchButton(page).evaluate((el) => el === document.activeElement))) break;
    await page.keyboard.press('Tab');
  }
  expect(visited).toEqual(expect.arrayContaining(['select#radius', 'select#specialty']));
});

test('반경과 진료과의 라벨 위치를 눌러 메뉴를 열고 선택한 값으로 검색한다', async ({ page, isMobile }) => {
  await gotoHome(page);

  for (const [label, choice] of [['반경', '1km'], ['진료과', '피부과']]) {
    const select = page.getByRole('combobox', { name: label });
    const name = page.locator('.pill-select__name').filter({ hasText: label });
    await name.scrollIntoViewIfNeeded();
    const box = await name.boundingBox();
    if (!box) throw new Error(`${label} 라벨이 보이지 않습니다`);
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;
    if (isMobile) await page.touchscreen.tap(x, y);
    else await page.mouse.click(x, y);
    await expect(select.and(page.locator(':open'))).toBeVisible({ timeout: 1500 });

    const options = select.locator('option');
    const rows = await options.evaluateAll((elements) =>
      elements.map((element) => {
        const { left, top, right, bottom, height } = element.getBoundingClientRect();
        return { left, top, right, bottom, height };
      }),
    );
    const trigger = await page.locator('.pill-select').filter({ has: select }).boundingBox();
    const viewport = page.viewportSize();
    expect(trigger).not.toBeNull();
    expect(viewport).not.toBeNull();
    expect(rows).toHaveLength(4);
    for (const row of rows) {
      expect(row.height).toBeGreaterThanOrEqual(44);
      expect(Math.abs(row.left - trigger!.x)).toBeLessThanOrEqual(2);
      expect(row.top).toBeGreaterThanOrEqual(trigger!.y + trigger!.height);
      expect(row.right).toBeLessThanOrEqual(viewport!.width);
      expect(row.bottom).toBeLessThanOrEqual(viewport!.height);
    }

    await options.getByText(choice, { exact: true }).click();
    await expect(select).toBeFocused();
  }

  await submitSearch(page);
  await waitForResults(page);
  expect(await cardIds(page)).toEqual(['C02']);
});

for (const viewport of [{ width: 375, height: 667 }, { width: 390, height: 600 }]) {
  test(`짧은 모바일 ${viewport.width}x${viewport.height}: 스크롤 없이 두 메뉴의 모든 옵션을 누를 수 있다`, async ({ page, isMobile }) => {
    test.skip(!isMobile, '모바일 터치로 메뉴를 여는 경로만 검사');
    await page.setViewportSize(viewport);
    await gotoHome(page);
    await page.evaluate(() => document.fonts.ready);

    for (const [label, choice] of [['반경', '10km'], ['진료과', '피부과']]) {
      const select = page.getByRole('combobox', { name: label });
      await select.tap();
      const options = select.locator('option');
      const tappable = await options.evaluateAll((elements) =>
        elements.filter((element) => {
          const { left, top, width, height, bottom } = element.getBoundingClientRect();
          const hit = document.elementFromPoint(left + width / 2, top + height / 2);
          return top >= 0 && bottom <= innerHeight && height >= 44 && element.contains(hit);
        }).map((element) => element.textContent),
      );
      expect(tappable, `${label} 메뉴의 네 옵션이 화면 안에서 눌려야 한다`).toHaveLength(4);
      await options.getByText(choice, { exact: true }).tap();
      await expect(select.locator('option:checked')).toHaveText(choice);
    }
  });
}
