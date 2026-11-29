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
