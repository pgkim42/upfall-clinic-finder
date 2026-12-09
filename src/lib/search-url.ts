import type { Clinic, Preset, PresetId, Specialty } from '@/lib/clinics';
import type { ResolvedOrigin, SearchResult } from '@/lib/search';
import { clinicPaths, type Locale } from '@/lib/locale';
import type { SearchQuery } from '@/lib/search-query';

// 서버 페이지와 클라이언트가 함께 쓰는 순수 함수 모음이다.
// 데이터 파일을 끌어오는 값(import)은 쓰지 않아 클라이언트 번들이 커지지 않는다.
// 기준 위치 목록은 서버가 데이터에서 읽어 props 로 넘긴다.

export type PresetOption = Pick<Preset, 'id' | 'label'>;
export type OriginChoice = PresetId | 'current';

export const RADIUS_OPTIONS = [1, 3, 5, 10] as const;
export type RadiusKm = (typeof RADIUS_OPTIONS)[number];
export const DEFAULT_RADIUS_KM: RadiusKm = 3;

// 결과를 한 번 본 뒤 조건을 바꾸면 입력이 이만큼 멈춘 다음 다시 조회한다.
// 방향키로 기준 위치 라디오를 지나가는 동안에는 요청하지 않게 하려는 값이다.
export const AUTO_SEARCH_DELAY_MS = 400;

export type FormState = {
  origin: OriginChoice;
  radiusKm: RadiusKm;
  specialty: Specialty | null;
  saturdayOnly: boolean;
};

// 기본 조건: 데이터의 첫 기준 위치, 기본 반경, 진료과 전체, 토요일 조건 없음.
// 데이터 스키마가 기준 위치를 하나 이상 요구하므로 presets[0] 은 항상 있다.
export function defaultForm(presets: readonly PresetOption[]): FormState & { origin: PresetId } {
  return { origin: presets[0].id, radiusKm: DEFAULT_RADIUS_KM, specialty: null, saturdayOnly: false };
}

export type ResultDto = {
  id: string;
  slug: string;
  name: string;
  specialty: Specialty;
  address: { display: string; district: string; city: string };
  latitude: number;
  longitude: number;
  distanceKm: number;
  openingHours: Clinic['openingHours'];
  saturdayOpen: boolean;
  parking: boolean;
  url: string;
};

export type SearchDto = {
  origin: ResolvedOrigin;
  filters: { radiusKm: RadiusKm; specialty: Specialty | null; saturdayOnly: boolean };
  count: number;
  results: ResultDto[];
};

export type IssueDto = { field: string; message: string };

// GET /api/clinics 의 results 항목과 같은 모양이다.
export function toResultDto({ clinic, distanceKm }: SearchResult): ResultDto {
  return {
    id: clinic.id,
    slug: clinic.slug,
    name: clinic.name,
    specialty: clinic.specialty,
    address: {
      display: clinic.address.display,
      district: clinic.address.district,
      city: clinic.address.city,
    },
    latitude: clinic.latitude,
    longitude: clinic.longitude,
    distanceKm,
    openingHours: clinic.openingHours,
    saturdayOpen: clinic.openingHours.saturday !== null,
    parking: clinic.parking,
    url: `/clinics/${clinic.slug}`,
  };
}

// GET /api/clinics 200 본문과 같은 모양이다.
export function toSearchDto(
  query: SearchQuery,
  search: { origin: ResolvedOrigin; results: SearchResult[] },
): SearchDto {
  return {
    origin: search.origin,
    filters: {
      radiusKm: query.radiusKm,
      specialty: query.specialty,
      saturdayOnly: query.saturdayOnly,
    },
    count: search.results.length,
    results: search.results.map(toResultDto),
  };
}

// 서버가 검증한 검색 조건을 폼 값으로 바꾼다. 좌표 기준은 폼에서 '현재 위치'로 다룬다.
export function formFromQuery(query: SearchQuery): FormState {
  return {
    origin: query.origin.type === 'preset' ? query.origin.preset.id : 'current',
    radiusKm: query.radiusKm,
    specialty: query.specialty,
    saturdayOnly: query.saturdayOnly,
  };
}

function sharedFilters(form: FormState): string[] {
  const parts = [`radiusKm=${form.radiusKm}`];
  if (form.specialty) parts.push(`specialty=${encodeURIComponent(form.specialty)}`);
  if (form.saturdayOnly) parts.push('saturday=true');
  return parts;
}

// 공유 링크 경로. 언어별 검색 경로를 쓰고 좌표는 절대 넣지 않는다.
export function formToShareQuery(form: FormState, locale: Locale): string {
  const origin = form.origin === 'current' ? 'origin=current' : `preset=${form.origin}`;
  return `${clinicPaths(locale).search}?${[origin, ...sharedFilters(form)].join('&')}`;
}

// /api/clinics 요청 파라미터. 현재 위치는 좌표가 있을 때만 lat/lng 로 보낸다.
export function formToApiParams(
  form: FormState,
  coords?: { latitude: number; longitude: number },
): URLSearchParams {
  const params = new URLSearchParams();
  if (form.origin === 'current') {
    if (!coords) throw new Error('현재 위치 검색에는 좌표가 필요합니다.');
    params.set('lat', String(coords.latitude));
    params.set('lng', String(coords.longitude));
  } else {
    params.set('preset', form.origin);
  }
  params.set('radiusKm', String(form.radiusKm));
  if (form.specialty) params.set('specialty', form.specialty);
  if (form.saturdayOnly) params.set('saturday', 'true');
  return params;
}

// 첫 화면과 뒤로가기에서 URL의 폼 초기값을 관대하게 읽는다.
// 알 수 없는 값은 기본값으로 대체한다.
export function formFromSearchParams(
  params: URLSearchParams,
  presets: readonly PresetOption[],
  specialties: readonly Specialty[],
): FormState {
  const fallback = defaultForm(presets);
  const presetParam = params.get('preset');
  const origin: OriginChoice =
    presetParam === 'current' || (presetParam === null && params.get('origin') === 'current')
      ? 'current'
      : presets.find(({ id }) => id === presetParam)?.id ?? fallback.origin;
  const radius = Number(params.get('radiusKm'));
  const radiusKm = RADIUS_OPTIONS.find((r) => r === radius) ?? fallback.radiusKm;
  const specialty = specialties.find((s) => s === params.get('specialty')) ?? null;
  return { origin, radiusKm, specialty, saturdayOnly: params.get('saturday') === 'true' };
}
