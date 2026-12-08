import { jsonError, jsonOk, withErrorBoundary } from '@/lib/api-response';
import { parseSearchQuery } from '@/lib/search-query';
import { searchClinics } from '@/lib/search';

export const dynamic = 'force-dynamic';

const ROUTE = '/api/clinics';

export const GET = withErrorBoundary(ROUTE, async (req: Request) => {
  const parsed = parseSearchQuery(new URL(req.url).searchParams);
  if (!parsed.ok) {
    console.info(
      JSON.stringify({
        level: 'info',
        route: ROUTE,
        status: 400,
        fields: parsed.issues.map((issue) => issue.field),
      }),
    );
    return jsonError(400, 'INVALID_QUERY', '검색 조건이 올바르지 않습니다.', {
      issues: parsed.issues.map(({ field, message }) => ({ field, message })),
    });
  }

  const query = parsed.value;
  const { origin, results } = searchClinics(query);
  return jsonOk({
    origin,
    filters: {
      radiusKm: query.radiusKm,
      specialty: query.specialty,
      saturdayOnly: query.saturdayOnly,
    },
    count: results.length,
    results: results.map(({ clinic, distanceKm }) => ({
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
    })),
  });
});
