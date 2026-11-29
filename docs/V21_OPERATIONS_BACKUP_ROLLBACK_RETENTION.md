# Haven V2.1 — Operations, Migration Rollback, Backup & Data Retention SOP

> **Document Status:** `draft` — **Awaiting Legal, Privacy & Operations Signoff (Release Gate 6 / `SEC-012`)**.  
> **Scope:** Haven / Equilibria Web (`apps/web-nextjs`), Backend (`apps/backend-api`), and Supabase PostgreSQL schema (`0001`–`0005`).

---

## 1. Forward Migration Order

Apply PostgreSQL migrations strictly in ascending order on any fresh or staging database:

1. `supabase/migrations/0001_equilibria_schema_rls_pgvector.sql` — core E2EE sync blobs, checkpoints, audit chain, outbox, RAG chunks, clinician share links.
2. `supabase/migrations/0002_clinical_master_plan_alignment.sql` — V2 enums, `user_profiles`, clinical protocol versions (`approved_requires_clinical_signoff`), safety plans, medication reminders/logs, caregiver grants.
3. `supabase/migrations/0003_v2_auth_rls_and_data_architecture.sql` — server-managed `role_assignments`, `has_active_role`, `sharing_grants`, `plan_items`, `checkins`, `consent_events`, `audit_events`.
4. `supabase/migrations/0004_v21_durable_idempotency_and_sessions.sql` — `idempotency_records`, `practice_sessions_v2`, `safety_plans_v2` with strict `auth.uid() = user_id` RLS and `UNIQUE (user_id, revision)`.
5. `supabase/migrations/0005_v21_authenticated_role_grants.sql` — revokes `anon` from private tables and grants least-privilege privileges to `authenticated`.

Verify live schema + RLS isolation after applying migrations using synthetic test users only:

```bash
npm run verify:supabase-rls
```

---

## 2. Transaction-Wrapped Rollback Procedure (`0005` & `0004`)

Run rollbacks ONLY against staging/pre-production first, after taking a snapshot backup. Always roll back in reverse order (`0005` → `0004`):

```sql
BEGIN;

-- Revert 0005 table grants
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
FROM authenticated;

-- Revert 0004 durable V2.1 tables
DROP POLICY IF EXISTS safety_plans_v2_owner_all ON public.safety_plans_v2;
DROP TABLE IF EXISTS public.safety_plans_v2;
DROP POLICY IF EXISTS practice_sessions_v2_owner_all ON public.practice_sessions_v2;
DROP TABLE IF EXISTS public.practice_sessions_v2;
DROP POLICY IF EXISTS idempotency_records_owner_all ON public.idempotency_records;
DROP TABLE IF EXISTS public.idempotency_records;

COMMIT;
```

*(Warning: Dropping tables discards rows written since Migration 0004 was applied; always export or snapshot beforehand.)*

---

## 3. Supabase Backup & Restore Verification Drill (Checklist)

Before opening Release Gate 9 / production launch:
1. Enable Supabase automated daily backups and Point-in-Time Recovery (PITR) on the production tier.
2. Restore the latest synthetic staging backup to a disposable verification project.
3. Confirm row counts across `user_profiles`, `e2ee_sync_blobs`, `practice_sessions_v2`, `safety_plans_v2`, `checkins`, `plan_items`, and `safety_audit_logs`.
4. Run `npm run verify:supabase-rls` against the restored database to confirm RLS policies, `role_assignments`, and `authenticated` grants survived backup/restore intact.

---

## 4. Data Retention, Deletion & Zero-PHI Audit Policy (`SEC-012` / `DATA-04` / `DATA-05`)

| Data Category | Storage Location | User Export (`DATA-04`) | Right-to-Erasure (`DATA-05`) | Proposed Retention & Backup Purge Window *(Requires Legal Signoff)* |
| --- | --- | --- | --- | --- |
| Check-ins, Plan Items, Sessions, Safety Plans | PostgreSQL V2 tables (`0003`/`0004`) | Exported JSON + non-diagnostic notice | Deleted immediately on `POST /api/v2/privacy/delete` (`confirmDelete: true`) | Active until deleted; automated backups age out per configured backup window (target `<= 30 days`) |
| E2EE Encrypted Diary / Mood Blobs | `e2ee_sync_blobs` + device storage | Encrypted / local key owned by user | User deletes client master key + server ciphertext purged | Cryptographic erasure upon key deletion; server ciphertext removed immediately on delete request |
| Sharing Grants (`sharing_grants`) | PostgreSQL (`0003`) | Active/revoked grant metadata exported | All active grants immediately marked `revoked_at = NOW()` | Retained only in revoked state or purged with user records per legal window |
| Consent Events (`consent_events`) | Append-only PostgreSQL (`0003`) | Exported with timestamps & policy version | Preserved as proof of consent/revocation unless jurisdiction mandates purge *(Gate 6 decision)* | Proposed: retain non-PHI consent proof per statutory audit window |
| Security Audit Events (`safety_audit_logs`, `audit_events`) | Hash-chained / PostgreSQL (`0001`/`0003`) | Not exposed for cross-user logs | Zero plaintext PHI/notes/emails stored; de-identified actor audit metadata preserved | Retain security/safety chain metadata per compliance policy *(Gate 6 approval required)* |
| Transient Request Logs (`haven.api`, `logV2ApiEvent`) | Server stdout JSON | N/A (operational telemetry) | Strictly zero PHI, tokens, or message bodies; only `correlation_id`, route, HTTP status, duration | Target operational log retention `14–30 days` |
