import { expect, test, type Page } from '@playwright/test';
import {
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
