import { describe, expect, it } from 'vitest';
import { clinicFaq, clinicText, hoursText, presetText, specialtyText } from '@/lib/clinic-copy';
import { getClinics, getPresets, SPECIALTIES } from '@/lib/clinics';
import english from '@/lib/en-clinic-labels.json';

describe('English clinic text', () => {
  it('covers exactly the branch IDs, presets, specialties, districts and cities in the source', () => {
    const sameKeys = (labels: object, rawValues: readonly string[]) => {
      expect(Object.keys(labels).sort()).toEqual([...new Set(rawValues)].sort());
      expect(Object.values(labels).every((label) => typeof label === 'string' && /^[\x20-\x7e]+$/.test(label))).toBe(true);
    };
    sameKeys(english.branches, getClinics().map(({ id }) => id));
    sameKeys(english.districts, getClinics().map(({ address }) => address.district));
    sameKeys(english.cities, getClinics().map(({ address }) => address.city));
    sameKeys(english.specialties, SPECIALTIES);
    sameKeys(english.presets, getPresets().map(({ id }) => id));
  });

  it.each(getClinics().map((clinic) => [clinic.id, clinic] as const))('%s keeps address and FAQ facts', (_id, clinic) => {
    const displayed = clinicText('en', clinic);
    expect(displayed.name).toMatch(/^Upfall Demo Clinic - .+ \(Fictional\)$/);
    expect(displayed.address.display).toBe(`${english.branches[clinic.id as keyof typeof english.branches]} fictional branch ${clinic.id}, ${displayed.address.district}, ${displayed.address.city} (not a real address)`);
    const faq = clinicFaq('en', clinic);
    expect(faq.map(({ question }) => question)).toEqual([
      'What are the weekday hours?', 'Is the clinic open on Saturdays?', 'Is parking available?',
    ]);
    expect(faq[0].answer.match(/\d\d:\d\d/g)).toEqual([clinic.openingHours.weekdays.opens, clinic.openingHours.weekdays.closes]);
    const saturday = clinic.openingHours.saturday;
    expect(faq[1].answer.match(/\d\d:\d\d/g) ?? []).toEqual(saturday ? [saturday.opens, saturday.closes] : []);
    if (!saturday) expect(faq[1].answer).toBe('The clinic is closed on Saturdays.');
    expect(faq[2].answer).toBe(clinic.parking ? 'Parking is available.' : 'There is no dedicated parking.');
    expect(clinic.faq.map(({ question }) => question)).toEqual([
      '평일 운영시간은 어떻게 되나요?', '토요일에도 운영하나요?', '주차가 가능한가요?',
    ]);
    expect(clinicText('ko', clinic)).toEqual({ name: clinic.name, address: clinic.address });
    expect(clinicFaq('ko', clinic)).toEqual(clinic.faq);
  });

  it('spells Seoul Station consistently and uses hours from the existing data', () => {
    const gyodae = getClinics().find(({ id }) => id === 'C07')!;
    const seoul = getClinics().find(({ id }) => id === 'C08')!;
    expect(hoursText('en', gyodae.openingHours.weekdays)).toBe('09:30-18:30');
    expect(clinicText('en', seoul).address.display).toBe('Seoul Station fictional branch C08, Jung-gu, Seoul (not a real address)');
    expect(presetText('en', 'seoul-station', '서울역 기준점')).toBe('Seoul Station');
    expect(specialtyText('en', '치과')).toBe('Dentistry');
  });
});
