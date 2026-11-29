import { randomUUID } from 'node:crypto';

export type V2ApiErrorCode =
  | 'durable_supabase_not_configured'
  | 'missing_token'
  | 'guest_or_demo_not_authenticated'
  | 'legacy_token_rejected'
  | 'invalid_or_expired_token'
  | 'provider_unavailable'
  | 'cross_user_write_denied'
  | 'cross_user_access_denied'
  | 'idempotency_payload_mismatch'
  | 'revision_conflict'
  | 'guest_ownership_proof_required'
  | 'durable_import_failed_source_preserved';

export interface V2ApiResponseMeta {
  correlationId: string;
}

const SAFE_CORRELATION_ID_RE = /^[A-Za-z0-9._-]{8,64}$/;

/**
 * Extracts a safe caller-supplied `x-correlation-id` or generates a fresh UUIDv4.
 */
export function getOrCreateCorrelationId(request: Request): string {
  const incoming = request.headers.get('x-correlation-id')?.trim() ?? '';
  if (SAFE_CORRELATION_ID_RE.test(incoming)) {
    return incoming;
  }
  return randomUUID();
}

/**
 * Emits a privacy-safe JSON log record (zero PHI, emails, notes, or bearer tokens).
 */
export function logV2ApiEvent(event: {
  correlationId: string;
  route: string;
  method: string;
  status: number;
  durationMs: number;
  outcome: string;
}): void {
  const record = {
    ts: new Date().toISOString(),
    service: 'haven-web-nextjs',
    correlation_id: event.correlationId,
    route: event.route,
    method: event.method,
    status: event.status,
    duration_ms: Math.round(event.durationMs * 100) / 100,
    outcome: event.outcome,
  };
  console.info(JSON.stringify(record));
}
