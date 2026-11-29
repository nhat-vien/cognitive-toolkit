import { globalV2ClinicalRepository } from '../../../../../clinical/v2-data-sync-and-grants.ts';
import {
  authenticateV2Request,
  deleteUserDataDurable,
} from '../../../../../lib/v2-supabase-repository.ts';

/**
 * V2 User Right-to-Erasure Privacy Delete API (`/api/v2/privacy/delete`) — `DATA-05`, `AUTH-07`
 * Purges all user-owned clinical records, revokes all active sharing grants, clears offline queues,
 * and preserves non-PHI audit trail metadata per retention policy.
 */
export async function POST(request: Request) {
  const auth = await authenticateV2Request(request);
  if (!auth.ok) {
    return auth.response;
  }

  const body = (await request.json().catch(() => ({}))) as {
    userId?: string;
    confirmDelete?: boolean;
  };

  if (body.userId && body.userId !== auth.userId) {
    return Response.json(
      { status: 'forbidden', errorCode: 'cross_user_delete_denied' },
      { status: 403, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  if (body.confirmDelete !== true) {
    return Response.json(
      {
        status: 'unprocessable',
        errorCode: 'explicit_delete_confirmation_required',
        messageVi: 'Vui lòng xác nhận rõ ràng (confirmDelete: true) trước khi xóa toàn bộ dữ liệu.',
      },
      { status: 422, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  const result = auth.useDurable
    ? await deleteUserDataDurable(auth.session.accessToken, auth.userId)
    : globalV2ClinicalRepository.deleteUserData(auth.userId);
  return Response.json(
    {
      status: 'deleted',
      result,
    },
    { status: 200, headers: { 'Cache-Control': 'no-store' } },
  );
}
