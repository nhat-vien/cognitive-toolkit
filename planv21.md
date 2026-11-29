# Haven V2.1 — Implementation Plan

## 1. Scope and current baseline

Repository: nhat-vien/cognitive-toolkit. Branch: improvement/haven-v2.1. Draft PR #1. Audit baseline: 24f9180317fcb69e9605d1f29ec2ee5e449c0472. Latest known remediation commit before this plan: 755af5cdddbe4ba2b11351867d20c5d.

Goal: resolve all verified P0/P1 findings, improve Web and Flutter UX, and establish evidence-based release gates. Do not merge main or publish releases automatically. Do not change clinical thresholds or approve clinical content without qualified review. Use synthetic test data only.

Already committed (not tested): duplicate local signup rejection, restriction of local auth fallback to tests, removal of default admin secret, explicit profile-session binding, partial FastAPI owner authorization, CORS allowlist, server-side share expiry clock, navigation accessibility and regression cases. These are partial mitigations, not closed findings.

## 2. Local execution protocol

```bash
git fetch origin
git switch improvement/haven-v2.1
git pull --ff-only origin improvement/haven-v2.1
git status
```

Read README, SPEC, CLINICAL_PROTOCOL_MASTER_PLAN, docs/RELEASE_READINESS_REPORT.md, v2/docs/*, migrations, package manifests and CI. Inspect actual HEAD and diff against main. Preserve existing work. Run baseline builds/tests before refactoring; record failures, commands, versions and results. Fix in small commits with tests. Maintain an issue-to-commit-to-test matrix in this file. Never mark an issue closed solely because code was edited.

## 3. Sprint 1 — Identity and security (P0 first)

- [ ] BL-001/002, SEC-002/004/005, ARCH-001: Supabase Auth is sole production identity. Use verified provider user ID at signup/login; handle pending email confirmation without issuing sessions. Verify tokens with provider or trusted JWKS including issuer, audience, expiry and signature; handle refresh, revocation, logout and OAuth PKCE/state. Remove unverified OAuth payload trust, local password storage and production fallback. Keep guest/demo local and isolated. Test duplicate signup, provider outage, forged/expired tokens, refresh, account switching and concurrent signup.
- [ ] BL-004: ensure every server mutation (profile, sync, logout, guest upgrade) uses explicit verified actor; no shared active-session state. Test two simultaneous users.
- [ ] SEC-001/003/007/008: inventory every Next and FastAPI endpoint; enforce authentication, ownership and role policies, including audit, outbox and redteam admin routes. Audit identity must be server-derived. Remove hardcoded secrets, restrict CORS, validate request sizes, add rate limits. Minimize health endpoint metadata. Review clinician share capability entropy, expiry, revocation and logging.
- [ ] SEC-006/010/012/013: prove guest import ownership, isolate mobile account vaults, define deletion/retention, verify OTA signing and trust chain.
- [ ] Repair compatibility: Web/Flutter send provider bearer token and authoritative user ID. Configure SUPABASE_URL, SUPABASE_ANON_KEY and CORS_ALLOWED_ORIGINS; verify environment names across platforms. No service role keys in clients. Update existing backend tests using explicit dependency overrides scoped to each test and identity; never add a production auth bypass. Add provider failure tests.
- [ ] Acceptance: unauthorized 401, cross-account 403, valid owner success; privileged routes deny ordinary users; no identity confusion across requests/restarts; tests and typecheck pass.

## 4. Sprint 2 — Data architecture and synchronization (P0)

- [ ] BL-003/007, SEC-009/011, ARCH-004: replace production in-memory repositories in v2-data-sync-and-grants.ts and related routes with durable PostgreSQL/Supabase repositories. Inspect migrations 0001–0003; add forward migrations, indexes, foreign keys, constraints and transactions. Verify runtime RLS with real non-admin user tokens; no blanket service-role bypass.
- [ ] Implement persistent idempotency scoped to actor and operation, request fingerprint, transactional replay, revision conflicts and restart/multi-instance consistency.
- [ ] Define canonical ownership and schemas for check-ins, plans, sessions, safety plans, consent, grants and E2EE blobs. Never expose plaintext or keys in logs. Validate encryption metadata, key lifecycle, offline queues and account switching. Await durable mobile writes.
- [ ] Guest import requires proof of source ownership, explicit category consent, idempotency and atomic transfer. Do not wipe source until durable success. Test retry, cancellation and conflicts.
- [ ] Sharing: authoritative server clock, durable grant revocation, expiration, audit trail and recipient scope. Define export/deletion and backup retention.
- [ ] Acceptance: restart and multi-instance tests, real database RLS negative tests, offline replay, concurrent writes, revoked share denial, export/delete tests. Document migration/rollback and backup procedures.

## 5. Sprint 3 — Business logic and clinical safety (P1)

- [ ] BL-005/006: distinguish missing observations from normal scores; validate scale-specific lengths, ranges, required fields, enums and timestamps. Do not infer clinical normality or risk absence from missing data. Preserve access to SOS even if assessment is incomplete.
- [ ] BL-008/009, ARCH-002: canonical versioned protocol catalog shared by Web and Flutter; remove duplicated policy definitions. Gate execution on approved/published/self-guided status. Separate clinician-assisted and reference-only content. Preserve existing clinical review gates for all 68 protocols.
- [ ] Verify safety gate ordering, crisis pathways, contraindications, RAG abstention, consent and clinical audit with synthetic cases. Obtain clinical signoff before release; no fabricated approval.
- [ ] Acceptance: parity fixtures across platforms, invalid input rejection, incomplete observation handling, draft protocol execution denied.

## 6. Sprint 4 — UI/UX redesign (P1)

- [ ] UX-001/002/005: single navigation state and consistent destinations across Web/Flutter. Preserve scroll and session context on tab switches. Keep SOS accessible.
- [ ] Today: check-in, suggested practice, resume, simple shortcuts.
- [ ] Practice: meditation/sleep, breathing, emotional regulation, CBT/DBT skills; browse by user need, duration and guidance level.
- [ ] Plan: goals, schedule, guided pathway and safety plan.
- [ ] Progress: journal, history, trends and optional assessments; no punitive streaks.
- [ ] Profile separate: account, privacy, accessibility, export/delete.
- [ ] Expert workspace: searchable/filterable 68-protocol catalog grouped by CBT, TEAM-CBT, DBT, IPSRT, MBCT, FFT and psychoeducation; approval status, contraindications and guidance level. No draft execution or clinician-only exercises in patient self-guided mode.
- [ ] UX-003/004/006/007: responsive layouts, 48px targets, contrast, keyboard focus, screen reader labels, reduced motion, Vietnamese/English text expansion, loading/error/empty/offline states. Maintain calm Haven design and low-stimulus mode.
- [ ] Acceptance: rendered Web/mobile walkthroughs, screenshots, keyboard and screen reader tests, narrow screens and human usability review.

## 7. Sprint 5 — Architecture and maintainability

- [ ] ARCH-003/005/006: split EquilibriaClinicalApp.tsx, ClinicalMasterPlanHub.tsx and main_shell_screen.dart by feature. Separate presentation, domain, data and API adapters. Unify legacy/V2 policy paths; remove obsolete code only after parity tests.
- [ ] Define typed API contracts and canonical fixtures. Add privacy-safe structured logs, correlation IDs, health/readiness checks and error handling.
- [ ] PERF-001–005: measure rendering, bundle size, memory, mobile persistence and backend latency before optimizing; report real results only.
- [ ] Acceptance: no behavior regressions, smaller feature modules, measured performance baseline and documented ownership boundaries.

## 8. Sprint 6 — QA, CI and release readiness

- [ ] QA-001/002: root test command and GitHub Actions cover TS core, Next.js lint/typecheck/build/test, FastAPI tests, Flutter analyze/test/build. Use actual manifest scripts; do not assume commands exist.
- [ ] SEC-014/015: dependency and secret scanning, abuse limits, security regression checks.
- [ ] E2E: signup/verification/login/logout, guest conversion, check-in, practice resume, SOS, plan, progress, sharing/revocation, offline sync, export/delete.
- [ ] Validate real database integration, migration rollback, backup restore, accessibility and device builds. Keep release publishing disabled for remediation branch.
- [ ] Release gates: all P0/P1 resolved with evidence, no unresolved high/critical security issues, clinical/privacy approval, product owner acceptance, human usability testing. Do not release sensitive-data workflows before gates pass.

## 9. Tracking and handoff

For every audit finding record: ID, severity, current status (open/partial/fixed/verified/blocked), affected paths, root cause, commit SHA, regression test, actual execution result, remaining risk. Review all IDs above and remaining P2 findings; never silently drop findings.

Suggested order: Sprint 1 then 2 before clinical/UX work; Sprint 3 before enabling catalog execution; Sprint 4 and 5 incrementally with tests; Sprint 6 continuously, final release gates at end. Indicative duration 7–13 weeks for human implementation, not a commitment.

Known blockers: no independent tests or rendered UI were executed in prior chat; existing backend tests and clients may fail after auth hardening; signup identity namespace migration and provider verification still need work. Supabase deployment credentials and clinical approval must be supplied by authorized owners. Keep PR #1 draft until verification is complete. No automatic merge.

## 10. Local coding-agent instruction

Implement the plan, not another plan. Start by inspecting the current branch and baseline failures. Prioritize P0, then P1. Modify actual source, add regression tests, run available checks, and commit coherent changes. Update this file after each batch with evidence and blockers. Do not invent passing tests, clinical approvals, credentials or performance measurements. Do not merge main or publish releases.

## 11. Local Execution Log & Issue-to-Commit-to-Test Matrix

### 11.1 Environment & Baseline Snapshot

- **Branch / Baseline HEAD**: `improvement/haven-v2.1` starting from `71d76c9`
- **Local Runtimes**: `Node v25.3.0`, `Python 3.12.10`
- **Live Cloud & Browser Dependencies**: Supabase PostgreSQL migrations `0001`–`0005` applied and verified across 8 V2 tables via `npm run verify:supabase-rls`; Chrome DevTools walkthrough verified live on `http://localhost:3000` at `1280x800` and `360x800`.
- **Unavailable / External Gates**: `flutter` / `dart` CLI not installed on this Windows host (`flutter_not_installed`); no human clinical/legal/UX usability signoff executed here.

### 11.2 Pre-Edit Baseline vs. Post-Remediation Command Outputs

| Command | Pre-Edit Baseline (`71d76c9`) | Latest Verified Run |
| --- | --- | --- |
| `npm run typecheck:core` | exit 0 | exit 0 |
| `npm run test:core` | exit 0 (42/42 pass) | exit 0 (42/42 pass, 11 suites, 439.63ms) |
| `npm run typecheck --workspace=@cognitive-toolkit/web-nextjs` | exit 0 | exit 0 |
| `npm test --workspace=@cognitive-toolkit/web-nextjs` | exit 1 (14/17 pass; Tests 11, 14, 17 failed with unset `NODE_ENV`) | exit 0 (20/20 pass, 0 fail, 0 skipped, 1422.83ms) |
| `npm run verify:local` | *(did not exist)* | exit 0 (core typecheck + 42/42 core tests + web typecheck + 20/20 web tests) |
| `npm run build --workspace=@cognitive-toolkit/web-nextjs` | *(not run at baseline)* | exit 0 (`next build` 15.5.29, 29/29 routes compiled incl. `/icon.svg`) |
| `python -m unittest discover -s apps/backend-api/tests -v` | exit 1 (Ran 7 tests: 2 ok, 3 FAIL, 2 ERROR — 5 routes returned 401 after `d7790a6`) | exit 0 (Ran 8 tests in 4.270s: OK) |
| `npm run verify:supabase-rls` | *(did not exist)* | exit 0 (`PASS` across 8 V2 tables: owner/grantee RLS, privilege-escalation block, append-only `consent_events`, `anon` isolation, `409` constraints) |
| Chrome DevTools live walkthrough (`1280x800` & `360x800`) | *(not run at baseline)* | PASS (zero console 404s; `48px` desktop targets; `80.5x66.8px` 4-tab layout & `52x52px` avatar at `360x800`; `48px` SOS hotlines in drawer; zero horizontal overflow) |
| `npm audit --omit=dev` | *(not run at baseline)* | `0` critical, `1` high, `1` moderate (`total: 2` prod vulnerabilities baseline) |

### 11.3 Commits Landed on `improvement/haven-v2.1`

- `120b9bb` — `fix(security): harden FastAPI admin/assessment routes, enforce actor ownership, minimize health metadata, and add regression tests`
- `0c81777` — `fix(security): harden Next.js auth, actor-bound sync/logout, orchestrator chat, OAuth verification, and share token entropy`
- `1ba5f47` — `feat(data): add durable idempotency/session/safety_plan migration 0004 and payload-fingerprint conflict checks`
- `e6a6a3e` — `fix(clinical-safety): enforce scale-specific assessment validation and missing-observation rejection (BL-005/006)`
- `1116af7` — `chore(qa): add root verify:local script and update planv21.md evidence matrix`
- `e6961a8` — `feat(data): add durable Supabase PostgREST V2 repository adapter and RLS verification script`
- `1002441` — `fix(data): add migration 0005 least-privilege authenticated grants and env/error diagnostics in verify_supabase_rls`
- `7d2bbe9` — `docs(plan): record live Supabase RLS verification and migration 0005 evidence in planv21.md`
- `bb21537` — `feat(security,qa): enforce guest import ownership proof (SEC-006), expand 8-table live RLS checks, and add verification CI`
- `73a49fc` — `docs(plan): update planv21.md with SEC-006, 8-table RLS pass, and CI evidence`
- `584f22e` — `feat(ux): implement Sprint 4 Web UX improvements, 48px touch targets, ARIA, offline/empty states, and Expert 68-protocol filters`
- *(Current commit)* — adds `apps/web-nextjs/src/app/icon.svg`, surfaces `48px` clickable emergency hotlines inside 1-Tap `DBT SOS Portal`, fixes TIPP post-skill intensity inversion, keeps Profile avatar `52x52px` circle at `360px` (`flexShrink: 0`), and logs live Chrome DevTools walkthrough verification (`1280x800` & `360x800`)

### 11.4 Issue-to-Commit-to-Test Matrix

| ID | Severity | Status | Affected Paths | Root Cause | Commit SHA | Regression Test | Actual Execution Result | Remaining Risk / Blockers |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `BL-001` | P0 | partial | `apps/web-nextjs/src/clinical/auth-account.ts`, `apps/web-nextjs/src/app/api/v1/auth/route.ts`, `apps/web-nextjs/src/components/EquilibriaClinicalApp.tsx` | Signup minted synthetic local `userId` and session immediately when email confirmation was pending | `0c81777` | `web-clinical-app.test.ts` Test 11, Test 18 | 18/18 Next.js tests pass | Live Supabase Auth project E2E (`signup` email verify / refresh / outage) & Flutter client wiring pending |
| `BL-002` | P0 | partial | `apps/web-nextjs/src/clinical/auth-account.ts`, `apps/web-nextjs/src/app/api/v1/auth/route.ts` | Server session resolution lacked uniform async Supabase verification helper and strict non-test gate | `0c81777` | `web-clinical-app.test.ts` Test 11, Test 14, Test 18 | 18/18 Next.js tests pass | JWKS/issuer/audience/PKCE E2E against live Supabase IdP not yet tested |
| `BL-003` | P0 | partial | `supabase/migrations/0004_v21_durable_idempotency_and_sessions.sql`, `supabase/migrations/0005_v21_authenticated_role_grants.sql`, `apps/web-nextjs/src/lib/v2-supabase-repository.ts`, `apps/web-nextjs/src/app/api/v2/*` | Production `/api/v2/*` routes used in-memory repository without live PostgreSQL/Supabase persistence or table grants for `authenticated` role | `1ba5f47`, `e6961a8`, `1002441` | `clinical-core.test.ts` Suite 13; `web-clinical-app.test.ts` Tests 17 & 19; `npm run verify:supabase-rls` | 42/42 core, 19/19 web pass; live RLS & conflict script PASS on 5 V2 tables | FastAPI routes still default to SQLite unless Postgres backend adapter is wired; migration 0004/0005 rollback & multi-instance restart drills open |
| `BL-004` | P0 | partial | `apps/web-nextjs/src/clinical/auth-account.ts`, `apps/web-nextjs/src/app/api/v1/auth/route.ts`, `apps/backend-api/src/main.py` | Shared module-level session state risked cross-user leakage on concurrent sync/logout and server routes needed verified `actor` binding | `120b9bb`, `0c81777` | `web-clinical-app.test.ts` Test 18 (`userA`/`userB` isolation); `test_backend.py` `test_private_endpoints_require_identity` | 18/18 web tests pass; 8/8 backend tests OK | Multi-instance distributed concurrency & Flutter client session isolation pending |
| `BL-005` | P1 | verified (backend); partial (client parity) | `apps/backend-api/src/orchestrator/multi_agent_orchestrator.py`, `apps/backend-api/src/main.py` | `score_assessment` summed arbitrary empty/short answer arrays to `0` (`minimal` risk) without scale validation | `e6a6a3e` | `test_backend.py` `test_sprint3_assessment_validation_and_crisis_preservation` | 8/8 backend tests OK (empty/truncated/OOB/unknown -> HTTP 422, `claims_low_risk=False`) | Verify Flutter client displays 422 error cleanly and never computes false normal scores offline |
| `BL-006` | P1 | verified (backend); partial (client parity) | `apps/backend-api/src/orchestrator/multi_agent_orchestrator.py`, `apps/backend-api/src/main.py` | Partial assessments with suicidal indicators could either score as complete or fail without surfacing crisis hotlines | `e6a6a3e` | `test_backend.py` `test_sprint3_assessment_validation_and_crisis_preservation` | 8/8 backend tests OK (partial BMS `suicidal_urges=2` -> 422 with `safety_stop_triggered=True` & hotlines) | Mobile client error-drawer SOS rendering test blocked by missing `flutter` CLI |
| `BL-007` | P0 | partial | `supabase/migrations/0004_v21_durable_idempotency_and_sessions.sql`, `0005_*`, `apps/web-nextjs/src/lib/v2-supabase-repository.ts`, `apps/web-nextjs/src/app/api/v2/import/route.ts` | Idempotency keys could silently replay on modified payload; guest import risked wiping source before durable write | `1ba5f47`, `e6961a8`, `1002441` *(+ current batch)* | `clinical-core.test.ts` Suite 13; `web-clinical-app.test.ts` Tests 19 & 20; `npm run verify:supabase-rls` | 42/42 core, 20/20 web pass; live `409` unique/conflict verified | Multi-instance FastAPI/Next.js restart E2E & per-category item transfer into Postgres checkins/sessions open |
| `BL-008` | P1 | open | `packages/clinical-core-ts/src/master-plan/*`, Flutter catalog | Cross-platform catalog parity & centralized server-enforced protocol registry review | *(prior baseline only)* | `clinical-core.test.ts` Suites 11–12 | 42/42 core tests pass | Shared canonical catalog consumption across Flutter and clinical reviewer signoff still open |
| `BL-009` | P1 | partial | `packages/clinical-core-ts/src/master-plan/*`, `apps/backend-api/src/main.py` | Draft/clinician-assisted protocol gating & clinical signoff gates | `120b9bb` (admin redteam route protection) | `clinical-core.test.ts` Suites 11–12 | 42/42 core tests pass | Qualified clinical signoff required before opening gated protocols (see `docs/RELEASE_READINESS_REPORT.md`) |
| `SEC-001` | P0 | partial | `apps/backend-api/src/main.py`, `apps/web-nextjs/src/app/api/v1/orchestrator/chat/route.ts` | `/api/v1/assessments/score`, `/api/v1/orchestrator/chat`, and admin endpoints lacked consistent caller authentication | `120b9bb`, `0c81777` | `test_backend.py` `test_private_endpoints_require_identity`; `web-clinical-app.test.ts` Test 18 | 8/8 backend tests OK; 18/18 web tests pass | End-to-end audit of every remaining `/api/v2/*` & `/api/v1/*` endpoint + rate limiting still needed |
| `SEC-002` | P0 | partial | `apps/web-nextjs/src/clinical/auth-account.ts`, `apps/web-nextjs/src/app/api/v1/auth/route.ts` | Duplicate/unverified signup & client-supplied user IDs | `0c81777` | `web-clinical-app.test.ts` Test 11, Test 18 | 18/18 web tests pass | Live Supabase Auth integration & provider outage simulation against real SDK |
| `SEC-003` | P0 | verified (local backend/web); partial (infra) | `apps/backend-api/src/main.py` | Privileged routes (`/audit/verify`, `/outbox/flush`, `/redteam/audit`) allowed unauthenticated/non-admin access; `/health` exposed internal details | `120b9bb` | `test_backend.py` `test_private_endpoints_require_identity` | 8/8 backend tests OK | Production CORS allowlist env configuration & API gateway rate limiting remain deployment checks |
| `SEC-004` | P0 | verified | `apps/web-nextjs/src/clinical/auth-account.ts`, `apps/web-nextjs/src/components/EquilibriaClinicalApp.tsx` | Synchronous `parseOAuthHashParams` trusted unverified URL hash tokens/user claims | `0c81777` | `web-clinical-app.test.ts` Tests 11 & 18 (`parseOAuthHashParams` returns `null`; `verifySupabaseOAuthHash` async verification) | 18/18 web tests pass | Live OAuth PKCE redirect test with real Supabase provider pending |
| `SEC-005` | P0 | partial | `apps/web-nextjs/src/clinical/auth-account.ts` | Local auth fallback had to be strictly gated to `NODE_ENV === 'test'` | `0c81777` | `web-clinical-app.test.ts` (all 18 tests) | 18/18 web tests pass | Verify Next.js production runtime environment rejects non-Supabase tokens without `NODE_ENV=test` |
| `SEC-006` | P0 | partial | `apps/web-nextjs/src/clinical/auth-account.ts`, `apps/web-nextjs/src/app/api/v2/import/route.ts`, `apps/web-nextjs/src/lib/v2-supabase-repository.ts` | Guest-to-account import lacked source ownership proof token and durable consent atomicity before local wipe | *(current batch)* | `web-clinical-app.test.ts` Test 20 (`SEC-006` 403/503 preserve + retryable 200) | 20/20 web tests pass | Wire mobile Flutter local guest vault ownership proof & full per-item encrypted blob migration |
| `SEC-007` | P0 | verified (size/auth); partial (rate limit) | `apps/web-nextjs/src/app/api/v1/orchestrator/chat/route.ts`, `apps/backend-api/src/main.py` | `/api/v1/orchestrator/chat` lacked session auth/ownership check and payload bounds (8000 chars); FastAPI needed field `max_length` limits | `120b9bb`, `0c81777` | `web-clinical-app.test.ts` Test 18 (401/403 checks) | 18/18 web tests pass | Add explicit HTTP 413 test & distributed rate limiter on chat/auth endpoints |
| `SEC-008` | P0 | partial | `apps/backend-api/src/main.py`, `apps/web-nextjs/src/app/api/v1/clinician/share/route.ts` | Custom clinician share tokens lacked >=24-char entropy enforcement; expiry previously accepted client `now_iso` | `120b9bb`, `0c81777` | `test_backend.py` `test_phase4_clinician_share_links_and_105_case_redteam_audit`; `web-clinical-app.test.ts` Tests 14 & 18 | 8/8 backend tests OK; 18/18 web tests pass | Server-side durable persistence & audit logging for clinician share revocations on Supabase needed |
| `SEC-009` | P0 | verified (live Supabase RLS on 8 V2 tables) | `supabase/migrations/0004_v21_durable_idempotency_and_sessions.sql`, `supabase/migrations/0005_v21_authenticated_role_grants.sql`, `scripts/verify_supabase_rls.mjs` | Durable V2 tables lacked strict `auth.uid() = user_id` RLS + explicit `authenticated` role grants (`42501` fix) | `1ba5f47`, `e6961a8`, `1002441` *(+ current batch)* | `npm run verify:supabase-rls` (8 V2 tables: 5 owner CRUD + `sharing_grants` revocation + `role_assignments` escalation block + append-only `consent_events`) | exit 0 (`PASS` across 8 live Supabase V2 tables) | Legacy `0001`/`0002` table RLS smoke automation & CI staging secret wiring optional |
| `SEC-010` | P0 | open | `apps/mobile-flutter/*` | Mobile local storage / account vault isolation across logout and account switches | *(none)* | — | Not run (`flutter_not_installed`) | Blocked on Flutter toolchain & mobile implementation sprint |
| `SEC-011` | P0 | partial | `packages/clinical-core-ts/src/master-plan/v2-data-sync-and-grants.ts`, `apps/web-nextjs/src/lib/v2-supabase-repository.ts`, `supabase/migrations/0004_v21_durable_idempotency_and_sessions.sql`, `0005` | Encryption metadata, offline queue account binding, and durable grant revocation/deletion need Postgres persistence | `1ba5f47`, `e6961a8`, `1002441` | `clinical-core.test.ts` Suite 13; `web-clinical-app.test.ts` Test 19; `npm run verify:supabase-rls` | 42/42 core, 19/19 web, live RLS PASS | Wire `/api/v1/sync` (FastAPI/Next.js) E2EE blobs to live Supabase Postgres & verify log redaction |
| `SEC-012` | P1 | open | Data retention / backup docs, `apps/web-nextjs/src/app/api/v2/privacy/delete/route.ts` | Operational deletion SLA, backup retention windows, and cryptographic erasure verification not yet documented/tested on DB | *(none)* | — | — | Define retention policy, backup purge SOP, and legal privacy review |
| `SEC-013` | P1 | open | Release / OTA signing configuration | Mobile/web OTA signing chain and release verification not yet configured on remediation branch | *(none)* | — | — | Configure release artifact signing & verification prior to release gates |
| `SEC-014` | P1 | partial | `.github/workflows/v21-verification-ci.yml`, `package.json` | Automated secret scanning and dependency audit missing from CI | *(current batch)* | `.github/workflows/v21-verification-ci.yml` (`security-hygiene` job); local `npm audit --omit=dev` | `npm audit`: 0 critical, 1 high, 1 moderate | Resolve remaining 1 high/1 moderate transitive npm advisories & add Python `pip-audit` in CI |
| `SEC-015` | P1 | open | API edge / CI security suite | Endpoint abuse rate limits & automated security regression suite in CI pending | *(none)* | — | — | Add rate limiting and CI security workflow in Sprint 6 |
| `ARCH-001` | P0 | partial | `apps/web-nextjs/src/clinical/auth-account.ts`, `apps/backend-api/src/main.py` | Unifying identity around Supabase Auth on Next.js + FastAPI | `120b9bb`, `0c81777` | `test_backend.py`, `web-clinical-app.test.ts` | 8/8 backend, 18/18 web pass | Complete Flutter Supabase Auth wiring and remove remaining local fallback artifacts |
| `ARCH-002` | P1 | open | `packages/clinical-core-ts`, `apps/mobile-flutter` | Duplicated clinical policy/catalog definitions across TS and Dart | *(none)* | — | — | Canonical versioned schema codegen / fixture parity suite |
| `ARCH-003` | P1 | open | `apps/web-nextjs/src/components/EquilibriaClinicalApp.tsx`, `ClinicalMasterPlanHub.tsx` | Large monolithic UI components need feature-based decomposition | *(none)* | — | — | Scheduled for Sprint 5 refactor after parity tests |
| `ARCH-004` | P0 | partial | `apps/web-nextjs/src/lib/v2-supabase-repository.ts`, `apps/web-nextjs/src/app/api/v2/*`, `supabase/migrations/0004_*`, `0005_*` | Replace process-local in-memory repository with durable Postgres adapter | `1ba5f47`, `e6961a8`, `1002441` | `clinical-core.test.ts` Suite 13; `web-clinical-app.test.ts` Test 19; `npm run verify:supabase-rls` | 42/42 core, 19/19 web, live RLS PASS | Wire FastAPI sync/session persistence to Postgres alongside `web-nextjs` `/api/v2/*` |
| `ARCH-005` | P1 | open | `apps/mobile-flutter/lib/*` (`main_shell_screen.dart` etc.) | Modularize Flutter shell and separate presentation/domain/data adapters | *(none)* | — | Not run (`flutter_not_installed`) | Scheduled for Sprint 5 + Flutter CI |
| `ARCH-006` | P2 | open | API contracts, telemetry/logging, health checks | Shared typed OpenAPI/TS fixtures, correlation IDs, structured privacy-safe logs | *(none)* | — | — | Scheduled for Sprint 5 |
| `UX-001` | P1 | partial (Web verified in Chrome; Flutter pending) | `apps/web-nextjs/src/app/globals.css`, `apps/web-nextjs/src/components/EquilibriaClinicalApp.tsx`, `apps/mobile-flutter` | Tab navigation lacked per-tab scroll/sub-view restoration and narrow-screen responsive rules | `584f22e` *(+ current commit)* | `npm run verify:local`; `next build`; live Chrome `1280x800` & `360x800` walkthrough | Live Chrome confirmed zero horizontal overflow (`360px` width) & tab sub-view preservation (`Thực hành → Thư viện`) | Flutter mobile 4-tab parity & rendered device test pending (`flutter_not_installed`) |
| `UX-002` | P1 | partial (Web verified in Chrome; Gate 8 pending) | `apps/web-nextjs/src/components/ClinicalMasterPlanHub.tsx`, `EquilibriaClinicalApp.tsx` | 68-protocol catalog lacked search, guidance-level, and clinical-status filters in Expert hub; SOS drawer lacked inline hotlines | `584f22e` *(+ current commit)* | Live Chrome walkthrough (`Kế hoạch → 68 phác đồ` search + draft lock; `DBT SOS Portal` `tel:` hotlines) | Expert search/dropdowns + `draft` lock & `48px` `tel:` hotlines (`115`, `1900 1267`, `028 3923 4675`, `111`) verified live | Supervised human usability testing (Release Gate 8) & Flutter Expert view pending |
| `UX-003` | P1 | partial (Web verified in Chrome; Flutter pending) | `apps/web-nextjs/src/app/globals.css`, `EquilibriaClinicalApp.tsx`, `ClinicalMasterPlanHub.tsx` | Header, contextual pills, and filter buttons had sub-48px heights; 360px avatar squished; 4-tab bar needed mobile stacking | `584f22e` *(+ current commit)* | Live Chrome `get_css_styles` & `360x800` screenshot audit | Desktop controls & SOS links `48px` height; mobile tabs `80.5x66.8px`; Profile avatar `52x52px` circle at `360x800` | Flutter touch-target & responsive layout audit pending (`flutter_not_installed`) |
| `UX-004` | P1 | partial (Web verified in Chrome; Flutter/NVDA pending) | `apps/web-nextjs/src/app/globals.css`, `apps/web-nextjs/src/app/icon.svg`, `EquilibriaClinicalApp.tsx`, `ClinicalMasterPlanHub.tsx` | Missing `.v2-skip-link`, `aria-pressed`, `aria-expanded`, search/select `aria-label`, and `/icon.svg` (caused 404 console error) | `584f22e` *(+ current commit)* | Live Chrome `Tab` focus test & reload console check | Zero 404/error console logs; `a.v2-skip-link` measured `48px`, `top: 12px`, visible outline on first `Tab` | Minor DevTools DOM hints (2 form inputs missing `id`/`name`/`autocomplete`) & screen-reader AT walkthrough remain |
| `UX-005` | P1 | partial (Web verified; Flutter pending) | `apps/web-nextjs/src/components/EquilibriaClinicalApp.tsx`, `supabase/migrations/0004_*` | Switching between primary tabs reset sub-views and did not restore per-tab scroll position | `1ba5f47`, `584f22e` | `clinical-core.test.ts` Suite 12; `web-clinical-app.test.ts` Test 16; live Chrome tab switch | `Thực hành` preserved `library` sub-view when returning from `Kế hoạch` | Flutter session player parity & tab context persistence pending |
| `UX-006` | P2 | partial (Web verified; Flutter pending) | `apps/web-nextjs/src/app/globals.css`, `EquilibriaClinicalApp.tsx` | Compact mobile tab labels risked VI/EN overflow/clipping on 360px viewports; TIPP copy inverted `2/10 -> 5/10` | `584f22e` *(+ current commit)* | Live Chrome `360x800` screenshot & SOS text verification | `360px` VI labels wrap cleanly (`80.5x66.8px`); TIPP message corrected (`2/10 xuống 2/10`) | Flutter bilingual wrapping check pending |
| `UX-007` | P2 | partial (Web verified; 422 UI & offline live test pending) | `apps/web-nextjs/src/components/EquilibriaClinicalApp.tsx`, `ClinicalMasterPlanHub.tsx` | Missing offline banner (`navigator.onLine`) and Practice Library / Expert filter empty states with reset CTA | `584f22e` | Live Chrome `zzzznomatch` empty-state + Reset check (`Thực hành` & `Kế hoạch`) | Empty-state cards & reset CTAs verified live (`41` library items restored; Expert `11` CBT matches restored) | Client UI assessment-422 error display & offline browser toggle simulation remain open |
| `PERF-001` | P2 | open | Web bundle / Next.js client chunks (`/today` 333 kB First Load JS) | Bundle size splitting and lazy loading not yet benchmarked/optimized | *(none)* | `next build` route sizes observed | `next build` exit 0 (28/28 routes) | Sprint 5 rendering & bundle profiling |
| `PERF-002` | P2 | open | `EquilibriaClinicalApp.tsx` client rendering | Re-render hotspots & memory footprint under Sprint 5 | *(none)* | — | — | Sprint 5 profiler measurements |
| `PERF-003` | P2 | open | `apps/mobile-flutter` persistence & frame timings | Mobile persistence latency not yet benchmarked | *(none)* | — | Blocked (`flutter_not_installed`) | Requires Flutter SDK / profile build |
| `PERF-004` | P2 | open | `apps/backend-api` orchestrator/RAG latency | Endpoint p50/p95 latency baseline not yet measured under load | *(none)* | — | — | Sprint 5 backend benchmark script |
| `PERF-005` | P2 | open | Data sync / SQL queries | Query indexing & payload pagination once wired to Postgres | `1ba5f47` (added composite indexes in migration 0004) | — | Static SQL DDL only | Benchmark EXPLAIN plans on live Postgres |
| `QA-001` | P1 | partial | `package.json`, `scripts/verify_supabase_rls.mjs`, `.github/workflows/v21-verification-ci.yml`, `apps/backend-api/tests`, `apps/web-nextjs` | Missing unified root verification command (`verify:local`), live RLS verifier, and unified Web/Core/Backend CI | `1116af7`, `e6961a8`, `1002441` *(+ current batch)* | `npm run verify:local`, `next build`, `python -m unittest`, `npm run verify:supabase-rls`, `v21-verification-ci.yml` | exit 0 (42 core + 20 web + 28 Next routes + 8 backend + 8-table live RLS PASS) | Trigger GitHub Actions run remotely on push; Flutter CLI tests require Flutter SDK / CI trigger |
| `QA-002` | P1 | open | E2E Playwright/Flutter integration, live Supabase rollback, release gates | Automated E2E + DB migration/rollback + human clinical/UX/privacy signoff | *(none)* | — | — | Blocked on live DB/CI setup and human clinical/product/legal approvals (`docs/RELEASE_READINESS_REPORT.md`) |
