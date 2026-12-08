import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ClinicFacts } from '@/components/ClinicFacts';
import { ClinicMapLazy } from '@/components/map/ClinicMapLazy';
import { FaqList } from '@/components/FaqList';
import { OpeningHoursTable } from '@/components/OpeningHoursTable';
import { getClinicBySlug, getClinics, getPresets, type Clinic } from '@/lib/clinics';
import { formatHours, formatKm, parkingLabel } from '@/lib/format';
import { haversineKm } from '@/lib/geo';
import { buildClinicJsonLd, serializeJsonLd } from '@/lib/jsonld';
import { nearbyClinics } from '@/lib/search';
import { absoluteUrl } from '@/lib/site';

export const dynamicParams = false;

type PageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getClinics().map((clinic) => ({ slug: clinic.slug }));
}

function buildDescription(clinic: Clinic): string {
  const { weekdays, saturday } = clinic.openingHours;
  return `${clinic.address.display}. 진료과 ${clinic.specialty}, 평일 ${formatHours(weekdays)}, 토요일 ${formatHours(saturday)}, ${parkingLabel(clinic.parking)}. 과제용 가상 의료기관입니다.`;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const clinic = getClinicBySlug(slug);
  if (!clinic) return {};
  const title = `${clinic.name} ${clinic.specialty} 운영시간, 주차 안내`;
  const description = buildDescription(clinic);
  const path = `/clinics/${clinic.slug}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: absoluteUrl(path),
      type: 'website',
      locale: 'ko_KR',
    },
  };
}

function nearestPreset(clinic: Clinic) {
  return getPresets().reduce((best, preset) =>
    haversineKm(clinic, preset) < haversineKm(clinic, best) ? preset : best,
  );
}

export default async function ClinicDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const clinic = getClinicBySlug(slug);
  if (!clinic) notFound();

  const nearby = nearbyClinics(clinic.id, 3);
  const sameSpecialty = getClinics().filter(
    (c) => c.specialty === clinic.specialty && c.id !== clinic.id,
  );
  const preset = nearestPreset(clinic);

  return (
    <>
      <div className="band">
        <div className="container band__inner">
          <nav className="breadcrumb" aria-label="현재 위치 경로">
            <ol>
              <li>
                <Link href="/">지점 검색</Link>
              </li>
              <li>
                <Link href="/clinics">전체 지점</Link>
              </li>
              <li>
                <span aria-current="page">{clinic.name}</span>
              </li>
            </ol>
          </nav>
          <div className="detail-head">
            <h1>{clinic.name}</h1>
            <div className="detail-head__tags">
              <span className="badge badge--notice">가상 기관</span>
              <span className="badge">{clinic.specialty}</span>
            </div>
          </div>
        </div>
      </div>
      <div className="container page" data-clinic-id={clinic.id}>
        <div className="detail-layout">
          <div className="detail-main">
            <ClinicFacts clinic={clinic} />
            <ClinicMapLazy
              center={{ lat: clinic.latitude, lng: clinic.longitude, label: clinic.name }}
              markers={[
                {
                  id: clinic.id,
                  name: clinic.name,
                  lat: clinic.latitude,
                  lng: clinic.longitude,
                  href: `/clinics/${clinic.slug}`,
                  index: 1,
                },
              ]}
              height={240}
              ariaLabel={`지도: ${clinic.name} 위치`}
              note="지도 정보는 위 지점 정보와 같습니다"
            />
            <OpeningHoursTable hours={clinic.openingHours} />
            <FaqList faq={clinic.faq} />
          </div>
          <aside className="detail-aside" aria-label="관련 링크">
            <section className="card aside-block" aria-labelledby="near-h">
              <h2 id="near-h">가까운 다른 지점</h2>
              <ul className="link-list">
                {nearby.map(({ clinic: other, distanceKm }) => (
                  <li key={other.id}>
                    <Link href={`/clinics/${other.slug}`}>
                      <span className="link-list__name">{other.name}</span>
                      <span className="link-list__meta">
                        {formatKm(distanceKm)}, {other.specialty}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
            <section className="card aside-block" aria-labelledby="same-h">
              <h2 id="same-h">같은 진료과 지점 ({clinic.specialty})</h2>
              <ul className="link-list">
                {sameSpecialty.map((other) => (
                  <li key={other.id}>
                    <Link href={`/clinics/${other.slug}`}>
                      <span className="link-list__name">{other.name}</span>
                      <span className="link-list__meta">{other.address.district}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
            <section className="card aside-block" aria-labelledby="other-h">
              <h2 id="other-h">다른 조건으로 지점 검색</h2>
              <ul className="link-list">
                <li>
                  <Link href={`/?preset=${preset.id}&radiusKm=3`}>
                    <span className="link-list__name">{preset.label} 3km 이내 지점</span>
                  </Link>
                </li>
                <li>
                  <Link href="/">
                    <span className="link-list__name">기준 위치와 진료과 직접 고르기</span>
                  </Link>
                </li>
                <li>
                  <Link href="/clinics">
                    <span className="link-list__name">전체 지점 보기</span>
                  </Link>
                </li>
              </ul>
            </section>
          </aside>
        </div>
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(buildClinicJsonLd(clinic)) }}
      />
    </>
  );
}
