#!/usr/bin/env node
/**
 * Haven V2.1 Automated End-to-End Journey Suite (`QA-002`)
 * Exercises full user lifecycle with synthetic data only:
 * 1. Signup/login + guest/invalid token rejection
 * 2. Guest vault -> ownership proof -> consented import
 * 3. Check-in create -> idempotent replay (200) -> payload conflict (409)
 * 4. Practice session start -> checkpoint & pause -> resume/complete (itemVersion locked)
 * 5. Safety Plan SAFE-06 consent gate (422) + revision conflict (409)
 * 6. Scoped Sharing Grant create -> active read -> private_journal_notes denied (403) -> revoke -> post-revoke read (410)
 * 7. Privacy Export (`DATA-04`) -> Privacy Delete (`DATA-05`) -> empty post-delete verification
 */

import assert from 'node:assert/strict';

process.env.NODE_ENV = 'test';
delete process.env.NEXT_PUBLIC_SUPABASE_URL;
delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const { POST: authPost } = await import('../apps/web-nextjs/src/app/api/v1/auth/route.ts');
const { GET: importGet, POST: importPost } = await import('../apps/web-nextjs/src/app/api/v2/import/route.ts');
const { GET: sessionsGet, POST: sessionsPost } = await import('../apps/web-nextjs/src/app/api/v2/sessions/route.ts');
const { PATCH: sessionItemPatch } = await import('../apps/web-nextjs/src/app/api/v2/sessions/[id]/route.ts');
const { POST: planItemsPost } = await import('../apps/web-nextjs/src/app/api/v2/plan-items/route.ts');
const {
  GET: sharingGet,
  POST: sharingPost,
  DELETE: sharingDelete,
} = await import('../apps/web-nextjs/src/app/api/v2/sharing-grants/route.ts');
const { POST: exportPost } = await import('../apps/web-nextjs/src/app/api/v2/privacy/export/route.ts');
const { POST: deletePost } = await import('../apps/web-nextjs/src/app/api/v2/privacy/delete/route.ts');
const {
  issueGuestOwnershipToken,
  loginUserAccount,
  registerUserAccount,
  saveGuestLocalDataCategory,
  signOutUserAccount,
} = await import('../apps/web-nextjs/src/clinical/auth-account.ts');

async function run() {
  const ts = Date.now();
  const patientEmail = `e2e.patient.${ts}@sanctuary.care`;
  const caregiverEmail = `e2e.caregiver.${ts}@sanctuary.care`;
  const password = 'SyntheticE2ePassword!2026';

  // 1. Account signup/login & unauthenticated/guest rejection
  const unauthRes = await sessionsGet(new Request('http://localhost:3000/api/v2/sessions'));
  assert.equal(unauthRes.status, 401);

  const guestRes = await sessionsGet(
    new Request('http://localhost:3000/api/v2/sessions', {
      headers: { Authorization: 'Bearer guest_local_only_token' },
    }),
  );
  assert.equal(guestRes.status, 403);

  const regPatient = await registerUserAccount({
    email: patientEmail,
    password,
    displayName: 'E2E Patient',
    disorderFocus: 'bipolar',
  });
  assert.equal(regPatient.ok, true);
  assert.ok(regPatient.session || regPatient.emailConfirmationRequired);

  const loginPatient = await loginUserAccount({ email: patientEmail, password });
  assert.equal(loginPatient.ok, true);
  const patientToken = loginPatient.session.accessToken;

  const regCaregiver = await registerUserAccount({
    email: caregiverEmail,
    password,
    displayName: 'E2E Caregiver',
    disorderFocus: 'anxiety',
  });
  assert.equal(regCaregiver.ok, true);
  const loginCaregiver = await loginUserAccount({ email: caregiverEmail, password });
  assert.equal(loginCaregiver.ok, true);
  const caregiverToken = loginCaregiver.session.accessToken;
  const caregiverId = loginCaregiver.session.user.userId;

  // 2. Guest local vault + ownership proof -> consented import
  const guestId = `e2e_guest_${ts}`;
  saveGuestLocalDataCategory(guestId, 'plan_items', [{ practiceId: 'prac-breath-01-paced-4-6' }]);
  const guestProof = issueGuestOwnershipToken(guestId);

  const importForbidden = await importGet(
    new Request(`http://localhost:3000/api/v2/import?guestUserId=${guestId}`),
  );
  assert.equal(importForbidden.status, 403);

  const importOk = await importPost(
    new Request('http://localhost:3000/api/v2/import', {
      method: 'POST',
      headers: { Authorization: `Bearer ${patientToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        guestUserId: guestId,
        guestOwnershipToken: guestProof,
        explicitConsentGranted: true,
        consentedCategories: ['plan_items'],
        idempotencyKey: `e2e-import-${ts}`,
        wipeGuestLocalAfterImport: true,
      }),
    }),
  );
  assert.equal(importOk.status, 200);
  const importJson = await importOk.json();
  assert.equal(importJson.status, 'imported');
  assert.equal(importJson.guestLocalWiped, true);

  // 3. Check-in create (201) -> replay (200) -> payload conflict (409) & Plan item create
  const checkinRes1 = await sessionsPost(
    new Request('http://localhost:3000/api/v2/sessions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${patientToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        entityType: 'checkin',
        idempotencyKey: `e2e-chk-${ts}`,
        payload: { moodPolarity: 0, energyLevel: 0, distressIntensity: 2, sleepHours: 7.5 },
      }),
    }),
  );
  assert.equal(checkinRes1.status, 201);

  const checkinReplay = await sessionsPost(
    new Request('http://localhost:3000/api/v2/sessions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${patientToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        entityType: 'checkin',
        idempotencyKey: `e2e-chk-${ts}`,
        payload: { moodPolarity: 0, energyLevel: 0, distressIntensity: 2, sleepHours: 7.5 },
      }),
    }),
  );
  assert.equal(checkinReplay.status, 200);

  const checkinConflict = await sessionsPost(
    new Request('http://localhost:3000/api/v2/sessions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${patientToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        entityType: 'checkin',
        idempotencyKey: `e2e-chk-${ts}`,
        payload: { moodPolarity: -2, energyLevel: 2, distressIntensity: 6, sleepHours: 4.0 },
      }),
    }),
  );
  assert.equal(checkinConflict.status, 409);

  const planRes = await planItemsPost(
    new Request('http://localhost:3000/api/v2/plan-items', {
      method: 'POST',
      headers: { Authorization: `Bearer ${patientToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        idempotencyKey: `e2e-plan-${ts}`,
        practiceId: 'prac-breath-01-paced-4-6',
        schedule: '08:00',
      }),
    }),
  );
  assert.equal(planRes.status, 201);

  // 4. Practice session start -> pause -> resume -> complete (itemVersion locked)
  const sessStart = await sessionsPost(
    new Request('http://localhost:3000/api/v2/sessions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${patientToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        entityType: 'practice_session',
        idempotencyKey: `e2e-sess-start-${ts}`,
        payload: { itemId: 'prac-breath-01-paced-4-6' },
      }),
    }),
  );
  assert.equal(sessStart.status, 201);
  const sessData = await sessStart.json();
  const sessId = sessData.record.sessionId;
  const lockedVersion = sessData.record.itemVersion;
  const firstStepId = sessData.record.stepsSnapshot[0].id;

  const sessPause = await sessionItemPatch(
    new Request(`http://localhost:3000/api/v2/sessions/${sessId}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${patientToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        idempotencyKey: `e2e-sess-pause-${ts}`,
        stepCheckpoint: { stepId: firstStepId, outcome: 'completed' },
        lifecycleTransition: 'pause',
      }),
    }),
    { params: Promise.resolve({ id: sessId }) },
  );
  assert.equal(sessPause.status, 200);
  const pauseJson = await sessPause.json();
  assert.equal(pauseJson.record.status, 'paused');
  assert.equal(pauseJson.record.itemVersion, lockedVersion);

  const sessResume = await sessionItemPatch(
    new Request(`http://localhost:3000/api/v2/sessions/${sessId}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${patientToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        idempotencyKey: `e2e-sess-resume-${ts}`,
        lifecycleTransition: 'resume',
      }),
    }),
    { params: Promise.resolve({ id: sessId }) },
  );
  assert.equal(sessResume.status, 200);

  for (let idx = 1; idx < sessData.record.stepsSnapshot.length; idx++) {
    const step = sessData.record.stepsSnapshot[idx];
    const cpRes = await sessionItemPatch(
      new Request(`http://localhost:3000/api/v2/sessions/${sessId}`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${patientToken}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          idempotencyKey: `e2e-sess-step-${idx}-${ts}`,
          stepCheckpoint: { stepId: step.id, outcome: 'completed' },
        }),
      }),
      { params: Promise.resolve({ id: sessId }) },
    );
    assert.equal(cpRes.status, 200);
  }

  const sessComplete = await sessionItemPatch(
    new Request(`http://localhost:3000/api/v2/sessions/${sessId}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${patientToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        idempotencyKey: `e2e-sess-complete-${ts}`,
        lifecycleTransition: 'complete',
      }),
    }),
    { params: Promise.resolve({ id: sessId }) },
  );
  assert.equal(sessComplete.status, 200);
  const completeJson = await sessComplete.json();
  assert.equal(completeJson.record.status, 'completed');
  assert.equal(completeJson.record.itemVersion, lockedVersion);

  // 5. Safety Plan consent guard (422) + save (201) + revision conflict (409)
  const spNoConsent = await sessionsPost(
    new Request('http://localhost:3000/api/v2/sessions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${patientToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        entityType: 'safety_plan',
        idempotencyKey: `e2e-sp-noconsent-${ts}`,
        payload: {
          expectedRevision: 0,
          section4TrustedContacts: [{ name: 'Trusted Person', phone: '0900000000', relationship: 'Sibling' }],
          explicitContactStorageConsent: false,
        },
      }),
    }),
  );
  assert.equal(spNoConsent.status, 422);

  const spCreate = await sessionsPost(
    new Request('http://localhost:3000/api/v2/sessions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${patientToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        entityType: 'safety_plan',
        idempotencyKey: `e2e-sp-1-${ts}`,
        payload: {
          expectedRevision: 0,
          section1WarningSigns: ['Early waking'],
          explicitContactStorageConsent: true,
        },
      }),
    }),
  );
  assert.equal(spCreate.status, 201);

  const spConflict = await sessionsPost(
    new Request('http://localhost:3000/api/v2/sessions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${patientToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        entityType: 'safety_plan',
        idempotencyKey: `e2e-sp-2-${ts}`,
        payload: {
          expectedRevision: 0,
          section1WarningSigns: ['Stale edit'],
          explicitContactStorageConsent: true,
        },
      }),
    }),
  );
  assert.equal(spConflict.status, 409);

  // 6. Sharing Grant create -> granted read -> private journals 403 -> revoke -> 410
  const grantCreate = await sharingPost(
    new Request('http://localhost:3000/api/v2/sharing-grants', {
      method: 'POST',
      headers: { Authorization: `Bearer ${patientToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        grantId: `e2e_grant_${ts}`,
        granteeUserId: caregiverId,
        granteeRole: 'caregiver',
        allowedScopes: ['safety_plan'],
      }),
    }),
  );
  assert.equal(grantCreate.status, 201);

  const grantReadOk = await sharingGet(
    new Request(`http://localhost:3000/api/v2/sharing-grants?grantId=e2e_grant_${ts}&scope=safety_plan`, {
      headers: { Authorization: `Bearer ${caregiverToken}` },
    }),
  );
  assert.equal(grantReadOk.status, 200);

  const grantJournalDenied = await sharingGet(
    new Request(`http://localhost:3000/api/v2/sharing-grants?grantId=e2e_grant_${ts}&scope=private_journal_notes`, {
      headers: { Authorization: `Bearer ${caregiverToken}` },
    }),
  );
  assert.equal(grantJournalDenied.status, 403);

  const grantRevoke = await sharingDelete(
    new Request(`http://localhost:3000/api/v2/sharing-grants?grantId=e2e_grant_${ts}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${patientToken}` },
    }),
  );
  assert.equal(grantRevoke.status, 200);

  const grantAfterRevoke = await sharingGet(
    new Request(`http://localhost:3000/api/v2/sharing-grants?grantId=e2e_grant_${ts}&scope=safety_plan`, {
      headers: { Authorization: `Bearer ${caregiverToken}` },
    }),
  );
  assert.equal(grantAfterRevoke.status, 410);

  // 7. Privacy Export (`DATA-04`) -> Privacy Delete (`DATA-05`) -> clean verification
  const exportRes = await exportPost(
    new Request('http://localhost:3000/api/v2/privacy/export', {
      method: 'POST',
      headers: { Authorization: `Bearer ${patientToken}` },
    }),
  );
  assert.equal(exportRes.status, 200);
  const exportJson = await exportRes.json();
  assert.ok(exportJson.bundle.nonDiagnosticNoticeVi.length > 0);
  assert.equal(exportJson.bundle.checkins.length, 1);
  assert.equal(exportJson.bundle.sessions.length, 1);

  const deleteRes = await deletePost(
    new Request('http://localhost:3000/api/v2/privacy/delete', {
      method: 'POST',
      headers: { Authorization: `Bearer ${patientToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ confirmDelete: true }),
    }),
  );
  assert.equal(deleteRes.status, 200);
  const deleteJson = await deleteRes.json();
  assert.equal(deleteJson.result.deleted, true);

  const exportAfterDelete = await exportPost(
    new Request('http://localhost:3000/api/v2/privacy/export', {
      method: 'POST',
      headers: { Authorization: `Bearer ${patientToken}` },
    }),
  );
  assert.equal(exportAfterDelete.status, 200);
  const postDeleteJson = await exportAfterDelete.json();
  assert.equal(postDeleteJson.bundle.checkins.length, 0);
  assert.equal(postDeleteJson.bundle.sessions.length, 0);
  assert.equal(postDeleteJson.bundle.planItems.length, 0);

  // Cleanup sessions via auth logout
  await authPost(
    new Request('http://localhost:3000/api/v1/auth', {
      method: 'POST',
      headers: { Authorization: `Bearer ${patientToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'logout' }),
    }),
  );
  signOutUserAccount({ sessionTokenToRevoke: caregiverToken });

  console.log('[test:e2e:v21] PASS: All 7 E2E journey stages verified cleanly with synthetic data.');
}

run().catch((err) => {
  console.error('[test:e2e:v21] FAILED:', err);
  process.exit(1);
});
