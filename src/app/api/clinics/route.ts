import { jsonError, jsonOk, withErrorBoundary } from '@/lib/api-response';
import { parseSearchQuery } from '@/lib/search-query';
import { searchClinics } from '@/lib/search';
import { toSearchDto } from '@/lib/search-url';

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
  return jsonOk(toSearchDto(query, searchClinics(query)));
});
