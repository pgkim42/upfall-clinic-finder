import type { Metadata } from 'next';
import Link from 'next/link';
import { clinicCopy, clinicText, districtText, hoursText, saturdayHoursText, specialtyText } from '@/lib/clinic-copy';
import { getClinics, type Clinic } from '@/lib/clinics';
import { parkingLabel } from '@/lib/format';
import { clinicAlternates, clinicPaths, type Locale } from '@/lib/locale';

const DISTRICT_ORDER = ['강남구', '송파구', '서초구', '중구', '마포구'];

const pageCopy = {
  ko: {
    title: '전체 지점',
    description:
      '업폴 데모클리닉 가상 지점 10곳을 구별로 모아 주소, 진료과, 평일과 토요일 운영시간, 주차 여부를 한눈에 확인합니다. 과제용 가상 의료기관입니다.',
    kicker: '진료 안내 색인',
    lead: (count: number) => `가상 지점 ${count}곳을 지역별로 모아 보여 드립니다.`,
    jump: '지역 바로가기',
    count: (n: number) => `${n}곳`,
  },
  en: {
    title: 'All clinics',
    description:
      'Browse all 10 fictional Upfall Demo Clinic branches by district, with addresses, specialties, weekday and Saturday opening hours, and parking. A fictional clinic made for an assignment.',
    kicker: 'Clinic directory',
    lead: (count: number) => `All ${count} fictional clinics, grouped by district.`,
    jump: 'Jump to district',
    count: (n: number) => (n === 1 ? '1 clinic' : `${n} clinics`),
  },
} satisfies Record<Locale, unknown>;

export function clinicDirectoryMetadata(locale: Locale): Metadata {
  const copy = pageCopy[locale];
  return {
    title: copy.title,
    description: copy.description,
    alternates: clinicAlternates(locale, 'directory'),
  };
}

function groupByDistrict(clinics: readonly Clinic[]): { district: string; clinics: Clinic[] }[] {
  const districts = Array.from(new Set(clinics.map((c) => c.address.district)));
  const rank = (d: string) => {
    const i = DISTRICT_ORDER.indexOf(d);
    return i === -1 ? DISTRICT_ORDER.length : i;
  };
  districts.sort((a, b) => rank(a) - rank(b));
  return districts.map((district) => ({
    district,
    clinics: clinics
      .filter((c) => c.address.district === district)
      .sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)),
  }));
}

export function ClinicDirectoryPage({ locale }: { locale: Locale }) {
  const copy = pageCopy[locale];
  const labels = clinicCopy[locale];
  const paths = clinicPaths(locale);
  const clinics = getClinics();
  const groups = groupByDistrict(clinics);
  return (
    <>
      <div className="container page-head">
        <p className="page-kicker">{copy.kicker}</p>
        <h1>{copy.title}</h1>
        <p className="lead">{copy.lead(clinics.length)}</p>
      </div>
      <div className="container page">
        <nav className="district-index" aria-label={copy.jump}>
          <p>{copy.jump}</p>
          <ul>
            {groups.map(({ district }) => (
              <li key={district}>
                <a href={`#district-${district}`}>{districtText(locale, district)}</a>
              </li>
            ))}
          </ul>
        </nav>
        {groups.map((group) => (
          <section
            className="district"
            aria-labelledby={`district-${group.district}`}
            key={group.district}
          >
            <h2 id={`district-${group.district}`} tabIndex={-1}>
              {districtText(locale, group.district)} ({copy.count(group.clinics.length)})
            </h2>
            <ul className="result-list">
              {group.clinics.map((clinic) => {
                const key = clinic.id.toLowerCase();
                const text = clinicText(locale, clinic);
                const saturday = clinic.openingHours.saturday;
                const parking =
                  locale === 'ko'
                    ? parkingLabel(clinic.parking).replace('주차 ', '')
                    : clinic.parking
                      ? labels.available
                      : labels.unavailable;
                return (
                  <li id={`clinic-${key}`} key={clinic.id}>
                    <article
                      className="result"
                      aria-labelledby={`${key}-name`}
                      data-clinic-id={clinic.id}
                    >
                      <div className="result__top result__top--plain">
                        <div className="result__id">
                          <h3 className="result__name" id={`${key}-name`}>
                            {text.name}
                          </h3>
                          <span className="badge">{specialtyText(locale, clinic.specialty)}</span>
                        </div>
                      </div>
                      <p className="result__address">{text.address.display}</p>
                      <div className="result__body result__body--row">
                        <dl className="specs specs--row">
                          <div className="spec">
                            <dt>{labels.weekdays}</dt>
                            <dd>{hoursText(locale, clinic.openingHours.weekdays)}</dd>
                          </div>
                          <div className="spec">
                            <dt>{labels.saturday}</dt>
                            <dd className={saturday ? 'spec__yes' : 'spec__no'}>
                              {saturdayHoursText(locale, saturday)}
                            </dd>
                          </div>
                          <div className="spec">
                            <dt>{labels.parking}</dt>
                            <dd className={clinic.parking ? 'spec__yes' : 'spec__no'}>{parking}</dd>
                          </div>
                        </dl>
                        <Link className="result__link" href={paths.detail(clinic.slug)}>
                          {labels.detail}
                          <span className="sr-only"> {text.name}</span>
                          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                            <path d="M5 12h14M13 6l6 6-6 6" />
                          </svg>
                        </Link>
                      </div>
                    </article>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
