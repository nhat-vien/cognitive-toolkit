import {
  hasGuestOwnershipToken,
  previewGuestLocalDataForUpgrade,
  upgradeGuestToAccountWithConsent,
  verifyGuestOwnershipToken,
  wipeGuestLocalData,
} from '../../../../clinical/auth-account.ts';
import {
  authenticateV2Request,
  recordGuestImportDurable,
} from '../../../../lib/v2-supabase-repository.ts';

/**
 * V2 Guest-to-Account Import API (`GET/POST /api/v2/import`) — `DATA_ARCHITECTURE.md`, `AUTH-04`, `SEC-006`
 * - GET previews local guest categories before import (enforcing ownership proof when issued).
 * - POST imports only explicitly consented categories with idempotency protection and never wipes source data until durable write succeeds.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const guestUserId = searchParams.get('guestUserId') || '';
  const ownershipHeader = request.headers.get('x-guest-ownership-token');

  if (hasGuestOwnershipToken(guestUserId) && !verifyGuestOwnershipToken(guestUserId, ownershipHeader)) {
    return Response.json(
      { status: 'forbidden', errorCode: 'guest_ownership_proof_required' },
      { status: 403, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  const preview = previewGuestLocalDataForUpgrade(guestUserId);

  return Response.json(
    {
      status: 'ok',
      preview,
    },
    { status: 200, headers: { 'Cache-Control': 'no-store' } },
  );
}

export async function POST(request: Request) {
  const auth = await authenticateV2Request(request);
  if (!auth.ok) {
    return auth.response;
  }

  const authHeader = request.headers.get('authorization') || '';
  const body = (await request.json()) as {
    guestUserId?: string;
    guestOwnershipToken?: string;
    explicitConsentGranted?: boolean;
    consentedCategories?: Array<'journals' | 'sessions' | 'plan_items' | 'safety_plan'>;
    idempotencyKey?: string;
    wipeGuestLocalAfterImport?: boolean;
  };

  const idempotencyKey = (body.idempotencyKey ?? '').trim();
  const guestUserId = (body.guestUserId ?? '').trim();
  if (!idempotencyKey || !guestUserId) {
    return Response.json(
      {
        status: 'unprocessable',
        errorCode: 'missing_guest_id_or_idempotency_key',
      },
      { status: 422, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  const ownershipToken = body.guestOwnershipToken ?? request.headers.get('x-guest-ownership-token');
  const result = upgradeGuestToAccountWithConsent({
    guestUserId,
    targetAccountSessionToken: authHeader,
    verifiedTargetUserId: auth.userId,
    guestOwnershipToken: ownershipToken,
    requireOwnershipProof: process.env.NODE_ENV === 'production',
    explicitConsentGranted: body.explicitConsentGranted === true,
    consentedCategories: body.consentedCategories ?? [],
    idempotencyKey,
    wipeGuestLocalAfterImport: auth.useDurable ? false : body.wipeGuestLocalAfterImport,
    skipInMemoryIdempotencyWrite: auth.useDurable,
  });

  if (!result.ok) {
    return Response.json(result, {
      status: result.status === 'forbidden' ? 403 : 401,
      headers: { 'Cache-Control': 'no-store' },
    });
  }

  if (auth.useDurable && result.status === 'imported') {
    try {
      const durableRes = await recordGuestImportDurable(auth.session.accessToken, auth.userId, {
        guestUserId,
        consentedCategories: result.importedCategories,
        idempotencyKey,
        importedItemsCount: result.importedItemsCount,
      });
      if (durableRes.httpStatus === 409) {
        return Response.json(
          {
            ...result,
            ok: false,
            status: 'conflict',
            conflictCode: durableRes.conflictCode,
            guestLocalWiped: false,
          },
          { status: 409, headers: { 'Cache-Control': 'no-store' } },
        );
      }
      if (body.wipeGuestLocalAfterImport) {
        result.guestLocalWiped = wipeGuestLocalData(guestUserId);
      }
    } catch {
      return Response.json(
        {
          ok: false,
          status: 'service_unavailable',
          errorCode: 'durable_import_failed_source_preserved',
          guestLocalWiped: false,
        },
        { status: 503, headers: { 'Cache-Control': 'no-store' } },
      );
    }
  }

  return Response.json(result, {
    status: 200,
    headers: { 'Cache-Control': 'no-store' },
  });
}
