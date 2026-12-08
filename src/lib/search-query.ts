import { z } from 'zod';
import { SPECIALTIES, getPresetById, type Preset, type Specialty } from '@/lib/clinics';

export type SearchQuery = {
  origin:
    | { type: 'preset'; preset: Preset }
    | { type: 'coordinates'; latitude: number; longitude: number };
  radiusKm: 1 | 3 | 5 | 10;
  specialty: Specialty | null;
  saturdayOnly: boolean;
};

export type QueryIssue = { field: string; message: string };

const NUMBER_PATTERN = /^-?\d+(\.\d+)?$/;

const coordinate = (min: number, max: number) =>
  z
    .string()
    .regex(NUMBER_PATTERN)
    .transform(Number)
    .pipe(z.number().finite().min(min).max(max));

const latSchema = coordinate(-90, 90);
const lngSchema = coordinate(-180, 180);
const radiusSchema = z.enum(['1', '3', '5', '10']).transform((v) => Number(v) as 1 | 3 | 5 | 10);
const saturdaySchema = z.enum(['true', 'false']).transform((v) => v === 'true');

const KEYS = ['preset', 'lat', 'lng', 'radiusKm', 'specialty', 'saturday'] as const;

export function parseSearchQuery(
  params: URLSearchParams,
): { ok: true; value: SearchQuery } | { ok: false; issues: QueryIssue[] } {
  const issues: QueryIssue[] = [];
  const duplicated = new Set<string>();
  for (const key of KEYS) {
    if (params.getAll(key).length > 1) {
      duplicated.add(key);
      issues.push({ field: key, message: `${key} 값은 한 번만 지정할 수 있습니다.` });
    }
  }
  const get = (key: (typeof KEYS)[number]): string | null =>
    duplicated.has(key) ? null : params.get(key);

  const presetRaw = get('preset');
  const latRaw = get('lat');
  const lngRaw = get('lng');
  const hasPreset = params.has('preset');
  const hasLat = params.has('lat');
  const hasLng = params.has('lng');

  let origin: SearchQuery['origin'] | null = null;

  if (hasPreset && (hasLat || hasLng)) {
    issues.push({
      field: 'preset',
      message: 'preset과 lat, lng는 함께 쓸 수 없습니다. 둘 중 하나만 지정하세요.',
    });
  } else if (hasPreset) {
    if (presetRaw !== null) {
      const preset = getPresetById(presetRaw);
      if (preset) {
        origin = { type: 'preset', preset };
      } else {
        issues.push({ field: 'preset', message: 'preset은 제공된 기준 위치 중 하나여야 합니다.' });
      }
    }
  } else if (hasLat && hasLng) {
    const lat = latRaw === null ? null : latSchema.safeParse(latRaw);
    const lng = lngRaw === null ? null : lngSchema.safeParse(lngRaw);
    if (lat && !lat.success) {
      issues.push({ field: 'lat', message: 'lat은 -90 이상 90 이하의 숫자여야 합니다.' });
    }
    if (lng && !lng.success) {
      issues.push({ field: 'lng', message: 'lng는 -180 이상 180 이하의 숫자여야 합니다.' });
    }
    if (lat?.success && lng?.success) {
      origin = { type: 'coordinates', latitude: lat.data, longitude: lng.data };
    }
  } else if (hasLat) {
    issues.push({ field: 'lng', message: 'lat을 쓰려면 lng도 함께 지정해야 합니다.' });
  } else if (hasLng) {
    issues.push({ field: 'lat', message: 'lng를 쓰려면 lat도 함께 지정해야 합니다.' });
  } else {
    issues.push({
      field: 'preset',
      message: '기준 위치가 필요합니다. preset 또는 lat과 lng를 지정하세요.',
    });
  }

  let radiusKm: SearchQuery['radiusKm'] | null = null;
  const radiusInput = get('radiusKm');
  if (!duplicated.has('radiusKm')) {
    const radius = radiusInput === null ? null : radiusSchema.safeParse(radiusInput);
    if (radius?.success) {
      radiusKm = radius.data;
    } else {
      issues.push({ field: 'radiusKm', message: 'radiusKm은 1, 3, 5, 10 중 하나여야 합니다.' });
    }
  }

  let specialty: Specialty | null = null;
  const specialtyRaw = get('specialty');
  if (specialtyRaw !== null && specialtyRaw !== '') {
    const found = SPECIALTIES.find((s) => s === specialtyRaw);
    if (found) {
      specialty = found;
    } else {
      issues.push({
        field: 'specialty',
        message: `specialty는 ${SPECIALTIES.join(', ')} 중 하나이거나 비워 두어야 합니다.`,
      });
    }
  }

  let saturdayOnly = false;
  const saturdayRaw = get('saturday');
  if (saturdayRaw !== null) {
    const saturday = saturdaySchema.safeParse(saturdayRaw);
    if (saturday.success) {
      saturdayOnly = saturday.data;
    } else {
      issues.push({ field: 'saturday', message: 'saturday는 true 또는 false여야 합니다.' });
    }
  }

  if (issues.length > 0 || origin === null || radiusKm === null) {
    return { ok: false, issues };
  }
  return { ok: true, value: { origin, radiusKm, specialty, saturdayOnly } };
}
