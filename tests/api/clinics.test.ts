import { readFileSync } from 'node:fs';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { MockInstance } from 'vitest';
import { GET as listClinics } from '@/app/api/clinics/route';
import { GET as getClinic } from '@/app/api/clinics/[id]/route';

type SearchCase = {
  id: string;
  input: { preset: string; radiusKm: number; specialty: string | null; saturdayOnly: boolean };
  expectedIds: string[];
  expectedDistanceKm: Record<string, number>;
};

const cases = JSON.parse(
  readFileSync(path.join(process.cwd(), 'data', 'cases.json'), 'utf-8'),
) as { searchCases: SearchCase[] };

const FORBIDDEN = ['stack', '    at ', '/Users/', 'node_modules', 'process.env'];

let infoSpy: MockInstance<typeof console.info>;
let errorSpy: MockInstance<typeof console.error>;

beforeEach(() => {
  infoSpy = vi.spyOn(console, 'info').mockImplementation(() => {});
  errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

function search(query: string) {
  return listClinics(new Request(`http://localhost/api/clinics?${query}`));
}

function detail(id: string) {
  return getClinic(new Request(`http://localhost/api/clinics/${id}`), {
    params: Promise.resolve({ id }),
  });
}

function toQuery(input: SearchCase['input']): string {
  const params = new URLSearchParams({ preset: input.preset, radiusKm: String(input.radiusKm) });
  if (input.specialty) params.set('specialty', input.specialty);
  if (input.saturdayOnly) params.set('saturday', 'true');
  return params.toString();
}

describe('GET /api/clinics', () => {
  for (const c of cases.searchCases) {
    it(`${c.id}: 결과 ID 순서와 거리가 cases.json과 일치한다`, async () => {
      const res = await search(toQuery(c.input));
      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body.count).toBe(c.expectedIds.length);
      expect(body.results.map((r: { id: string }) => r.id)).toEqual(c.expectedIds);
      for (const r of body.results as { id: string; distanceKm: number; url: string; slug: string }[]) {
        expect(Math.abs(r.distanceKm - c.expectedDistanceKm[r.id])).toBeLessThanOrEqual(0.05);
        expect(r.url).toBe(`/clinics/${r.slug}`);
      }
    });
  }

  it('S1 응답은 필터와 출발점 정보를 포함한다', async () => {
    const body = await (await search('preset=gangnam&radiusKm=3')).json();
    expect(body.filters).toEqual({ radiusKm: 3, specialty: null, saturdayOnly: false });
    expect(body.origin).toMatchObject({ type: 'preset', id: 'gangnam' });
  });

  it('S1 응답의 최상위 키와 결과 항목 키는 계약과 정확히 같다', async () => {
    const body = await (await search('preset=gangnam&radiusKm=3')).json();
    expect(Object.keys(body).sort()).toEqual(['count', 'filters', 'origin', 'results']);
    expect(body.results.length).toBeGreaterThan(0);
    for (const r of body.results as Record<string, unknown>[]) {
      expect(Object.keys(r).sort()).toEqual(
        [
          'id', 'slug', 'name', 'specialty', 'address', 'latitude', 'longitude',
          'distanceKm', 'openingHours', 'saturdayOpen', 'parking', 'url',
        ].sort(),
      );
      expect(Object.keys(r.address as object).sort()).toEqual(['city', 'display', 'district']);
    }
  });

  it('응답 헤더는 no-store와 JSON 콘텐츠 타입이다', async () => {
    const res = await search('preset=gangnam&radiusKm=3');
    expect(res.headers.get('cache-control')).toBe('no-store');
    expect(res.headers.get('content-type')).toContain('application/json');
  });

  for (const query of ['lat=91&lng=127&radiusKm=3', 'preset=gangnam&radiusKm=-1']) {
    it(`S5: ${query} 는 400 INVALID_QUERY 이고 내부 정보를 노출하지 않는다`, async () => {
      const res = await search(query);
      expect(res.status).toBe(400);
      expect(res.headers.get('cache-control')).toBe('no-store');
      expect(res.headers.get('content-type')).toContain('application/json');
      const text = await res.text();
      const body = JSON.parse(text);
      expect(body.error.code).toBe('INVALID_QUERY');
      expect(body.error.issues.length).toBeGreaterThan(0);
      for (const word of FORBIDDEN) expect(text).not.toContain(word);
    });
  }

  it('S5: 400 로그에는 원본 좌표 값이 남지 않는다', async () => {
    await search('lat=91&lng=127&radiusKm=3');
    expect(infoSpy).toHaveBeenCalledTimes(1);
    const line = String(infoSpy.mock.calls[0][0]);
    expect(JSON.parse(line)).toMatchObject({ route: '/api/clinics', status: 400 });
    expect(line).not.toContain('91');
    expect(errorSpy).not.toHaveBeenCalled();
  });
});

describe('GET /api/clinics/[id]', () => {
  it('S6: 없는 ID는 404 NOT_FOUND', async () => {
    const res = await detail('C99');
    expect(res.status).toBe(404);
    expect(res.headers.get('cache-control')).toBe('no-store');
    expect(res.headers.get('content-type')).toContain('application/json');
    const body = await res.json();
    expect(body.error.code).toBe('NOT_FOUND');
    expect(infoSpy).toHaveBeenCalledTimes(1);
  });

  it('S6: C01은 200과 전체 레코드를 돌려준다', async () => {
    const res = await detail('C01');
    expect(res.status).toBe(200);
    expect(res.headers.get('cache-control')).toBe('no-store');
    expect(res.headers.get('content-type')).toContain('application/json');
    const body = await res.json();
    expect(body.clinic.id).toBe('C01');
    expect(body.url).toBe(`/clinics/${body.clinic.slug}`);
    expect(body.clinic.faq).toHaveLength(3);
  });
});
