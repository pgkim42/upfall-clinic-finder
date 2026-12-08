import { getClinicById, getClinics, type Clinic } from '@/lib/clinics';
import { haversineKm } from '@/lib/geo';
import type { SearchQuery } from '@/lib/search-query';

export type SearchResult = { clinic: Clinic; distanceKm: number };

export type ResolvedOrigin =
  | { type: 'preset'; id: string; label: string; latitude: number; longitude: number }
  | { type: 'coordinates'; latitude: number; longitude: number };

const byDistanceThenId = (a: SearchResult, b: SearchResult): number =>
  a.distanceKm - b.distanceKm || (a.clinic.id < b.clinic.id ? -1 : a.clinic.id > b.clinic.id ? 1 : 0);

export function rankClinics(
  origin: { latitude: number; longitude: number },
  clinics: readonly Clinic[],
  query: Pick<SearchQuery, 'radiusKm' | 'specialty' | 'saturdayOnly'>,
): SearchResult[] {
  return clinics
    .filter((c) => query.specialty === null || c.specialty === query.specialty)
    .filter((c) => !query.saturdayOnly || c.openingHours.saturday !== null)
    .map((clinic) => ({ clinic, distanceKm: haversineKm(origin, clinic) }))
    .filter((r) => r.distanceKm <= query.radiusKm)
    .sort(byDistanceThenId);
}

export function searchClinics(query: SearchQuery): {
  origin: ResolvedOrigin;
  results: SearchResult[];
} {
  const origin: ResolvedOrigin =
    query.origin.type === 'preset'
      ? {
          type: 'preset',
          id: query.origin.preset.id,
          label: query.origin.preset.label,
          latitude: query.origin.preset.latitude,
          longitude: query.origin.preset.longitude,
        }
      : {
          type: 'coordinates',
          latitude: query.origin.latitude,
          longitude: query.origin.longitude,
        };
  return { origin, results: rankClinics(origin, getClinics(), query) };
}

export function nearbyClinics(clinicId: string, limit: number): SearchResult[] {
  const base = getClinicById(clinicId);
  if (!base) return [];
  return getClinics()
    .filter((c) => c.id !== base.id)
    .map((clinic) => ({ clinic, distanceKm: haversineKm(base, clinic) }))
    .sort(byDistanceThenId)
    .slice(0, limit);
}
