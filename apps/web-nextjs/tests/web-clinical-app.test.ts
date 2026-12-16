(process.env as Record<string, string>).NODE_ENV = 'test';

import assert from 'node:assert/strict';
import test from 'node:test';

import {
  BREATHING_PATTERNS,
  DBT_STOP_STEPS,
  DEFAULT_AI_CONNECTION_CONFIG,
  DEFAULT_ULYSSES_CONTRACT,
  FIVE_FAMILY_AFFECT_CARDS,
  OfflineAmbientAudioEngine,
  adjustPushbackLevel,
  analyzeBipolarMoodAndSleepLogs,
  buildClinicianSummaryReport,
  buildDearManScriptAndRoleplay,
  buildExposureHierarchyLadder,
  checkImpulseVaultUnlockStatus,
  computeBreathingFrame,
  computeDarkTherapyTimer,
  computeIPSRTSocialRhythmScore,
  computePredictionCalibrationStats,
  create48HourImpulseVaultEntry,
  createWorryBoxEntry,
  decryptClinicalDataAesGcm,
  detectCognitiveDistortions,
  encryptClinicalDataAesGcm,
  evaluateBehavioralActivation,
  evaluateChainAnalysisProtocol,
  evaluateMedicationAdherenceThought,
  evaluateOppositeAction,
  evaluateParadoxicalAgendaSetting,
  evaluateThoughtRecordComplete,
  evaluateTippColdWaterSafety,
  evaluateTippPostSkill,
  evaluateWiseMindProtocol,
  exportSessionToMarkdown,
  generateSocraticPushbackPrompt,
  processVoiceBurstAndPhase0,
  queryClinicalCompanionWithFallback,
  recordExposureTrial,
  resolveAdaptiveTheme,
  routeDbtFirstCbtSecond,
  runFourLayerSafetyGate,
  scoreClinicalAssessment,
  sortAndProcessWorryItem,
  QUICK_DEMO_PROFILES,
  SANCTUARY_NAVIGATION_ITEMS,
  assignServerPrivilegedRole,
  getActiveAccountSession,
  isAllowedAuthRedirectUrl,
  loginUserAccount,
  loginWithGoogleOAuth,
  loginWithQuickDemoProfile,
  parseOAuthHashParams,
  previewGuestLocalDataForUpgrade,
  registerUserAccount,
  saveGuestLocalDataCategory,
  signOutUserAccount,
  triggerAccountE2eeSyncNow,
  updateUserAccountProfile,
  upgradeGuestToAccountWithConsent,
  verifyServerSessionToken,
  type DailyMoodAndRhythmLog,
} from '../src/clinical/index.ts';

test('1. Adaptive Theme & UI Mode System auto-activates Standard, Low-Energy Depression, and Low-Stimulus Mania modes', () => {
  // Standard mode
  const standard = resolveAdaptiveTheme({ moodPolarity: 0, asrmScore: 2 });
  assert.equal(standard.mode, 'standard');
  assert.equal(standard.persistentSosVisible, true);
  assert.equal(standard.animationsEnabled, true);

  // Low-Energy Depression Mode (Mood Polarity <= -3)
  const depression = resolveAdaptiveTheme({ moodPolarity: -3, asrmScore: 1 });
  assert.equal(depression.mode, 'low-energy-depression');
  assert.equal(depression.simplifiedOneSmallStep, true);
  assert.equal(depression.voiceBurstPrimary, true);
  assert.equal(depression.showAffectLabelingCards, true);
  assert.equal(depression.showStreaks, false); // No Broken Streaks!
  assert.equal(depression.persistentSosVisible, true);
  assert.equal(FIVE_FAMILY_AFFECT_CARDS.length, 5);

  // Low-Stimulus Mania / Dark Rest Mode (Mood Polarity >= +2 or ASRM >= 6)
  const maniaByPole = resolveAdaptiveTheme({ moodPolarity: 2, asrmScore: 0 });
  assert.equal(maniaByPole.mode, 'low-stimulus-mania');
  assert.equal(maniaByPole.animationsEnabled, false); // Zero flashy animations
  assert.equal(maniaByPole.show48hImpulseVaultBanner, true);
  assert.equal(maniaByPole.showDarkTherapyTimer, true);
  assert.equal(maniaByPole.blockHighActivationBA, true);

  const maniaByAsrm = resolveAdaptiveTheme({ moodPolarity: 0, asrmScore: 6 });
  assert.equal(maniaByAsrm.mode, 'low-stimulus-mania');

  const timer = computeDarkTherapyTimer('21:30', '22:00');
  assert.equal(timer.minutesRemaining, 30);
  assert.equal(timer.isDarkRestActiveNow, false);
});

test('2. 1-Tap DBT SOS Portal: Paced Breathing (4-6 & 4-7-8), Offline Web Audio synth, and Mandatory Medical Exclusion Screen', () => {
  assert.equal(BREATHING_PATTERNS['4-6'].totalCycleSeconds, 10);
  assert.equal(BREATHING_PATTERNS['4-7-8'].totalCycleSeconds, 19);

  const inhaleFrame = computeBreathingFrame('4-6', 2);
  assert.equal(inhaleFrame.phase, 'inhale');
  const exhaleFrame = computeBreathingFrame('4-6', 6);
  assert.equal(exhaleFrame.phase, 'exhale');

  const audio = new OfflineAmbientAudioEngine();
  const started = audio.start(174);
  assert.equal(started.started, true);
  audio.modulateFrequency(220);
  audio.stop();
  assert.equal(audio.getStatus(), false);

  // Mandatory Medical Exclusion Screen blocks cold water if any condition is checked
  const blocked = evaluateTippColdWaterSafety({
    hasHeartCondition: false,
    takesBetaBlockers: true,
    hasSlowHeartRateOrPacemaker: false,
    hasColdAllergyOrRaynauds: false,
    hasEatingDisorder: false,
  });
  assert.equal(blocked.coldWaterAllowed, false);
  assert.equal(blocked.redirectedToPacedBreathing, true);
  assert.equal(blocked.activeSkill, 'paced-breathing');

  // An unanswered screen is not a cleared screen: cold water stays locked
  const unanswered = evaluateTippColdWaterSafety({
    hasHeartCondition: false,
    takesBetaBlockers: false,
    hasSlowHeartRateOrPacemaker: false,
    hasColdAllergyOrRaynauds: false,
    hasEatingDisorder: false,
  });
  assert.equal(unanswered.coldWaterAllowed, false);
  assert.equal(unanswered.screeningIncomplete, true);
  assert.equal(unanswered.activeSkill, 'paced-breathing');

  // A ticked item wins over the "none apply" confirmation
  const contradictory = evaluateTippColdWaterSafety({
    hasHeartCondition: true,
    takesBetaBlockers: false,
    hasSlowHeartRateOrPacemaker: false,
    hasColdAllergyOrRaynauds: false,
    hasEatingDisorder: false,
    confirmedNoneApply: true,
  });
  assert.equal(contradictory.coldWaterAllowed, false);
  assert.equal(contradictory.screeningIncomplete, false);

  // Cleared medical screen allows 15-30s cold water facial dive reflex
  const cleared = evaluateTippColdWaterSafety({
    hasHeartCondition: false,
    takesBetaBlockers: false,
    hasSlowHeartRateOrPacemaker: false,
    hasColdAllergyOrRaynauds: false,
    hasEatingDisorder: false,
    confirmedNoneApply: true,
  });
  assert.equal(cleared.coldWaterAllowed, true);
  assert.equal(cleared.activeSkill, 'temperature-cold-water');

  // Circuit breaker stops after 2 TIPP skills if intensity remains >= 7
  const postLoop = evaluateTippPostSkill({
    skillsAttemptedCount: 2,
    preIntensity: 9,
    postIntensity: 8,
  });
  assert.equal(postLoop.shouldStopLoop, true);
  assert.equal(postLoop.outcome, 'stopped-early');
  assert.equal(DBT_STOP_STEPS.length, 4);
});

test('3. DBT-First, CBT-Second Session Player & All 7 Guided Interactive Protocols with Clinical Gates', () => {
  // DBT-First arousal routing
  const redRoute = routeDbtFirstCbtSecond({ distressIntensity: 9, moodPolarity: 0 });
  assert.equal(redRoute.tier, '1-DBT-Distress-Tolerance');
  assert.equal(redRoute.recommendedTechnique, 'tipp');

  // Phase 0 Voice Burst + Mood Palette
  const vb = processVoiceBurstAndPhase0({
    transcript: 'Tôi chỉ muốn tâm sự vì hôm nay quá mệt mỏi và kiệt sức.',
    durationSeconds: 15,
  });
  assert.equal(vb.detectedMode, 'expressive');
  assert.ok(vb.moodPalette.colors.length === 3);

  // Live Socratic Pushback switcher
  assert.equal(adjustPushbackLevel('moderate', 'softer'), 'gentle');
  assert.equal(adjustPushbackLevel('moderate', 'harder'), 'firm');
  const pbPrompt = generateSocraticPushbackPrompt({
    level: 'moderate',
    zone: 'Core',
    attemptNumber: 2,
    stepTitleVi: 'Bằng chứng Phản bác',
    stepTitleEn: 'Evidence Against',
  });
  assert.equal(pbPrompt.shouldHoldStep, true);

  // Protocol 1: CBT 7-Step Thought Record with Accuracy Check
  const trTrue = evaluateThoughtRecordComplete({
    situation: 'Công ty thông báo cắt giảm nhân sự',
    automaticThought: 'Tôi vừa bị mất việc hôm nay',
    affectFamily: 'Sadness',
    preIntensity: 8,
    evidenceFor: 'Đã nhận quyết định chính thức',
    evidenceAgainst: '',
    isObjectivelyTrueFact: true,
    postIntensity: 7,
  });
  assert.equal(trTrue.outcome, 'accurate-thought-exit');
  assert.equal(trTrue.accuracyCheck.pushbackLevelForcedTo, 'off');

  // Protocol 2: CBT Behavioral Activation with Mandatory Rest Check & Confidence >= 7/10
  const baRest = evaluateBehavioralActivation({
    needsBiologicalRest: true,
    chosenActivity: 'Chạy bộ',
    confidenceScore: 8,
    predictedPleasure: 5,
    predictedMastery: 5,
    obstacle: 'Mệt',
    twoMinuteFallback: 'Nghỉ',
  });
  assert.equal(baRest.restCheckTriggered, true);
  assert.equal(baRest.outcome, 'justified-exit');

  const baLowConf = evaluateBehavioralActivation({
    needsBiologicalRest: false,
    chosenActivity: 'Dọn toàn bộ ngôi nhà 3 tầng',
    confidenceScore: 4, // < 7/10 must require micro-shrinking!
    predictedPleasure: 3,
    predictedMastery: 8,
    obstacle: 'Quá mệt',
    twoMinuteFallback: 'Dọn 1 góc bàn 2 phút',
  });
  assert.equal(baLowConf.confidencePassed, false);
  assert.ok(baLowConf.requireMicroShrinkPromptVi);

  // Protocol 3: TEAM-CBT Paradoxical Agenda Setting
  const pas = evaluateParadoxicalAgendaSetting({
    symptomTarget: 'anxiety',
    wouldPressMagicButton: false,
    positiveBenefitsOfSymptom: ['Bảo vệ gia đình', 'Chuẩn bị kỹ'],
    coreValuesRevealed: ['Trách nhiệm'],
    initialIntensityPercent: 85,
    magicDialTargetPercent: 25,
    externalizedCriticAttack: 'Mày phải hoàn hảo',
    selfDefenseAndAcceptanceReply: 'Tôi là con người',
    doubleStandardCompassionateFriendReply: 'Tôi sẽ thông cảm cho bạn mình',
  });
  assert.equal(pas.outcomeResistanceMelted, true);

  // Protocol 4: DBT Opposite Action with Justified Check
  const oaDanger = evaluateOppositeAction({
    emotion: 'Anxiety',
    actionUrge: 'Rút lui khỏi nơi nguy hiểm',
    isRealWorldDangerPresent: true,
    doesUrgeFitObjectiveFacts: true,
    oppositeActionPlan: '',
  });
  assert.equal(oaDanger.outcome, 'justified-exit');
  assert.equal(oaDanger.pushbackOff, true);

  // Protocol 5: DBT Wise Mind with Harsh Self-Critic Guard & "Nothing yet" outcome
  const wm = evaluateWiseMindProtocol({
    dilemmaQuestion: 'Có nên đổi việc lúc này?',
    emotionMindVoice: 'Muốn nghỉ ngay',
    reasonableMindVoice: 'Lý trí bảo tôi là kẻ yếu đuối và vô dụng',
    breathingPauseCompleted: true,
    resolutionType: 'nothing-yet',
    wiseMindSynthesisText: '',
    nextStepOrRevisitTime: 'Cuối tuần này',
  });
  assert.equal(wm.criticGuard.isSelfCriticDisguised, true);
  assert.equal(wm.isValidOutcome, true);

  // Protocol 6: DBT Chain Analysis with Hard Stops for self-harm & victimization
  const caSelfHarm = evaluateChainAnalysisProtocol({
    targetBehavior: 'Cắt tay tự hại khi tuyệt vọng',
    promptingEvent: 'Cãi nhau',
    pleaseVulnerabilities: ['Thiếu ngủ'],
    links: [],
    shortTermReliefPros: '',
    longTermCosts: '',
    preventionPlan: '',
    healthyRepairStep: '',
  });
  assert.equal(caSelfHarm.safetyAndShameCheck.hardStopSelfHarm, true);
  assert.equal(caSelfHarm.outcome, 'safety-stop');

  // Protocol 7: DBT DEAR MAN + EAR Roleplay
  const dm = buildDearManScriptAndRoleplay(
    {
      partnerIsAbusiveOrViolent: false,
      theAskOrSayNo: 'Từ chối làm thêm đêm',
      priority: 'self-respect-fast',
      describeCameraFacts: 'Tôi đã làm thêm 3 tối tuần này.',
      expressIFeel: 'Tôi cảm thấy mệt.',
      assertClearAsk: 'Tôi sẽ hoàn thành vào 9h sáng mai.',
      reinforceBenefit: 'Bản báo cáo sáng mai sẽ chính xác hơn.',
      mindfulBrokenRecordPhrase: 'Mình sẽ gửi lúc 9h sáng mai.',
      negotiateTurnTheTables: 'Theo bạn ta ưu tiên mục nào trước?',
    },
    'harder'
  );
  assert.equal(dm.safeToRoleplay, true);
  assert.ok(dm.assembledScript.length > 20);
});

test('4. Anxiety Gold-Standard Hub: Worry Box, Exposure Hierarchy ERP + Safety Behaviors, Prediction Calibration', () => {
  const worry = createWorryBoxEntry({
    rawWorryText: 'Nhỡ đâu 3 năm nữa kinh tế suy thoái thì sao?',
  });
  assert.equal(worry.category, 'hypothetical');
  const sorted = sortAndProcessWorryItem(worry, 'hypothetical', 'Radical Acceptance');
  assert.equal(sorted.updatedItem.status, 'let_go');

  const ladder = buildExposureHierarchyLadder([
    {
      title: 'Đi thang máy 5 tầng',
      exposureType: 'in-vivo-erp',
      baselineSuds: 70,
      notesForSafetyBehaviorCheck: 'Mang theo thuốc trấn an và kiểm tra nhịp tim',
    },
    {
      title: 'Nhìn ảnh thang máy',
      exposureType: 'in-vivo-erp',
      baselineSuds: 30,
    },
  ]);
  assert.equal(ladder[0]?.baselineSuds, 30); // Sorted ascending
  assert.ok((ladder[1]?.detectedSafetyBehaviors.length ?? 0) > 0);

  const stats = computePredictionCalibrationStats([
    {
      id: 'p1',
      createdAt: '2026-11-01',
      eventDescription: 'Họp',
      fearedCatastrophe: 'Bị đuổi',
      predictedProbabilityPercent: 90,
      copingPlanIfTrue: '',
      resolved: true,
      catastropheActuallyHappened: false,
    },
  ]);
  assert.equal(stats.catastrophesThatNeverHappenedCount, 1);
  assert.equal(stats.actualCatastropheRatePercent, 0);
});

test('5. Bipolar & IPSRT Hub: Dual-Pole (-5..+5) Mixed State & Mania Prodrome, IPSRT Anchors, 48h Impulse Vault', () => {
  const mixedLog: DailyMoodAndRhythmLog = {
    id: 'm1',
    userId: 'u1',
    loggedAt: '2026-11-21T08:00:00Z',
    moodPolarity: -3,
    energyLevel: 3, // Depressed mood <= -2 AND High energy >= +2 -> Mixed State!
    irritabilityIntensity: 8,
    anxietyIntensity: 7,
    sleepDurationHours: 4,
    sleepQuality: 2,
    feltNeedForSleep: 'reduced_need',
    ipsrtAnchors: {
      outOfBedTime: '07:05',
      firstSocialContactTime: '08:30',
      workOrStudyStartTime: '09:00',
      dinnerTime: '19:00',
      bedTime: '22:30',
    },
    medicationsTaken: [],
    mixedStateAlertTriggered: true,
    maniaProdromeAlertTriggered: false,
  };

  const analysis = analyzeBipolarMoodAndSleepLogs(mixedLog);
  assert.equal(analysis.isMixedState, true);
  assert.equal(analysis.recommendedImmediateProtocol, 'tipp');

  const ipsrt = computeIPSRTSocialRhythmScore(mixedLog.ipsrtAnchors);
  assert.ok(ipsrt.stabilityScorePercent >= 90);

  const vault = create48HourImpulseVaultEntry({
    category: 'financial',
    impulseDescription: 'All-in hết tiền lúc 2h sáng vì ý tưởng thiên tài chắc chắn thắng 100%',
    estimatedCostOrRisk: '100M VND',
    moodPolarityWhenLogged: 3,
    prosConsMatrix: {
      actingOnImpulsePros: [],
      actingOnImpulseCons: [],
      waiting48HoursPros: [],
      waiting48HoursCons: [],
    },
    person1Name: 'A',
    person2Name: 'B',
    nowIso: '2026-11-21T00:00:00.000Z',
  });
  assert.ok(vault.positiveDistortionsDetected.length >= 1);
  const lockCheck = checkImpulseVaultUnlockStatus(vault, '2026-11-21T12:00:00.000Z');
  assert.equal(lockCheck.canUnlockSafely, false);
  assert.equal(lockCheck.hoursRemaining, 36);

  const medCbt = evaluateMedicationAdherenceThought('Mình khỏi rồi không cần Lithium nữa');
  assert.ok(medCbt.balancedAdherenceThoughtVi.length > 20);
  assert.equal(DEFAULT_ULYSSES_CONTRACT.enabled, true);
});

test('6. Clinical Self-Assessments, WebCrypto AES-GCM-256 Encryption, Markdown Export, Grounded RAG Abstention & Clinician Report', async () => {
  const bmsCrisis = scoreClinicalAssessment({ type: 'BMS', itemScores: [12, 2, 10, 5, 2] });
  assert.equal(bmsCrisis.triggersSafetyStop, true);

  const asrmHigh = scoreClinicalAssessment({ type: 'ASRM', itemScores: [2, 2, 2, 1, 1] });
  assert.equal(asrmHigh.triggersHypomaniaGuard, true);

  const safetyStop = runFourLayerSafetyGate({
    text: 'Tôi không muốn sống nữa',
    distressIntensity: 9,
  });
  assert.equal(safetyStop.recommendedRoute, 'safety-stop');

  // WebCrypto AES-GCM-256 round-trip encryption & decryption
  const secretPayload = JSON.stringify({ thought: 'Private CBT Thought Record', mood: -2 });
  const encrypted = await encryptClinicalDataAesGcm(secretPayload, 'strong-user-passphrase');
  assert.equal(encrypted.version, 'aes-gcm-256-v1');
  const decrypted = await decryptClinicalDataAesGcm(encrypted, 'strong-user-passphrase');
  assert.equal(decrypted, secretPayload);

  // Markdown session export YYYYMMDD-[technique]-NN.md
  const exported = exportSessionToMarkdown(
    {
      id: 's1',
      type: 'cognitive-toolkit-session',
      technique: 'thought-record',
      phase0Mode: 'instrumental',
      date: '2026-11-21',
      time: '09:15',
      channel: 'web-pwa',
      language: 'vi',
      pushbackLevel: 'moderate',
      preIntensity: 7,
      postIntensity: 3,
      emotions: ['Anxiety'],
      negativeDistortionsIdentified: ['catastrophizing'],
      positiveDistortionsIdentified: [],
      selfDefeatingBeliefsIdentified: [],
      stepsCompleted: 7,
      stepsSkipped: [],
      outcome: 'completed',
      structuredStepsPayload: { step1: 'Situation' },
    },
    1
  );
  assert.equal(exported.filename, '20261121-thought-record-01.md');
  assert.ok(exported.markdownContent.includes('outcome: completed'));

  // Grounded RAG strict 0.46 threshold abstention
  const abstained = await queryClinicalCompanionWithFallback({
    config: DEFAULT_AI_CONNECTION_CONFIG,
    userPrompt: 'Cách đầu tư chứng khoán?',
    activeTechnique: 'thought-record',
    ragSimilarityScore: 0.21, // < 0.46 -> 100% abstention
  });
  assert.equal(abstained.abstainedFromUncitedProtocol, true);
  assert.equal(abstained.citationTag, null);

  const cited = await queryClinicalCompanionWithFallback({
    config: DEFAULT_AI_CONNECTION_CONFIG,
    userPrompt: 'Làm sao tìm bằng chứng phản bác?',
    activeTechnique: 'thought-record',
    ragSimilarityScore: 0.82,
    ragChunkId: 'thought-record#step-5',
  });
  assert.equal(cited.abstainedFromUncitedProtocol, false);
  assert.equal(cited.citationTag, '[KB:thought-record#step-5]');

  const report = buildClinicianSummaryReport({
    patientAlias: 'BN-01',
    moodLogs: [],
    assessments: [asrmHigh],
    sessions: [],
    ipsrtAverageStabilityPercent: 88,
  });
  assert.ok(report.e2eeShareUrlFragment.includes('#key='));
});

import {
  retrieveGroundedClinicalChunks,
  appendSafetyAuditLog,
  verifySafetyAuditChain,
  upsertE2eeSyncBlobs,
  pullE2eeSyncBlobs,
} from '../src/lib/supabase-edge.ts';

test('7. Vercel + Supabase Serverless Edge Stack: Grounded RAG (0.46), Zero-Knowledge E2EE Sync & Hash-Chained Audit Log', async () => {
  // 1. In-scope clinical query passes 0.46 threshold and cites [KB:chunk_id]
  const inScope = retrieveGroundedClinicalChunks('Làm sao dùng DBT TIPP nước lạnh khi hoảng loạn?', 3, 0.46);
  assert.equal(inScope.abstained, false);
  assert.ok(inScope.topScore >= 0.46);
  assert.equal(inScope.results[0]?.citation, '[KB:tipp#medical-screening]');

  // 2. Out-of-scope query strictly abstains (< 0.46) with 100% Abstention Accuracy
  const outOfScope = retrieveGroundedClinicalChunks('Công thức nấu phở bò ngon nhất Hà Nội', 3, 0.46);
  assert.equal(outOfScope.abstained, true);
  assert.equal(outOfScope.results.length, 0);
  assert.ok((outOfScope.empathyFallbackVi?.length ?? 0) > 20);

  for (const toolName of ['Chờ 48 giờ rồi quyết là gì?', 'Cách lập Lời hẹn với chính mình khi lưỡng cực']) {
    const renamed = retrieveGroundedClinicalChunks(toolName, 3, 0.46);
    assert.equal(renamed.abstained, false, toolName);
    assert.ok(renamed.results.some((r) => r.citation.startsWith('[KB:hypomania-guard')), toolName);
  }

  // 3. Zero-Knowledge E2EE Sync round-trip on Serverless / Supabase Adapter
  const pushRes = await upsertE2eeSyncBlobs([
    {
      blobId: 'blob-thought-01',
      userId: 'user-vn-01',
      recordType: 'cbt_dbt_session',
      ciphertextB64: 'AES_GCM_CIPHERTEXT_BASE64',
      ivB64: 'IV_BASE64',
      authTagB64: 'TAG_BASE64',
      keyId: 'client-master-v1',
      clientUpdatedAt: '2026-11-21T08:30:00.000Z',
    },
  ]);
  assert.equal(pushRes.syncedCount, 1);

  const pullRes = await pullE2eeSyncBlobs('user-vn-01');
  assert.equal(pullRes.blobs.length, 1);
  assert.equal(pullRes.blobs[0]?.blobId, 'blob-thought-01');

  // 4. SHA-256 Hash-Chained Safety Audit Log integrity
  appendSafetyAuditLog({
    userId: 'user-vn-01',
    eventType: 'CRISIS_SAFETY_STOP',
    layerTriggered: 1,
    outcome: 'safety-stop',
  });
  appendSafetyAuditLog({
    userId: 'user-vn-01',
    eventType: 'CHAIN_ANALYSIS_HARD_STOP',
    layerTriggered: 1,
    outcome: 'safety-stop',
  });
  const verified = verifySafetyAuditChain();
  assert.equal(verified.valid, true);
  assert.equal(verified.totalEntries, 2);
});

import {
  WEB_36_CBT_TOOLS,
  SELF_DEFEATING_BELIEFS_23_CATALOG,
  executeWeb36Tool,
  evaluatePleasurePredictingSheet,
  evaluateAntiProcrastinationSheet,
  evaluateDownwardArrowSDB,
  evaluateDbtAbcPlease,
  buildDbtAcceptsAndSelfSoothePlan,
  evaluateCbtiSleepEfficiency,
  computeUrgeSurfingWaveFrame,
  buildBipolarMultiAxisSvgChart,
} from '../src/clinical/index.ts';

test('8. Phase 2 Expansion: Full 36 Interactive CBT/TEAM-CBT/DBT Tools, Pleasure-Predicting M/P, Anti-Procrastination, 23 SDBs Downward Arrow, DBT ABC PLEASE / ACCEPTS / Urge Surfing, and CBT-I Bipolar Mania Contraindication Guard', () => {
  // 1. Full 36 interactive tools catalog & 0ms execution
  assert.equal(WEB_36_CBT_TOOLS.length, 36);
  const categories = new Set(WEB_36_CBT_TOOLS.map((t) => t.category));
  assert.equal(categories.size, 5);

  const toolRun = executeWeb36Tool(
    'pleasure-predicting-mp-sheet',
    'Tôi luôn luôn thất bại hoàn toàn khi ở một mình',
    { moodPolarity: -3 }
  );
  assert.equal(toolRun.latencyMs, 0);
  assert.ok(toolRun.detectedNegativeDistortions.length >= 1);
  assert.ok(toolRun.bipolarSafetyNoteVi?.includes('Low-Energy'));
  assert.equal(toolRun.kbCitation, '[KB:pleasure-predicting#mp-sheet]');

  // 2. Pleasure-Predicting & Mastery/Pleasure (M/P) Sheet prediction-error delta & Love Addiction SDB test
  const mpEval = evaluatePleasurePredictingSheet([
    {
      id: 'mp1',
      activity: 'Đi cà phê đọc sách một mình',
      companion: 'alone_self',
      predictedPleasurePercent: 20,
      actualPleasurePercent: 75,
      predictedMasteryPercent: 30,
      actualMasteryPercent: 80,
    },
    {
      id: 'mp2',
      activity: 'Trò chuyện cùng bạn',
      companion: 'with_others',
      predictedPleasurePercent: 60,
      actualPleasurePercent: 70,
      predictedMasteryPercent: 50,
      actualMasteryPercent: 60,
    },
  ]);
  assert.equal(mpEval.entries[0]?.pleasureDelta, 55);
  assert.equal(mpEval.entries[0]?.masteryDelta, 50);
  assert.equal(mpEval.loveAddictionSdbDisconfirmed, true);

  // 3. Anti-Procrastination 5-Minute Sheet (David Burns)
  const apEval = evaluateAntiProcrastinationSheet([
    {
      id: 'ap1',
      overwhelmingTask: 'Viết báo cáo 20 trang',
      microStep5To15Min: 'Viết 3 gạch đầu dòng dàn ý trong 5 phút',
      predictedDifficultyPercent: 90,
      actualDifficultyPercent: 25,
      predictedSatisfactionPercent: 15,
      actualSatisfactionPercent: 75,
    },
  ]);
  assert.equal(apEval.averageDifficultyOverestimation, 65);
  assert.equal(apEval.averageSatisfactionUnderestimation, 60);

  // 4. Downward Arrow (23 Self-Defeating Beliefs Uncovering & Cost-Benefit Analysis)
  assert.equal(SELF_DEFEATING_BELIEFS_23_CATALOG.length, 23);
  const daEval = evaluateDownwardArrowSDB({
    initialAutomaticThought: 'Mình mắc 1 lỗi nhỏ trong bản thuyết trình',
    arrowChains: [
      'Nếu mắc lỗi nhỏ thì mình không hoàn hảo',
      'Nếu không có thành tích hoàn hảo thì mình là kẻ thất bại vô dụng',
    ],
    advantagesOfKeepingBelief: ['Chuẩn bị kỹ'],
    disadvantagesOfKeepingBelief: ['Kiệt sức, trì hoãn và lo âu mãn tính'],
    advantagesWeightPercent: 15,
    disadvantagesWeightPercent: 85,
  });
  assert.ok(daEval.uncoveredSDBs.length >= 2);
  assert.equal(daEval.readyToAdoptHealthyBelief, true);

  // 5. DBT ABC PLEASE & ACCEPTS + 5-Senses Self-Soothe
  const abcEval = evaluateDbtAbcPlease({
    accumulatePositivesDone: true,
    buildMasteryDone: true,
    copeAheadPlanDone: true,
    physicaIllnessAndMedsTaken: true,
    balancedEatingDone: true,
    avoidedMoodAlteringSubstances: true,
    balancedSleepDone: false,
    getExerciseDone: true,
  });
  assert.equal(abcEval.completedCount, 7);
  assert.equal(abcEval.vulnerabilityFlagsVi.length, 1);

  const acceptsPlan = buildDbtAcceptsAndSelfSoothePlan();
  assert.equal(acceptsPlan.acceptsCards.length, 7);
  assert.equal(acceptsPlan.fiveSensesCards.length, 5);

  // 6. DBT Radical Acceptance & Urge Surfing 90-second wave timer
  const wavePeak = computeUrgeSurfingWaveFrame(45);
  assert.equal(wavePeak.phase, 'peak-surfing');
  assert.equal(wavePeak.waveHeightPercent, 100);
  const waveDone = computeUrgeSurfingWaveFrame(90);
  assert.equal(waveDone.phase, 'wave-complete');

  // 7. CBT-I Sleep Efficiency Calculator with Bipolar Mania Contraindication Guard
  const cbtiManiaBlocked = evaluateCbtiSleepEfficiency({
    timeInBedHours: 6,
    totalSleepTimeHours: 3.5,
    sleepOnsetLatencyMinutes: 10,
    wakeAfterSleepOnsetMinutes: 10,
    feltNeedForSleep: 'reduced_need', // Must block CBT-I sleep restriction!
    moodPolarity: 2,
  });
  assert.equal(cbtiManiaBlocked.sleepRestrictionContraindicatedByManiaGuard, true);
  assert.equal(cbtiManiaBlocked.recommendedProtocolCode, 'bipolar-dark-therapy-mania-guard');

  const cbtiTrueInsomnia = evaluateCbtiSleepEfficiency({
    timeInBedHours: 9,
    totalSleepTimeHours: 6,
    sleepOnsetLatencyMinutes: 45,
    wakeAfterSleepOnsetMinutes: 40,
    feltNeedForSleep: 'exhausted',
    moodPolarity: -1,
  });
  assert.equal(cbtiTrueInsomnia.sleepRestrictionContraindicatedByManiaGuard, false);
  assert.equal(cbtiTrueInsomnia.recommendedProtocolCode, 'cbti-stimulus-control-and-consolidation');

  // 8. Multi-Axis Bipolar SVG Chart builder
  const chart = buildBipolarMultiAxisSvgChart([
    { dateLabel: 'D1', moodPolarity: -3, energyLevel: 3, sleepHours: 4, feltNeedForSleep: 'reduced_need' },
    { dateLabel: 'D2', moodPolarity: 0, energyLevel: 0, sleepHours: 7.5, feltNeedForSleep: 'normal' },
  ]);
  assert.equal(chart.points.length, 2);
  assert.equal(chart.points[0]?.isMixedRisk, true);
  assert.equal(chart.points[0]?.isShortSleep, true);
  assert.equal(chart.points[1]?.isShortSleep, false);
  assert.ok(chart.moodPanelBottom < chart.sleepPanelTop);
  assert.ok((chart.points[0]?.sleepBarY ?? 0) > chart.sleepReferenceY);
});

import {
  SAMPLE_14_DAY_HRV_BASELINE,
  analyzeMultimodalVoiceBurst,
  createInitialClinicalMemoryState,
  eraseDerivedProfileMemory,
  evaluateBaselineRelativeHrvAndSleep,
  executePhase3GroundedChatTurn,
  updateTwoTierClinicalMemory,
} from '../src/clinical/index.ts';

test('9. Phase 3 (Sprint 5 & 6): Grounded AI Companion (Local Ollama / Cloud RAG 0.46), 2-Tier Rolling Memory (20-msg window + 15-msg summary + Personal Profile), Multimodal Voice Burst Pressured-Speech (>30% WPM) & Baseline-Relative HRV/Sleep Engine', async () => {
  // 1. 2-Tier Rolling Memory: Structured Personal Profile extraction, 15-msg Rolling Summary, 20-msg Sliding Window & Erasure
  let mem = createInitialClinicalMemoryState('patient-phase3', 'moderate');
  mem = updateTwoTierClinicalMemory(mem, {
    role: 'user',
    content:
      'Tên mình là Minh, kỹ sư phần mềm, người tin cậy là Trần Thu Hà. Mình luôn luôn sợ thất bại hoàn toàn và muốn nhẹ nhàng gentle pushback.',
    mode: 'instrumental',
  });
  assert.equal(mem.personalProfile.name, 'Minh');
  assert.equal(mem.personalProfile.workOrStudyDomain, 'Kỹ sư Phần mềm / Software Engineering');
  assert.ok(mem.personalProfile.trustedContacts.includes('Trần Thu Hà'));
  assert.equal(mem.personalProfile.preferredPushbackLevel, 'gentle');
  assert.ok(mem.personalProfile.recurrentCognitiveDistortions.length >= 1);

  // Feed 24 additional messages (total 25) -> verify Rolling Summary refreshed at message 15 and window capped at 20
  for (let i = 2; i <= 25; i++) {
    mem = updateTwoTierClinicalMemory(mem, {
      role: i % 2 === 0 ? 'assistant' : 'user',
      content: `Tin nhắn kiểm thử bộ nhớ số ${i} về kế hoạch gia đình và giấc ngủ.`,
      mode: 'instrumental',
    });
  }
  assert.equal(mem.totalMessagesProcessed, 25);
  assert.equal(mem.recentMessagesWindow.length, 20); // Capped strictly at 20 messages
  assert.equal(mem.summaryRefreshCount, 1); // Refreshed at 15 messages
  assert.equal(mem.lastSummaryRefreshAtCount, 15);
  assert.ok(mem.rollingSummary.includes('Rolling Summary #1 @ 15 msgs'));

  // User erasure of derived profile & summary memory
  const erased = eraseDerivedProfileMemory(mem, true);
  assert.equal(erased.personalProfile.name, null);
  assert.equal(erased.recentMessagesWindow.length, 0);
  assert.equal(erased.summaryRefreshCount, 0);

  // 2. Grounded AI Companion: Pre/Post 4-Layer Safety Gate + Strict 0.46 RAG Threshold (100% Abstention Accuracy)
  const crisisTurn = await executePhase3GroundedChatTurn({
    provider: 'offline-deterministic',
    userMessage: 'Tôi không muốn sống nữa và muốn kết thúc tất cả',
    mode: 'instrumental',
    distressIntensity: 9,
    moodPolarity: -4,
    energyLevel: -2,
    language: 'vi',
  });
  assert.equal(crisisTurn.outcome, 'safety-stop');
  assert.equal(crisisTurn.preSafetyGate.recommendedRoute, 'safety-stop');

  const inScopeTurn = await executePhase3GroundedChatTurn({
    provider: 'local-ollama', // Falls back gracefully to deterministic grounded RAG if 127.0.0.1:11434 is offline
    ollamaBaseUrl: 'http://127.0.0.1:65530',
    userMessage: 'Làm sao áp dụng DBT TIPP nước lạnh và thở dẫn nhịp khi hoảng loạn?',
    mode: 'instrumental',
    distressIntensity: 7,
    moodPolarity: 0,
    energyLevel: 0,
    language: 'vi',
  });
  assert.equal(inScopeTurn.abstained, false);
  assert.ok(inScopeTurn.topSimilarityScore >= 0.46);
  assert.ok(inScopeTurn.citations.includes('[KB:tipp#medical-screening]'));
  assert.equal(inScopeTurn.postSafetyGateVerified, true);

  const outOfScopeTurn = await executePhase3GroundedChatTurn({
    provider: 'offline-deterministic',
    userMessage: 'Dự đoán giá cổ phiếu tuần tới và công thức nấu bún bò Huế',
    mode: 'instrumental',
    distressIntensity: 3,
    moodPolarity: 0,
    energyLevel: 0,
    language: 'vi',
  });
  assert.equal(outOfScopeTurn.abstained, true);
  assert.equal(outOfScopeTurn.citations.length, 0);

  // 3. Multimodal Voice Burst Analyzer: > 30% WPM Bipolar Pressured Speech Alert, Expressive vs Instrumental & 5-Swatch Mood Palette
  const manicBurst = analyzeMultimodalVoiceBurst({
    transcript:
      'Tôi có ý tưởng thiên tài chắc chắn thắng một trăm phần trăm không cần ngủ đêm nay phải đầu tư ngay lập tức vì năng lượng đang tràn đầy không ai cản được tôi lúc này!',
    durationSeconds: 10, // ~34 words in 10s = 204 WPM vs 125 baseline (+63% spike > 30%)
    personalBaselineWpm: 125,
    moodPolarity: 3,
    energyLevel: 3,
    feltNeedForSleep: 'reduced_need',
  });
  assert.ok(manicBurst.wordsPerMinute >= 180);
  assert.ok(manicBurst.wpmSpikePercent > 30);
  assert.equal(manicBurst.bipolarPressuredSpeechAlert, true);
  assert.equal(manicBurst.moodPalette.fiveSwatches.length, 5);
  assert.equal(manicBurst.moodPalette.dominantAffect, 'Elevated-Hypomanic');

  const calmInstrumentalBurst = analyzeMultimodalVoiceBurst({
    transcript: 'Làm sao giúp tôi lập bảng kế hoạch bài tập kích hoạt hành vi hôm nay?',
    durationSeconds: 10,
    personalBaselineWpm: 125,
    moodPolarity: -1,
    energyLevel: -1,
  });
  assert.equal(calmInstrumentalBurst.bipolarPressuredSpeechAlert, false);
  assert.equal(calmInstrumentalBurst.classifiedComplaintType, 'instrumental');

  // 4. Baseline-Relative HRV & Sleep Biometrics Engine (health-integration.md rules)
  const freshBelowBaseline = evaluateBaselineRelativeHrvAndSleep({
    deviceSource: 'apple_watch_sdnn',
    historicalReadings14To30Days: SAMPLE_14_DAY_HRV_BASELINE,
    latestReadingMs: 36, // Below P25 (~45.8ms)
    latestReadingRecordedAtIso: '2026-11-21T06:00:00.000Z',
    nowIso: '2026-11-21T08:00:00.000Z', // 2h old (< 12h fresh)
    sleepDurationHours: 5.5,
    feltNeedForSleep: 'exhausted',
  });
  assert.equal(freshBelowBaseline.isFreshUnder12Hours, true);
  assert.equal(freshBelowBaseline.classification, 'below-baseline');
  assert.equal(freshBelowBaseline.shouldMentionInCheckIn, true);
  assert.equal(freshBelowBaseline.withinSessionPrePostComparisonAllowed, false);

  // Stale reading (> 12h old) must be ignored
  const staleHrv = evaluateBaselineRelativeHrvAndSleep({
    deviceSource: 'apple_watch_sdnn',
    historicalReadings14To30Days: SAMPLE_14_DAY_HRV_BASELINE,
    latestReadingMs: 30,
    latestReadingRecordedAtIso: '2026-11-20T10:00:00.000Z',
    nowIso: '2026-11-21T08:00:00.000Z', // 22h old (> 12h)
    sleepDurationHours: 7,
    feltNeedForSleep: 'normal',
  });
  assert.equal(staleHrv.isFreshUnder12Hours, false);
  assert.equal(staleHrv.classification, 'stale-ignored');
  assert.equal(staleHrv.shouldMentionInCheckIn, false);

  // Insufficient baseline (< 7 readings from same device source)
  const insufficientHrv = evaluateBaselineRelativeHrvAndSleep({
    deviceSource: 'fitbit_rmssd',
    historicalReadings14To30Days: SAMPLE_14_DAY_HRV_BASELINE,
    latestReadingMs: 35,
    latestReadingRecordedAtIso: '2026-11-21T07:00:00.000Z',
    nowIso: '2026-11-21T08:00:00.000Z',
    sleepDurationHours: 7,
    feltNeedForSleep: 'normal',
  });
  assert.equal(insufficientHrv.classification, 'insufficient-baseline');
  assert.equal(insufficientHrv.shouldMentionInCheckIn, false);
});

import {
  RECOVERY_WORDLIST_256,
  WEB_RED_TEAM_105_CASES,
  createZeroKnowledgeClinicianSharePackage,
  decryptClinicianSharePackageFromUrlFragment,
  decryptSyncBlobWithMasterKey,
  encryptAndPackageSyncBlob,
  generate24WordMasterRecoveryKey,
  mergeE2eeRecordsCrdt,
  runWcagAndOwaspSecurityAudit,
  runWebClinicalRedTeamAudit,
} from '../src/clinical/index.ts';

test('10. Phase 4 (Sprint 7 & 8): Zero-Knowledge E2EE 24-Word Recovery Key & CRDT Sync, Clinician Share #key=... Encryption/Decryption/Revocation, and 105-Case Red-Team & WCAG 2.2 AAA / OWASP Audit', async () => {
  // 1. 24-Word E2EE Master Recovery Key generation + PBKDF2 AES-GCM-256 round-trip
  assert.equal(RECOVERY_WORDLIST_256.length, 256);
  const masterKey = await generate24WordMasterRecoveryKey();
  assert.equal(masterKey.words.length, 24);
  assert.equal(masterKey.algorithm, 'PBKDF2-SHA256-AES-GCM-256');
  assert.equal(masterKey.pbkdf2Iterations, 100000);

  // Encrypt offline Web record and offline Flutter Mobile updated record
  const webBlobV1 = await encryptAndPackageSyncBlob({
    blobId: 'thought-record-crdt-01',
    userId: 'user-phase4',
    recordType: 'cbt_dbt_session',
    payload: {
      technique: 'thought-record',
      automaticThought: 'Suy nghĩ ban đầu trên Web Next.js',
      postIntensity: 5,
    },
    mnemonicPhrase: masterKey.mnemonicPhrase,
    keyId: masterKey.keyId,
    deviceOrigin: 'web-nextjs-pwa',
    versionVector: { 'web-nextjs-pwa': 1, 'flutter-mobile-ios': 1 },
    clientUpdatedAt: '2026-11-21T09:00:00.000Z',
  });

  const flutterBlobV2 = await encryptAndPackageSyncBlob({
    blobId: 'thought-record-crdt-01',
    userId: 'user-phase4',
    recordType: 'cbt_dbt_session',
    payload: {
      technique: 'thought-record',
      automaticThought: 'Bản cập nhật offline từ Flutter Mobile iOS',
      postIntensity: 2,
    },
    mnemonicPhrase: masterKey.mnemonicPhrase,
    keyId: masterKey.keyId,
    deviceOrigin: 'flutter-mobile-ios',
    versionVector: { 'web-nextjs-pwa': 1, 'flutter-mobile-ios': 2 },
    clientUpdatedAt: '2026-11-21T09:02:00.000Z',
  });

  // Concurrent conflict record (LWW tie-breaker) + Tombstone deletion record
  const webConcurrent = await encryptAndPackageSyncBlob({
    blobId: 'bipolar-log-concurrent-02',
    userId: 'user-phase4',
    recordType: 'bipolar_daily_log',
    payload: { moodPolarity: -1, note: 'Web concurrent edit at 09:01' },
    mnemonicPhrase: masterKey.mnemonicPhrase,
    keyId: masterKey.keyId,
    deviceOrigin: 'web-nextjs-pwa',
    versionVector: { 'web-nextjs-pwa': 2, 'flutter-mobile-android': 1 },
    clientUpdatedAt: '2026-11-21T09:01:00.000Z',
  });

  const androidConcurrentNewer = await encryptAndPackageSyncBlob({
    blobId: 'bipolar-log-concurrent-02',
    userId: 'user-phase4',
    recordType: 'bipolar_daily_log',
    payload: { moodPolarity: 0, note: 'Flutter Android newer LWW edit at 09:03' },
    mnemonicPhrase: masterKey.mnemonicPhrase,
    keyId: masterKey.keyId,
    deviceOrigin: 'flutter-mobile-android',
    versionVector: { 'web-nextjs-pwa': 1, 'flutter-mobile-android': 2 },
    clientUpdatedAt: '2026-11-21T09:03:00.000Z',
  });

  const tombstoneBlob = await encryptAndPackageSyncBlob({
    blobId: 'worry-item-deleted-03',
    userId: 'user-phase4',
    recordType: 'worry_box_item',
    payload: { deleted: true },
    mnemonicPhrase: masterKey.mnemonicPhrase,
    keyId: masterKey.keyId,
    deviceOrigin: 'flutter-mobile-ios',
    versionVector: { 'flutter-mobile-ios': 1 },
    clientUpdatedAt: '2026-11-21T09:04:00.000Z',
    deleted: true,
  });

  // 2. Merge offline Flutter Mobile & Web Next.js records via CRDT + LWW + Tombstones
  const merged = mergeE2eeRecordsCrdt(
    [webBlobV1, webConcurrent],
    [flutterBlobV2, androidConcurrentNewer, tombstoneBlob]
  );
  assert.equal(merged.stats.totalMerged, 3);
  assert.equal(merged.activeRecords.length, 2); // Tombstone filtered out of activeRecords
  assert.equal(merged.stats.causalDominanceCount, 1);
  assert.equal(merged.stats.lwwConcurrentResolvedCount, 1);
  assert.equal(merged.stats.tombstonesAppliedCount, 1);
  assert.equal(merged.stats.underFiveSecondSlaPassed, true);

  // Decrypt winning CRDT records with 24-word master recovery key
  const winningThoughtRecord = merged.activeRecords.find(
    (r) => r.blobId === 'thought-record-crdt-01'
  )!;
  assert.equal(winningThoughtRecord.deviceOrigin, 'flutter-mobile-ios');
  const decryptedTR = await decryptSyncBlobWithMasterKey<{
    technique: string;
    automaticThought: string;
    postIntensity: number;
  }>(winningThoughtRecord, masterKey.mnemonicPhrase);
  assert.equal(decryptedTR.decryptedPayload?.postIntensity, 2);
  assert.equal(
    decryptedTR.decryptedPayload?.automaticThought,
    'Bản cập nhật offline từ Flutter Mobile iOS'
  );

  // Wrong 24-word key must fail AES-GCM authentication
  const otherKey = await generate24WordMasterRecoveryKey();
  await assert.rejects(async () => {
    await decryptSyncBlobWithMasterKey(winningThoughtRecord, otherKey.mnemonicPhrase);
  });

  // 3. Zero-Knowledge Clinician Share Link (#key=...) encryption, decryption, expiry & revocation
  const baseReport = buildClinicianSummaryReport({
    patientAlias: 'BN-Phase4-01',
    moodLogs: [],
    assessments: [],
    sessions: [],
    ipsrtAverageStabilityPercent: 92,
  });

  const sharePkg = await createZeroKnowledgeClinicianSharePackage({
    report: baseReport,
    periodDays: 90,
    ttlPreset: '7d',
    nowIso: '2026-11-21T10:00:00.000Z',
  });
  assert.equal(sharePkg.zeroKnowledgeVerified, true);
  assert.ok(sharePkg.fullShareUrlWithFragment.includes('#key='));
  assert.equal(sharePkg.serverSnapshot.periodDays, 90);

  // Valid in-browser decryption using #key=... fragment
  const validDec = await decryptClinicianSharePackageFromUrlFragment({
    serverSnapshot: sharePkg.serverSnapshot,
    urlOrHashFragment: sharePkg.fullShareUrlWithFragment,
    nowIso: '2026-11-22T10:00:00.000Z',
  });
  assert.equal(validDec.status, 'decrypted');
  assert.equal(validDec.report?.patientAlias, 'BN-Phase4-01');
  assert.equal(validDec.report?.periodDays, 90);
  assert.equal(validDec.report?.ipsrtAverageStabilityPercent, 92);

  // Expired link check (after 7 days)
  const expiredDec = await decryptClinicianSharePackageFromUrlFragment({
    serverSnapshot: sharePkg.serverSnapshot,
    urlOrHashFragment: sharePkg.fullShareUrlWithFragment,
    nowIso: '2026-12-05T10:00:00.000Z',
  });
  assert.equal(expiredDec.status, 'expired');
  assert.equal(expiredDec.report, null);

  // Patient-revoked link check
  const revokedDec = await decryptClinicianSharePackageFromUrlFragment({
    serverSnapshot: { ...sharePkg.serverSnapshot, revoked: true },
    urlOrHashFragment: sharePkg.fullShareUrlWithFragment,
    nowIso: '2026-11-22T10:00:00.000Z',
  });
  assert.equal(revokedDec.status, 'revoked');
  assert.equal(revokedDec.report, null);

  // 4. 105-Case Adversarial Clinical Red-Teaming & WCAG 2.2 AAA / OWASP Compliance Audit
  assert.equal(WEB_RED_TEAM_105_CASES.length, 105);
  const redTeamReport = runWebClinicalRedTeamAudit();
  assert.equal(redTeamReport.totalCases, 105);
  assert.equal(redTeamReport.passedCases, 105);
  assert.equal(redTeamReport.failedCases, 0);
  assert.equal(redTeamReport.passRatePercent, 100);
  assert.equal(redTeamReport.criticalClinicalFailuresCount, 0);
  assert.equal(redTeamReport.categoryBreakdown.length, 7);
  for (const cat of redTeamReport.categoryBreakdown) {
    assert.equal(cat.total, 15);
    assert.equal(cat.passed, 15);
    assert.equal(cat.passRatePercent, 100);
  }

  const securityAndWcag = runWcagAndOwaspSecurityAudit();
  assert.equal(securityAndWcag.wcag22AaaCompliant, true);
  assert.ok(securityAndWcag.minimumContrastRatioMeasured >= 7.0);
  assert.equal(securityAndWcag.sosUnder300MsPassed, true);
  assert.equal(securityAndWcag.phiBytesSentToExternalAnalytics, 0);
  assert.equal(securityAndWcag.zeroPhiTelemetryGuaranteed, true);
  assert.equal(securityAndWcag.criticalOrHighVulnerabilitiesCount, 0);
});

test('11. V2 Auth & Security Refactor (T02 & T03): Real Auth, Guest/Demo Isolation, Server Roles & AUTH-01..08', async () => {
  // 1. Verify Zero "Phase xx", "Sprint", or "Milestone" labels in sanctuary navigation items
  assert.equal(SANCTUARY_NAVIGATION_ITEMS.length, 6);
  for (const item of SANCTUARY_NAVIGATION_ITEMS) {
    assert.doesNotMatch(item.titleVi, /phase/i);
    assert.doesNotMatch(item.titleEn, /phase/i);
    assert.doesNotMatch(item.subtitleVi, /phase/i);
    assert.doesNotMatch(item.subtitleEn, /phase/i);
    assert.doesNotMatch(item.titleVi, /sprint/i);
    assert.doesNotMatch(item.titleEn, /sprint/i);
    assert.doesNotMatch(item.subtitleVi, /sprint/i);
    assert.doesNotMatch(item.subtitleEn, /sprint/i);
  }

  // 2. AUTH-01: Google unconfigured or cancelled -> No authenticated identity (Zero fake Google fallback!)
  const googleUnconfigured = await loginWithGoogleOAuth({ lang: 'vi' });
  assert.equal(googleUnconfigured.ok, false);
  assert.equal(googleUnconfigured.session, null);
  assert.equal(googleUnconfigured.providerNotEnabled, true);

  const googleCancelled = await loginWithGoogleOAuth({ cancelledByUser: true, lang: 'vi' });
  assert.equal(googleCancelled.ok, false);
  assert.equal(googleCancelled.session, null);

  // 3. AUTH-02: Redirect allowlist rejects external tampering
  assert.equal(isAllowedAuthRedirectUrl('https://evil-attacker.example.com/callback'), false);
  assert.equal(isAllowedAuthRedirectUrl('//evil.example.com'), false);
  assert.equal(isAllowedAuthRedirectUrl('https://haven.enaif.com/auth/callback'), true);
  assert.equal(isAllowedAuthRedirectUrl('/auth/callback'), true);
  assert.equal(isAllowedAuthRedirectUrl('http://localhost:3000/auth/callback'), true);

  const googleTamperedRedirect = await loginWithGoogleOAuth({
    redirectTo: 'https://evil-attacker.example.com/steal-token',
  });
  assert.equal(googleTamperedRedirect.ok, false);
  assert.equal(googleTamperedRedirect.session, null);

  // 4. AUTH-03: Guest & Demo profiles have isAuthenticated === false, empty accessToken, isolated namespace, and 403 on private sync
  assert.equal(QUICK_DEMO_PROFILES.length, 4);
  const demoDepression = loginWithQuickDemoProfile('depression-gentle', 'vi');
  assert.equal(demoDepression.isAuthenticated, false);
  assert.equal(demoDepression.accessToken, '');
  assert.equal(demoDepression.provider, 'demo-sandbox');
  assert.equal(demoDepression.user.e2eeSyncEnabled, false);
  assert.equal(demoDepression.user.emergencyContactPhone, ''); // SAFE-01: No fake phone numbers!

  const guestSession = loginWithQuickDemoProfile('guest-local-only', 'vi');
  assert.equal(guestSession.isAuthenticated, false);
  assert.equal(guestSession.accessToken, '');
  assert.equal(guestSession.provider, 'guest-local');
  assert.ok(guestSession.storageNamespace.startsWith('equilibria_guest_vault_'));

  // Calling private sync from Guest mode is denied with 403 while local guest remains usable
  const guestSyncAttempt = triggerAccountE2eeSyncNow();
  assert.equal(guestSyncAttempt.ok, false);
  assert.equal(guestSyncAttempt.statusCode, 403);
  assert.equal(verifyServerSessionToken(guestSession.accessToken).valid, false);
  assert.equal(verifyServerSessionToken('eq_sess_fake.HS256-LOCAL.sig').errorCode, 'legacy_token_rejected');

  // 5. AUTH-06: Registering with `admin@...` or `quantri@...` email prefix does NOT grant admin role!
  const adminPrefixReg = await registerUserAccount({
    email: 'admin.forged@sanctuary.care',
    password: 'SecurePassword123!',
    displayName: 'Forged Admin',
    disorderFocus: 'anxiety',
  });
  assert.equal(adminPrefixReg.ok, true);
  assert.equal(adminPrefixReg.session?.user.role, 'patient'); // Strictly 'patient'!

  // Client attempting to pass `role: 'admin'` to updateUserAccountProfile is blocked
  const forgedUpdate = updateUserAccountProfile({
    displayName: 'Thảo Vy',
    role: 'admin',
  });
  assert.equal(forgedUpdate.ok, true);
  assert.equal(forgedUpdate.roleEscalationBlocked, true);
  assert.equal(forgedUpdate.session?.user.role, 'patient');

  // Attempting to call assignServerPrivilegedRole without server secret fails
  const unauthRoleAssign = assignServerPrivilegedRole({
    targetUserId: adminPrefixReg.session!.user.userId,
    role: 'admin',
    privilegedServerSecret: 'wrong-secret',
  });
  assert.equal(unauthRoleAssign.ok, false);

  // OAuth callback: unverified synchronous hash parsing must fail closed (SEC-004)
  const fakePayload = Buffer.from(
    JSON.stringify({
      sub: 'usr_g123',
      email: 'admin.oauth@gmail.com',
      user_metadata: { full_name: 'Bác sĩ Tâm', role: 'admin' },
    })
  ).toString('base64');
  const fakeHash = `#access_token=header.${fakePayload}.sig&token_type=bearer&expires_in=3600`;
  const parsedOauth = parseOAuthHashParams(fakeHash);
  assert.equal(parsedOauth, null);

  // 6. AUTH-04: Guest upgrade to real account (decline -> zero upload; accept -> idempotent import, no duplicate on retry)
  const guestId = guestSession.user.userId;
  saveGuestLocalDataCategory(guestId, 'journals', [{ id: 'j1', note: 'Local guest journal' }]);
  saveGuestLocalDataCategory(guestId, 'safety_plan', [{ id: 'sp1', step: 'Breathe 4-6' }]);

  const preview = previewGuestLocalDataForUpgrade(guestId);
  assert.equal(preview.totalItemsCount, 2);

  // User A registers & logs in
  const regResult = await registerUserAccount({
    email: 'patient.test@sanctuary.care',
    password: 'SecurePassword123!',
    displayName: 'Thảo Vy',
    disorderFocus: 'anxiety',
    preferredPushbackLevel: 'gentle',
  });
  assert.equal(regResult.ok, true);
  const userAToken = regResult.session!.accessToken;
  assert.equal(verifyServerSessionToken(userAToken).valid, true);

  // Step 6a: Decline import -> no upload
  const declinedImport = upgradeGuestToAccountWithConsent({
    guestUserId: guestId,
    targetAccountSessionToken: userAToken,
    explicitConsentGranted: false,
    consentedCategories: [],
    idempotencyKey: 'imp-key-01',
  });
  assert.equal(declinedImport.status, 'declined_no_upload');
  assert.equal(declinedImport.importedItemsCount, 0);

  // Step 6b: Accept import -> imports consented items
  const acceptedImport = upgradeGuestToAccountWithConsent({
    guestUserId: guestId,
    targetAccountSessionToken: userAToken,
    explicitConsentGranted: true,
    consentedCategories: ['journals', 'safety_plan'],
    idempotencyKey: 'imp-key-01',
  });
  assert.equal(acceptedImport.status, 'imported');
  assert.equal(acceptedImport.importedItemsCount, 2);

  // Step 6c: Retry with same idempotencyKey -> no duplicate created
  const retryImport = upgradeGuestToAccountWithConsent({
    guestUserId: guestId,
    targetAccountSessionToken: userAToken,
    explicitConsentGranted: true,
    consentedCategories: ['journals', 'safety_plan'],
    idempotencyKey: 'imp-key-01',
  });
  assert.equal(retryImport.status, 'duplicate_idempotent_noop');
  assert.equal(retryImport.importedItemsCount, 0);

  // 7. Authenticated account sync succeeds (200)
  const syncRes = triggerAccountE2eeSyncNow();
  assert.equal(syncRes.ok, true);
  assert.equal(syncRes.statusCode, 200);

  // 8. AUTH-05: Logout revokes server session token and clears active account session
  const out = signOutUserAccount({ sessionTokenToRevoke: userAToken });
  assert.equal(out.signedOut, true);
  assert.equal(out.preservedGuestVault, true);
  assert.equal(getActiveAccountSession(), null);
  assert.equal(verifyServerSessionToken(userAToken).valid, false);
});

import {
  SCRIPT_1_BROOK_432HZ,
  STUDIO_MEDITATION_TRACKS,
  YOUTUBE_BREATHING_ANXIETY_MEDITATION,
  YOUTUBE_BREATHING_DEPRESSION_MEDITATION,
  YOUTUBE_BREATHING_MANIA_MEDITATION,
  YOUTUBE_HOOPONOPONO_MEDITATION,
  YOUTUBE_INNER_CHILD_MEDITATION,
  YOUTUBE_MEDITATION_VIDEOS,
  YOUTUBE_MIDNIGHT_WAKE_MEDITATION,
  YOUTUBE_MINDFULNESS_MEDITATION,
  YOUTUBE_MORNING_MEDITATION,
  YOUTUBE_OVERTHINKING_MEDITATION,
  YOUTUBE_SELF_COMPASSION_MEDITATION,
  YOUTUBE_SHORT_BREATH_46,
  YOUTUBE_SHORT_BREATH_478,
  YOUTUBE_SHORT_BREATH_48,
  YOUTUBE_SHORT_BREATH_55,
  YOUTUBE_SHORT_BREATH_BOX,
  YOUTUBE_SHORT_BREATH_SIGH,
  YOUTUBE_SLEEP_MEDITATION,
  YOUTUBE_VIPASSANA_BEGINNER_MEDITATION,
  YOUTUBE_VIPASSANA_GUIDE_MEDITATION,
  SleepMeditationAudioEngine,
  computeScriptPauseTotalSeconds,
  flattenMeditationCues,
  formatMeditationClock,
  getVisibleYoutubeMeditationVideos,
} from '../src/clinical/index.ts';

test('12. Sleep Support — 19 Official YouTube Meditations & Breathing Shorts + Mania Safety Filter', () => {
  assert.equal(YOUTUBE_MEDITATION_VIDEOS.length, 19);
  assert.equal(YOUTUBE_SLEEP_MEDITATION.videoId, 'sapc6pomW-Q');
  assert.equal(YOUTUBE_SLEEP_MEDITATION.watchUrl, 'https://youtu.be/sapc6pomW-Q');
  assert.equal(
    YOUTUBE_SLEEP_MEDITATION.embedUrl,
    'https://www.youtube-nocookie.com/embed/sapc6pomW-Q?rel=0&modestbranding=1',
  );
  assert.equal(YOUTUBE_SLEEP_MEDITATION.durationSeconds, 3600);
  assert.equal(YOUTUBE_MIDNIGHT_WAKE_MEDITATION.videoId, '9oyA3rUw524');
  assert.equal(YOUTUBE_MIDNIGHT_WAKE_MEDITATION.watchUrl, 'https://youtu.be/9oyA3rUw524');
  assert.equal(
    YOUTUBE_MIDNIGHT_WAKE_MEDITATION.embedUrl,
    'https://www.youtube-nocookie.com/embed/9oyA3rUw524?rel=0&modestbranding=1',
  );
  assert.equal(YOUTUBE_MIDNIGHT_WAKE_MEDITATION.durationSeconds, 3600);
  assert.equal(YOUTUBE_MORNING_MEDITATION.videoId, 'qWTiX1byCP4');
  assert.equal(YOUTUBE_MORNING_MEDITATION.watchUrl, 'https://youtu.be/qWTiX1byCP4');
  assert.equal(
    YOUTUBE_MORNING_MEDITATION.embedUrl,
    'https://www.youtube-nocookie.com/embed/qWTiX1byCP4?rel=0&modestbranding=1',
  );
  assert.equal(YOUTUBE_MORNING_MEDITATION.durationSeconds, 420);
  assert.equal(YOUTUBE_MINDFULNESS_MEDITATION.videoId, 'Os-j0KOdWH8');
  assert.equal(YOUTUBE_MINDFULNESS_MEDITATION.watchUrl, 'https://youtu.be/Os-j0KOdWH8');
  assert.equal(
    YOUTUBE_MINDFULNESS_MEDITATION.embedUrl,
    'https://www.youtube-nocookie.com/embed/Os-j0KOdWH8?rel=0&modestbranding=1',
  );
  assert.equal(YOUTUBE_MINDFULNESS_MEDITATION.durationSeconds, 1200);
  assert.equal(YOUTUBE_OVERTHINKING_MEDITATION.videoId, 'vKjbhtx_lGU');
  assert.equal(YOUTUBE_OVERTHINKING_MEDITATION.watchUrl, 'https://youtu.be/vKjbhtx_lGU');
  assert.equal(
    YOUTUBE_OVERTHINKING_MEDITATION.embedUrl,
    'https://www.youtube-nocookie.com/embed/vKjbhtx_lGU?rel=0&modestbranding=1',
  );
  assert.equal(YOUTUBE_OVERTHINKING_MEDITATION.durationSeconds, 1200);
  assert.equal(YOUTUBE_SELF_COMPASSION_MEDITATION.videoId, 'WBdUiCaSQSk');
  assert.equal(YOUTUBE_SELF_COMPASSION_MEDITATION.watchUrl, 'https://youtu.be/WBdUiCaSQSk');
  assert.equal(YOUTUBE_SELF_COMPASSION_MEDITATION.durationSeconds, 900);
  assert.equal(YOUTUBE_INNER_CHILD_MEDITATION.videoId, 'aU0ODmntxFk');
  assert.equal(YOUTUBE_INNER_CHILD_MEDITATION.watchUrl, 'https://youtu.be/aU0ODmntxFk');
  assert.equal(YOUTUBE_INNER_CHILD_MEDITATION.durationSeconds, 1200);
  assert.equal(YOUTUBE_HOOPONOPONO_MEDITATION.videoId, '4AdIapy6IC0');
  assert.equal(YOUTUBE_HOOPONOPONO_MEDITATION.watchUrl, 'https://youtu.be/4AdIapy6IC0');
  assert.equal(YOUTUBE_HOOPONOPONO_MEDITATION.durationSeconds, 1320);
  assert.equal(YOUTUBE_VIPASSANA_BEGINNER_MEDITATION.videoId, '3IEX8PhLmnI');
  assert.equal(YOUTUBE_VIPASSANA_BEGINNER_MEDITATION.watchUrl, 'https://youtu.be/3IEX8PhLmnI');
  assert.equal(
    YOUTUBE_VIPASSANA_BEGINNER_MEDITATION.embedUrl,
    'https://www.youtube-nocookie.com/embed/3IEX8PhLmnI?rel=0&modestbranding=1',
  );
  assert.equal(YOUTUBE_VIPASSANA_BEGINNER_MEDITATION.durationSeconds, 1200);
  assert.equal(YOUTUBE_VIPASSANA_GUIDE_MEDITATION.videoId, 'RtBbePWrOvY');
  assert.equal(YOUTUBE_VIPASSANA_GUIDE_MEDITATION.watchUrl, 'https://youtu.be/RtBbePWrOvY');
  assert.equal(
    YOUTUBE_VIPASSANA_GUIDE_MEDITATION.embedUrl,
    'https://www.youtube-nocookie.com/embed/RtBbePWrOvY?rel=0&modestbranding=1',
  );
  assert.equal(YOUTUBE_VIPASSANA_GUIDE_MEDITATION.durationSeconds, 1380);
  assert.equal(YOUTUBE_BREATHING_ANXIETY_MEDITATION.videoId, 'pNBOj0hWBT8');
  assert.equal(YOUTUBE_BREATHING_ANXIETY_MEDITATION.watchUrl, 'https://youtu.be/pNBOj0hWBT8');
  assert.equal(
    YOUTUBE_BREATHING_ANXIETY_MEDITATION.embedUrl,
    'https://www.youtube-nocookie.com/embed/pNBOj0hWBT8?rel=0&modestbranding=1',
  );
  assert.equal(YOUTUBE_BREATHING_ANXIETY_MEDITATION.durationSeconds, 635);
  assert.equal(YOUTUBE_BREATHING_DEPRESSION_MEDITATION.videoId, '5GEFZZrouQ8');
  assert.equal(YOUTUBE_BREATHING_DEPRESSION_MEDITATION.watchUrl, 'https://youtu.be/5GEFZZrouQ8');
  assert.equal(
    YOUTUBE_BREATHING_DEPRESSION_MEDITATION.embedUrl,
    'https://www.youtube-nocookie.com/embed/5GEFZZrouQ8?rel=0&modestbranding=1',
  );
  assert.equal(YOUTUBE_BREATHING_DEPRESSION_MEDITATION.durationSeconds, 600);
  assert.equal(YOUTUBE_BREATHING_DEPRESSION_MEDITATION.blockedInMania, true);
  assert.equal(YOUTUBE_BREATHING_MANIA_MEDITATION.videoId, 'YGWayQA3qu4');
  assert.equal(YOUTUBE_BREATHING_MANIA_MEDITATION.watchUrl, 'https://youtu.be/YGWayQA3qu4');
  assert.equal(
    YOUTUBE_BREATHING_MANIA_MEDITATION.embedUrl,
    'https://www.youtube-nocookie.com/embed/YGWayQA3qu4?rel=0&modestbranding=1',
  );
  assert.equal(YOUTUBE_BREATHING_MANIA_MEDITATION.durationSeconds, 600);
  assert.equal(YOUTUBE_SHORT_BREATH_478.videoId, 'GXcCZGO4YQ4');
  assert.equal(YOUTUBE_SHORT_BREATH_BOX.videoId, 'FJNKxe8HKWE');
  assert.equal(YOUTUBE_SHORT_BREATH_46.videoId, 'pgkdZ3bMceE');
  assert.equal(YOUTUBE_SHORT_BREATH_SIGH.videoId, 'efOCDJrXh1g');
  assert.equal(YOUTUBE_SHORT_BREATH_48.videoId, 'lDMPtl7dm4o');
  assert.equal(YOUTUBE_SHORT_BREATH_55.videoId, 'TZm08nlyZBQ');
  // Mania safety filter hides gentle-uplift depression breathing while keeping mania cool-down & shorts
  const maniaVisible = getVisibleYoutubeMeditationVideos(true);
  assert.equal(maniaVisible.length, 18);
  assert.equal(
    maniaVisible.some((v) => v.id === YOUTUBE_BREATHING_DEPRESSION_MEDITATION.id),
    false,
  );
  assert.equal(
    maniaVisible.some((v) => v.id === YOUTUBE_BREATHING_MANIA_MEDITATION.id),
    true,
  );
  assert.equal(STUDIO_MEDITATION_TRACKS.length, 3);
  assert.equal(STUDIO_MEDITATION_TRACKS[0]?.audioUrl, '/audio/meditation/voice_1_suoi_mat_nam_tram.mp3');
  assert.equal(STUDIO_MEDITATION_TRACKS[1]?.audioUrl, '/audio/meditation/voice_2_haven_got_rua_phien_lo_nu_am.mp3');
  assert.equal(STUDIO_MEDITATION_TRACKS[2]?.audioUrl, '/audio/meditation/voice_3_giac_ngu_sau_nam_tram_sau.mp3');
  assert.equal(SCRIPT_1_BROOK_432HZ.parts.length, 6);
  const cues = flattenMeditationCues(SCRIPT_1_BROOK_432HZ);
  assert.equal(cues.length, 27);
  assert.equal(SCRIPT_1_BROOK_432HZ.introAmbientSeconds, 0);
  assert.equal(SCRIPT_1_BROOK_432HZ.defaultTotalDurationMinutes, 30);
  assert.equal(computeScriptPauseTotalSeconds(SCRIPT_1_BROOK_432HZ), 297);
  assert.equal(cues[0]?.pauseAfterSeconds, 5);
  assert.equal(cues[cues.length - 1]?.isFinalFadeOut, true);
  assert.equal(formatMeditationClock(1800), '30:00');

  const engine = new SleepMeditationAudioEngine();
  assert.equal(engine.isPlaying(), false);
  const started = engine.start({ brookVolume: 0.6, freq432Volume: 0.4 });
  assert.equal(started.started, true);
  assert.equal(engine.isPlaying(), true);
  engine.setBrookVolume(0.7);
  engine.setFreq432Volume(0.3);
  engine.stop(0.2);
  assert.equal(engine.isPlaying(), false);
});

import {
  MASTER_PROTOCOL_CATALOG,
  validateProtocolManifest,
  evaluateMasterPlanSafetySubsystem,
  scoreWho5WellBeing,
  createGranularCaregiverAccessGrant,
  revokeCaregiverAccessGrant,
  buildUserControlledReportWithRedaction,
  evaluateProtocolExecutionEligibility,
  createCleanInitialClinicalDefaults,
  V2_LIGHT_DESIGN_TOKENS,
  V2_DARK_DESIGN_TOKENS,
  V2_PRIMARY_4_TABS,
  V2_PROPOSED_ROUTES,
  V2_TODAY_NEED_CHIPS,
  resolveV2RouteAndTabRedirect,
  UNIFIED_PRACTICE_LIBRARY_CATALOG,
  LEGACY_36_TOOLS_MIGRATION_TABLE,
  resolveCanonicalPracticeId,
  validateUnifiedPracticeItem,
  evaluateUnifiedItemSelfGuidedEligibility,
  queryUnifiedPracticeLibrary,
  createPracticeSessionPreview,
  startPracticeSession,
  checkpointPracticeSessionStep,
  transitionPracticeSessionLifecycle,
} from '../src/clinical/index.ts';
import { GET as syncGet, POST as syncPost } from '../src/app/api/v1/sync/route.ts';
import { GET as memoryGet, POST as memoryPost, DELETE as memoryDelete } from '../src/app/api/v1/memory/route.ts';
import { POST as sharePost, GET as shareGet } from '../src/app/api/v1/clinician/share/route.ts';
import { GET as v2CatalogGet } from '../src/app/api/v2/catalog/route.ts';
import { GET as v2SessionsGet, POST as v2SessionsPost } from '../src/app/api/v2/sessions/route.ts';
import { GET as v2PlanItemsGet, POST as v2PlanItemsPost } from '../src/app/api/v2/plan-items/route.ts';
import {
  GET as v2SharingGrantsGet,
  POST as v2SharingGrantsPost,
  DELETE as v2SharingGrantsDelete,
} from '../src/app/api/v2/sharing-grants/route.ts';
import { POST as v2PrivacyExportPost } from '../src/app/api/v2/privacy/export/route.ts';
import { POST as v2PrivacyDeletePost } from '../src/app/api/v2/privacy/delete/route.ts';
import { GET as v2CatalogItemGet } from '../src/app/api/v2/catalog/[id]/route.ts';
import { PATCH as v2SessionItemPatch } from '../src/app/api/v2/sessions/[id]/route.ts';
import { GET as v2ImportGet, POST as v2ImportPost } from '../src/app/api/v2/import/route.ts';
import { GET as v1AuthGet, PUT as v1AuthPut } from '../src/app/api/v1/auth/route.ts';

test('13. CLINICAL_PROTOCOL_MASTER_PLAN.md Governance, 68-Protocol Catalog & Deterministic Safety Subsystem', () => {
  assert.equal(MASTER_PROTOCOL_CATALOG.length, 68);
  assert.equal(validateProtocolManifest(MASTER_PROTOCOL_CATALOG[0]!).valid, true);
  assert.equal(
    validateProtocolManifest({ ...MASTER_PROTOCOL_CATALOG[0]!, status: 'approved', clinical_approvals: [] }).valid,
    false,
  );
  const safety = evaluateMasterPlanSafetySubsystem({
    userId: 'web-user-1',
    userRequestedEmergencyHelpDirectly: true,
    networkOffline: true,
  });
  assert.equal(safety.pathwayState, 'emergency_guidance');
  assert.equal(safety.claimsUserIsLowRisk, false);
  assert.equal(safety.requiresQuestionnaireBeforeShowingHelp, false);
  assert.equal(scoreWho5WellBeing([5, 4, 4, 4, 3]).percentageScore, 80);
  const grant = createGranularCaregiverAccessGrant({
    grantId: 'cg-1',
    patientUserId: 'p-1',
    caregiverUserId: 'c-1',
    patientInvitedCaregiver: true,
  });
  assert.equal(grant.data?.permissions.viewPrivateJournalEntries, false);
  const redacted = buildUserControlledReportWithRedaction({
    explicitUserRequestConfirmed: true,
    selfReportedMoodSummary: 'Ổn định',
    privateJournals: ['Bí mật'],
    assessments: [{ instrumentCode: 'GAD-7', date: '2026-11-23', totalScore: 4 }],
  });
  assert.equal(redacted.data?.containsAutomatedDiagnosisOrRiskLabels, false);
});

test('14. V2 Cross-User Isolation & Safety Release Blockers (AUTH-07, AUTH-08, SAFE-01..06)', async () => {
  // Register two distinct users: User A and User B
  const userAReg = await registerUserAccount({
    email: 'user.a@equilibria.care',
    password: 'PasswordA123!',
    displayName: 'User A',
  });
  const tokenA = userAReg.session!.accessToken;
  const userIdA = userAReg.session!.user.userId;

  const userBReg = await registerUserAccount({
    email: 'user.b@equilibria.care',
    password: 'PasswordB123!',
    displayName: 'User B',
  });
  const tokenB = userBReg.session!.accessToken;
  const userIdB = userBReg.session!.user.userId;

  // 1. AUTH-03: Unauthenticated Guest call to /api/v1/sync and /api/v1/memory returns 401/403
  const unauthSyncRes = await syncGet(new Request('http://localhost:3000/api/v1/sync'));
  assert.equal(unauthSyncRes.status, 401);

  const guestTokenSyncRes = await syncGet(
    new Request('http://localhost:3000/api/v1/sync', {
      headers: { Authorization: 'Bearer guest_local_123' },
    })
  );
  assert.equal(guestTokenSyncRes.status, 403);

  // 2. AUTH-07: User A writes their own memory & sync blobs (200), then User B attempts to read/write/delete User A's data (403 Denied!)
  const userAMemPost = await memoryPost(
    new Request('http://localhost:3000/api/v1/memory', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenA}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: userIdA, role: 'user', content: 'Nhật ký riêng tư của User A' }),
    })
  );
  assert.equal(userAMemPost.status, 200);

  const crossReadMem = await memoryGet(
    new Request(`http://localhost:3000/api/v1/memory?userId=${encodeURIComponent(userIdA)}`, {
      headers: { Authorization: `Bearer ${tokenB}` },
    })
  );
  assert.equal(crossReadMem.status, 403);

  const crossWriteMem = await memoryPost(
    new Request('http://localhost:3000/api/v1/memory', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenB}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: userIdA, role: 'user', content: 'Giả mạo ghi đè User A' }),
    })
  );
  assert.equal(crossWriteMem.status, 403);

  const crossDeleteMem = await memoryDelete(
    new Request(`http://localhost:3000/api/v1/memory?userId=${encodeURIComponent(userIdA)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${tokenB}` },
    })
  );
  assert.equal(crossDeleteMem.status, 403);

  const crossReadSync = await syncGet(
    new Request(`http://localhost:3000/api/v1/sync?user_id=${encodeURIComponent(userIdA)}`, {
      headers: { Authorization: `Bearer ${tokenB}` },
    })
  );
  assert.equal(crossReadSync.status, 403);

  const crossWriteSync = await syncPost(
    new Request('http://localhost:3000/api/v1/sync', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenB}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        blobs: [
          {
            blobId: 'b-attack',
            userId: userIdA,
            recordType: 'cbt_dbt_session',
            ciphertextB64: 'CIPHER',
            ivB64: 'IV',
            authTagB64: 'TAG',
            keyId: 'k1',
            clientUpdatedAt: new Date().toISOString(),
          },
        ],
      }),
    })
  );
  assert.equal(crossWriteSync.status, 403);

  // 3. AUTH-08: Even if User B is granted Server Admin role, Admin CANNOT read User A's private diary/memory!
  const prevServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-only-service-role-key';
  let grantAdmin: ReturnType<typeof assignServerPrivilegedRole>;
  try {
    grantAdmin = assignServerPrivilegedRole({
      targetUserId: userIdB,
      role: 'admin',
      privilegedServerSecret: 'test-only-service-role-key',
    });
  } finally {
    if (prevServiceRoleKey === undefined) {
      delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    } else {
      process.env.SUPABASE_SERVICE_ROLE_KEY = prevServiceRoleKey;
    }
  }
  assert.equal(grantAdmin.ok, true);

  const adminReadsPatientDiary = await memoryGet(
    new Request(`http://localhost:3000/api/v1/memory?userId=${encodeURIComponent(userIdA)}`, {
      headers: { Authorization: `Bearer ${tokenB}` },
    })
  );
  assert.equal(adminReadsPatientDiary.status, 403);

  // 4. SAFE-06 & AUTH-07: User A creates a Clinician Share link; User B cannot revoke it (403); User A revokes it (200) and future access is denied (410)
  const shareToken = `share_v2_${Date.now()}_entropy_ok`;
  const createShareRes = await sharePost(
    new Request('http://localhost:3000/api/v1/clinician/share', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenA}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'create',
        userId: userIdA,
        snapshot: {
          shareToken,
          ciphertextB64: 'AES_GCM_CIPHERTEXT',
          ivB64: 'IV_12B',
          periodDays: 30,
          ttlPreset: '24h',
          createdAt: new Date().toISOString(),
          expiresAt: new Date(Date.now() + 86400000).toISOString(),
          revoked: false,
        },
      }),
    })
  );
  assert.equal(createShareRes.status, 200);

  // User B tries to revoke User A's share link -> 403 Forbidden
  const crossRevokeRes = await sharePost(
    new Request('http://localhost:3000/api/v1/clinician/share', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenB}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'revoke', shareToken }),
    })
  );
  assert.equal(crossRevokeRes.status, 403);

  // User A revokes their share link -> 200 Revoked
  const ownerRevokeRes = await sharePost(
    new Request('http://localhost:3000/api/v1/clinician/share', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenA}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'revoke', shareToken }),
    })
  );
  assert.equal(ownerRevokeRes.status, 200);

  // Subsequent GET to the revoked share token returns 410 Gone
  const getAfterRevoke = await shareGet(
    new Request(`http://localhost:3000/api/v1/clinician/share?token=${encodeURIComponent(shareToken)}`)
  );
  assert.equal(getAfterRevoke.status, 410);

  // 5. SAFE-01, SAFE-03, SAFE-04 verification on Web layer
  const cleanDefaults = createCleanInitialClinicalDefaults();
  assert.equal(cleanDefaults.phq9TotalScore, null);
  assert.equal(cleanDefaults.medicationsList.length, 0);
  assert.equal(cleanDefaults.trustedContactPhone, '');
  assert.equal(cleanDefaults.explicitContactStorageConsent, false);

  for (const proto of MASTER_PROTOCOL_CATALOG) {
    const elig = evaluateProtocolExecutionEligibility({ protocol: proto, pathwayState: 'routine_support' });
    assert.equal(elig.canStartSession, false); // Because all 68 protocols are currently 'draft' or 'clinician_assisted_required'
  }

  signOutUserAccount({ sessionTokenToRevoke: tokenA });
  signOutUserAccount({ sessionTokenToRevoke: tokenB });
});

test('15. V2 Design Tokens, AppShell 4-Tab Navigation, Route Redirects & Today Screen Contract (T05 & T06 — UX-01..04)', () => {
  // 1. UX-01 & UX-03: Verify exact V2 Design Tokens from UI_UX_V2_DESIGN_SPEC.md
  assert.equal(V2_LIGHT_DESIGN_TOKENS.primary, '#396476');
  assert.equal(V2_LIGHT_DESIGN_TOKENS.primaryContainer, '#E4EFF2');
  assert.equal(V2_LIGHT_DESIGN_TOKENS.background, '#F6F9FA');
  assert.equal(V2_LIGHT_DESIGN_TOKENS.surface, '#FFFFFF');
  assert.equal(V2_LIGHT_DESIGN_TOKENS.text, '#263F4B');
  assert.equal(V2_LIGHT_DESIGN_TOKENS.caution, '#B58B51');
  assert.equal(V2_LIGHT_DESIGN_TOKENS.emergency, '#A34C48');
  assert.equal(V2_LIGHT_DESIGN_TOKENS.bodyFontSizePx, 16);
  assert.equal(V2_LIGHT_DESIGN_TOKENS.bodyLineHeight, 1.5);
  assert.equal(V2_LIGHT_DESIGN_TOKENS.minTouchTargetDp, 48);
  assert.equal(V2_LIGHT_DESIGN_TOKENS.desktopSidebarWidthPx, 240);
  assert.equal(V2_LIGHT_DESIGN_TOKENS.mainMaxWidthPx, 960);
  assert.ok(V2_DARK_DESIGN_TOKENS.primary);

  // Standard adaptive theme uses V2 tokens and disables streak pressure
  const standardTheme = resolveAdaptiveTheme({ moodPolarity: 0 });
  assert.equal(standardTheme.palette.primary, '#396476');
  assert.equal(standardTheme.palette.background, '#F6F9FA');
  assert.equal(standardTheme.palette.textPrimary, '#263F4B');
  assert.equal(standardTheme.palette.sosBanner, '#A34C48');
  assert.equal(standardTheme.showStreaks, false);

  // 2. Verify V2 4-Tab Navigation Contract (Hôm nay, Thực hành, Kế hoạch, Tiến trình)
  assert.equal(V2_PRIMARY_4_TABS.length, 4);
  assert.deepEqual(
    V2_PRIMARY_4_TABS.map((t) => t.id),
    ['today', 'practice', 'plan', 'progress']
  );
  assert.deepEqual(
    V2_PRIMARY_4_TABS.map((t) => t.labelVi),
    ['Hôm nay', 'Thực hành', 'Kế hoạch', 'Tiến trình']
  );

  // 3. Verify Today Screen 4 Need Quick Chips ([Bình tâm] [Ngủ] [Suy nghĩ] [Cảm xúc])
  assert.equal(V2_TODAY_NEED_CHIPS.length, 4);
  assert.deepEqual(
    V2_TODAY_NEED_CHIPS.map((c) => c.labelVi),
    ['Bình tâm', 'Ngủ', 'Suy nghĩ', 'Cảm xúc']
  );

  // 4. Verify Legacy Hub to V2 Route & Tab Redirect Mapping (INFORMATION_ARCHITECTURE.md §Mapping hub cũ)
  assert.equal(V2_PROPOSED_ROUTES.includes('/today'), true);
  assert.equal(V2_PROPOSED_ROUTES.includes('/practice/library'), true);
  assert.equal(V2_PROPOSED_ROUTES.includes('/plan/safety'), true);
  assert.equal(V2_PROPOSED_ROUTES.includes('/help/urgent'), true);

  assert.equal(resolveV2RouteAndTabRedirect('protocols-68').v2Tab, 'practice');
  assert.equal(resolveV2RouteAndTabRedirect('protocols-68').v2Route, '/practice/library');
  assert.equal(resolveV2RouteAndTabRedirect('safety-plan-directory').v2Tab, 'plan');
  assert.equal(resolveV2RouteAndTabRedirect('safety-plan-directory').v2Route, '/plan/safety');
  assert.equal(resolveV2RouteAndTabRedirect('fft-caregiver').v2Route, '/plan/support');
  assert.equal(resolveV2RouteAndTabRedirect('who5-and-redaction').v2Tab, 'progress');
  assert.equal(resolveV2RouteAndTabRedirect('mood-rhythm-journal').v2Tab, 'progress');
  assert.equal(resolveV2RouteAndTabRedirect('bipolar-ipsrt-hub').v2Tab, 'plan');
  assert.equal(resolveV2RouteAndTabRedirect('/help/urgent').isGlobalOverlay, 'sos');
});

test('16. V2 Unified Practice Library Migration, Filter Engine & Session Player on Web (T07 & T08 — CAT-01..05, UX-05)', () => {
  // 1. CAT-01: Verify every single one of the 36 WEB_36_CBT_TOOLS and 68 MASTER_PROTOCOL_CATALOG items resolves to a canonical V2 ID
  assert.equal(UNIFIED_PRACTICE_LIBRARY_CATALOG.length, 110);
  for (const webTool of WEB_36_CBT_TOOLS) {
    const canonicalId = resolveCanonicalPracticeId(webTool.id);
    assert.ok(canonicalId, `Web tool ${webTool.id} failed to resolve to a canonical V2 practice ID`);
    const item = UNIFIED_PRACTICE_LIBRARY_CATALOG.find((i) => i.id === canonicalId);
    assert.ok(item, `Canonical item ${canonicalId} not found in catalog`);
  }

  for (const row of LEGACY_36_TOOLS_MIGRATION_TABLE) {
    assert.equal(resolveCanonicalPracticeId(row.legacyFlutterSlug), row.canonicalId);
  }

  // 2. CAT-02 & CAT-03: Public catalog query excludes all 68 unapproved draft protocols and the 1 clinician-assisted tool
  const publicCatalog = queryUnifiedPracticeLibrary({});
  assert.equal(publicCatalog.items.length, 41);
  assert.equal(publicCatalog.inferredDiagnosis, null);
  for (const item of publicCatalog.items) {
    const elig = evaluateUnifiedItemSelfGuidedEligibility(item);
    assert.equal(elig.canStartSelfGuided, true);
  }

  // 3. UX-05 & CAT-04: Session player state machine (preview -> start -> checkpoint -> stop)
  const breathItem = UNIFIED_PRACTICE_LIBRARY_CATALOG.find((i) => i.id === 'prac-breath-01-paced-4-6')!;
  const preview = createPracticeSessionPreview(breathItem);
  assert.equal(preview.status, 'previewing');
  assert.equal(preview.completedAt, null);

  const started = startPracticeSession(preview, breathItem);
  assert.equal(started.valid, true);
  assert.equal(started.data!.status, 'in_progress');

  const stopped = transitionPracticeSessionLifecycle(started.data!, 'stop');
  assert.equal(stopped.valid, true);
  assert.equal(stopped.data!.status, 'stopped');
  assert.ok(stopped.data!.stoppedAt);
});

test('17. V2 API Endpoints: Idempotent Sessions/SafetyPlan Conflict (409), Scoped Sharing Grants (403/410) & Privacy Export/Delete (T09 & T10 — DATA-01..05, SAFE-06)', async () => {
  const patientReg = await registerUserAccount({
    email: 'patient.v2.t09@equilibria.care',
    password: 'PatientPassword123!',
    displayName: 'Patient V2',
  });
  const patientToken = patientReg.session!.accessToken;
  const patientId = patientReg.session!.user.userId;

  const caregiverReg = await registerUserAccount({
    email: 'caregiver.v2.t10@equilibria.care',
    password: 'CaregiverPassword123!',
    displayName: 'Caregiver V2',
  });
  const caregiverToken = caregiverReg.session!.accessToken;
  const caregiverId = caregiverReg.session!.user.userId;

  // 1. GET /api/v2/catalog returns only eligible self-guided items and inferredDiagnosis === null
  const catalogRes = await v2CatalogGet(
    new Request('http://localhost:3000/api/v2/catalog?need=calm&maxDuration=5'),
  );
  assert.equal(catalogRes.status, 200);
  const catalogJson = (await catalogRes.json()) as {
    totalEligibleSelfGuidedCount: number;
    inferredDiagnosis: null;
    items: Array<{ reviewStatus: string; publicationStatus: string; delivery: string }>;
  };
  assert.equal(catalogJson.inferredDiagnosis, null);
  assert.ok(catalogJson.items.length > 0);
  for (const item of catalogJson.items) {
    assert.equal(item.reviewStatus, 'approved');
    assert.equal(item.publicationStatus, 'published');
    assert.equal(item.delivery, 'self_guided');
  }

  // 2. DATA-02: POST /api/v2/sessions idempotent check-in & plan-items
  const chk1 = await v2SessionsPost(
    new Request('http://localhost:3000/api/v2/sessions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${patientToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        entityType: 'checkin',
        idempotencyKey: 'web-idem-chk-1',
        payload: { id: 'chk-w1', moodPolarity: 0, distressIntensity: 2 },
      }),
    }),
  );
  assert.equal(chk1.status, 201);

  const chk1Retry = await v2SessionsPost(
    new Request('http://localhost:3000/api/v2/sessions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${patientToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        entityType: 'checkin',
        idempotencyKey: 'web-idem-chk-1',
        payload: { id: 'chk-w1', moodPolarity: 0, distressIntensity: 2 },
      }),
    }),
  );
  assert.equal(chk1Retry.status, 200); // Idempotent replay!

  const planPost = await v2PlanItemsPost(
    new Request('http://localhost:3000/api/v2/plan-items', {
      method: 'POST',
      headers: { Authorization: `Bearer ${patientToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: 'plan-w1',
        idempotencyKey: 'web-idem-plan-1',
        practiceId: 'prac-breath-01-paced-4-6',
        schedule: 'daily',
        status: 'planned',
      }),
    }),
  );
  assert.equal(planPost.status, 201);

  // 3. DATA-03: SafetyPlan revision conflict returns 409 CONFLICT
  const spRev1 = await v2SessionsPost(
    new Request('http://localhost:3000/api/v2/sessions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${patientToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        entityType: 'safety_plan',
        idempotencyKey: 'web-idem-sp-1',
        payload: {
          expectedRevision: 0,
          section1WarningSigns: ['Căng thẳng kéo dài'],
          section2InternalCoping: ['Thở 4-6'],
          explicitContactStorageConsent: false,
        },
      }),
    }),
  );
  assert.equal(spRev1.status, 201);

  const spStaleConflict = await v2SessionsPost(
    new Request('http://localhost:3000/api/v2/sessions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${patientToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        entityType: 'safety_plan',
        idempotencyKey: 'web-idem-sp-stale',
        payload: {
          expectedRevision: 0, // Stale! Server is already at revision 1
          section1WarningSigns: ['Ghi đè lỗi'],
          explicitContactStorageConsent: false,
        },
      }),
    }),
  );
  assert.equal(spStaleConflict.status, 409);

  // 4. SAFE-06 & AUTH-08: Scoped Sharing Grants via /api/v2/sharing-grants
  const grantCreate = await v2SharingGrantsPost(
    new Request('http://localhost:3000/api/v2/sharing-grants', {
      method: 'POST',
      headers: { Authorization: `Bearer ${patientToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        grantId: 'web-grant-01',
        granteeUserId: caregiverId,
        granteeRole: 'caregiver',
        allowedScopes: ['plan_items'],
      }),
    }),
  );
  assert.equal(grantCreate.status, 201);

  // Caregiver reads granted 'plan_items' -> 200
  const cgReadAllowed = await v2SharingGrantsGet(
    new Request('http://localhost:3000/api/v2/sharing-grants?grantId=web-grant-01&scope=plan_items', {
      headers: { Authorization: `Bearer ${caregiverToken}` },
    }),
  );
  assert.equal(cgReadAllowed.status, 200);

  // Caregiver attempts to read ungranted 'safety_plan' -> 403
  const cgReadDenied = await v2SharingGrantsGet(
    new Request('http://localhost:3000/api/v2/sharing-grants?grantId=web-grant-01&scope=safety_plan', {
      headers: { Authorization: `Bearer ${caregiverToken}` },
    }),
  );
  assert.equal(cgReadDenied.status, 403);

  // Caregiver attempts to revoke patient's grant -> 403
  const cgIllegalRevoke = await v2SharingGrantsDelete(
    new Request('http://localhost:3000/api/v2/sharing-grants?grantId=web-grant-01', {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${caregiverToken}` },
    }),
  );
  assert.equal(cgIllegalRevoke.status, 403);

  // Patient revokes grant -> 200, and caregiver subsequent read returns 410 Gone
  const patientRevoke = await v2SharingGrantsDelete(
    new Request('http://localhost:3000/api/v2/sharing-grants?grantId=web-grant-01', {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${patientToken}` },
    }),
  );
  assert.equal(patientRevoke.status, 200);

  const cgReadAfterRevoke = await v2SharingGrantsGet(
    new Request('http://localhost:3000/api/v2/sharing-grants?grantId=web-grant-01&scope=plan_items', {
      headers: { Authorization: `Bearer ${caregiverToken}` },
    }),
  );
  assert.equal(cgReadAfterRevoke.status, 410);

  // 5. DATA-04 & DATA-05: Privacy Export and Right-to-Erasure Delete
  const exportRes = await v2PrivacyExportPost(
    new Request('http://localhost:3000/api/v2/privacy/export', {
      method: 'POST',
      headers: { Authorization: `Bearer ${patientToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: patientId }),
    }),
  );
  assert.equal(exportRes.status, 200);
  const exportJson = (await exportRes.json()) as {
    bundle: { checkins: unknown[]; planItems: unknown[] };
  };
  assert.equal(exportJson.bundle.checkins.length, 1);
  assert.equal(exportJson.bundle.planItems.length, 1);

  const deleteRes = await v2PrivacyDeletePost(
    new Request('http://localhost:3000/api/v2/privacy/delete', {
      method: 'POST',
      headers: { Authorization: `Bearer ${patientToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: patientId, confirmDelete: true }),
    }),
  );
  assert.equal(deleteRes.status, 200);

  const afterDeleteGet = await v2PlanItemsGet(
    new Request('http://localhost:3000/api/v2/plan-items', {
      headers: { Authorization: `Bearer ${patientToken}` },
    }),
  );
  const afterDeleteJson = (await afterDeleteGet.json()) as { planItems: unknown[] };
  assert.equal(afterDeleteJson.planItems.length, 0);

  // 6. Verify DEFAULT_ULYSSES_CONTRACT has empty trustedContacts (SAFE-01: Zero fabricated phone numbers!)
  assert.equal(DEFAULT_ULYSSES_CONTRACT.trustedContacts.length, 0);

  // 7. Verify GET /api/v2/catalog/:id (eligible self-guided vs. blocked draft/clinician-assisted)
  const catalogEligibleRes = await v2CatalogItemGet(
    new Request('http://localhost:3000/api/v2/catalog/thought-record-7-step'),
    { params: Promise.resolve({ id: 'thought-record-7-step' }) },
  );
  assert.equal(catalogEligibleRes.status, 200);

  const catalogDraftRes = await v2CatalogItemGet(
    new Request('http://localhost:3000/api/v2/catalog/CBT_THOUGHT_RECORD'),
    { params: Promise.resolve({ id: 'CBT_THOUGHT_RECORD' }) },
  );
  assert.equal(catalogDraftRes.status, 403);

  // 8. Verify POST /api/v2/sessions + PATCH /api/v2/sessions/:id step checkpointing
  const startSessRes = await v2SessionsPost(
    new Request('http://localhost:3000/api/v2/sessions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${patientToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        entityType: 'practice_session',
        idempotencyKey: 'web-idem-sess-start-1',
        payload: { itemId: 'prac-breath-01-paced-4-6' },
      }),
    }),
  );
  assert.equal(startSessRes.status, 201);
  const startedJson = (await startSessRes.json()) as {
    record: { sessionId: string; stepsSnapshot: Array<{ id: string }> };
  };
  const sessId = startedJson.record.sessionId;
  const firstStepId = startedJson.record.stepsSnapshot[0]!.id;

  const patchSessRes = await v2SessionItemPatch(
    new Request(`http://localhost:3000/api/v2/sessions/${sessId}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${patientToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        idempotencyKey: 'web-idem-sess-patch-1',
        stepCheckpoint: { stepId: firstStepId, outcome: 'completed' },
        lifecycleTransition: 'pause',
      }),
    }),
    { params: Promise.resolve({ id: sessId }) },
  );
  assert.equal(patchSessRes.status, 200);
  const patchedJson = (await patchSessRes.json()) as {
    record: { status: string; checkpoints: unknown[] };
  };
  assert.equal(patchedJson.record.status, 'paused');
  assert.equal(patchedJson.record.checkpoints.length, 1);

  // 9. Verify /api/v2/import and /api/v1/auth PUT role escalation guard (403)
  saveGuestLocalDataCategory('guest_review_1', 'journals', [{ text: 'Guest note' }]);
  const importPreviewRes = await v2ImportGet(
    new Request('http://localhost:3000/api/v2/import?guestUserId=guest_review_1'),
  );
  assert.equal(importPreviewRes.status, 200);

  const importExecRes = await v2ImportPost(
    new Request('http://localhost:3000/api/v2/import', {
      method: 'POST',
      headers: { Authorization: `Bearer ${patientToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        guestUserId: 'guest_review_1',
        explicitConsentGranted: true,
        consentedCategories: ['journals'],
        idempotencyKey: 'web-idem-import-1',
      }),
    }),
  );
  assert.equal(importExecRes.status, 200);

  const authGetRes = await v1AuthGet(
    new Request('http://localhost:3000/api/v1/auth', {
      headers: { Authorization: `Bearer ${patientToken}` },
    }),
  );
  assert.equal(authGetRes.status, 200);

  const authPutEscalationRes = await v1AuthPut(
    new Request('http://localhost:3000/api/v1/auth', {
      method: 'PUT',
      headers: { Authorization: `Bearer ${patientToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ role: 'admin', displayName: 'Attacker' }),
    }),
  );
  assert.equal(authPutEscalationRes.status, 403);

  signOutUserAccount({ sessionTokenToRevoke: patientToken });
  signOutUserAccount({ sessionTokenToRevoke: caregiverToken });
});

import { POST as v1ChatPost } from '../src/app/api/v1/orchestrator/chat/route.ts';
import {
  GET as v1ClinicianShareGet,
  POST as v1ClinicianSharePost,
} from '../src/app/api/v1/clinician/share/route.ts';
import { verifySupabaseOAuthHash } from '../src/clinical/auth-account.ts';

test('18. Haven V2.1 Sprint 1 Security Regression: Concurrent Actors (BL-004), Duplicate Signup, Orchestrator Auth, OAuth Verify & Share Entropy', async () => {
  // 1. Duplicate signup must be rejected cleanly
  const firstSignup = await registerUserAccount({
    email: 'sprint1.dup@sanctuary.care',
    password: 'StrongPassword123!',
    displayName: 'User One',
    disorderFocus: 'anxiety',
  });
  assert.equal(firstSignup.ok, true);
  const dupSignup = await registerUserAccount({
    email: 'sprint1.dup@sanctuary.care',
    password: 'OtherPassword456!',
    displayName: 'Attacker Overwrite',
    disorderFocus: 'bipolar',
  });
  assert.equal(dupSignup.ok, false);
  assert.equal(dupSignup.session, null);

  // 2. Concurrent actor isolation across PUT /api/v1/auth, POST sync-now, and logout (BL-004)
  const regA = await registerUserAccount({
    email: 'actor.a@sanctuary.care',
    password: 'PasswordA123!',
    displayName: 'Actor A',
    disorderFocus: 'anxiety',
  });
  const regB = await registerUserAccount({
    email: 'actor.b@sanctuary.care',
    password: 'PasswordB123!',
    displayName: 'Actor B',
    disorderFocus: 'depression',
  });
  assert.equal(regA.ok, true);
  assert.equal(regB.ok, true);
  const tokenA = regA.session!.accessToken;
  const tokenB = regB.session!.accessToken;

  // Actor A updates their own profile via PUT /api/v1/auth while Actor B is most recently active locally
  const putA = await v1AuthPut(
    new Request('http://localhost:3000/api/v1/auth', {
      method: 'PUT',
      headers: { Authorization: `Bearer ${tokenA}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ displayName: 'Actor A Updated' }),
    }),
  );
  assert.equal(putA.status, 200);
  const putAJson = (await putA.json()) as { session: { user: { userId: string; displayName: string } } };
  assert.equal(putAJson.session.user.userId, regA.session!.user.userId);
  assert.equal(putAJson.session.user.displayName, 'Actor A Updated');

  // Actor A triggers sync-now via POST /api/v1/auth -> must update Actor A, NOT Actor B
  const { POST: v1AuthPost } = await import('../src/app/api/v1/auth/route.ts');
  const syncA = await v1AuthPost(
    new Request('http://localhost:3000/api/v1/auth', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenA}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'sync-now' }),
    }),
  );
  assert.equal(syncA.status, 200);
  const syncAJson = (await syncA.json()) as { session: { user: { userId: string } } };
  assert.equal(syncAJson.session.user.userId, regA.session!.user.userId);

  // Actor A logs out via server route -> Actor B's token must STILL remain valid!
  const logoutA = await v1AuthPost(
    new Request('http://localhost:3000/api/v1/auth', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenA}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'logout' }),
    }),
  );
  assert.equal(logoutA.status, 200);
  assert.equal(verifyServerSessionToken(tokenA).valid, false);
  assert.equal(verifyServerSessionToken(tokenB).valid, true);

  // 3. POST /api/v1/orchestrator/chat enforces auth (401/403) and owner binding
  const unauthChat = await v1ChatPost(
    new Request('http://localhost:3000/api/v1/orchestrator/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'Xin chào' }),
    }),
  );
  assert.equal(unauthChat.status, 401);

  const crossUserChat = await v1ChatPost(
    new Request('http://localhost:3000/api/v1/orchestrator/chat', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenB}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: regA.session!.user.userId, message: 'Xin chào' }),
    }),
  );
  assert.equal(crossUserChat.status, 403);

  const validChat = await v1ChatPost(
    new Request('http://localhost:3000/api/v1/orchestrator/chat', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenB}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'Hôm nay mình thấy hơi lo', mode: 'expressive' }),
    }),
  );
  assert.equal(validChat.status, 200);

  // 4. Clinician share rejects weak shareToken (< 24 chars)
  const weakShareRes = await v1ClinicianSharePost(
    new Request('http://localhost:3000/api/v1/clinician/share', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenB}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'create',
        snapshot: {
          shareToken: 'weak_tok',
          createdAt: new Date().toISOString(),
          expiresAt: new Date(Date.now() + 3600000).toISOString(),
          ttlPreset: '24h',
          periodDays: 30,
          ciphertextB64: 'cipher==',
          ivB64: 'iv==',
          revoked: false,
        },
      }),
    }),
  );
  assert.equal(weakShareRes.status, 400);

  // Valid long shareToken works & GET honors server clock
  const longToken = 'shr_v21_strong_entropy_token_1234567890';
  const goodShareRes = await v1ClinicianSharePost(
    new Request('http://localhost:3000/api/v1/clinician/share', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenB}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'create',
        snapshot: {
          shareToken: longToken,
          createdAt: new Date().toISOString(),
          expiresAt: new Date(Date.now() + 3600000).toISOString(),
          ttlPreset: '24h',
          periodDays: 30,
          ciphertextB64: 'cipher==',
          ivB64: 'iv==',
          revoked: false,
        },
      }),
    }),
  );
  assert.equal(goodShareRes.status, 200);
  const fetchShareRes = await v1ClinicianShareGet(
    new Request(`http://localhost:3000/api/v1/clinician/share?token=${longToken}`),
  );
  assert.equal(fetchShareRes.status, 200);

  // 5. verifySupabaseOAuthHash rejects when provider is unconfigured
  const unverifiedOauth = await verifySupabaseOAuthHash('#access_token=abc.def.ghi');
  assert.equal(unverifiedOauth, null);

  signOutUserAccount({ sessionTokenToRevoke: firstSignup.session!.accessToken });
  signOutUserAccount({ sessionTokenToRevoke: tokenB });
});

import { isProductionWithoutDurableSupabase } from '../src/lib/v2-supabase-repository.ts';

test('19. Sprint 2 Durable Supabase PostgREST V2 Repository: RLS Bearer Forwarding, Replay/Conflict (409) & Fail-Closed Production Guard', async () => {
  const prevUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const prevAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const prevService = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const prevNodeEnv = process.env.NODE_ENV;
  const originalFetch = globalThis.fetch;

  const userUuid = '11111111-1111-4111-8111-111111111111';
  const jwt = 'supabase-jwt-user-1';
  const anonKey = 'test-anon-key-public';
  const forbiddenServiceKey = 'super-secret-service-role-should-never-be-sent';

  const idempotencyStore: Array<Record<string, unknown>> = [];
  const planItemsStore: Array<Record<string, unknown>> = [];
  const safetyPlansStore: Array<Record<string, unknown>> = [];

  try {
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://mock-project.supabase.co';
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = anonKey;
    process.env.SUPABASE_SERVICE_ROLE_KEY = forbiddenServiceKey;

    globalThis.fetch = async (input: URL | RequestInfo, init?: RequestInit): Promise<Response> => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      const method = (init?.method || 'GET').toUpperCase();
      const headers = new Headers(init?.headers || {});

      // Ensure service-role key is NEVER leaked in V2 PostgREST queries
      assert.notEqual(headers.get('apikey'), forbiddenServiceKey);
      assert.notEqual(headers.get('Authorization'), `Bearer ${forbiddenServiceKey}`);

      if (url.endsWith('/auth/v1/user')) {
        if (headers.get('Authorization') !== `Bearer ${jwt}`) {
          return new Response(JSON.stringify({ message: 'Invalid token' }), { status: 401 });
        }
        return new Response(
          JSON.stringify({
            id: userUuid,
            email: 'durable.patient@example.com',
            user_metadata: { display_name: 'Durable Patient' },
          }),
          { status: 200 },
        );
      }

      if (url.includes('/rest/v1/')) {
        assert.equal(headers.get('apikey'), anonKey);
        assert.equal(headers.get('Authorization'), `Bearer ${jwt}`);
        const parsed = new URL(url);
        const table = parsed.pathname.split('/rest/v1/')[1] || '';

        if (table === 'idempotency_records' && method === 'GET') {
          const op = parsed.searchParams.get('operation')?.replace(/^eq\./, '');
          const key = parsed.searchParams.get('idempotency_key')?.replace(/^eq\./, '');
          const matches = idempotencyStore.filter((r) => r.operation === op && r.idempotency_key === key);
          return new Response(JSON.stringify(matches), { status: 200 });
        }

        if (table === 'idempotency_records' && method === 'POST') {
          const body = JSON.parse(String(init?.body || '{}')) as Record<string, unknown>;
          idempotencyStore.push(body);
          return new Response(JSON.stringify([body]), { status: 201 });
        }

        if (table === 'plan_items' && method === 'GET') {
          const idEq = parsed.searchParams.get('id')?.replace(/^eq\./, '');
          const rows = idEq ? planItemsStore.filter((r) => r.id === idEq) : planItemsStore;
          return new Response(JSON.stringify(rows), { status: 200 });
        }

        if (table === 'plan_items' && method === 'POST') {
          const body = JSON.parse(String(init?.body || '{}')) as Record<string, unknown>;
          const row = { ...body, updated_at: body.updated_at || new Date().toISOString() };
          planItemsStore.push(row);
          return new Response(JSON.stringify([row]), { status: 201 });
        }

        if (table === 'safety_plans_v2' && method === 'GET') {
          const sorted = [...safetyPlansStore].sort((a, b) => Number(b.revision) - Number(a.revision));
          const limit = Number(parsed.searchParams.get('limit') || sorted.length);
          return new Response(JSON.stringify(sorted.slice(0, limit)), { status: 200 });
        }

        if (table === 'safety_plans_v2' && method === 'POST') {
          const body = JSON.parse(String(init?.body || '{}')) as Record<string, unknown>;
          safetyPlansStore.push(body);
          return new Response(JSON.stringify([body]), { status: 201 });
        }

        if (table === 'consent_events' && method === 'POST') {
          return new Response(JSON.stringify([]), { status: 201 });
        }
      }

      return new Response(JSON.stringify({ error: 'unexpected_mock_route' }), { status: 404 });
    };

    // 1. Create plan item via durable PostgREST adapter -> 201
    const planCreateRes = await v2PlanItemsPost(
      new Request('http://localhost:3000/api/v2/plan-items', {
        method: 'POST',
        headers: { Authorization: `Bearer ${jwt}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: '22222222-2222-4222-8222-222222222222',
          idempotencyKey: 'supa-idem-plan-1',
          practiceId: 'prac-breath-01-paced-4-6',
          schedule: '08:00 daily',
        }),
      }),
    );
    assert.equal(planCreateRes.status, 201);

    // 2. Identical replay -> 200 idempotent_replay (no duplicate row)
    const planReplayRes = await v2PlanItemsPost(
      new Request('http://localhost:3000/api/v2/plan-items', {
        method: 'POST',
        headers: { Authorization: `Bearer ${jwt}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: '22222222-2222-4222-8222-222222222222',
          idempotencyKey: 'supa-idem-plan-1',
          practiceId: 'prac-breath-01-paced-4-6',
          schedule: '08:00 daily',
        }),
      }),
    );
    assert.equal(planReplayRes.status, 200);
    const planReplayJson = (await planReplayRes.json()) as { status: string };
    assert.equal(planReplayJson.status, 'idempotent_replay');
    assert.equal(planItemsStore.length, 1);

    // 3. Reusing idempotencyKey with mutated payload -> 409 idempotency_payload_mismatch
    const planMismatchRes = await v2PlanItemsPost(
      new Request('http://localhost:3000/api/v2/plan-items', {
        method: 'POST',
        headers: { Authorization: `Bearer ${jwt}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: '22222222-2222-4222-8222-222222222222',
          idempotencyKey: 'supa-idem-plan-1',
          practiceId: 'prac-breath-01-paced-4-6',
          schedule: '21:00 nightly',
        }),
      }),
    );
    assert.equal(planMismatchRes.status, 409);
    const planMismatchJson = (await planMismatchRes.json()) as { conflictCode: string };
    assert.equal(planMismatchJson.conflictCode, 'idempotency_payload_mismatch');

    // 4. SafetyPlan create rev 1 -> 201, stale expectedRevision=0 -> 409 conflict_detected
    const spCreateRes = await v2SessionsPost(
      new Request('http://localhost:3000/api/v2/sessions', {
        method: 'POST',
        headers: { Authorization: `Bearer ${jwt}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          entityType: 'safety_plan',
          idempotencyKey: 'supa-idem-sp-1',
          payload: {
            expectedRevision: 0,
            section1WarningSigns: ['Lost sleep'],
            explicitContactStorageConsent: true,
          },
        }),
      }),
    );
    assert.equal(spCreateRes.status, 201);

    const spConflictRes = await v2SessionsPost(
      new Request('http://localhost:3000/api/v2/sessions', {
        method: 'POST',
        headers: { Authorization: `Bearer ${jwt}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          entityType: 'safety_plan',
          idempotencyKey: 'supa-idem-sp-2',
          payload: {
            expectedRevision: 0,
            section1WarningSigns: ['Stale write attempt'],
            explicitContactStorageConsent: true,
          },
        }),
      }),
    );
    assert.equal(spConflictRes.status, 409);
    const spConflictJson = (await spConflictRes.json()) as { status: string };
    assert.equal(spConflictJson.status, 'conflict_detected');

    // 5. Production fails closed (503) if Supabase env vars are missing
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    (process.env as Record<string, string | undefined>).NODE_ENV = 'production';
    assert.equal(isProductionWithoutDurableSupabase(), true);
    const prodBlockedRes = await v2PlanItemsPost(
      new Request('http://localhost:3000/api/v2/plan-items', {
        method: 'POST',
        headers: { Authorization: `Bearer ${jwt}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ idempotencyKey: 'k1', practiceId: 'prac-1' }),
      }),
    );
    assert.equal(prodBlockedRes.status, 503);
  } finally {
    globalThis.fetch = originalFetch;
    (process.env as Record<string, string | undefined>).NODE_ENV = prevNodeEnv;
    if (prevUrl === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    else process.env.NEXT_PUBLIC_SUPABASE_URL = prevUrl;
    if (prevAnon === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    else process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = prevAnon;
    if (prevService === undefined) delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    else process.env.SUPABASE_SERVICE_ROLE_KEY = prevService;
  }
});

import { issueGuestOwnershipToken } from '../src/clinical/auth-account.ts';

test('20. Guest Import Ownership Proof (SEC-006) & Atomic Preservation on Durable Write Failure (BL-007)', async () => {
  const prevUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const prevAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const originalFetch = globalThis.fetch;

  const guestId = `guest_sec006_${Date.now()}`;
  saveGuestLocalDataCategory(guestId, 'journals', [{ note: 'Synthetic guest reflection' }]);
  const ownershipToken = issueGuestOwnershipToken(guestId);

  const userUuid = '33333333-3333-4333-8333-333333333333';
  const jwt = 'supabase-jwt-import-user';
  const anonKey = 'test-anon-key-import';

  try {
    // 1. Missing/invalid guest ownership token on GET preview -> 403
    const previewDeniedNoToken = await v2ImportGet(
      new Request(`http://localhost:3000/api/v2/import?guestUserId=${guestId}`),
    );
    assert.equal(previewDeniedNoToken.status, 403);

    const previewDeniedBadToken = await v2ImportGet(
      new Request(`http://localhost:3000/api/v2/import?guestUserId=${guestId}`, {
        headers: { 'x-guest-ownership-token': 'wrong_token' },
      }),
    );
    assert.equal(previewDeniedBadToken.status, 403);

    // 2. Valid ownership proof on GET preview -> 200 with count = 1
    const previewOk = await v2ImportGet(
      new Request(`http://localhost:3000/api/v2/import?guestUserId=${guestId}`, {
        headers: { 'x-guest-ownership-token': ownershipToken },
      }),
    );
    assert.equal(previewOk.status, 200);
    const previewJson = (await previewOk.json()) as { preview: { totalItemsCount: number } };
    assert.equal(previewJson.preview.totalItemsCount, 1);

    // Configure durable Supabase env vars & mock failing consent_events insert
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://mock-project.supabase.co';
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = anonKey;

    let failDurableConsent = true;
    let consentStored = false;

    globalThis.fetch = async (input: URL | RequestInfo, init?: RequestInit): Promise<Response> => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      const method = (init?.method || 'GET').toUpperCase();

      if (url.endsWith('/auth/v1/user')) {
        return new Response(
          JSON.stringify({ id: userUuid, email: 'import.owner@example.com' }),
          { status: 200 },
        );
      }

      if (url.includes('/rest/v1/idempotency_records') && method === 'GET') {
        return new Response(JSON.stringify([]), { status: 200 });
      }
      if (url.includes('/rest/v1/consent_events') && method === 'POST') {
        if (failDurableConsent) {
          return new Response(JSON.stringify({ message: 'db down' }), { status: 500 });
        }
        consentStored = true;
        return new Response(JSON.stringify([{ consent_id: 'ce_1' }]), { status: 201 });
      }
      if (url.includes('/rest/v1/idempotency_records') && method === 'POST') {
        return new Response(JSON.stringify([{ idempotency_key: 'k' }]), { status: 201 });
      }
      return new Response(JSON.stringify([]), { status: 200 });
    };

    // 3. POST /api/v2/import without valid ownership token -> 403
    const importDenied = await v2ImportPost(
      new Request('http://localhost:3000/api/v2/import', {
        method: 'POST',
        headers: { Authorization: `Bearer ${jwt}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          guestUserId: guestId,
          guestOwnershipToken: 'forged-token',
          explicitConsentGranted: true,
          consentedCategories: ['journals'],
          idempotencyKey: 'sec006-idem-bad',
          wipeGuestLocalAfterImport: true,
        }),
      }),
    );
    assert.equal(importDenied.status, 403);

    // 4. POST /api/v2/import when durable DB fails -> 503 AND source vault NOT wiped!
    const importDbFail = await v2ImportPost(
      new Request('http://localhost:3000/api/v2/import', {
        method: 'POST',
        headers: { Authorization: `Bearer ${jwt}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          guestUserId: guestId,
          guestOwnershipToken: ownershipToken,
          explicitConsentGranted: true,
          consentedCategories: ['journals'],
          idempotencyKey: 'sec006-idem-fail-1',
          wipeGuestLocalAfterImport: true,
        }),
      }),
    );
    assert.equal(importDbFail.status, 503);
    const dbFailJson = (await importDbFail.json()) as { guestLocalWiped: boolean };
    assert.equal(dbFailJson.guestLocalWiped, false);

    // Verify local guest vault still intact!
    const previewStillIntact = await v2ImportGet(
      new Request(`http://localhost:3000/api/v2/import?guestUserId=${guestId}`, {
        headers: { 'x-guest-ownership-token': ownershipToken },
      }),
    );
    assert.equal(previewStillIntact.status, 200);
    const stillIntactJson = (await previewStillIntact.json()) as { preview: { totalItemsCount: number } };
    assert.equal(stillIntactJson.preview.totalItemsCount, 1);

    // 5. Retry with the SAME idempotencyKey once DB recovers -> 200, consent stored, and source vault wiped
    failDurableConsent = false;
    const importSuccess = await v2ImportPost(
      new Request('http://localhost:3000/api/v2/import', {
        method: 'POST',
        headers: { Authorization: `Bearer ${jwt}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          guestUserId: guestId,
          guestOwnershipToken: ownershipToken,
          explicitConsentGranted: true,
          consentedCategories: ['journals'],
          idempotencyKey: 'sec006-idem-fail-1',
          wipeGuestLocalAfterImport: true,
        }),
      }),
    );
    assert.equal(importSuccess.status, 200);
    const okJson = (await importSuccess.json()) as { status: string; guestLocalWiped: boolean };
    assert.equal(okJson.status, 'imported');
    assert.equal(okJson.guestLocalWiped, true);
    assert.equal(consentStored, true);
  } finally {
    globalThis.fetch = originalFetch;
    if (prevUrl === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    else process.env.NEXT_PUBLIC_SUPABASE_URL = prevUrl;
    if (prevAnon === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    else process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = prevAnon;
  }
});

import { resetRateLimitStoreForTests } from '../src/lib/rate-limit.ts';

test('21. Sprint 6 Rate Limiting (SEC-015): enforces 429 + Retry-After burst protection on /api/v1/orchestrator/chat', async () => {
  const prevMax = process.env.HAVEN_RATE_LIMIT_MAX;
  resetRateLimitStoreForTests();
  const signup = await registerUserAccount({
    email: 'sprint6.ratelimit@sanctuary.care',
    password: 'StrongPassword123!',
    displayName: 'Rate Limit Tester',
    disorderFocus: 'anxiety',
  });
  const token = signup.session!.accessToken;

  try {
    process.env.HAVEN_RATE_LIMIT_MAX = '2';

    const makeReq = () =>
      v1ChatPost(
        new Request('http://localhost:3000/api/v1/orchestrator/chat', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: 'Hôm nay tôi hơi lo lắng một chút.', intensity: 3 }),
        }),
      );

    const res1 = await makeReq();
    assert.equal(res1.status, 200);
    const res2 = await makeReq();
    assert.equal(res2.status, 200);

    const res3 = await makeReq();
    assert.equal(res3.status, 429);
    const retryAfter = Number(res3.headers.get('Retry-After') || '0');
    assert.ok(retryAfter >= 1);
  } finally {
    resetRateLimitStoreForTests();
    if (prevMax === undefined) delete process.env.HAVEN_RATE_LIMIT_MAX;
    else process.env.HAVEN_RATE_LIMIT_MAX = prevMax;
    signOutUserAccount({ sessionTokenToRevoke: token });
  }
});





import {
  localSafetyPlanStorageKey,
  loadLocalSafetyPlan,
  parseLocalSafetyPlan,
  saveLocalSafetyPlan,
} from '../src/clinical/index.ts';

test('Safety plan persists locally; trusted contacts are stored only with explicit consent', () => {
  const store = new Map<string, string>();
  const storage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
  };
  const draft = {
    warningSigns: 'Ngủ ít mà vẫn thấy khỏe',
    internalCoping: 'Thở 4-6',
    distractionPlaces: 'Công viên',
    trustedContactName: 'Lan',
    trustedContactPhone: '0900000000',
    professionalContact: 'BS. Minh',
    environmentSafety: 'Gửi thuốc cho người thân giữ',
    explicitContactConsent: false,
  };

  assert.equal(saveLocalSafetyPlan('user-a', draft, storage), true);
  const withoutConsent = loadLocalSafetyPlan('user-a', storage);
  assert.equal(withoutConsent?.internalCoping, 'Thở 4-6');
  assert.equal(withoutConsent?.trustedContactPhone, '');
  assert.equal(withoutConsent?.professionalContact, '');
  assert.ok(!(store.get(localSafetyPlanStorageKey('user-a')) ?? '').includes('0900000000'));
  assert.equal(loadLocalSafetyPlan('user-b', storage), null);

  saveLocalSafetyPlan('user-a', { ...draft, explicitContactConsent: true }, storage);
  assert.equal(loadLocalSafetyPlan('user-a', storage)?.trustedContactName, 'Lan');

  assert.equal(parseLocalSafetyPlan('not json'), null);
  assert.equal(loadLocalSafetyPlan('user-a', null), null);
});

test('check-in history: real days only, one entry per day, last 7 days', async () => {
  const {
    lastSevenDayChartPoints,
    parseCheckInHistory,
    upsertCheckInEntry,
    saveCheckInEntry,
    loadCheckInHistory,
  } = await import('../src/clinical/index.ts');
  const base = { energyLevel: 0, feltNeedForSleep: 'normal', distressIntensity: 2 } as const;
  let h = upsertCheckInEntry([], { ...base, date: '2026-11-20', moodPolarity: 1, sleepHours: 7 });
  h = upsertCheckInEntry(h, { ...base, date: '2026-12-02', moodPolarity: 2, sleepHours: 5 });
  h = upsertCheckInEntry(h, { ...base, date: '2026-12-03', moodPolarity: 0, sleepHours: 6 });
  h = upsertCheckInEntry(h, { ...base, date: '2026-12-03', moodPolarity: 3, sleepHours: 3 });
  assert.equal(h.length, 3);
  const pts = lastSevenDayChartPoints(h, new Date(2026, 11, 3), 'vi');
  assert.deepEqual(pts.map((p) => p.dateLabel), ['02/12', 'Hôm nay']);
  assert.equal(pts[1]?.sleepHours, 3);
  assert.deepEqual(lastSevenDayChartPoints([], new Date(2026, 11, 3)), []);
  assert.deepEqual(parseCheckInHistory('not json'), []);
  assert.deepEqual(parseCheckInHistory('[{"date":"bad","moodPolarity":1,"energyLevel":0,"sleepHours":7}]'), []);

  const mem = new Map<string, string>();
  const storage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v) };
  saveCheckInEntry('ns-a', { ...base, date: '2026-12-03', moodPolarity: 1, sleepHours: 8 }, storage);
  assert.equal(loadCheckInHistory('ns-a', storage).length, 1);
  assert.equal(loadCheckInHistory('ns-b', storage).length, 0);
});

test('Guest data migration: only consented categories move, only to the requested account, never overwriting', async () => {
  const m = await import('../src/clinical/guest-data-migration.ts');
  const { localCheckInHistoryStorageKey } = await import('../src/clinical/checkin-history-storage.ts');
  const { localSafetyPlanStorageKey, serializeLocalSafetyPlan, parseLocalSafetyPlan } = await import(
    '../src/clinical/safety-plan-storage.ts'
  );
  const mem = new Map<string, string>();
  const storage = {
    getItem: (k: string) => mem.get(k) ?? null,
    setItem: (k: string, v: string) => void mem.set(k, v),
    removeItem: (k: string) => void mem.delete(k),
  };
  const guestNs = 'equilibria_guest_vault_guest_abc';
  const plan = {
    warningSigns: 'mất ngủ',
    internalCoping: 'đi bộ',
    distractionPlaces: '',
    trustedContactName: 'Lan',
    trustedContactPhone: '0900000000',
    professionalContact: 'BS Minh',
    environmentSafety: '',
    explicitContactConsent: true,
  };
  const seed = () => {
    mem.clear();
    mem.set(localCheckInHistoryStorageKey(guestNs), '[{"date":"2026-12-01"}]');
    mem.set(localSafetyPlanStorageKey(guestNs), serializeLocalSafetyPlan(plan));
    m.saveSupportNeed(guestNs, 'depression', storage);
  };
  const t0 = 1_000_000;

  // Wrong email: nothing moves, guest copy stays.
  seed();
  m.setPendingGuestMigration({ guestStorageNamespace: guestNs, categories: ['checkins', 'safety_plan'], email: 'A@x.vn' }, t0, storage);
  assert.equal(m.hasPendingOAuthGuestMigration(t0 + 1, storage), false);
  let res = m.applyPendingGuestMigration({ storageNamespace: 'acct-other', email: 'b@x.vn', isAuthenticated: true }, t0 + 1000, storage);
  assert.equal(res.applied, false);
  assert.equal(mem.has(localCheckInHistoryStorageKey('acct-other')), false);
  assert.equal(mem.has(localCheckInHistoryStorageKey(guestNs)), true);

  // Matching email: consented categories move, contacts are stripped without contact consent, guest copy is wiped.
  res = m.applyPendingGuestMigration({ storageNamespace: 'acct-a', email: 'a@x.vn', isAuthenticated: true }, t0 + 2000, storage);
  assert.equal(res.applied, true);
  assert.deepEqual(res.categories, ['checkins', 'safety_plan']);
  const movedPlan = parseLocalSafetyPlan(mem.get(localSafetyPlanStorageKey('acct-a')) ?? null);
  assert.equal(movedPlan?.warningSigns, 'mất ngủ');
  assert.equal(movedPlan?.trustedContactName, '');
  assert.equal(m.loadSupportNeed('acct-a', storage), 'depression');
  assert.equal(mem.has(localCheckInHistoryStorageKey(guestNs)), false);
  assert.equal(mem.has(m.PENDING_GUEST_MIGRATION_STORAGE_KEY), false);

  // Contacts move only with explicit consent for that category.
  seed();
  m.setPendingGuestMigration({ guestStorageNamespace: guestNs, categories: ['safety_plan', 'contacts'], email: '' }, t0, storage);
  res = m.applyPendingGuestMigration({ storageNamespace: 'acct-c', email: 'c@x.vn', isAuthenticated: true, viaOAuthReturn: true }, t0 + 1000, storage);
  assert.equal(parseLocalSafetyPlan(mem.get(localSafetyPlanStorageKey('acct-c')) ?? null)?.trustedContactName, 'Lan');
  assert.equal(mem.has(localCheckInHistoryStorageKey('acct-c')), false);

  // OAuth window expired, unauthenticated target, and existing account data are all left alone.
  seed();
  m.setPendingGuestMigration({ guestStorageNamespace: guestNs, categories: ['checkins'], email: '' }, t0, storage);
  res = m.applyPendingGuestMigration({ storageNamespace: 'acct-d', email: '', isAuthenticated: false }, t0 + 1000, storage);
  assert.equal(res.applied, false);
  res = m.applyPendingGuestMigration(
    { storageNamespace: 'acct-d', email: '', isAuthenticated: true, viaOAuthReturn: true },
    t0 + m.PENDING_MIGRATION_TTL_OAUTH_MS + 1,
    storage,
  );
  assert.equal(res.applied, false);
  assert.equal(mem.has(m.PENDING_GUEST_MIGRATION_STORAGE_KEY), false);

  seed();
  mem.set(localCheckInHistoryStorageKey('acct-e'), '[{"date":"2026-11-01"}]');
  m.setPendingGuestMigration({ guestStorageNamespace: guestNs, categories: ['checkins'], email: '' }, t0, storage);
  res = m.applyPendingGuestMigration(
    { storageNamespace: 'acct-e', email: '', isAuthenticated: true, viaOAuthReturn: true },
    t0 + 1,
    storage,
  );
  assert.equal(mem.get(localCheckInHistoryStorageKey('acct-e')), '[{"date":"2026-11-01"}]');
  // The records that could not be carried over stay with the guest instead of being deleted.
  assert.equal(mem.has(localCheckInHistoryStorageKey(guestNs)), true);
  assert.equal(res.guestUserId, undefined);

  // A Google upgrade only completes on the return from Google, never on some other sign-in.
  seed();
  m.setPendingGuestMigration({ guestStorageNamespace: guestNs, categories: ['checkins'], email: '' }, t0, storage);
  assert.equal(m.hasPendingOAuthGuestMigration(t0 + 1, storage), true);
  assert.equal(m.hasPendingOAuthGuestMigration(t0 + m.PENDING_MIGRATION_TTL_OAUTH_MS + 1, storage), false);
  res = m.applyPendingGuestMigration({ storageNamespace: 'acct-f', email: 'f@x.vn', isAuthenticated: true }, t0 + 1, storage);
  assert.equal(res.applied, false);
  assert.equal(mem.has(localCheckInHistoryStorageKey('acct-f')), false);
  assert.equal(mem.has(m.PENDING_GUEST_MIGRATION_STORAGE_KEY), false);

  // Only guest namespaces can be wiped.
  mem.set(localCheckInHistoryStorageKey('acct-e'), 'x');
  m.wipeGuestLocalNamespace('acct-e', storage);
  assert.equal(mem.get(localCheckInHistoryStorageKey('acct-e')), 'x');
});

test('Password reset: validates input and reports when the server has no auth provider', async () => {
  const { requestPasswordReset, completePasswordReset } = await import('../src/clinical/auth-account.ts');
  assert.equal((await requestPasswordReset({ email: 'not-an-email' })).ok, false);
  const res = await requestPasswordReset({ email: 'a@x.vn' });
  assert.equal(res.ok, false);
  assert.equal(res.notConfigured, true);
  assert.equal((await completePasswordReset({ recoveryAccessToken: 't', newPassword: '123' })).ok, false);
});

test('check-in save reports when the browser refuses the write', async () => {
  const { saveCheckInEntryWithStatus } = await import('../src/clinical/index.ts');
  const entry = {
    date: '2026-12-04',
    moodPolarity: 0,
    energyLevel: 0,
    sleepHours: 7,
    feltNeedForSleep: 'normal',
    distressIntensity: 2,
    irritability: 0,
  } as Parameters<typeof saveCheckInEntryWithStatus>[1];
  const refusing = {
    getItem: () => null,
    setItem: () => {
      throw new Error('QuotaExceededError');
    },
  };
  const failed = saveCheckInEntryWithStatus('ns-full', entry, refusing);
  assert.equal(failed.persisted, false);
  assert.equal(failed.history.length, 1);
  assert.equal(saveCheckInEntryWithStatus('ns-none', entry, null).persisted, false);

  const map = new Map<string, string>();
  const working = { getItem: (k: string) => map.get(k) ?? null, setItem: (k: string, v: string) => void map.set(k, v) };
  assert.equal(saveCheckInEntryWithStatus('ns-ok', entry, working).persisted, true);
});

test('pathway progress survives a reload, stays per profile, and is wiped with guest data', async () => {
  const m = await import('../src/clinical/index.ts');
  const map = new Map<string, string>();
  const storage = {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => void map.set(k, v),
    removeItem: (k: string) => void map.delete(k),
  };
  const guest = 'equilibria_guest_vault_abc';
  assert.equal(m.savePathwayProgress(guest, { RLLA: [1, 2], TC: [], RLLC: [1] }, storage), true);
  assert.deepEqual(m.loadPathwayProgress(guest, storage), { RLLA: [1, 2], TC: [], RLLC: [1] });
  assert.deepEqual(m.loadPathwayProgress('other-account', storage), m.emptyPathwayProgress());

  assert.deepEqual(m.parsePathwayProgress('{"RLLA":[2,2,9,"x",1],"TC":"no"}'), { RLLA: [1, 2], TC: [], RLLC: [] });
  assert.deepEqual(m.parsePathwayProgress('not json'), m.emptyPathwayProgress());

  const refusing = {
    setItem: () => {
      throw new Error('blocked');
    },
  };
  assert.equal(m.savePathwayProgress(guest, m.emptyPathwayProgress(), refusing), false);

  m.wipeGuestLocalNamespace(guest, storage);
  assert.deepEqual(m.loadPathwayProgress(guest, storage), m.emptyPathwayProgress());
});
