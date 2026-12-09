import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ClinicFacts } from '@/components/ClinicFacts';
import { FaqList } from '@/components/FaqList';
import { ClinicMapLazy } from '@/components/map/ClinicMapLazy';
import { OpeningHoursTable } from '@/components/OpeningHoursTable';
import {
  clinicCopy,
  clinicFaq,
  clinicText,
  districtText,
  hoursText,
  presetText,
  specialtyText,
} from '@/lib/clinic-copy';
import { getClinicBySlug, getClinics, getPresets, type Clinic } from '@/lib/clinics';
import { formatKm, parkingLabel } from '@/lib/format';
import { haversineKm } from '@/lib/geo';
import { buildClinicJsonLd, serializeJsonLd } from '@/lib/jsonld';
import { clinicAlternates, clinicPaths, type Locale } from '@/lib/locale';
import { nearbyClinics } from '@/lib/search';
import { absoluteUrl } from '@/lib/site';

const pageCopy = {
  ko: {
    breadcrumbLabel: '현재 위치 경로',
    kicker: '지점 안내',
    related: '관련 링크',
    nearby: '가까운 다른 지점',
    sameSpecialty: (specialty: string) => `같은 진료과 지점 (${specialty})`,
    other: '다른 조건으로 지점 검색',
    presetLink: (preset: string) => `${preset} 3km 이내 지점`,
    custom: '기준 위치와 진료과 직접 고르기',
    all: '전체 지점 보기',
    mapLabel: (name: string) => `지도: ${name} 위치`,
    mapNote: '지도 정보는 위 지점 정보와 같습니다',
    ogLocale: 'ko_KR',
  },
  en: {
    breadcrumbLabel: 'Breadcrumb',
    kicker: 'Clinic information',
    related: 'Related links',
    nearby: 'Other nearby clinics',
    sameSpecialty: (specialty: string) => `Clinics with the same specialty (${specialty})`,
    other: 'Search with other conditions',
    presetLink: (preset: string) => `Clinics within 3km of ${preset}`,
    custom: 'Choose your own starting point and specialty',
    all: 'View all clinics',
    mapLabel: (name: string) => `Map: location of ${name}`,
    mapNote: 'The map shows the same information as the clinic details above',
    ogLocale: 'en_US',
  },
} satisfies Record<Locale, unknown>;

function buildDescription(locale: Locale, clinic: Clinic): string {
  const { weekdays, saturday } = clinic.openingHours;
  const address = clinicText(locale, clinic).address.display;
  const specialty = specialtyText(locale, clinic.specialty);
  if (locale === 'ko') {
    return `${address}. 진료과 ${specialty}, 평일 ${hoursText(locale, weekdays)}, 토요일 ${hoursText(locale, saturday)}, ${parkingLabel(clinic.parking)}. 과제용 가상 의료기관입니다.`;
  }
  const parking = clinic.parking ? 'parking available' : 'no dedicated parking';
  return `${address}. Specialty: ${specialty}. Weekdays ${hoursText(locale, weekdays)}, Saturday ${hoursText(locale, saturday)}, ${parking}. A fictional clinic made for an assignment.`;
}

export function clinicDetailMetadata(locale: Locale, slug: string): Metadata {
  const clinic = getClinicBySlug(slug);
  if (!clinic) return {};
  const name = clinicText(locale, clinic).name;
  const specialty = specialtyText(locale, clinic.specialty);
  const title =
    locale === 'ko'
      ? `${name} ${specialty} 운영시간, 주차 안내`
      : `${name}: hours and parking`;
  const description = buildDescription(locale, clinic);
  const path = clinicPaths(locale).detail(clinic.slug);
  return {
    title: locale === 'en' ? { absolute: title } : title,
    description,
    alternates: clinicAlternates(locale, { slug: clinic.slug }),
    openGraph: {
      title,
      description,
      url: absoluteUrl(path),
      type: 'website',
      locale: pageCopy[locale].ogLocale,
    },
  };
}

function nearestPreset(clinic: Clinic) {
  return getPresets().reduce((best, preset) =>
    haversineKm(clinic, preset) < haversineKm(clinic, best) ? preset : best,
  );
}

export function ClinicDetailPage({ locale, slug }: { locale: Locale; slug: string }) {
  const clinic = getClinicBySlug(slug);
  if (!clinic) notFound();

  const copy = pageCopy[locale];
  const labels = clinicCopy[locale];
  const paths = clinicPaths(locale);
  const text = clinicText(locale, clinic);
  const specialty = specialtyText(locale, clinic.specialty);
  const nearby = nearbyClinics(clinic.id, 3);
  const sameSpecialty = getClinics().filter(
    (c) => c.specialty === clinic.specialty && c.id !== clinic.id,
  );
  const preset = nearestPreset(clinic);

  return (
    <>
      <div className="container page-head">
        <nav className="breadcrumb" aria-label={copy.breadcrumbLabel}>
          <ol>
            <li>
              <Link href={paths.search}>{labels.search}</Link>
            </li>
            <li>
              <Link href={paths.directory}>{labels.directory}</Link>
            </li>
            <li>
              <span aria-current="page">{text.name}</span>
            </li>
          </ol>
        </nav>
        <div className="detail-head">
          <p className="page-kicker">{copy.kicker}</p>
          <h1>{text.name}</h1>
          <div className="detail-head__tags">
            <span className="badge badge--notice">{labels.fictional}</span>
            <span className="badge">{specialty}</span>
          </div>
        </div>
      </div>
      <div className="container page" data-clinic-id={clinic.id}>
        <div className="detail-layout">
          <div className="detail-main">
            <ClinicFacts clinic={clinic} locale={locale} />
            <OpeningHoursTable hours={clinic.openingHours} locale={locale} />
            <FaqList faq={clinicFaq(locale, clinic)} locale={locale} />
            <ClinicMapLazy
              locale={locale}
              center={{ lat: clinic.latitude, lng: clinic.longitude, label: text.name }}
              markers={[
                {
                  id: clinic.id,
                  name: text.name,
                  lat: clinic.latitude,
                  lng: clinic.longitude,
                  index: 1,
                },
              ]}
              ariaLabel={copy.mapLabel(text.name)}
              note={copy.mapNote}
            />
          </div>
          <aside className="detail-aside" aria-label={copy.related}>
            <section className="card aside-block" aria-labelledby="near-h">
              <h2 id="near-h">{copy.nearby}</h2>
              <ul className="link-list">
                {nearby.map(({ clinic: other, distanceKm }) => (
                  <li key={other.id}>
                    <Link href={paths.detail(other.slug)}>
                      <span className="link-list__name">{clinicText(locale, other).name}</span>
                      <span className="link-list__meta">
                        {formatKm(distanceKm)}, {specialtyText(locale, other.specialty)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
            <section className="card aside-block" aria-labelledby="same-h">
              <h2 id="same-h">{copy.sameSpecialty(specialty)}</h2>
              <ul className="link-list">
                {sameSpecialty.map((other) => (
                  <li key={other.id}>
                    <Link href={paths.detail(other.slug)}>
                      <span className="link-list__name">{clinicText(locale, other).name}</span>
                      <span className="link-list__meta">{districtText(locale, other.address.district)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
            <section className="card aside-block" aria-labelledby="other-h">
              <h2 id="other-h">{copy.other}</h2>
              <ul className="link-list">
                <li>
                  <Link href={`${paths.search}?preset=${preset.id}&radiusKm=3`}>
                    <span className="link-list__name">
                      {copy.presetLink(presetText(locale, preset.id, preset.label))}
                    </span>
                  </Link>
                </li>
                <li>
                  <Link href={paths.search}>
                    <span className="link-list__name">{copy.custom}</span>
                  </Link>
                </li>
                <li>
                  <Link href={paths.directory}>
                    <span className="link-list__name">{copy.all}</span>
                  </Link>
                </li>
              </ul>
            </section>
          </aside>
        </div>
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(buildClinicJsonLd(clinic, locale)) }}
      />
    </>
  );
}
