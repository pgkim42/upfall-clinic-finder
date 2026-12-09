import type { Clinic, OpeningSlot } from '@/lib/clinics';
import english from '@/lib/en-clinic-labels.json';
import type { Locale } from '@/lib/locale';

type ClinicLabelFields = Pick<Clinic, 'id' | 'name'> & {
  address: Pick<Clinic['address'], 'display' | 'district' | 'city'>;
};

function lookup(labels: Readonly<Record<string, string>>, key: string) {
  return Object.hasOwn(labels, key) ? labels[key] : undefined;
}

export function specialtyText(locale: Locale, specialty: string) {
  return locale === 'en' ? lookup(english.specialties, specialty) ?? specialty : specialty;
}

export function presetText(locale: Locale, id: string, label: string) {
  return locale === 'en' ? lookup(english.presets, id) ?? label : label;
}

export function districtText(locale: Locale, district: string) {
  return locale === 'en' ? lookup(english.districts, district) ?? district : district;
}

export function clinicText(locale: Locale, { id, name, address }: ClinicLabelFields) {
  if (locale === 'ko') return { name, address };
  const branch = lookup(english.branches, id);
  const district = districtText(locale, address.district);
  const city = lookup(english.cities, address.city) ?? address.city;
  return {
    name: branch ? `Upfall Demo Clinic - ${branch} (Fictional)` : name,
    address: {
      district,
      city,
      display: branch ? `${branch} fictional branch ${id}, ${district}, ${city} (not a real address)` : address.display,
    },
  };
}

export function clinicFaq(locale: Locale, clinic: Pick<Clinic, 'faq' | 'openingHours' | 'parking'>): Clinic['faq'] {
  if (locale === 'ko') return clinic.faq;
  const { weekdays, saturday } = clinic.openingHours;
  return [
    {
      question: 'What are the weekday hours?',
      answer: `The clinic is open Monday to Friday from ${weekdays.opens} to\u00a0${weekdays.closes}.`,
    },
    {
      question: 'Is the clinic open on Saturdays?',
      answer: saturday
        ? `The clinic is open on Saturdays from ${saturday.opens} to\u00a0${saturday.closes}.`
        : 'The clinic is closed on Saturdays.',
    },
    {
      question: 'Is parking available?',
      answer: clinic.parking ? 'Parking is available.' : 'There is no dedicated parking.',
    },
  ];
}

export const clinicCopy = {
  ko: {
    address: '주소', specialty: '진료과', parking: '주차', source: '정보 출처', updated: '갱신일',
    weekdays: '평일', weekdaysFull: '평일 (월~금)', saturday: '토요일', sunday: '일요일', hours: '운영시간',
    available: '가능', unavailable: '불가', closed: '휴무', facts: '지점 정보', faq: '자주 묻는 질문',
    detail: '상세 보기', fictional: '가상 기관', search: '지점 검색', directory: '전체 지점',
  },
  en: {
    address: 'Address', specialty: 'Specialty', parking: 'Parking', source: 'Data source', updated: 'Last updated:',
    weekdays: 'Weekdays', weekdaysFull: 'Weekdays (Mon-Fri)', saturday: 'Saturday', sunday: 'Sunday', hours: 'Opening hours',
    available: 'Available', unavailable: 'No dedicated parking', closed: 'Closed', facts: 'Clinic information', faq: 'Frequently asked questions',
    detail: 'View details', fictional: 'Fictional clinic', search: 'Search clinics', directory: 'All clinics',
  },
} satisfies Record<Locale, Record<string, string>>;

export function hoursText(locale: Locale, slot: OpeningSlot | null): string {
  return slot ? `${slot.opens}-${slot.closes}` : clinicCopy[locale].closed;
}

export function saturdayHoursText(locale: Locale, slot: OpeningSlot | null): string {
  return slot && locale === 'ko' ? `${hoursText(locale, slot)} 운영` : hoursText(locale, slot);
}
