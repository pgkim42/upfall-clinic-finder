import type { Clinic } from '@/lib/clinics';
import { absoluteUrl } from '@/lib/site';
import { formatHours, parkingLabel, saturdayLabel } from '@/lib/format';

// 데이터에 새 진료과가 생겨도 여기 없는 값은 medicalSpecialty 를 생략한다(내과와 같은 처리).
const SPECIALTY_SCHEMA_URLS: Partial<Record<string, string>> = {
  피부과: 'https://schema.org/Dermatology',
  치과: 'https://schema.org/Dentistry',
};

const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

export function buildClinicJsonLd(clinic: Clinic) {
  const url = absoluteUrl(`/clinics/${clinic.slug}`);
  const { weekdays, saturday } = clinic.openingHours;
  const specialtyUrl = SPECIALTY_SCHEMA_URLS[clinic.specialty];

  return {
    '@context': 'https://schema.org',
    '@type': 'MedicalClinic',
    '@id': `${url}#clinic`,
    name: clinic.name,
    url,
    description: `진료과: ${clinic.specialty}. 평일 ${formatHours(weekdays)}, ${saturdayLabel(clinic)}, ${parkingLabel(clinic.parking)}. 과제용 가상 의료기관입니다.`,
    address: {
      '@type': 'PostalAddress',
      streetAddress: clinic.address.display,
      addressLocality: clinic.address.district,
      addressRegion: clinic.address.city,
      addressCountry: clinic.address.country,
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: clinic.latitude,
      longitude: clinic.longitude,
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: WEEKDAYS,
        opens: weekdays.opens,
        closes: weekdays.closes,
      },
      ...(saturday
        ? [
            {
              '@type': 'OpeningHoursSpecification',
              dayOfWeek: 'Saturday',
              opens: saturday.opens,
              closes: saturday.closes,
            },
          ]
        : []),
    ],
    ...(specialtyUrl ? { medicalSpecialty: specialtyUrl } : {}),
    amenityFeature: [
      { '@type': 'LocationFeatureSpecification', name: '주차', value: clinic.parking },
    ],
  };
}

export function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}
