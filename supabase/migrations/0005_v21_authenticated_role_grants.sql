-- =============================================================================
-- MIGRATION 0005: HAVEN V2.1 LEAST-PRIVILEGE AUTHENTICATED ROLE GRANTS
-- Fixes PostgreSQL `42501 permission denied for table ...` when tables created
-- in Migrations 0002-0004 are accessed through PostgREST using real `anon` +
-- `authenticated` user JWTs (enforced by Row-Level Security policies).
-- =============================================================================

GRANT USAGE ON SCHEMA public TO authenticated, anon;

-- 1. Explicitly revoke all privileges from `anon` on private / user-owned tables
REVOKE ALL ON TABLE
    public.idempotency_records,
    public.practice_sessions_v2,
    public.safety_plans_v2,
    public.plan_items,
    public.checkins,
    public.sharing_grants,
    public.consent_events,
    public.role_assignments,
    public.audit_events,
    public.user_profiles,
    public.reported_histories,
    public.clinical_assessments,
    public.pathway_plans,
    public.safety_plans,
    public.safety_events,
    public.medication_reminders,
    public.medication_logs,
    public.caregiver_invitations,
    public.caregiver_access_grants
FROM anon;

-- 2. Owner-managed CRUD tables (access constrained row-by-row via RLS)
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
    public.idempotency_records,
    public.practice_sessions_v2,
    public.safety_plans_v2,
    public.plan_items,
    public.checkins,
    public.sharing_grants,
    public.user_profiles,
    public.reported_histories,
    public.clinical_assessments,
    public.pathway_plans,
    public.safety_plans,
    public.safety_events,
    public.medication_reminders,
    public.medication_logs,
    public.caregiver_invitations,
    public.caregiver_access_grants
TO authenticated;

-- 3. Restricted append-only / server-managed tables (least privilege)
GRANT SELECT, INSERT ON TABLE public.consent_events TO authenticated;
GRANT SELECT ON TABLE public.role_assignments TO authenticated;
GRANT SELECT ON TABLE public.audit_events TO authenticated;

-- 4. Catalog & content reference tables (select gated by RLS publication policies)
GRANT SELECT ON TABLE public.content_sources, public.protocol_versions TO anon, authenticated;

-- 5. RLS helper execution privilege
GRANT EXECUTE ON FUNCTION public.has_active_role(TEXT) TO authenticated;

-- =============================================================================
-- ROLLBACK DDL (Run manually if reverting Migration 0005):
-- REVOKE ALL ON TABLE
--     public.idempotency_records, public.practice_sessions_v2, public.safety_plans_v2,
--     public.plan_items, public.checkins, public.sharing_grants, public.consent_events,
--     public.role_assignments, public.audit_events, public.user_profiles,
--     public.reported_histories, public.clinical_assessments, public.pathway_plans,
--     public.safety_plans, public.safety_events, public.medication_reminders,
--     public.medication_logs, public.caregiver_invitations, public.caregiver_access_grants
-- FROM authenticated;
-- =============================================================================
