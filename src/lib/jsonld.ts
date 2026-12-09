import { clinicCopy, clinicText, hoursText, specialtyText } from '@/lib/clinic-copy';
import type { Clinic } from '@/lib/clinics';
import { formatHours, parkingLabel, saturdayLabel } from '@/lib/format';
import { clinicPaths, type Locale } from '@/lib/locale';
import { absoluteUrl } from '@/lib/site';

// 데이터에 새 진료과가 생겨도 여기 없는 값은 medicalSpecialty 를 생략한다(내과와 같은 처리).
const SPECIALTY_SCHEMA_URLS: Partial<Record<string, string>> = {
  피부과: 'https://schema.org/Dermatology',
  치과: 'https://schema.org/Dentistry',
};

const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

export function buildClinicJsonLd(clinic: Clinic, locale: Locale) {
  const url = absoluteUrl(clinicPaths(locale).detail(clinic.slug));
  const { name, address } = clinicText(locale, clinic);
  const copy = clinicCopy[locale];
  const { weekdays, saturday } = clinic.openingHours;
  const specialtyUrl = SPECIALTY_SCHEMA_URLS[clinic.specialty];
  const parking = clinic.parking ? copy.available : copy.unavailable;
  const description = locale === 'en'
    ? `${copy.specialty}: ${specialtyText(locale, clinic.specialty)}. ${copy.weekdays}: ${hoursText(locale, weekdays)}. ${copy.saturday}: ${hoursText(locale, saturday)}. ${copy.parking}: ${parking}. Fictional clinic.`
    : `진료과: ${clinic.specialty}. 평일 ${formatHours(weekdays)}, ${saturdayLabel(clinic)}, ${parkingLabel(clinic.parking)}. 과제용 가상 의료기관입니다.`;

  return {
    '@context': 'https://schema.org',
    '@type': 'MedicalClinic',
    '@id': `${absoluteUrl(clinicPaths('ko').detail(clinic.slug))}#clinic`,
    name,
    url,
    description,
    address: {
      '@type': 'PostalAddress',
      streetAddress: address.display,
      addressLocality: address.district,
      addressRegion: address.city,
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
      { '@type': 'LocationFeatureSpecification', name: copy.parking, value: clinic.parking },
    ],
  };
}

export function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}
