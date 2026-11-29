import {
  globalV2ClinicalRepository,
} from '../../../../clinical/v2-data-sync-and-grants.ts';
import {
  authenticateV2Request,
  listPlanItemsDurable,
  upsertPlanItemDurable,
} from '../../../../lib/v2-supabase-repository.ts';

/**
 * V2 Plan Items CRUD API (`/api/v2/plan-items`) — `DATA-01`, `DATA-02`, `AUTH-07`
 */
export async function GET(request: Request) {
  const auth = await authenticateV2Request(request);
  if (!auth.ok) {
    return auth.response;
  }

  const planItems = auth.useDurable
    ? await listPlanItemsDurable(auth.session.accessToken, auth.userId)
    : globalV2ClinicalRepository.getPlanItems(auth.userId);

  return Response.json(
    {
      status: 'ok',
      userId: auth.userId,
      planItems,
    },
    { status: 200, headers: { 'Cache-Control': 'no-store' } },
  );
}

export async function POST(request: Request) {
  const auth = await authenticateV2Request(request);
  if (!auth.ok) {
    return auth.response;
  }

  const body = (await request.json()) as {
    id?: string;
    userId?: string;
    idempotencyKey?: string;
    practiceId?: string;
    schedule?: string;
    status?: 'planned' | 'completed' | 'skipped' | 'paused';
    expectedRevision?: number;
  };

  if (body.userId && body.userId !== auth.userId) {
    return Response.json(
      { status: 'forbidden', errorCode: 'cross_user_write_denied' },
      { status: 403, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  if (!body.idempotencyKey || !body.practiceId) {
    return Response.json(
      { status: 'unprocessable', errorCode: 'missing_required_fields' },
      { status: 422, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  const input = {
    id: body.id || `plan_${Date.now()}`,
    userId: auth.userId,
    idempotencyKey: body.idempotencyKey,
    practiceId: body.practiceId,
    schedule: body.schedule || 'daily',
    status: body.status || ('planned' as const),
    expectedRevision: body.expectedRevision,
  };

  const res = auth.useDurable
    ? await upsertPlanItemDurable(auth.session.accessToken, input)
    : globalV2ClinicalRepository.upsertPlanItem(input);

  return Response.json(res, {
    status: res.httpStatus,
    headers: { 'Cache-Control': 'no-store' },
  });
}
