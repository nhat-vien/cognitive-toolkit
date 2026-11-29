import { globalV2ClinicalRepository } from '../../../../../clinical/v2-data-sync-and-grants.ts';
import {
  authenticateV2Request,
  exportUserDataDurable,
} from '../../../../../lib/v2-supabase-repository.ts';

/**
 * V2 User Privacy Export API (`/api/v2/privacy/export`) — `DATA-04`, `AUTH-07`
 * Exports all user-owned clinical records with explicit self-report provenance and non-diagnostic notice.
 */
export async function POST(request: Request) {
  const auth = await authenticateV2Request(request);
  if (!auth.ok) {
    return auth.response;
  }

  const body = (await request.json().catch(() => ({}))) as { userId?: string };
  if (body.userId && body.userId !== auth.userId) {
    return Response.json(
      { status: 'forbidden', errorCode: 'cross_user_export_denied' },
      { status: 403, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  const bundle = auth.useDurable
    ? await exportUserDataDurable(auth.session.accessToken, auth.userId)
    : globalV2ClinicalRepository.exportUserData(auth.userId);
  return Response.json(
    {
      status: 'ok',
      bundle,
    },
    { status: 200, headers: { 'Cache-Control': 'no-store' } },
  );
}
