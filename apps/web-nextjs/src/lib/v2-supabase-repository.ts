import { createHash, randomUUID } from 'node:crypto';
import type { UserAccountSession } from '../clinical/auth-account.ts';
import { verifyServerSessionTokenAsync } from '../clinical/auth-account.ts';
import { getSupabaseConfig } from './supabase-edge.ts';
import { getOrCreateCorrelationId, logV2ApiEvent } from './v2-api-contracts.ts';
import type {
  SafetyPlanUpsertResult,
  V2CheckInRecord,
  V2ConsentEventRecord,
  V2PlanItemRecord,
  V2SharingGrantRecord,
  V2SharingScopeField,
  V2UserPrivacyDeleteResult,
  V2UserPrivacyExportBundle,
  V2VersionedSafetyPlanRecord,
} from '../clinical/v2-data-sync-and-grants.ts';
import type { UnifiedPracticeSessionRecord } from '../clinical/unified-practice-library.ts';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function ensureUuid(candidate?: string): string {
  if (candidate && UUID_REGEX.test(candidate.trim())) {
    return candidate.trim();
  }
  return randomUUID();
}

function stableSortValue(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map((item) => stableSortValue(item));
  }
  if (value && typeof value === 'object') {
    const obj = value as Record<string, unknown>;
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(obj).sort()) {
      sorted[key] = stableSortValue(obj[key]);
    }
    return sorted;
  }
  return value;
}

/**
 * Computes a deterministic SHA-256 hex digest over sorted canonical JSON for idempotency checks.
 */
export function computeDurableFingerprint(payload: unknown): string {
  const canonical = JSON.stringify(stableSortValue(payload));
  return createHash('sha256').update(canonical).digest('hex');
}

/**
 * Returns true when durable Supabase PostgREST persistence should be used for this verified session.
 */
export function shouldUseDurableSupabaseRepo(session: UserAccountSession | null | undefined): boolean {
  const cfg = getSupabaseConfig();
  return Boolean(
    cfg.supabaseUrl &&
      cfg.supabaseAnonKey &&
      session &&
      session.provider === 'supabase-auth' &&
      session.accessToken,
  );
}

/**
 * Fails closed in production if Supabase configuration is absent so volatile in-memory storage is never silently used.
 */
export function isProductionWithoutDurableSupabase(): boolean {
  if (process.env.NODE_ENV !== 'production') {
    return false;
  }
  const cfg = getSupabaseConfig();
  return !cfg.supabaseUrl || !cfg.supabaseAnonKey;
}

/**
 * Authenticates a `/api/v2/*` request asynchronously and fails closed in production without Supabase config.
 */
export async function authenticateV2Request(request: Request): Promise<
  | {
      ok: true;
      userId: string;
      session: UserAccountSession;
      useDurable: boolean;
      correlationId: string;
    }
  | {
      ok: false;
      correlationId: string;
      response: Response;
    }
> {
  const startedAt = Date.now();
  const correlationId = getOrCreateCorrelationId(request);
  const routePath = (() => {
    try {
      return new URL(request.url).pathname;
    } catch {
      return '/api/v2';
    }
  })();

  if (isProductionWithoutDurableSupabase()) {
    logV2ApiEvent({
      correlationId,
      route: routePath,
      method: request.method,
      status: 503,
      durationMs: Date.now() - startedAt,
      outcome: 'durable_supabase_not_configured',
    });
    return {
      ok: false,
      correlationId,
      response: Response.json(
        { status: 'service_unavailable', errorCode: 'durable_supabase_not_configured', correlationId },
        { status: 503, headers: { 'Cache-Control': 'no-store', 'X-Correlation-ID': correlationId } },
      ),
    };
  }

  const authHeader = request.headers.get('authorization') || undefined;
  const verified = await verifyServerSessionTokenAsync(authHeader);

  if (!verified.valid || !verified.userId || !verified.session) {
    const status = verified.providerUnavailable
      ? 503
      : verified.errorCode === 'guest_or_demo_not_authenticated'
        ? 403
        : 401;
    logV2ApiEvent({
      correlationId,
      route: routePath,
      method: request.method,
      status,
      durationMs: Date.now() - startedAt,
      outcome: verified.errorCode ?? 'unauthorized',
    });
    return {
      ok: false,
      correlationId,
      response: Response.json(
        {
          status: verified.providerUnavailable ? 'service_unavailable' : 'unauthorized',
          errorCode: verified.errorCode,
          correlationId,
        },
        { status, headers: { 'Cache-Control': 'no-store', 'X-Correlation-ID': correlationId } },
      ),
    };
  }

  return {
    ok: true,
    userId: verified.userId,
    session: verified.session,
    useDurable: shouldUseDurableSupabaseRepo(verified.session),
    correlationId,
  };
}

interface PostgrestConfig {
  baseUrl: string;
  anonKey: string;
  accessToken: string;
}

function getPostgrestConfig(accessToken: string): PostgrestConfig {
  const cfg = getSupabaseConfig();
  return {
    baseUrl: cfg.supabaseUrl.replace(/\/+$/, ''),
    anonKey: cfg.supabaseAnonKey,
    accessToken,
  };
}

interface PostgrestResult<T> {
  ok: boolean;
  status: number;
  data: T | null;
  errorText: string;
}

async function postgrestFetch<T>(
  cfg: PostgrestConfig,
  pathWithQuery: string,
  init: {
    method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
    body?: unknown;
    prefer?: string;
  } = {},
): Promise<PostgrestResult<T>> {
  const headers: Record<string, string> = {
    apikey: cfg.anonKey,
    Authorization: `Bearer ${cfg.accessToken}`,
  };
  if (init.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (init.prefer) {
    headers['Prefer'] = init.prefer;
  }

  const res = await fetch(`${cfg.baseUrl}/rest/v1/${pathWithQuery}`, {
    method: init.method ?? 'GET',
    headers,
    body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
  });

  const text = await res.text();
  if (!res.ok) {
    return { ok: false, status: res.status, data: null, errorText: text };
  }
  if (!text) {
    return { ok: true, status: res.status, data: null, errorText: '' };
  }
  try {
    return { ok: true, status: res.status, data: JSON.parse(text) as T, errorText: '' };
  } catch {
    return { ok: true, status: res.status, data: null, errorText: '' };
  }
}

interface IdempotencyRow {
  user_id: string;
  operation: string;
  idempotency_key: string;
  request_fingerprint: string;
  status_code: number;
  response_json: Record<string, unknown>;
}

async function lookupIdempotencyRecord(
  cfg: PostgrestConfig,
  userId: string,
  operation: string,
  idempotencyKey: string,
): Promise<IdempotencyRow | null> {
  const query =
    `idempotency_records?user_id=eq.${encodeURIComponent(userId)}` +
    `&operation=eq.${encodeURIComponent(operation)}` +
    `&idempotency_key=eq.${encodeURIComponent(idempotencyKey)}` +
    `&select=user_id,operation,idempotency_key,request_fingerprint,status_code,response_json`;
  const res = await postgrestFetch<IdempotencyRow[]>(cfg, query);
  if (!res.ok || !Array.isArray(res.data) || res.data.length === 0) {
    return null;
  }
  return res.data[0] ?? null;
}

async function storeIdempotencyRecord(
  cfg: PostgrestConfig,
  row: IdempotencyRow,
): Promise<{ inserted: boolean; conflictRow: IdempotencyRow | null }> {
  const res = await postgrestFetch<IdempotencyRow[]>(cfg, 'idempotency_records', {
    method: 'POST',
    body: row,
    prefer: 'return=representation',
  });
  if (res.ok) {
    return { inserted: true, conflictRow: null };
  }
  if (res.status === 409) {
    const existing = await lookupIdempotencyRecord(cfg, row.user_id, row.operation, row.idempotency_key);
    return { inserted: false, conflictRow: existing };
  }
  throw new Error(`idempotency_records_write_failed:${res.status}`);
}

interface PlanItemDbRow {
  id: string;
  user_id: string;
  practice_id: string;
  schedule_text: string | null;
  status: string;
  idempotency_key: string | null;
  revision: number;
  updated_at: string;
}

function mapPlanItemRow(row: PlanItemDbRow): V2PlanItemRecord {
  const allowedStatus =
    row.status === 'completed' || row.status === 'skipped' || row.status === 'paused' ? row.status : 'planned';
  return {
    id: row.id,
    userId: row.user_id,
    idempotencyKey: row.idempotency_key ?? '',
    practiceId: row.practice_id,
    schedule: row.schedule_text ?? 'daily',
    status: allowedStatus,
    revision: row.revision,
    updatedAt: row.updated_at,
  };
}

/**
 * Lists caller-owned plan items via PostgREST under RLS.
 */
export async function listPlanItemsDurable(accessToken: string, userId: string): Promise<V2PlanItemRecord[]> {
  const cfg = getPostgrestConfig(accessToken);
  const res = await postgrestFetch<PlanItemDbRow[]>(
    cfg,
    `plan_items?user_id=eq.${encodeURIComponent(userId)}&order=updated_at.desc`,
  );
  if (!res.ok || !Array.isArray(res.data)) {
    throw new Error(`plan_items_select_failed:${res.status}`);
  }
  return res.data.map(mapPlanItemRow);
}

/**
 * Idempotently upserts a caller-owned plan item, detecting payload-mismatched key reuse (409).
 */
export async function upsertPlanItemDurable(
  accessToken: string,
  input: Omit<V2PlanItemRecord, 'updatedAt' | 'revision'> & { expectedRevision?: number; updatedAt?: string },
): Promise<{
  status: 'created' | 'updated' | 'idempotent_replay' | 'conflict';
  httpStatus: 201 | 200 | 409;
  conflictCode?: 'idempotency_payload_mismatch' | 'revision_conflict';
  record: V2PlanItemRecord;
}> {
  const cfg = getPostgrestConfig(accessToken);
  const operation = 'plan_item';
  const fingerprint = computeDurableFingerprint({
    id: input.id,
    practiceId: input.practiceId,
    schedule: input.schedule,
    status: input.status,
    expectedRevision: input.expectedRevision ?? null,
  });

  const existingIdem = await lookupIdempotencyRecord(cfg, input.userId, operation, input.idempotencyKey);
  if (existingIdem) {
    if (existingIdem.request_fingerprint !== fingerprint) {
      return {
        status: 'conflict',
        httpStatus: 409,
        conflictCode: 'idempotency_payload_mismatch',
        record: (existingIdem.response_json as { record?: V2PlanItemRecord }).record ?? {
          id: input.id,
          userId: input.userId,
          idempotencyKey: input.idempotencyKey,
          practiceId: input.practiceId,
          schedule: input.schedule,
          status: input.status,
          revision: 1,
          updatedAt: new Date().toISOString(),
        },
      };
    }
    return {
      status: 'idempotent_replay',
      httpStatus: 200,
      record: (existingIdem.response_json as { record: V2PlanItemRecord }).record,
    };
  }

  const nowIso = input.updatedAt ?? new Date().toISOString();
  const rowUuid = ensureUuid(input.id);

  // Check if a plan item with this UUID already exists for revision bump
  const existingRows = await postgrestFetch<PlanItemDbRow[]>(
    cfg,
    `plan_items?id=eq.${encodeURIComponent(rowUuid)}&user_id=eq.${encodeURIComponent(input.userId)}`,
  );
  const current = existingRows.ok && Array.isArray(existingRows.data) ? existingRows.data[0] : undefined;

  if (current && input.expectedRevision !== undefined && input.expectedRevision !== current.revision) {
    return {
      status: 'conflict',
      httpStatus: 409,
      conflictCode: 'revision_conflict',
      record: mapPlanItemRow(current),
    };
  }

  let savedRow: PlanItemDbRow | null = null;
  let status: 'created' | 'updated' = current ? 'updated' : 'created';

  if (current) {
    const patched = await postgrestFetch<PlanItemDbRow[]>(
      cfg,
      `plan_items?id=eq.${encodeURIComponent(rowUuid)}&user_id=eq.${encodeURIComponent(input.userId)}`,
      {
        method: 'PATCH',
        body: {
          practice_id: input.practiceId,
          schedule_text: input.schedule,
          status: input.status,
          idempotency_key: input.idempotencyKey,
          revision: current.revision + 1,
          updated_at: nowIso,
        },
        prefer: 'return=representation',
      },
    );
    if (!patched.ok || !patched.data?.[0]) {
      throw new Error(`plan_items_update_failed:${patched.status}`);
    }
    savedRow = patched.data[0];
  } else {
    const inserted = await postgrestFetch<PlanItemDbRow[]>(cfg, 'plan_items', {
      method: 'POST',
      body: {
        id: rowUuid,
        user_id: input.userId,
        practice_id: input.practiceId,
        schedule_text: input.schedule,
        status: input.status,
        idempotency_key: input.idempotencyKey,
        revision: 1,
        updated_at: nowIso,
      },
      prefer: 'return=representation',
    });
    if (!inserted.ok || !inserted.data?.[0]) {
      throw new Error(`plan_items_insert_failed:${inserted.status}`);
    }
    savedRow = inserted.data[0];
  }

  const record = mapPlanItemRow(savedRow);
  const httpStatus: 201 | 200 = status === 'created' ? 201 : 200;
  const responsePayload = { status, httpStatus, record };
  await storeIdempotencyRecord(cfg, {
    user_id: input.userId,
    operation,
    idempotency_key: input.idempotencyKey,
    request_fingerprint: fingerprint,
    status_code: httpStatus,
    response_json: responsePayload,
  });

  return responsePayload;
}

interface CheckInDbRow {
  id: string;
  user_id: string;
  answers_json: { note?: string } | null;
  mood_polarity: number | null;
  energy_level: number | null;
  distress_intensity: number | null;
  sleep_hours: number | null;
  idempotency_key: string | null;
  created_at: string;
}

function mapCheckInRow(row: CheckInDbRow): V2CheckInRecord {
  return {
    id: row.id,
    userId: row.user_id,
    idempotencyKey: row.idempotency_key ?? '',
    moodPolarity: row.mood_polarity ?? undefined,
    energyLevel: row.energy_level ?? undefined,
    distressIntensity: row.distress_intensity ?? undefined,
    sleepHours: row.sleep_hours !== null && row.sleep_hours !== undefined ? Number(row.sleep_hours) : undefined,
    note: row.answers_json?.note,
    provenance: 'user_self_report',
    createdAt: row.created_at,
  };
}

/**
 * Idempotently stores a daily check-in in `checkins`, guarding against payload-mismatched replay (409).
 */
export async function saveCheckInDurable(
  accessToken: string,
  input: Omit<V2CheckInRecord, 'createdAt' | 'provenance'> & { createdAt?: string },
): Promise<{
  status: 'created' | 'idempotent_replay' | 'conflict';
  httpStatus: 201 | 200 | 409;
  conflictCode?: 'idempotency_payload_mismatch';
  record: V2CheckInRecord;
}> {
  const cfg = getPostgrestConfig(accessToken);
  const operation = 'checkin';
  const fingerprint = computeDurableFingerprint({
    moodPolarity: input.moodPolarity ?? null,
    energyLevel: input.energyLevel ?? null,
    distressIntensity: input.distressIntensity ?? null,
    sleepHours: input.sleepHours ?? null,
    note: input.note ?? null,
  });

  const existingIdem = await lookupIdempotencyRecord(cfg, input.userId, operation, input.idempotencyKey);
  if (existingIdem) {
    if (existingIdem.request_fingerprint !== fingerprint) {
      return {
        status: 'conflict',
        httpStatus: 409,
        conflictCode: 'idempotency_payload_mismatch',
        record: (existingIdem.response_json as { record: V2CheckInRecord }).record,
      };
    }
    return {
      status: 'idempotent_replay',
      httpStatus: 200,
      record: (existingIdem.response_json as { record: V2CheckInRecord }).record,
    };
  }

  const nowIso = input.createdAt ?? new Date().toISOString();
  const inserted = await postgrestFetch<CheckInDbRow[]>(cfg, 'checkins', {
    method: 'POST',
    body: {
      id: ensureUuid(input.id),
      user_id: input.userId,
      answers_json: input.note ? { note: input.note } : null,
      mood_polarity: input.moodPolarity ?? null,
      energy_level: input.energyLevel ?? null,
      distress_intensity: input.distressIntensity ?? null,
      sleep_hours: input.sleepHours ?? null,
      idempotency_key: input.idempotencyKey,
      created_at: nowIso,
    },
    prefer: 'return=representation',
  });

  if (!inserted.ok || !inserted.data?.[0]) {
    throw new Error(`checkins_insert_failed:${inserted.status}`);
  }

  const record = mapCheckInRow(inserted.data[0]);
  const responsePayload = { status: 'created' as const, httpStatus: 201 as const, record };
  await storeIdempotencyRecord(cfg, {
    user_id: input.userId,
    operation,
    idempotency_key: input.idempotencyKey,
    request_fingerprint: fingerprint,
    status_code: 201,
    response_json: responsePayload,
  });

  return responsePayload;
}

interface SafetyPlanDbRow {
  plan_id: string;
  user_id: string;
  revision: number;
  sections_json: {
    section1WarningSigns?: string[];
    section2InternalCoping?: string[];
    section3SocialDistractions?: string[];
    section4TrustedContacts?: Array<{ name: string; phone: string; relationship: string }>;
    section5ProfessionalContacts?: Array<{ name: string; phone: string }>;
    section6EnvironmentSafety?: string[];
  };
  explicit_contact_storage_consent: boolean;
  idempotency_key: string;
  updated_at: string;
}

function mapSafetyPlanRow(row: SafetyPlanDbRow): V2VersionedSafetyPlanRecord {
  return {
    id: row.plan_id,
    userId: row.user_id,
    revision: row.revision,
    idempotencyKey: row.idempotency_key,
    section1WarningSigns: row.sections_json.section1WarningSigns ?? [],
    section2InternalCoping: row.sections_json.section2InternalCoping ?? [],
    section3SocialDistractions: row.sections_json.section3SocialDistractions ?? [],
    section4TrustedContacts: row.sections_json.section4TrustedContacts ?? [],
    section5ProfessionalContacts: row.sections_json.section5ProfessionalContacts ?? [],
    section6EnvironmentSafety: row.sections_json.section6EnvironmentSafety ?? [],
    explicitContactStorageConsent: row.explicit_contact_storage_consent,
    updatedAt: row.updated_at,
  };
}

/**
 * Upserts a caller's versioned Safety Plan in `safety_plans_v2` with optimistic concurrency & SAFE-06 consent gate.
 */
export async function upsertSafetyPlanDurable(
  accessToken: string,
  input: {
    id: string;
    userId: string;
    idempotencyKey: string;
    expectedRevision: number;
    section1WarningSigns: string[];
    section2InternalCoping: string[];
    section3SocialDistractions: string[];
    section4TrustedContacts: Array<{ name: string; phone: string; relationship: string }>;
    section5ProfessionalContacts: Array<{ name: string; phone: string }>;
    section6EnvironmentSafety: string[];
    explicitContactStorageConsent: boolean;
    updatedAt?: string;
  },
): Promise<SafetyPlanUpsertResult> {
  const cfg = getPostgrestConfig(accessToken);
  const operation = 'safety_plan';
  const fingerprint = computeDurableFingerprint({
    id: input.id,
    expectedRevision: input.expectedRevision,
    section1WarningSigns: input.section1WarningSigns,
    explicitContactStorageConsent: input.explicitContactStorageConsent,
  });

  const existingIdem = await lookupIdempotencyRecord(cfg, input.userId, operation, input.idempotencyKey);
  if (existingIdem) {
    if (existingIdem.request_fingerprint !== fingerprint) {
      return {
        status: 'conflict_detected',
        httpStatus: 409,
        record: (existingIdem.response_json as { record?: V2VersionedSafetyPlanRecord }).record,
        errors: ['idempotency_payload_mismatch: Idempotency key reused with a different Safety Plan payload.'],
      };
    }
    return {
      status: 'idempotent_replay',
      httpStatus: 200,
      record: (existingIdem.response_json as { record: V2VersionedSafetyPlanRecord }).record,
      errors: [],
    };
  }

  const hasPersonalContacts = input.section4TrustedContacts.some(
    (c) => c.name.trim().length > 0 || c.phone.trim().length > 0,
  );
  if (hasPersonalContacts && input.explicitContactStorageConsent !== true) {
    return {
      status: 'validation_error',
      httpStatus: 422,
      errors: [
        'SAFE-06 Violation: Storing trusted contact names or phone numbers in Safety Plan requires explicitContactStorageConsent === true.',
      ],
    };
  }

  const latestRows = await postgrestFetch<SafetyPlanDbRow[]>(
    cfg,
    `safety_plans_v2?user_id=eq.${encodeURIComponent(input.userId)}&order=revision.desc&limit=1`,
  );
  const current = latestRows.ok && Array.isArray(latestRows.data) ? latestRows.data[0] : undefined;
  const currentRevision = current ? current.revision : 0;

  if (current && input.expectedRevision !== currentRevision) {
    const currentRecord = mapSafetyPlanRow(current);
    return {
      status: 'conflict_detected',
      httpStatus: 409,
      conflict: {
        messageVi:
          'Phát hiện xung đột phiên bản Kế hoạch An toàn (Revision Conflict): Kế hoạch đã được cập nhật từ thiết bị khác. Hệ thống không tự động ghi đè để bảo vệ dữ liệu an toàn của bạn.',
        messageEn:
          'Safety Plan revision conflict detected: The safety plan was modified on another session/device. Silent overwrite is blocked.',
        serverRecord: currentRecord,
        clientSubmittedContent: input,
        expectedRevision: input.expectedRevision,
        actualServerRevision: currentRevision,
      },
      errors: [`Revision conflict: expected revision ${input.expectedRevision}, but server is at revision ${currentRevision}.`],
    };
  }

  const nowIso = input.updatedAt ?? new Date().toISOString();
  const nextRevision = currentRevision + 1;
  const inserted = await postgrestFetch<SafetyPlanDbRow[]>(cfg, 'safety_plans_v2', {
    method: 'POST',
    body: {
      plan_id: ensureUuid(current ? undefined : input.id),
      user_id: input.userId,
      revision: nextRevision,
      sections_json: {
        section1WarningSigns: [...input.section1WarningSigns],
        section2InternalCoping: [...input.section2InternalCoping],
        section3SocialDistractions: [...input.section3SocialDistractions],
        section4TrustedContacts: input.section4TrustedContacts.map((c) => ({ ...c })),
        section5ProfessionalContacts: input.section5ProfessionalContacts.map((c) => ({ ...c })),
        section6EnvironmentSafety: [...input.section6EnvironmentSafety],
      },
      explicit_contact_storage_consent: input.explicitContactStorageConsent,
      idempotency_key: input.idempotencyKey,
      updated_at: nowIso,
    },
    prefer: 'return=representation',
  });

  if (inserted.status === 409) {
    const latestAfter = await postgrestFetch<SafetyPlanDbRow[]>(
      cfg,
      `safety_plans_v2?user_id=eq.${encodeURIComponent(input.userId)}&order=revision.desc&limit=1`,
    );
    const serverRow = latestAfter.data?.[0];
    if (serverRow) {
      const serverRecord = mapSafetyPlanRow(serverRow);
      return {
        status: 'conflict_detected',
        httpStatus: 409,
        conflict: {
          messageVi:
            'Phát hiện xung đột phiên bản Kế hoạch An toàn (Revision Conflict): Kế hoạch đã được cập nhật từ thiết bị khác.',
          messageEn: 'Safety Plan revision conflict detected via database unique revision constraint.',
          serverRecord,
          clientSubmittedContent: input,
          expectedRevision: input.expectedRevision,
          actualServerRevision: serverRow.revision,
        },
        errors: [`Revision conflict at revision ${serverRow.revision}.`],
      };
    }
  }

  if (!inserted.ok || !inserted.data?.[0]) {
    throw new Error(`safety_plans_v2_insert_failed:${inserted.status}`);
  }

  const record = mapSafetyPlanRow(inserted.data[0]);
  if (input.explicitContactStorageConsent) {
    await postgrestFetch(cfg, 'consent_events', {
      method: 'POST',
      body: {
        user_id: input.userId,
        purpose: 'safety_plan_contact_storage',
        policy_version: '2.0.0',
        action: 'granted',
        metadata_json: { revision: record.revision },
        created_at: nowIso,
      },
    });
  }

  const httpStatus: 201 | 200 = currentRevision === 0 ? 201 : 200;
  const responsePayload: SafetyPlanUpsertResult = {
    status: 'saved',
    httpStatus,
    record,
    errors: [],
  };

  await storeIdempotencyRecord(cfg, {
    user_id: input.userId,
    operation,
    idempotency_key: input.idempotencyKey,
    request_fingerprint: fingerprint,
    status_code: httpStatus,
    response_json: responsePayload as unknown as Record<string, unknown>,
  });

  return responsePayload;
}

interface PracticeSessionDbRow {
  session_id: string;
  user_id: string;
  item_id: string;
  item_version: number;
  status: 'preview' | 'in_progress' | 'paused' | 'completed' | 'stopped';
  checkpoints_json: UnifiedPracticeSessionRecord | unknown[];
  idempotency_key: string;
  started_at: string;
  updated_at: string;
}

function toDbSessionStatus(status: UnifiedPracticeSessionRecord['status']): PracticeSessionDbRow['status'] {
  return status === 'previewing' ? 'preview' : status;
}

function mapPracticeSessionRow(row: PracticeSessionDbRow): UnifiedPracticeSessionRecord {
  if (row.checkpoints_json && !Array.isArray(row.checkpoints_json) && typeof row.checkpoints_json === 'object') {
    const snap = row.checkpoints_json as UnifiedPracticeSessionRecord;
    return {
      ...snap,
      sessionId: row.session_id,
      itemId: row.item_id,
      status: row.status === 'preview' ? 'previewing' : row.status,
      updatedAt: row.updated_at,
    };
  }
  return {
    sessionId: row.session_id,
    itemId: row.item_id,
    itemVersion: row.item_version,
    itemTitleSnapshot: row.item_id,
    stepsSnapshot: [],
    status: row.status === 'preview' ? 'previewing' : row.status,
    currentStepIndex: 0,
    currentStepId: 'step-1',
    checkpoints: Array.isArray(row.checkpoints_json) ? (row.checkpoints_json as UnifiedPracticeSessionRecord['checkpoints']) : [],
    startedAt: row.started_at,
    updatedAt: row.updated_at,
    completedAt: null,
    stoppedAt: null,
    analyticsEvents: [],
  };
}

/**
 * Lists caller's durable sessions, check-ins, and latest safety plan from Supabase PostgREST under RLS.
 */
export async function listSessionsAndStateDurable(
  accessToken: string,
  userId: string,
): Promise<{
  sessions: UnifiedPracticeSessionRecord[];
  checkins: V2CheckInRecord[];
  safetyPlan: V2VersionedSafetyPlanRecord | null;
}> {
  const cfg = getPostgrestConfig(accessToken);
  const [sessionsRes, checkinsRes, safetyRes] = await Promise.all([
    postgrestFetch<PracticeSessionDbRow[]>(
      cfg,
      `practice_sessions_v2?user_id=eq.${encodeURIComponent(userId)}&order=updated_at.desc`,
    ),
    postgrestFetch<CheckInDbRow[]>(
      cfg,
      `checkins?user_id=eq.${encodeURIComponent(userId)}&order=created_at.desc`,
    ),
    postgrestFetch<SafetyPlanDbRow[]>(
      cfg,
      `safety_plans_v2?user_id=eq.${encodeURIComponent(userId)}&order=revision.desc&limit=1`,
    ),
  ]);

  if (!sessionsRes.ok || !checkinsRes.ok || !safetyRes.ok) {
    throw new Error('supabase_state_fetch_failed');
  }

  return {
    sessions: (sessionsRes.data ?? []).map(mapPracticeSessionRow),
    checkins: (checkinsRes.data ?? []).map(mapCheckInRow),
    safetyPlan: safetyRes.data?.[0] ? mapSafetyPlanRow(safetyRes.data[0]) : null,
  };
}

/**
 * Fetches a single caller-owned practice session by `session_id` under RLS.
 */
export async function getPracticeSessionByIdDurable(
  accessToken: string,
  userId: string,
  sessionId: string,
): Promise<UnifiedPracticeSessionRecord | null> {
  const cfg = getPostgrestConfig(accessToken);
  if (!UUID_REGEX.test(sessionId)) {
    return null;
  }
  const res = await postgrestFetch<PracticeSessionDbRow[]>(
    cfg,
    `practice_sessions_v2?session_id=eq.${encodeURIComponent(sessionId)}&user_id=eq.${encodeURIComponent(userId)}`,
  );
  if (!res.ok || !res.data?.[0]) {
    return null;
  }
  return mapPracticeSessionRow(res.data[0]);
}

/**
 * Creates or updates a durable practice session with idempotency protection and payload-fingerprint checks.
 */
export async function savePracticeSessionDurable(
  accessToken: string,
  userId: string,
  session: UnifiedPracticeSessionRecord,
  idempotencyKey: string,
  mode: 'create' | 'patch' = 'create',
): Promise<{
  status: 'created' | 'updated' | 'idempotent_replay' | 'conflict';
  httpStatus: 201 | 200 | 409;
  conflictCode?: 'idempotency_payload_mismatch';
  record: UnifiedPracticeSessionRecord;
}> {
  const cfg = getPostgrestConfig(accessToken);
  const operation = mode === 'patch' ? `practice_session_patch:${session.sessionId}` : 'practice_session_create';
  const fingerprint = computeDurableFingerprint({
    itemId: session.itemId,
    itemVersion: session.itemVersion,
    status: session.status,
    currentStepId: session.currentStepId,
    checkpoints: session.checkpoints,
  });

  const existingIdem = await lookupIdempotencyRecord(cfg, userId, operation, idempotencyKey);
  if (existingIdem) {
    if (existingIdem.request_fingerprint !== fingerprint) {
      return {
        status: 'conflict',
        httpStatus: 409,
        conflictCode: 'idempotency_payload_mismatch',
        record: (existingIdem.response_json as { record: UnifiedPracticeSessionRecord }).record,
      };
    }
    return {
      status: 'idempotent_replay',
      httpStatus: 200,
      record: (existingIdem.response_json as { record: UnifiedPracticeSessionRecord }).record,
    };
  }

  const sessionUuid = ensureUuid(session.sessionId);
  const normalizedRecord: UnifiedPracticeSessionRecord = {
    ...session,
    sessionId: sessionUuid,
  };
  const numericVersion = Math.max(1, Math.floor(Number(session.itemVersion) || 1));

  if (mode === 'patch') {
    const patched = await postgrestFetch<PracticeSessionDbRow[]>(
      cfg,
      `practice_sessions_v2?session_id=eq.${encodeURIComponent(sessionUuid)}&user_id=eq.${encodeURIComponent(userId)}`,
      {
        method: 'PATCH',
        body: {
          status: toDbSessionStatus(normalizedRecord.status),
          checkpoints_json: normalizedRecord,
          idempotency_key: idempotencyKey,
          updated_at: normalizedRecord.updatedAt,
        },
        prefer: 'return=representation',
      },
    );
    if (!patched.ok || !patched.data?.[0]) {
      throw new Error(`practice_sessions_v2_patch_failed:${patched.status}`);
    }
    const stored = mapPracticeSessionRow(patched.data[0]);
    const payload = { status: 'updated' as const, httpStatus: 200 as const, record: stored };
    await storeIdempotencyRecord(cfg, {
      user_id: userId,
      operation,
      idempotency_key: idempotencyKey,
      request_fingerprint: fingerprint,
      status_code: 200,
      response_json: payload,
    });
    return payload;
  }

  const inserted = await postgrestFetch<PracticeSessionDbRow[]>(cfg, 'practice_sessions_v2', {
    method: 'POST',
    body: {
      session_id: sessionUuid,
      user_id: userId,
      item_id: normalizedRecord.itemId,
      item_version: numericVersion,
      status: toDbSessionStatus(normalizedRecord.status),
      checkpoints_json: normalizedRecord,
      idempotency_key: idempotencyKey,
      started_at: normalizedRecord.startedAt ?? normalizedRecord.updatedAt,
      updated_at: normalizedRecord.updatedAt,
    },
    prefer: 'return=representation',
  });

  if (!inserted.ok || !inserted.data?.[0]) {
    throw new Error(`practice_sessions_v2_insert_failed:${inserted.status}`);
  }

  const stored = mapPracticeSessionRow(inserted.data[0]);
  const payload = { status: 'created' as const, httpStatus: 201 as const, record: stored };
  await storeIdempotencyRecord(cfg, {
    user_id: userId,
    operation,
    idempotency_key: idempotencyKey,
    request_fingerprint: fingerprint,
    status_code: 201,
    response_json: payload,
  });
  return payload;
}

interface SharingGrantDbRow {
  grant_id: string;
  owner_id: string;
  grantee_id: string;
  grantee_role: 'caregiver' | 'clinician';
  purpose: string;
  scope_categories: V2SharingScopeField[];
  allow_private_journals: boolean;
  expires_at: string;
  revoked_at: string | null;
  created_at: string;
}

function mapSharingGrantRow(row: SharingGrantDbRow): V2SharingGrantRecord {
  return {
    grantId: row.grant_id,
    ownerUserId: row.owner_id,
    granteeUserId: row.grantee_id,
    granteeRole: row.grantee_role,
    allowedScopes: row.scope_categories ?? [],
    allowPrivateJournalNotes: false,
    createdAt: row.created_at,
    expiresAt: row.expires_at,
    revokedAt: row.revoked_at,
    revision: 1,
  };
}

/**
 * Creates a scoped sharing grant in `sharing_grants` under caller RLS (`SAFE-06`).
 */
export async function createSharingGrantDurable(
  accessToken: string,
  input: {
    grantId?: string;
    ownerUserId: string;
    granteeUserId: string;
    granteeRole: 'caregiver' | 'clinician';
    allowedScopes: V2SharingScopeField[];
    expiresAt: string;
  },
): Promise<{ valid: boolean; errors: string[]; data?: V2SharingGrantRecord }> {
  if (!input.granteeUserId || input.granteeUserId === input.ownerUserId) {
    return { valid: false, errors: ['Valid granteeUserId distinct from owner is required.'] };
  }
  if (!input.allowedScopes || input.allowedScopes.length === 0) {
    return { valid: false, errors: ['At least one explicit sharing scope is required.'] };
  }
  const cfg = getPostgrestConfig(accessToken);
  const res = await postgrestFetch<SharingGrantDbRow[]>(cfg, 'sharing_grants', {
    method: 'POST',
    body: {
      grant_id: ensureUuid(input.grantId),
      owner_id: input.ownerUserId,
      grantee_id: input.granteeUserId,
      grantee_role: input.granteeRole,
      purpose: 'care_coordination',
      scope_categories: input.allowedScopes,
      allow_private_journals: false,
      allow_edit_records: false,
      expires_at: input.expiresAt,
    },
    prefer: 'return=representation',
  });
  if (!res.ok || !res.data?.[0]) {
    return { valid: false, errors: [`sharing_grants_insert_failed:${res.status}`] };
  }
  return { valid: true, errors: [], data: mapSharingGrantRow(res.data[0]) };
}

/**
 * Revokes an owner's sharing grant immediately in PostgreSQL (`revoked_at = now`).
 */
export async function revokeSharingGrantDurable(
  accessToken: string,
  input: { grantId: string; actorUserId: string },
): Promise<{ valid: boolean; httpStatus: 200 | 403 | 404; errors: string[]; data?: V2SharingGrantRecord }> {
  if (!UUID_REGEX.test(input.grantId)) {
    return { valid: false, httpStatus: 404, errors: ['Sharing grant not found.'] };
  }
  const cfg = getPostgrestConfig(accessToken);
  const nowIso = new Date().toISOString();
  const res = await postgrestFetch<SharingGrantDbRow[]>(
    cfg,
    `sharing_grants?grant_id=eq.${encodeURIComponent(input.grantId)}&owner_id=eq.${encodeURIComponent(input.actorUserId)}`,
    {
      method: 'PATCH',
      body: { revoked_at: nowIso },
      prefer: 'return=representation',
    },
  );
  if (!res.ok || !res.data?.[0]) {
    return { valid: false, httpStatus: 404, errors: ['Sharing grant not found or forbidden.'] };
  }
  return { valid: true, httpStatus: 200, errors: [], data: mapSharingGrantRow(res.data[0]) };
}

/**
 * Checks a caller's active sharing grant server-side under RLS and enforces scope & private journal denial.
 */
export async function readSharedPatientDataWithGrantDurable(
  accessToken: string,
  input: {
    grantId: string;
    granteeUserId: string;
    requestedScope: V2SharingScopeField | 'private_journal_notes';
  },
): Promise<{ allowed: boolean; httpStatus: 200 | 403 | 404 | 410; reasonCode: string; data?: unknown }> {
  if (input.requestedScope === 'private_journal_notes') {
    return { allowed: false, httpStatus: 403, reasonCode: 'PRIVATE_JOURNAL_ALWAYS_DENIED' };
  }
  if (!UUID_REGEX.test(input.grantId)) {
    return { allowed: false, httpStatus: 404, reasonCode: 'grant_not_found' };
  }
  const cfg = getPostgrestConfig(accessToken);
  const res = await postgrestFetch<SharingGrantDbRow[]>(
    cfg,
    `sharing_grants?grant_id=eq.${encodeURIComponent(input.grantId)}`,
  );
  if (!res.ok || !res.data?.[0]) {
    return { allowed: false, httpStatus: 404, reasonCode: 'grant_not_found' };
  }
  const grant = res.data[0];
  if (grant.grantee_id !== input.granteeUserId && grant.owner_id !== input.granteeUserId) {
    return { allowed: false, httpStatus: 403, reasonCode: 'forbidden_grantee_mismatch' };
  }
  if (grant.revoked_at) {
    return { allowed: false, httpStatus: 410, reasonCode: 'grant_revoked' };
  }
  if (new Date(grant.expires_at).getTime() <= Date.now()) {
    return { allowed: false, httpStatus: 410, reasonCode: 'grant_expired' };
  }
  if (!grant.scope_categories.includes(input.requestedScope)) {
    return { allowed: false, httpStatus: 403, reasonCode: 'scope_not_granted' };
  }
  return {
    allowed: true,
    httpStatus: 200,
    reasonCode: 'grant_verified',
    data: { scope: input.requestedScope, ownerUserId: grant.owner_id, grant: mapSharingGrantRow(grant) },
  };
}

/**
 * Exports caller-owned records from PostgreSQL under RLS (`DATA-04`).
 */
export async function exportUserDataDurable(
  accessToken: string,
  userId: string,
): Promise<V2UserPrivacyExportBundle> {
  const cfg = getPostgrestConfig(accessToken);
  const [state, planItems, grantsRes, consentRes] = await Promise.all([
    listSessionsAndStateDurable(accessToken, userId),
    listPlanItemsDurable(accessToken, userId),
    postgrestFetch<SharingGrantDbRow[]>(cfg, `sharing_grants?owner_id=eq.${encodeURIComponent(userId)}`),
    postgrestFetch<Array<{ consent_id: string; user_id: string; purpose: V2ConsentEventRecord['purpose']; policy_version: string; action: V2ConsentEventRecord['action']; created_at: string }>>(
      cfg,
      `consent_events?user_id=eq.${encodeURIComponent(userId)}&order=created_at.desc`,
    ),
  ]);

  return {
    exportVersion: '2.0.0',
    exportedAt: new Date().toISOString(),
    userId,
    nonDiagnosticNoticeVi:
      'Dữ liệu xuất ra thuộc quyền sở hữu tự ghi nhận của người dùng (self-report), không phải chẩn đoán y khoa.',
    checkins: state.checkins,
    planItems,
    safetyPlan: state.safetyPlan,
    sessions: state.sessions,
    sharingGrants: (grantsRes.data ?? []).map(mapSharingGrantRow),
    consentEvents: (consentRes.data ?? []).map((c) => ({
      eventId: c.consent_id,
      userId: c.user_id,
      purpose: c.purpose,
      policyVersion: c.policy_version,
      action: c.action,
      timestamp: c.created_at,
    })),
  };
}

/**
 * Purges caller-owned private records across V2 PostgreSQL tables and revokes active grants (`DATA-05`).
 */
export async function deleteUserDataDurable(
  accessToken: string,
  userId: string,
): Promise<V2UserPrivacyDeleteResult> {
  const cfg = getPostgrestConfig(accessToken);
  const nowIso = new Date().toISOString();
  const uid = encodeURIComponent(userId);

  const [delCheckins, delPlans, delSafety, delSessions, revGrants] = await Promise.all([
    postgrestFetch<unknown[]>(cfg, `checkins?user_id=eq.${uid}`, { method: 'DELETE', prefer: 'return=representation' }),
    postgrestFetch<unknown[]>(cfg, `plan_items?user_id=eq.${uid}`, { method: 'DELETE', prefer: 'return=representation' }),
    postgrestFetch<unknown[]>(cfg, `safety_plans_v2?user_id=eq.${uid}`, { method: 'DELETE', prefer: 'return=representation' }),
    postgrestFetch<unknown[]>(cfg, `practice_sessions_v2?user_id=eq.${uid}`, { method: 'DELETE', prefer: 'return=representation' }),
    postgrestFetch<unknown[]>(cfg, `sharing_grants?owner_id=eq.${uid}&revoked_at=is.null`, {
      method: 'PATCH',
      body: { revoked_at: nowIso },
      prefer: 'return=representation',
    }),
  ]);

  await postgrestFetch(cfg, `idempotency_records?user_id=eq.${uid}`, { method: 'DELETE' });

  return {
    deleted: true,
    userId,
    purgedCounts: {
      checkins: delCheckins.data?.length ?? 0,
      planItems: delPlans.data?.length ?? 0,
      safetyPlans: delSafety.data?.length ?? 0,
      sessions: delSessions.data?.length ?? 0,
      sharingGrantsRevokedAndPurged: revGrants.data?.length ?? 0,
    },
    auditTrailPreserved: true,
    deletedAt: nowIso,
  };
}

/**
 * Durably records an explicitly consented guest-to-account import (`SEC-006`, `BL-007`)
 * via `consent_events` + `idempotency_records` so callers never wipe local guest data on failure.
 */
export async function recordGuestImportDurable(
  accessToken: string,
  userId: string,
  input: {
    guestUserId: string;
    consentedCategories: string[];
    idempotencyKey: string;
    importedItemsCount: number;
  },
): Promise<{
  status: 'recorded' | 'idempotent_replay' | 'conflict';
  httpStatus: 200 | 409;
  conflictCode?: 'idempotency_payload_mismatch';
}> {
  const cfg = getPostgrestConfig(accessToken);
  const operation = 'guest_import';
  const fingerprint = computeDurableFingerprint({
    guestUserId: input.guestUserId,
    consentedCategories: [...input.consentedCategories].sort(),
    importedItemsCount: input.importedItemsCount,
  });

  const existing = await lookupIdempotencyRecord(cfg, userId, operation, input.idempotencyKey);
  if (existing) {
    if (existing.request_fingerprint !== fingerprint) {
      return {
        status: 'conflict',
        httpStatus: 409,
        conflictCode: 'idempotency_payload_mismatch',
      };
    }
    return { status: 'idempotent_replay', httpStatus: 200 };
  }

  const consentRes = await postgrestFetch(cfg, 'consent_events', {
    method: 'POST',
    body: {
      user_id: userId,
      purpose: 'guest_to_account_import',
      policy_version: '2.0.0',
      action: 'granted',
      metadata_json: {
        consentedCategories: input.consentedCategories,
        importedItemsCount: input.importedItemsCount,
      },
      created_at: new Date().toISOString(),
    },
    prefer: 'return=representation',
  });
  if (!consentRes.ok) {
    throw new Error(`guest_import_consent_write_failed:${consentRes.status}`);
  }

  await storeIdempotencyRecord(cfg, {
    user_id: userId,
    operation,
    idempotency_key: input.idempotencyKey,
    request_fingerprint: fingerprint,
    status_code: 200,
    response_json: {
      status: 'recorded',
      importedItemsCount: input.importedItemsCount,
      consentedCategories: input.consentedCategories,
    },
  });

  return { status: 'recorded', httpStatus: 200 };
}
