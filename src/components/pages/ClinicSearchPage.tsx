import { SearchExperience } from '@/components/search/SearchExperience';
import type { InitialSearch } from '@/components/search/useClinicSearch';
import { SPECIALTIES, getPresets } from '@/lib/clinics';
import type { Locale } from '@/lib/locale';
import { searchClinics } from '@/lib/search';
import { parseSearchQuery } from '@/lib/search-query';
import { defaultForm, formFromQuery, formFromSearchParams, toSearchDto } from '@/lib/search-url';

const HERO = {
  ko: {
    index: '서울 진료 안내',
    titleFirst: '가까운 지점을',
    titleSecond: '찾아보세요',
    lead: '기준 위치를 고르면 가까운 지점부터 운영시간과 주차 정보를 비교할 수 있습니다.',
  },
  en: {
    index: 'Seoul clinic guide',
    titleFirst: 'Find your nearest',
    titleSecond: 'clinic',
    lead: 'Pick a starting point to compare opening hours and parking, nearest clinic first.',
  },
} satisfies Record<Locale, Record<string, string>>;

export type RawSearchParams = Record<string, string | string[] | undefined>;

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

export async function ClinicSearchPage({
  locale,
  searchParams,
}: {
  locale: Locale;
  searchParams: Promise<RawSearchParams>;
}) {
  const params = toUrlSearchParams(await searchParams);
  params.sort();
  const { form, initial } = resolveInitial(params);
  const hero = HERO[locale];
  const presets = getPresets().map(({ id, label }) => ({ id, label }));

  return (
    <SearchExperience
      locale={locale}
      presets={presets}
      specialties={SPECIALTIES}
      initialQuery={params.toString()}
      initialForm={form}
      initial={initial}
      intro={
        <div className="hero__text">
          <p className="hero__index">{hero.index}</p>
          <h1 id="hero-h">
            {hero.titleFirst}
            <br className="hero__break" /> {hero.titleSecond}
          </h1>
          <p className="hero__lead">{hero.lead}</p>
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
