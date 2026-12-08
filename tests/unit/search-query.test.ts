import { describe, it, expect } from 'vitest';
import { parseSearchQuery } from '@/lib/search-query';

const invalid: Array<[string, string, string]> = [
  ['lat=91&lng=127&radiusKm=3', 'lat', '91'],
  ['lat=37&lng=181&radiusKm=3', 'lng', '181'],
  ['preset=gangnam&radiusKm=-1', 'radiusKm', '-1'],
  ['preset=gangnam&radiusKm=2', 'radiusKm', '2'],
  ['preset=gangnam&radiusKm=abc', 'radiusKm', 'abc'],
  ['preset=gangnam&lat=37&lng=127&radiusKm=3', 'preset', '127'],
  ['radiusKm=3', 'preset', 'radiusKm=3'],
  ['lat=37&radiusKm=3', 'lng', '37'],
  ['lng=127&radiusKm=3', 'lat', '127'],
  ['preset=gangnam&radiusKm=3&specialty=안과', 'specialty', '안과'],
  ['preset=gangnam&radiusKm=3&saturday=yes', 'saturday', 'yes'],
  ['preset=gangnam&radiusKm=3&radiusKm=5', 'radiusKm', 'gangnam'],
  ['preset=nowhere&radiusKm=3', 'preset', 'nowhere'],
  ['lat=abc&lng=127&radiusKm=3', 'lat', 'abc'],
  ['lat=Infinity&lng=127&radiusKm=3', 'lat', 'Infinity'],
  ['lat=NaN&lng=127&radiusKm=3', 'lat', 'NaN'],
  ['lat=&lng=127&radiusKm=3', 'lat', 'zzz'],
  ['preset=gangnam', 'radiusKm', 'zzz'],
];

describe('parseSearchQuery', () => {
  it.each(invalid)('잘못된 입력 %s 은 ok:false 이고 값을 되풀이하지 않는다', (qs, field, raw) => {
    const result = parseSearchQuery(new URLSearchParams(qs));
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.issues.some((i) => i.field === field)).toBe(true);
      for (const issue of result.issues) {
        expect(issue.message).not.toContain(raw);
      }
    }
  });

  it('모든 문제를 모아서 돌려준다', () => {
    const result = parseSearchQuery(new URLSearchParams('lat=91&lng=181&radiusKm=2&saturday=yes'));
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.issues.map((i) => i.field).sort()).toEqual(['lat', 'lng', 'radiusKm', 'saturday']);
    }
  });

  it('프리셋 질의를 해석하고 기본값을 채운다', () => {
    const result = parseSearchQuery(new URLSearchParams('preset=gangnam&radiusKm=3&unknown=1'));
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.origin.type).toBe('preset');
      expect(result.value.radiusKm).toBe(3);
      expect(result.value.specialty).toBeNull();
      expect(result.value.saturdayOnly).toBe(false);
    }
  });

  it('좌표 질의와 specialty, saturday를 해석한다', () => {
    const result = parseSearchQuery(
      new URLSearchParams('lat=37.5&lng=127.03&radiusKm=10&specialty=치과&saturday=true'),
    );
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.origin).toEqual({ type: 'coordinates', latitude: 37.5, longitude: 127.03 });
      expect(result.value.radiusKm).toBe(10);
      expect(result.value.specialty).toBe('치과');
      expect(result.value.saturdayOnly).toBe(true);
    }
  });

  it('빈 specialty는 전체(null)로 취급한다', () => {
    const result = parseSearchQuery(new URLSearchParams('preset=hongdae&radiusKm=1&specialty='));
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value.specialty).toBeNull();
  });
});
