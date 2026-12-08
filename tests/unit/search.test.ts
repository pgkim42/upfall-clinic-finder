import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { getClinics, type Clinic } from '@/lib/clinics';
import { nearbyClinics, rankClinics, searchClinics } from '@/lib/search';
import { parseSearchQuery } from '@/lib/search-query';

type SearchCase = {
  id: string;
  input: { preset: string; radiusKm: number; specialty: string | null; saturdayOnly: boolean };
  expectedIds: string[];
  expectedDistanceKm: Record<string, number>;
};

const cases = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), 'data', 'cases.json'), 'utf8'),
) as { searchCases: SearchCase[] };

function run(qs: URLSearchParams) {
  const parsed = parseSearchQuery(qs);
  if (!parsed.ok) throw new Error('쿼리 해석 실패');
  return searchClinics(parsed.value);
}

describe('searchClinics 기준 사례', () => {
  it.each(cases.searchCases.map((c) => [c.id, c] as const))('%s', (_id, c) => {
    const params = new URLSearchParams({ preset: c.input.preset, radiusKm: String(c.input.radiusKm) });
    if (c.input.specialty !== null) params.set('specialty', c.input.specialty);
    if (c.input.saturdayOnly) params.set('saturday', 'true');
    const { results } = run(params);
    expect(results.map((r) => r.clinic.id)).toEqual(c.expectedIds);
    for (const r of results) {
      expect(Math.abs(r.distanceKm - c.expectedDistanceKm[r.clinic.id])).toBeLessThanOrEqual(0.05);
    }
  });
});

describe('searchClinics 추가 규칙', () => {
  it('서울역 5km 반경에는 C10이 포함되지 않는다', () => {
    const { results } = run(new URLSearchParams('preset=seoul-station&radiusKm=5'));
    expect(results.map((r) => r.clinic.id)).not.toContain('C10');
  });

  it('프리셋 기준점은 id와 label을 포함한다', () => {
    const { origin } = run(new URLSearchParams('preset=gangnam&radiusKm=1'));
    expect(origin.type).toBe('preset');
    if (origin.type === 'preset') {
      expect(origin.id).toBe('gangnam');
      expect(origin.label.length).toBeGreaterThan(0);
    }
  });

  it('동일 거리는 id 오름차순으로 정렬한다', () => {
    const base = getClinics()[0];
    const fake = (id: string): Clinic => ({ ...base, id, slug: id.toLowerCase() });
    const ranked = rankClinics(
      { latitude: base.latitude, longitude: base.longitude },
      [fake('C09'), fake('C02')],
      { radiusKm: 1, specialty: null, saturdayOnly: false },
    );
    expect(ranked.map((r) => r.clinic.id)).toEqual(['C02', 'C09']);
  });
});

describe('nearbyClinics', () => {
  it('자기 자신을 제외하고 거리 오름차순으로 limit개를 돌려준다', () => {
    const near = nearbyClinics('C01', 3);
    expect(near).toHaveLength(3);
    expect(near.map((r) => r.clinic.id)).not.toContain('C01');
    for (let i = 1; i < near.length; i += 1) {
      expect(near[i].distanceKm).toBeGreaterThanOrEqual(near[i - 1].distanceKm);
    }
  });
});
