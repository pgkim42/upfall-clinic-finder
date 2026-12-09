import { describe, expect, it } from 'vitest';
import { getPresets, SPECIALTIES } from '@/lib/clinics';
import { translatedSearchHref } from '@/lib/search-language-link';

describe('language switch for applied search conditions', () => {
  const href = (query: string) => translatedSearchHref('en', new URLSearchParams(query), getPresets(), SPECIALTIES);

  it('keeps valid public conditions and drops unrelated keys', () => {
    expect(href('preset=gangnam&radiusKm=3&specialty=내과&saturday=true&other=discard'))
      .toBe('/en?preset=gangnam&radiusKm=3&specialty=%EB%82%B4%EA%B3%BC&saturday=true');
  });

  it('keeps the current-location option without coordinates', () => {
    expect(href('origin=current&radiusKm=5')).toBe('/en?origin=current&radiusKm=5');
  });

  it.each([
    '', 'radiusKm=5', 'preset=unknown&radiusKm=3', 'preset=gangnam&radiusKm=-1',
    'preset=gangnam&radiusKm=3&specialty=unknown', 'preset=gangnam&radiusKm=3&saturday=1',
    'preset=gangnam&preset=hongdae&radiusKm=3', 'origin=current&radiusKm=5&lat=37.1&lng=127.1',
  ])('does not transfer invalid or private conditions: %s', (query) => {
    expect(href(query)).toBe('/en');
  });
});
