import type { Metadata } from 'next';
import { SearchExperience } from '@/components/search/SearchExperience';
import type { InitialSearch } from '@/components/search/useClinicSearch';
import { SPECIALTIES, getPresets } from '@/lib/clinics';
import { searchClinics } from '@/lib/search';
import { parseSearchQuery } from '@/lib/search-query';
import { defaultForm, formFromQuery, formFromSearchParams, toSearchDto } from '@/lib/search-url';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: '가까운 지점 찾기',
  description:
    '기준 위치와 반경, 진료과, 토요일 운영 조건을 골라 가까운 업폴 데모클리닉 지점을 거리순으로 찾아 보세요. 채용 과제용 가상 기관 데모입니다.',
  alternates: { canonical: '/' },
};

type RawSearchParams = Record<string, string | string[] | undefined>;

function toUrlSearchParams(raw: RawSearchParams): URLSearchParams {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(raw)) {
    if (Array.isArray(value)) value.forEach((v) => params.append(key, v));
    else if (value !== undefined) params.append(key, value);
  }
  return params;
}

function resolveInitial(params: URLSearchParams) {
  const presetParam = params.get('preset');
  const hasCondition = params.has('lat') || params.has('lng') || params.has('preset');
  const isCurrentOrigin = presetParam === 'current' && !params.has('lat') && !params.has('lng');

  if (!hasCondition || isCurrentOrigin) {
    const form = formFromSearchParams(params, getPresets(), SPECIALTIES);
    return { form, initial: { kind: 'idle' } satisfies InitialSearch };
  }

  const parsed = parseSearchQuery(params);
  if (!parsed.ok) {
    return {
      form: defaultForm(getPresets()),
      initial: { kind: 'invalidLink', issues: parsed.issues } satisfies InitialSearch,
    };
  }
  // 좌표가 담긴 링크는 좌표를 URL 에 남기지 않는 정책에 맞춰 첫 화면으로 둔다.
  if (parsed.value.origin.type === 'coordinates') {
    return { form: formFromSearchParams(params, getPresets(), SPECIALTIES), initial: { kind: 'idle' } satisfies InitialSearch };
  }
  const data = toSearchDto(parsed.value, searchClinics(parsed.value));
  const form = formFromQuery(parsed.value);
  return { form, initial: { kind: 'results', data } satisfies InitialSearch };
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const params = toUrlSearchParams(await searchParams);
  params.sort();
  const { form, initial } = resolveInitial(params);
  const presets = getPresets().map(({ id, label }) => ({ id, label }));

  return (
    <SearchExperience
      presets={presets}
      specialties={SPECIALTIES}
      initialQuery={params.toString()}
      initialForm={form}
      initial={initial}
      intro={
        <div className="hero__text">
          <p className="hero__index">서울 진료 안내</p>
          <h1 id="hero-h">가까운 지점을<br className="hero__break" /> 찾아보세요</h1>
          <p className="hero__lead">기준 위치를 고르면 가까운 지점부터 운영시간과 주차 정보를 비교할 수 있습니다.</p>
          <svg className="hero__diagram" viewBox="0 0 300 86" fill="none" aria-hidden="true">
            <path d="M0 51h62l27-25h112l24 25h75M0 72h90l26-25h79l24 25h81M40 0v51m176 21v14M129 26V0" />
            <path d="M156 5a13 13 0 0 0-13 13c0 10 13 21 13 21s13-11 13-21a13 13 0 0 0-13-13Z" className="hero__pin" />
            <circle cx="156" cy="18" r="4" className="hero__pin" />
            <circle cx="62" cy="51" r="4" className="hero__pin" />
            <circle cx="225" cy="51" r="4" className="hero__pin" />
          </svg>
        </div>
      }
    />
  );
}
