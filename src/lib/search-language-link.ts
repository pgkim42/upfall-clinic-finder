import type { Specialty } from '@/lib/clinics';
import { clinicPaths, type Locale } from '@/lib/locale';
import { formFromSearchParams, formToShareQuery, type PresetOption } from '@/lib/search-url';

export function translatedSearchHref(
  locale: Locale,
  params: URLSearchParams,
  presets: readonly PresetOption[],
  specialties: readonly Specialty[],
) {
  const home = clinicPaths(locale).search;
  // Coordinates in an incoming URL are not an applied search and are never transferred.
  if (params.has('lat') || params.has('lng')) return home;
  const keys = ['preset', 'origin', 'radiusKm', 'specialty', 'saturday'];
  if (keys.some((key) => params.getAll(key).length > 1)) return home;

  const form = formFromSearchParams(params, presets, specialties);
  const preset = params.get('preset');
  const origin = params.get('origin');
  const current = (origin === 'current' && preset === null) || (preset === 'current' && origin === null);
  const knownPreset = origin === null && presets.some(({ id }) => id === preset);
  if (!current && !knownPreset) return home;
  if (params.get('radiusKm') !== String(form.radiusKm)) return home;
  if (params.get('specialty') && params.get('specialty') !== form.specialty) return home;
  const saturday = params.get('saturday');
  if (saturday !== null && saturday !== 'true' && saturday !== 'false') return home;

  return formToShareQuery(form, locale);
}
