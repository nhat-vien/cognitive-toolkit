#!/usr/bin/env node
/**
 * Live Supabase PostgreSQL & Row-Level Security (RLS) Verification Script
 * Verifies Sprint 2 (`BL-003/007`, `SEC-009`, Migration 0003 & 0004) against a live Supabase project
 * using strictly real `anon` key + authenticated non-admin user JWTs (never service_role during data queries).
 */

import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';

function loadEnvFileIfExists(filePath) {
  if (!fs.existsSync(filePath)) return;
  const content = fs.readFileSync(filePath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIndex = line.indexOf('=');
    if (eqIndex <= 0) continue;
    const key = line.slice(0, eqIndex).trim();
    let val = line.slice(eqIndex + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key] && val) {
      process.env[key] = val;
    }
  }
}

loadEnvFileIfExists(path.resolve(process.cwd(), 'apps/web-nextjs/.env.local'));
loadEnvFileIfExists(path.resolve(process.cwd(), 'apps/web-nextjs/.env'));
loadEnvFileIfExists(path.resolve(process.cwd(), 'apps/backend-api/.env'));
loadEnvFileIfExists(path.resolve(process.cwd(), '.env.local'));
loadEnvFileIfExists(path.resolve(process.cwd(), '.env'));

const SUPABASE_URL = (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || '').replace(/\/+$/, '');
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

const missingVars = [];
if (!SUPABASE_URL) missingVars.push('NEXT_PUBLIC_SUPABASE_URL (or SUPABASE_URL)');
if (!SUPABASE_ANON_KEY) missingVars.push('NEXT_PUBLIC_SUPABASE_ANON_KEY (or SUPABASE_ANON_KEY)');

const hasPairCredentials = Boolean(
  process.env.TEST_USER_A_EMAIL &&
    process.env.TEST_USER_A_PASSWORD &&
    process.env.TEST_USER_B_EMAIL &&
    process.env.TEST_USER_B_PASSWORD,
);

if (!hasPairCredentials && !SERVICE_ROLE_KEY) {
  missingVars.push(
    'TEST_USER_A_EMAIL / TEST_USER_A_PASSWORD / TEST_USER_B_EMAIL / TEST_USER_B_PASSWORD (or SUPABASE_SERVICE_ROLE_KEY to create ephemeral synthetic test accounts)',
  );
}

if (missingVars.length > 0) {
  console.error('[verify:supabase-rls] Missing required environment configuration:');
  for (const v of missingVars) {
    console.error(`  - ${v}`);
  }
  console.error('Populate apps/web-nextjs/.env.local (or environment variables) with synthetic staging credentials and re-run.');
  process.exit(1);
}

async function signInUser(email, password) {
  const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers: {
      apikey: SUPABASE_ANON_KEY,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok || !body.access_token || !body.user?.id) {
    throw new Error(`Supabase sign-in failed for synthetic test user (HTTP ${res.status}).`);
  }
  return { userId: body.user.id, accessToken: body.access_token };
}

async function createTempUser(email, password) {
  const res = await fetch(`${SUPABASE_URL}/auth/v1/admin/users`, {
    method: 'POST',
    headers: {
      apikey: SERVICE_ROLE_KEY,
      Authorization: `Bearer ${SERVICE_ROLE_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password, email_confirm: true }),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok || !body.id) {
    throw new Error(`Failed to provision temporary synthetic test user (HTTP ${res.status}).`);
  }
  return body.id;
}

async function deleteTempUser(userId) {
  await fetch(`${SUPABASE_URL}/auth/v1/admin/users/${encodeURIComponent(userId)}`, {
    method: 'DELETE',
    headers: {
      apikey: SERVICE_ROLE_KEY,
      Authorization: `Bearer ${SERVICE_ROLE_KEY}`,
    },
  }).catch(() => {});
}

async function restCall(pathWithQuery, { method = 'GET', token = null, body = undefined, prefer = undefined } = {}) {
  const headers = {
    apikey: SUPABASE_ANON_KEY,
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (prefer) headers.Prefer = prefer;

  const res = await fetch(`${SUPABASE_URL}/rest/v1/${pathWithQuery}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = text;
  }
  return { status: res.status, ok: res.ok, data: json };
}

const tempCreatedUserIds = [];
const insertedRecords = [];

async function run() {
  let userA;
  let userB;

  try {
    if (hasPairCredentials) {
      userA = await signInUser(process.env.TEST_USER_A_EMAIL, process.env.TEST_USER_A_PASSWORD);
      userB = await signInUser(process.env.TEST_USER_B_EMAIL, process.env.TEST_USER_B_PASSWORD);
    } else {
      const ts = Date.now();
      const passA = `SynthRls!A_${ts}`;
      const passB = `SynthRls!B_${ts}`;
      const emailA = `haven.rls.synth.a.${ts}@example.com`;
      const emailB = `haven.rls.synth.b.${ts}@example.com`;
      const idA = await createTempUser(emailA, passA);
      tempCreatedUserIds.push(idA);
      const idB = await createTempUser(emailB, passB);
      tempCreatedUserIds.push(idB);
      userA = await signInUser(emailA, passA);
      userB = await signInUser(emailB, passB);
    }

    const idemKey = `rls-verify-${Date.now()}`;
    const checkinId = randomUUID();
    const planItemId = randomUUID();
    const sessionId = randomUUID();
    const safetyPlanId = randomUUID();

    // 1. User A inserts synthetic rows across all 5 tables using anon + User A JWT
    const insIdem = await restCall('idempotency_records', {
      method: 'POST',
      token: userA.accessToken,
      prefer: 'return=representation',
      body: {
        user_id: userA.userId,
        operation: 'rls_smoke',
        idempotency_key: idemKey,
        request_fingerprint: 'fp_smoke_a',
        status_code: 201,
        response_json: { ok: true },
      },
    });
    assert.equal(insIdem.ok, true, `idempotency_records insert failed: ${insIdem.status} ${JSON.stringify(insIdem.data)}`);
    insertedRecords.push({
      table: 'idempotency_records',
      query: `idempotency_records?user_id=eq.${userA.userId}&operation=eq.rls_smoke&idempotency_key=eq.${encodeURIComponent(idemKey)}`,
      token: userA.accessToken,
    });

    const insCheckin = await restCall('checkins', {
      method: 'POST',
      token: userA.accessToken,
      prefer: 'return=representation',
      body: {
        id: checkinId,
        user_id: userA.userId,
        mood_polarity: 0,
        energy_level: 0,
        distress_intensity: 2,
        idempotency_key: idemKey,
      },
    });
    assert.equal(insCheckin.ok, true, `checkins insert failed: ${insCheckin.status} ${JSON.stringify(insCheckin.data)}`);
    insertedRecords.push({ table: 'checkins', query: `checkins?id=eq.${checkinId}`, token: userA.accessToken });

    const insPlan = await restCall('plan_items', {
      method: 'POST',
      token: userA.accessToken,
      prefer: 'return=representation',
      body: {
        id: planItemId,
        user_id: userA.userId,
        practice_id: 'prac-breath-01-paced-4-6',
        schedule_text: 'daily',
        status: 'planned',
        idempotency_key: idemKey,
      },
    });
    assert.equal(insPlan.ok, true, `plan_items insert failed: ${insPlan.status} ${JSON.stringify(insPlan.data)}`);
    insertedRecords.push({ table: 'plan_items', query: `plan_items?id=eq.${planItemId}`, token: userA.accessToken });

    const insSession = await restCall('practice_sessions_v2', {
      method: 'POST',
      token: userA.accessToken,
      prefer: 'return=representation',
      body: {
        session_id: sessionId,
        user_id: userA.userId,
        item_id: 'prac-breath-01-paced-4-6',
        item_version: 1,
        status: 'in_progress',
        checkpoints_json: [],
        idempotency_key: idemKey,
      },
    });
    assert.equal(insSession.ok, true, `practice_sessions_v2 insert failed: ${insSession.status} ${JSON.stringify(insSession.data)}`);
    insertedRecords.push({
      table: 'practice_sessions_v2',
      query: `practice_sessions_v2?session_id=eq.${sessionId}`,
      token: userA.accessToken,
    });

    const insSafety = await restCall('safety_plans_v2', {
      method: 'POST',
      token: userA.accessToken,
      prefer: 'return=representation',
      body: {
        plan_id: safetyPlanId,
        user_id: userA.userId,
        revision: 1,
        sections_json: { section1WarningSigns: ['synthetic-test-only'] },
        explicit_contact_storage_consent: false,
        idempotency_key: idemKey,
      },
    });
    assert.equal(insSafety.ok, true, `safety_plans_v2 insert failed: ${insSafety.status} ${JSON.stringify(insSafety.data)}`);
    insertedRecords.push({ table: 'safety_plans_v2', query: `safety_plans_v2?plan_id=eq.${safetyPlanId}`, token: userA.accessToken });

    // 2. Negative RLS checks: User B JWT MUST see 0 rows and CANNOT mutate or spoof User A rows
    const targetQueries = [
      { table: 'idempotency_records', q: `idempotency_records?user_id=eq.${userA.userId}`, patch: { status_code: 999 } },
      { table: 'checkins', q: `checkins?id=eq.${checkinId}`, patch: { distress_intensity: 9 } },
      { table: 'plan_items', q: `plan_items?id=eq.${planItemId}`, patch: { status: 'completed' } },
      { table: 'practice_sessions_v2', q: `practice_sessions_v2?session_id=eq.${sessionId}`, patch: { status: 'stopped' } },
      { table: 'safety_plans_v2', q: `safety_plans_v2?plan_id=eq.${safetyPlanId}`, patch: { explicit_contact_storage_consent: true } },
    ];

    for (const target of targetQueries) {
      const selB = await restCall(target.q, { method: 'GET', token: userB.accessToken });
      assert.equal(Array.isArray(selB.data) ? selB.data.length : 0, 0, `RLS SELECT leak on ${target.table}`);

      const updB = await restCall(target.q, {
        method: 'PATCH',
        token: userB.accessToken,
        prefer: 'return=representation',
        body: target.patch,
      });
      assert.equal(Array.isArray(updB.data) ? updB.data.length : 0, 0, `RLS UPDATE leak on ${target.table}`);

      const delB = await restCall(target.q, {
        method: 'DELETE',
        token: userB.accessToken,
        prefer: 'return=representation',
      });
      assert.equal(Array.isArray(delB.data) ? delB.data.length : 0, 0, `RLS DELETE leak on ${target.table}`);

      // Cross-user INSERT spoofing user_id = userA.userId MUST be rejected by RLS WITH CHECK
      const anonSel = await restCall(target.q, { method: 'GET', token: null });
      const anonCount = Array.isArray(anonSel.data) ? anonSel.data.length : 0;
      assert.equal(anonCount, 0, `Unauthenticated anon read leaked rows on ${target.table}`);
    }

    const spoofCheckin = await restCall('checkins', {
      method: 'POST',
      token: userB.accessToken,
      body: { id: randomUUID(), user_id: userA.userId, idempotency_key: `spoof-${Date.now()}` },
    });
    assert.equal(spoofCheckin.ok, false, 'RLS allowed cross-user INSERT on checkins');

    // 3. Unique / Conflict constraints (409)
    const dupIdem = await restCall('idempotency_records', {
      method: 'POST',
      token: userA.accessToken,
      body: {
        user_id: userA.userId,
        operation: 'rls_smoke',
        idempotency_key: idemKey,
        request_fingerprint: 'fp_mutated',
        status_code: 201,
        response_json: {},
      },
    });
    assert.equal(dupIdem.status, 409, `Expected 409 conflict on duplicate idempotency_records, got ${dupIdem.status}`);

    const dupSafetyRev = await restCall('safety_plans_v2', {
      method: 'POST',
      token: userA.accessToken,
      body: {
        plan_id: randomUUID(),
        user_id: userA.userId,
        revision: 1,
        sections_json: { section1WarningSigns: ['conflict'] },
        explicit_contact_storage_consent: false,
        idempotency_key: `${idemKey}-rev-dup`,
      },
    });
    assert.equal(dupSafetyRev.status, 409, `Expected 409 conflict on duplicate safety_plans_v2 revision, got ${dupSafetyRev.status}`);

    // 4. Live RLS verification on `sharing_grants` (active grantee read, mutation block, instant revocation)
    const grantId = randomUUID();
    const futureExpiry = new Date(Date.now() + 3600 * 1000).toISOString();
    const insGrant = await restCall('sharing_grants', {
      method: 'POST',
      token: userA.accessToken,
      prefer: 'return=representation',
      body: {
        grant_id: grantId,
        owner_id: userA.userId,
        grantee_id: userB.userId,
        grantee_role: 'caregiver',
        purpose: 'rls_smoke_share',
        scope_categories: ['plan_items'],
        allow_private_journals: false,
        allow_edit_records: false,
        expires_at: futureExpiry,
      },
    });
    assert.equal(insGrant.ok, true, `sharing_grants insert failed: ${insGrant.status} ${JSON.stringify(insGrant.data)}`);
    insertedRecords.push({ table: 'sharing_grants', query: `sharing_grants?grant_id=eq.${grantId}`, token: userA.accessToken });

    const grantSelB = await restCall(`sharing_grants?grant_id=eq.${grantId}`, { method: 'GET', token: userB.accessToken });
    assert.equal(Array.isArray(grantSelB.data) ? grantSelB.data.length : 0, 1, 'Grantee B should see active non-revoked grant');

    const grantPatchB = await restCall(`sharing_grants?grant_id=eq.${grantId}`, {
      method: 'PATCH',
      token: userB.accessToken,
      prefer: 'return=representation',
      body: { allow_private_journals: true },
    });
    assert.equal(Array.isArray(grantPatchB.data) ? grantPatchB.data.length : 0, 0, 'Grantee B must NOT mutate grant');

    const grantAnonSel = await restCall(`sharing_grants?grant_id=eq.${grantId}`, { method: 'GET', token: null });
    assert.equal(Array.isArray(grantAnonSel.data) ? grantAnonSel.data.length : 0, 0, 'Anon must NOT read sharing_grants');

    const revGrantA = await restCall(`sharing_grants?grant_id=eq.${grantId}`, {
      method: 'PATCH',
      token: userA.accessToken,
      prefer: 'return=representation',
      body: { revoked_at: new Date().toISOString() },
    });
    assert.equal(revGrantA.ok, true, `Owner A revoke grant failed: ${revGrantA.status}`);

    const grantAfterRevokeB = await restCall(`sharing_grants?grant_id=eq.${grantId}`, { method: 'GET', token: userB.accessToken });
    assert.equal(
      Array.isArray(grantAfterRevokeB.data) ? grantAfterRevokeB.data.length : 0,
      0,
      'Grantee B must immediately lose SELECT visibility after grant revocation',
    );

    // 5. Privilege escalation block on `role_assignments`
    const selfPromote = await restCall('role_assignments', {
      method: 'POST',
      token: userA.accessToken,
      body: { user_id: userA.userId, role: 'admin', reason: 'rls_smoke_escalation_attempt' },
    });
    assert.equal(selfPromote.ok, false, 'Privilege escalation on role_assignments MUST be denied');

    // 6. Append-only enforcement on `consent_events` (SELECT/INSERT allowed for owner, UPDATE/DELETE denied)
    const consentId = randomUUID();
    const insConsent = await restCall('consent_events', {
      method: 'POST',
      token: userA.accessToken,
      prefer: 'return=representation',
      body: {
        consent_id: consentId,
        user_id: userA.userId,
        purpose: 'guest_to_account_import',
        policy_version: '2.0.0',
        action: 'granted',
        metadata_json: { rls_smoke: true },
      },
    });
    assert.equal(insConsent.ok, true, `consent_events insert failed: ${insConsent.status} ${JSON.stringify(insConsent.data)}`);
    if (SERVICE_ROLE_KEY) {
      insertedRecords.push({ table: 'consent_events', query: `consent_events?consent_id=eq.${consentId}`, token: SERVICE_ROLE_KEY });
    }

    const updConsentA = await restCall(`consent_events?consent_id=eq.${consentId}`, {
      method: 'PATCH',
      token: userA.accessToken,
      prefer: 'return=representation',
      body: { action: 'revoked' },
    });
    assert.equal(updConsentA.ok, false, 'Append-only consent_events must deny authenticated UPDATE');

    const delConsentA = await restCall(`consent_events?consent_id=eq.${consentId}`, {
      method: 'DELETE',
      token: userA.accessToken,
      prefer: 'return=representation',
    });
    assert.equal(delConsentA.ok, false, 'Append-only consent_events must deny authenticated DELETE');

    console.log(
      '[verify:supabase-rls] PASS: Enforced owner/grantee RLS, privilege-escalation block, append-only consent_events, anon isolation, and 409 conflict constraints across 8 V2 tables.',
    );
  } finally {
    for (const item of insertedRecords.reverse()) {
      await restCall(item.query, { method: 'DELETE', token: item.token }).catch(() => {});
    }
    for (const uid of tempCreatedUserIds) {
      await deleteTempUser(uid);
    }
  }
}

run().catch((err) => {
  console.error('[verify:supabase-rls] FAILED:', err instanceof Error ? err.message : String(err));
  process.exit(1);
});
