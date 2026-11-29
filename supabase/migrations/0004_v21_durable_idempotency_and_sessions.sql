-- =============================================================================
-- MIGRATION 0004: HAVEN V2.1 DURABLE IDEMPOTENCY, PRACTICE SESSIONS & SAFETY PLANS
-- Implements Sprint 2 P0 (`BL-003/007`, `SEC-009/011`, `ARCH-004`):
-- 1. Persistent `idempotency_records` scoped to `(user_id, operation, idempotency_key)`
--    with `request_fingerprint` to reject payload-mismatched key reuse (HTTP 409).
-- 2. Durable `practice_sessions_v2` preserving locked `item_version` (`CAT-04`).
-- 3. Durable `safety_plans_v2` enforcing optimistic concurrency (`UNIQUE (user_id, revision)`)
--    and `explicit_contact_storage_consent` (`SAFE-06`, `DATA-03`).
-- =============================================================================

-- 1. Durable Idempotency Records
CREATE TABLE IF NOT EXISTS public.idempotency_records (
    user_id UUID NOT NULL DEFAULT auth.uid(),
    operation TEXT NOT NULL,
    idempotency_key TEXT NOT NULL,
    request_fingerprint TEXT NOT NULL,
    status_code INTEGER NOT NULL,
    response_json JSONB NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (user_id, operation, idempotency_key)
);

CREATE INDEX IF NOT EXISTS idx_idempotency_records_created_at
    ON public.idempotency_records (created_at);

ALTER TABLE public.idempotency_records ENABLE ROW LEVEL SECURITY;

-- Strict owner-only RLS; no blanket service-role bypass inside user-facing policies
CREATE POLICY idempotency_records_owner_all ON public.idempotency_records
    FOR ALL
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- 2. Durable V2 Practice Sessions
CREATE TABLE IF NOT EXISTS public.practice_sessions_v2 (
    session_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL DEFAULT auth.uid(),
    item_id TEXT NOT NULL,
    item_version INTEGER NOT NULL CHECK (item_version >= 1),
    status TEXT NOT NULL CHECK (status IN ('preview', 'in_progress', 'paused', 'completed', 'stopped')),
    checkpoints_json JSONB NOT NULL DEFAULT '[]'::jsonb,
    idempotency_key TEXT NOT NULL,
    started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (user_id, idempotency_key)
);

CREATE INDEX IF NOT EXISTS idx_practice_sessions_v2_user_updated
    ON public.practice_sessions_v2 (user_id, updated_at DESC);

ALTER TABLE public.practice_sessions_v2 ENABLE ROW LEVEL SECURITY;

CREATE POLICY practice_sessions_v2_owner_all ON public.practice_sessions_v2
    FOR ALL
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- 3. Durable Versioned Safety Plans (V2 Optimistic Concurrency)
CREATE TABLE IF NOT EXISTS public.safety_plans_v2 (
    plan_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL DEFAULT auth.uid(),
    revision INTEGER NOT NULL CHECK (revision >= 1),
    sections_json JSONB NOT NULL,
    explicit_contact_storage_consent BOOLEAN NOT NULL DEFAULT FALSE,
    idempotency_key TEXT NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (user_id, revision)
);

CREATE INDEX IF NOT EXISTS idx_safety_plans_v2_user_rev
    ON public.safety_plans_v2 (user_id, revision DESC);

ALTER TABLE public.safety_plans_v2 ENABLE ROW LEVEL SECURITY;

CREATE POLICY safety_plans_v2_owner_all ON public.safety_plans_v2
    FOR ALL
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- =============================================================================
-- ROLLBACK DDL (Run manually inside a transaction if reverting Migration 0004):
-- DROP POLICY IF EXISTS safety_plans_v2_owner_all ON public.safety_plans_v2;
-- DROP TABLE IF EXISTS public.safety_plans_v2;
-- DROP POLICY IF EXISTS practice_sessions_v2_owner_all ON public.practice_sessions_v2;
-- DROP TABLE IF EXISTS public.practice_sessions_v2;
-- DROP POLICY IF EXISTS idempotency_records_owner_all ON public.idempotency_records;
-- DROP TABLE IF EXISTS public.idempotency_records;
-- =============================================================================
