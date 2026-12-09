import { describe, expect, it } from 'vitest';
import { getClinics } from '@/lib/clinics';
import { buildClinicJsonLd, serializeJsonLd } from '@/lib/jsonld';

const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

describe('buildClinicJsonLd', () => {
  it('has 10 clinics to check', () => {
    expect(getClinics()).toHaveLength(10);
  });

  describe.each(getClinics().map((c) => [c.id, c] as const))('%s', (_id, clinic) => {
    const ld = buildClinicJsonLd(clinic, 'ko');

    it('matches the source record', () => {
      expect(ld['@type']).toBe('MedicalClinic');
      expect(ld.name).toBe(clinic.name);
      expect(ld.address.streetAddress).toBe(clinic.address.display);
      expect(ld.geo.latitude).toBe(clinic.latitude);
      expect(ld.geo.longitude).toBe(clinic.longitude);
      expect(ld.url.endsWith(`/clinics/${clinic.slug}`)).toBe(true);
      expect(ld['@id']).toBe(`${ld.url}#clinic`);
    });

    it('lists weekday hours and Saturday only when open', () => {
      const [weekday, ...rest] = ld.openingHoursSpecification;
      expect(weekday.dayOfWeek).toEqual(WEEKDAYS);
      expect(weekday.opens).toBe(clinic.openingHours.weekdays.opens);
      expect(weekday.closes).toBe(clinic.openingHours.weekdays.closes);
      const saturday = clinic.openingHours.saturday;
      if (saturday) {
        expect(rest).toHaveLength(1);
        expect(rest[0].dayOfWeek).toBe('Saturday');
        expect(rest[0].opens).toBe(saturday.opens);
        expect(rest[0].closes).toBe(saturday.closes);
      } else {
        expect(rest).toHaveLength(0);
      }
    });

    it('maps medicalSpecialty by specialty', () => {
      const expected: Record<string, string | undefined> = {
        피부과: 'https://schema.org/Dermatology',
        치과: 'https://schema.org/Dentistry',
        내과: undefined,
      };
      if (clinic.specialty === '내과') {
        expect('medicalSpecialty' in ld).toBe(false);
      } else {
        expect((ld as { medicalSpecialty?: string }).medicalSpecialty).toBe(expected[clinic.specialty]);
      }
    });
  });

  it('uses the English URL and visible address without changing the clinic identity or facts', () => {
    const clinic = getClinics().find(({ id }) => id === 'C08')!;
    const ko = buildClinicJsonLd(clinic, 'ko');
    const en = buildClinicJsonLd(clinic, 'en');
    expect(new URL(en.url).pathname).toBe('/en/clinics/c08');
    expect(en['@id']).toBe(ko['@id']);
    expect(en.name).toBe('Upfall Demo Clinic - Seoul Station (Fictional)');
    expect(en.address).toEqual({
      '@type': 'PostalAddress',
      streetAddress: 'Seoul Station fictional branch C08, Jung-gu, Seoul (not a real address)',
      addressLocality: 'Jung-gu',
      addressRegion: 'Seoul',
      addressCountry: 'KR',
    });
    expect(en.geo).toEqual(ko.geo);
    expect(en.openingHoursSpecification).toEqual(ko.openingHoursSpecification);
    expect(en.amenityFeature[0]).toMatchObject({ name: 'Parking', value: false });
  });
});

describe('serializeJsonLd', () => {
  it('escapes "<" so a closing script tag cannot appear', () => {
    const out = serializeJsonLd({ name: '</script><script>alert(1)</script>' });
    expect(out).not.toContain('</');
    expect(JSON.parse(out).name).toBe('</script><script>alert(1)</script>');
  });
});
