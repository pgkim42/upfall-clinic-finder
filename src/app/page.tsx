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
  const { form, initial } = resolveInitial(params);
  const presets = getPresets().map(({ id, label }) => ({ id, label }));

  return (
    <SearchExperience
      presets={presets}
      specialties={SPECIALTIES}
      initialForm={form}
      initial={initial}
      intro={
        <div className="hero__text">
          <h1 id="hero-h">가까운 업폴 데모클리닉 지점을 찾아 보세요</h1>
          <p className="hero__lead">기준 위치를 고르고 검색하면 가까운 순서로 알려 드립니다.</p>
        </div>
      }
    />
  );
}
