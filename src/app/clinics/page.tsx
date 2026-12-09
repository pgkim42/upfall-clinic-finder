import type { Metadata } from 'next';
import Link from 'next/link';
import { getClinics, type Clinic } from '@/lib/clinics';
import { formatHours, parkingLabel } from '@/lib/format';

export const metadata: Metadata = {
  title: '전체 지점',
  description:
    '업폴 데모클리닉 가상 지점 10곳을 구별로 모아 주소, 진료과, 평일과 토요일 운영시간, 주차 여부를 한눈에 확인합니다. 과제용 가상 의료기관입니다.',
  alternates: { canonical: '/clinics' },
};

const DISTRICT_ORDER = ['강남구', '송파구', '서초구', '중구', '마포구'];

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

export default function ClinicsPage() {
  const groups = groupByDistrict(getClinics());
  return (
    <>
      <div className="container page-head">
        <p className="page-kicker">진료 안내 색인</p>
        <h1>전체 지점</h1>
        <p className="lead">가상 지점 {getClinics().length}곳을 지역별로 모아 보여 드립니다.</p>
      </div>
      <div className="container page">
        <nav className="district-index" aria-label="지역 바로가기">
          <p>지역 바로가기</p>
          <ul>
            {groups.map(({ district }) => (
              <li key={district}>
                <a href={`#district-${district}`}>{district}</a>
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
              {group.district} ({group.clinics.length}곳)
            </h2>
            <ul className="result-list">
              {group.clinics.map((clinic) => {
                const key = clinic.id.toLowerCase();
                const saturday = clinic.openingHours.saturday;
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
                            {clinic.name}
                          </h3>
                          <span className="badge">{clinic.specialty}</span>
                        </div>
                      </div>
                      <p className="result__address">{clinic.address.display}</p>
                      <div className="result__body result__body--row">
                        <dl className="specs specs--row">
                          <div className="spec">
                            <dt>평일</dt>
                            <dd>{formatHours(clinic.openingHours.weekdays)}</dd>
                          </div>
                          <div className="spec">
                            <dt>토요일</dt>
                            <dd className={saturday ? 'spec__yes' : 'spec__no'}>
                              {saturday ? `${formatHours(saturday)} 운영` : '휴무'}
                            </dd>
                          </div>
                          <div className="spec">
                            <dt>주차</dt>
                            <dd className={clinic.parking ? 'spec__yes' : 'spec__no'}>
                              {parkingLabel(clinic.parking).replace('주차 ', '')}
                            </dd>
                          </div>
                        </dl>
                        <Link className="result__link" href={`/clinics/${clinic.slug}`}>
                          상세 보기<span className="sr-only"> {clinic.name}</span>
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
