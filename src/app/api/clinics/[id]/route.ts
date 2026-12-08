import { jsonError, jsonOk, withErrorBoundary } from '@/lib/api-response';
import { getClinicById } from '@/lib/clinics';

export const dynamic = 'force-dynamic';

const ROUTE = '/api/clinics/[id]';

export const GET = withErrorBoundary(
  ROUTE,
  async (_req: Request, ctx: { params: Promise<{ id: string }> }) => {
    const { id } = await ctx.params;
    const clinic = getClinicById(id);
    if (!clinic) {
      console.info(JSON.stringify({ level: 'info', route: ROUTE, status: 404 }));
      return jsonError(404, 'NOT_FOUND', '지점을 찾을 수 없습니다.');
    }
    return jsonOk({ clinic, url: `/clinics/${clinic.slug}` });
  },
);
