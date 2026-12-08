import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, type Locator, type Page } from '@playwright/test';

type ClinicsFile = {
  notice: string;
  presets: { id: string; label: string; latitude: number; longitude: number }[];
  clinics: {
    id: string;
    slug: string;
    name: string;
    address: { display: string };
    specialty: string;
    openingHours: {
      weekdays: { opens: string; closes: string };
      saturday: { opens: string; closes: string } | null;
    };
    parking: boolean;
    faq: { question: string; answer: string }[];
  }[];
};

export type SearchCase = {
  id: string;
  input: { preset: string; radiusKm: number; specialty: string | null; saturdayOnly: boolean };
  expectedIds: string[];
  expectedDistanceKm: Record<string, number>;
};

function readJson<T>(relative: string): T {
  return JSON.parse(readFileSync(resolve(process.cwd(), relative), 'utf8')) as T;
}

export const clinicsData = readJson<ClinicsFile>('data/clinics.json');
export const searchCases = readJson<{ searchCases: SearchCase[] }>('data/cases.json').searchCases;

export function caseById(id: string): SearchCase {
  const found = searchCases.find((c) => c.id === id);
  if (!found) throw new Error(`case ${id} not found in data/cases.json`);
  return found;
}

export function preset(id: string) {
  const found = clinicsData.presets.find((p) => p.id === id);
  if (!found) throw new Error(`preset ${id} not found in data/clinics.json`);
  return found;
}

export type SearchOptions = {
  origin: string; // preset id or 'current'
  radius: number;
  specialty: string | null;
  saturday: boolean;
};

export function optionsOf(c: SearchCase): SearchOptions {
  return {
    origin: c.input.preset,
    radius: c.input.radiusKm,
    specialty: c.input.specialty,
    saturday: c.input.saturdayOnly,
  };
}

export function kmText(km: number): string {
  return `${km.toFixed(2)}km`;
}

export const API_PATTERN = '**/api/clinics?**';

export function region(page: Page): Locator {
  return page.getByTestId('results-region');
}

/** 검색 폼의 제출 버튼. 진행 중에는 이름이 "검색 중"으로 바뀌므로 role 이름이 아닌 type 으로 찾는다. */
export function searchButton(page: Page): Locator {
  return page.getByRole('search', { name: '지점 검색' }).locator('button[type=submit]');
}

export async function gotoHome(page: Page, path = '/'): Promise<void> {
  await page.goto(path);
  await expect(region(page)).toBeVisible();
}

/** 실제 폼 조작만으로 조건을 채운다(제출하지 않음). */
export async function fillSearch(page: Page, options: SearchOptions): Promise<void> {
  const label = options.origin === 'current' ? '현재 위치 사용' : preset(options.origin).label;
  await page.getByRole('radio', { name: label }).check();
  await page.getByLabel('반경').selectOption({ label: `${options.radius}km` });
  await page.getByLabel('진료과').selectOption({ label: options.specialty ?? '전체' });
  await page.getByLabel('토요일 운영').setChecked(options.saturday);
}

export async function submitSearch(page: Page): Promise<void> {
  await page.getByRole('button', { name: '검색', exact: true }).click();
}

export async function waitForResults(page: Page): Promise<void> {
  await expect(region(page)).toHaveAttribute('data-state', /^(results|empty)$/);
}

export async function searchWith(page: Page, options: SearchOptions): Promise<void> {
  await fillSearch(page, options);
  await submitSearch(page);
  await waitForResults(page);
}

export async function cardIds(page: Page): Promise<string[]> {
  return page
    .getByTestId('result-list')
    .locator('[data-clinic-id]')
    .evaluateAll((nodes) => nodes.map((node) => node.getAttribute('data-clinic-id') ?? ''));
}

export async function expectCases(page: Page, c: SearchCase): Promise<void> {
  if (c.expectedIds.length === 0) {
    await expect(region(page)).toHaveAttribute('data-state', 'empty');
    await expect(page.getByTestId('empty-notice')).toBeVisible();
    expect(await cardIds(page)).toEqual([]);
    return;
  }
  await expect(region(page)).toHaveAttribute('data-state', 'results');
  expect(await cardIds(page)).toEqual(c.expectedIds);
  for (const id of c.expectedIds) {
    await expect(page.locator(`[data-clinic-id="${id}"]`).getByTestId('distance')).toHaveText(
      kmText(c.expectedDistanceKm[id]),
    );
  }
}

/** navigator.geolocation.getCurrentPosition 이 항상 PERMISSION_DENIED 로 실패하게 만든다. */
export async function denyGeolocation(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const denied = {
      code: 1,
      PERMISSION_DENIED: 1,
      POSITION_UNAVAILABLE: 2,
      TIMEOUT: 3,
      message: 'denied',
    };
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: {
        getCurrentPosition: (_ok: unknown, fail?: (error: typeof denied) => void) => {
          setTimeout(() => fail?.(denied), 0);
        },
        watchPosition: () => 0,
        clearWatch: () => undefined,
      },
    });
  });
}

/** /api/clinics 요청을 release() 가 불릴 때까지 붙잡아 두는 라우트. */
export async function deferApi(page: Page): Promise<{ release: () => void; requested: Promise<void> }> {
  let release!: () => void;
  let markRequested!: () => void;
  const gate = new Promise<void>((resolveGate) => {
    release = resolveGate;
  });
  const requested = new Promise<void>((resolveRequested) => {
    markRequested = resolveRequested;
  });
  await page.route(API_PATTERN, async (route) => {
    markRequested();
    await gate;
    await route.continue();
  });
  return { release, requested };
}
