'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import {
  SanctuaryHeroBanner,
  renderClinicalBadge,
  ConditionSuitabilityBadges,
} from './features/SanctuarySharedUi.tsx';
import { HavenIcon, IconLabel, type HavenIconName } from './features/HavenIcon.tsx';
import { DbtSosPortalDrawer } from './features/DbtSosPortalDrawer.tsx';
import { SupportNeedQuestion, WelcomeAuthScreen } from './features/WelcomeAuthScreen.tsx';

const SleepMeditationPlayer = dynamic(
  () => import('./SleepMeditationPlayer.tsx').then((m) => m.SleepMeditationPlayer),
  {
    ssr: false,
    loading: () => (
      <div style={{ padding: '20px', textAlign: 'center', color: '#455E66' }}>
        Đang mở… / Loading…
      </div>
    ),
  },
);

const ClinicalMasterPlanHub = dynamic(
  () => import('./ClinicalMasterPlanHub.tsx').then((m) => m.ClinicalMasterPlanHub),
  {
    ssr: false,
    loading: () => (
      <div style={{ padding: '24px', textAlign: 'center', color: '#455E66' }}>
        Đang tải… / Loading…
      </div>
    ),
  },
);
import {
  BREATHING_PATTERNS,
  DBT_STOP_STEPS,
  DEFAULT_AI_CONNECTION_CONFIG,
  DEFAULT_TARGET_IPSRT_ANCHORS,
  DEFAULT_ULYSSES_CONTRACT,
  FIVE_FAMILY_AFFECT_CARDS,
  FULL_SPECTRUM_AFFECT_CARDS,
  type FullSpectrumAffectKey,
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
  V2_LIGHT_DESIGN_TOKENS,
  V2_PRIMARY_4_TABS,
  V2_TODAY_NEED_CHIPS,
  resolveV2RouteAndTabRedirect,
  type V2PrimaryTabId,
  routeDbtFirstCbtSecond,
  runFourLayerSafetyGate,
  scoreClinicalAssessment,
  CLINICAL_SCALES_REGISTRY,
  sortAndProcessWorryItem,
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
  SAMPLE_14_DAY_HRV_BASELINE,
  analyzeMultimodalVoiceBurst,
  createInitialClinicalMemoryState,
  eraseDerivedProfileMemory,
  evaluateBaselineRelativeHrvAndSleep,
  executePhase3GroundedChatTurn,
  updateTwoTierClinicalMemory,
  WEB_RED_TEAM_105_CASES,
  createZeroKnowledgeClinicianSharePackage,
  decryptClinicianSharePackageFromUrlFragment,
  decryptSyncBlobWithMasterKey,
  encryptAndPackageSyncBlob,
  generate24WordMasterRecoveryKey,
  mergeE2eeRecordsCrdt,
  runWcagAndOwaspSecurityAudit,
  runWebClinicalRedTeamAudit,
  type AIConnectionMode,
  type AffectFamily,
  type AssessmentResult,
  type AssessmentType,
  type BreathingPatternId,
  type ChainAnalysisLink,
  type ClinicalConversationMemoryState,
  type ClinicianShareDecryptionResult,
  type ClinicianShareTtlPreset,
  type CognitiveToolkitSession,
  type CompanionContext,
  type CrdtMergeResult,
  type DailyMoodAndRhythmLog,
  type HrvDeviceSource,
  type IPSRTAnchors,
  type ImpulseVaultEntry,
  type IntensityScore,
  type Language,
  type MasterRecoveryKey24Words,
  type MoodPole,
  type Phase3CompanionProvider,
  type PredictionCalibrationEntry,
  type PushbackLevel,
  type SessionOutcome,
  type SessionPhase0Mode,
  type TechniqueSlug,
  type UIThemeMode,
  type Web36ToolCategory,
  type WiseMindResolutionType,
  type ZeroKnowledgeClinicianSharePackage,
  QUICK_DEMO_PROFILES,
  SANCTUARY_NAVIGATION_ITEMS,
  getActiveAccountSession,
  loginUserAccount,
  loginWithGoogleOAuth,
  loginWithQuickDemoProfile,
  parseOAuthHashParams,
  verifySupabaseOAuthHash,
  registerUserAccount,
  signOutUserAccount,
  triggerAccountE2eeSyncNow,
  updateUserAccountProfile,
  type QuickDemoProfileId,
  type UserAccountProfile,
  type UserAccountRole,
  type UserAccountSession,
  UNIFIED_PRACTICE_LIBRARY_CATALOG,
  CLINICAL_CONDITION_BADGES,
  PROGRESSIVE_CONDITION_PATHWAYS,
  disorderFocusToConditionCode,
  resolveApplicableConditionCodes,
  evaluateProgressivePathwayState,
  completeProgressivePathwayStep,
  queryUnifiedPracticeLibrary,
  evaluateUnifiedItemSelfGuidedEligibility,
  createPracticeSessionPreview,
  startPracticeSession,
  checkpointPracticeSessionStep,
  transitionPracticeSessionLifecycle,
  type ClinicalConditionCode,
  type UnifiedNeedCategory,
  type UnifiedPracticeItem,
  type UnifiedPracticeSessionRecord,
  lastSevenDayChartPoints,
  loadCheckInHistory,
  applyPendingGuestMigration,
  hasPendingOAuthGuestMigration,
  clearPendingGuestMigration,
  completePasswordReset,
  loadSupportNeed,
  requestPasswordReset,
  saveSupportNeed,
  setPendingGuestMigration,
  wipeGuestLocalData,
  wipeGuestLocalNamespace,
  type GuestMigrationCategory,
  type SupportNeed,
  localDateKey,
  saveCheckInEntryWithStatus,
  emptyPathwayProgress,
  loadPathwayProgress,
  savePathwayProgress,
  type DailyCheckInEntry,
} from '../clinical/index.ts';

export type ActiveHubTab =
  | 'session-player'
  | 'clinical-master-plan'
  | 'anxiety-hub'
  | 'bipolar-ipsrt-hub'
  | 'assessments-report'
  | 'tools-36-team-cbt'
  | 'ai-companion-biometrics'
  | 'account-privacy-vault'
  | 'phase3-ai-biometrics-voice'
  | 'phase4-e2ee-clinician-qa';

type BipolarHubSubView = 'mood-chart' | 'ipsrt-rhythm' | 'decision-vault' | 'sleep-meditation';

const THEME_PREFERENCE_STORAGE_KEY = 'haven.themePreference.v1';

export function EquilibriaClinicalApp(props?: { initialV2Tab?: V2PrimaryTabId; initialOpenSos?: boolean }) {
  // Global Bilingual & Clinical State
  const [lang, setLang] = useState<Language>('vi');
  const tr = (vi: string, en: string): string => (lang === 'vi' ? vi : en);
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [v2PrimaryTabState, setV2PrimaryTab] = useState<V2PrimaryTabId>(props?.initialV2Tab ?? 'today');
  const tabScrollYRef = useRef<Partial<Record<V2PrimaryTabId, number>>>({});
  const tabSubStateRef = useRef<{
    todaySubMode: 'overview' | 'reflection' | 'ai';
    practiceViewMode: 'pathway' | 'library' | 'meditation';
    practiceTab: ActiveHubTab;
    progressTab: ActiveHubTab;
  }>({
    todaySubMode: 'overview',
    practiceViewMode: 'pathway',
    practiceTab: 'tools-36-team-cbt',
    progressTab: 'bipolar-ipsrt-hub',
  });
  const [todayCheckInSkipped, setTodayCheckInSkipped] = useState<boolean>(false);
  const [todayCheckInCompleted, setTodayCheckInCompleted] = useState<boolean>(false);
  const [checkInHistory, setCheckInHistory] = useState<DailyCheckInEntry[]>([]);
  const [ipsrtAnchorsEdited, setIpsrtAnchorsEdited] = useState<boolean>(false);
  const [unifiedNeedFilter, setUnifiedNeedFilter] = useState<UnifiedNeedCategory | undefined>(undefined);
  const [unifiedConditionFilter, setUnifiedConditionFilter] = useState<ClinicalConditionCode | undefined>(undefined);
  const [unifiedModelFilter, setUnifiedModelFilter] = useState<string>('');
  const [unifiedMaxDuration, setUnifiedMaxDuration] = useState<number | undefined>(undefined);
  const [unifiedSearchQuery, setUnifiedSearchQuery] = useState<string>('');
  const [showDraftReferenceItems, setShowDraftReferenceItems] = useState<boolean>(false);
  const [activeUnifiedSession, setActiveUnifiedSession] = useState<UnifiedPracticeSessionRecord | null>(null);
  const [activeUnifiedItem, setActiveUnifiedItem] = useState<UnifiedPracticeItem | null>(null);
  const [unifiedSessionMessage, setUnifiedSessionMessage] = useState<string>('');
  const [selectedSpectrumAffect, setSelectedSpectrumAffect] = useState<FullSpectrumAffectKey>('Calm');
  const [pathwayCondition, setPathwayCondition] = useState<ClinicalConditionCode>('RLLA');
  const [pathwayCompletedSteps, setPathwayCompletedSteps] = useState<Record<ClinicalConditionCode, number[]>>({
    RLLA: [],
    TC: [],
    RLLC: [],
  });
  const [pathwayProgressNotSaved, setPathwayProgressNotSaved] = useState<boolean>(false);
  const [pathwayRequestedStep, setPathwayRequestedStep] = useState<number | undefined>(undefined);
  const [pathwayStepNote, setPathwayStepNote] = useState<string>('');
  const [pathwayStatusNote, setPathwayStatusNote] = useState<string>('');
  const [todaySubMode, setTodaySubMode] = useState<'overview' | 'reflection' | 'ai'>('overview');
  const [practiceViewMode, setPracticeViewMode] = useState<'pathway' | 'library' | 'meditation'>('pathway');
  const [activeTab, setActiveTab] = useState<ActiveHubTab>('session-player');
  // The account page opens from the header avatar and belongs to none of the four tabs.
  const accountPageOpen = activeTab === 'account-privacy-vault' || activeTab === 'phase4-e2ee-clinician-qa';
  const v2PrimaryTab: V2PrimaryTabId | null = accountPageOpen ? null : v2PrimaryTabState;
  const [sosOpen, setSosOpen] = useState<boolean>(props?.initialOpenSos ?? false);
  const [activeProtocolStep, setActiveProtocolStep] = useState<1 | 2 | 3 | 4 | 5 | 6 | 7 | 'all'>(1);
  const [activeToolkitSubTab, setActiveToolkitSubTab] = useState<
    'pathway-4-step' | 'practice-7' | 'catalog-36' | 'mp-sheet' | 'anti-procrastination' | 'downward-arrow' | 'abc-please' | 'cbti-sleep' | 'all'
  >('pathway-4-step');
  const [tab2SubView, setTab2SubView] = useState<'worry-box' | 'wave-90s' | 'exposure' | 'prediction'>('worry-box');
  const [tab3SubView, setTab3SubView] = useState<BipolarHubSubView>('mood-chart');
  const [planSection, setPlanSection] = useState<'safety-plan-directory' | 'meds-and-bipolar'>('safety-plan-directory');
  // IA V2: chart → Tiến trình, rhythm & 48h vault → Kế hoạch, sleep meditation → Thực hành.
  const bipolarHubSubViews: readonly BipolarHubSubView[] =
    v2PrimaryTab === 'progress'
      ? ['mood-chart']
      : v2PrimaryTab === 'practice'
        ? ['sleep-meditation']
        : [tab3SubView === 'decision-vault' ? 'decision-vault' : 'ipsrt-rhythm'];
  const activeBipolarHubSubView = bipolarHubSubViews.includes(tab3SubView) ? tab3SubView : bipolarHubSubViews[0];
  const [tab4SubView, setTab4SubView] = useState<'scales-6' | 'doctor-report'>('scales-6');
  const [tab6SubView, setTab6SubView] = useState<'ai-chat' | 'voice-palette' | 'hrv-memory'>('ai-chat');
  const [tab7SubView, setTab7SubView] = useState<'profile' | 'doctor-link' | 'recovery-key'>('profile');

  // Patient Account Authentication & Profile State (null = show Welcome Sign-In Gate on startup)
  const [accountSession, setAccountSession] = useState<UserAccountSession | null>(null);
  const [accountModalOpen, setAccountModalOpen] = useState<boolean>(false);
  const [supportNeedState, setSupportNeedState] = useState<{ ns: string; need: SupportNeed | null }>({ ns: '', need: null });
  const [resetFlowActive, setResetFlowActive] = useState<boolean>(false);
  const guestKeepRef = useRef<GuestMigrationCategory[]>([]);
  const [guestUpgradeOpen, setGuestUpgradeOpen] = useState<boolean>(false);
  const [guestExitConfirmOpen, setGuestExitConfirmOpen] = useState<boolean>(false);
  const [oauthMigrationPromptOpen, setOauthMigrationPromptOpen] = useState<boolean>(false);
  const [recoveryToken, setRecoveryToken] = useState<string>('');
  const [demoMode, setDemoMode] = useState<boolean>(false);
  const [authStatusMessage, setAuthStatusMessage] = useState<{ text: string; ok: boolean } | null>(null);
  const [profileFormName, setProfileFormName] = useState<string>('');

  // Mood Polarity (-5 to +5), Energy (-5 to +5), Distress Intensity (0 to 10), ASRM score
  // Defaulted to calm euthymic baseline (0 / 2) so stabilized patients on medication are not assumed to be in distress
  const [moodPolarity, setMoodPolarity] = useState<MoodPole>(0);
  const [energyLevel, setEnergyLevel] = useState<MoodPole>(0);
  const [irritability, setIrritability] = useState<IntensityScore>(0);
  const [distressIntensity, setDistressIntensity] = useState<IntensityScore>(2);
  const [sleepHours, setSleepHours] = useState<number>(7.0);
  const [feltNeedForSleep, setFeltNeedForSleep] =
    useState<DailyMoodAndRhythmLog['feltNeedForSleep']>('normal');
  const [asrmScore, setAsrmScore] = useState<number>(0);
  const [manualThemeOverride, setManualThemeOverride] = useState<UIThemeMode | null>(null);

  // Display preference is per device, not per account: restore it after mount to avoid a hydration mismatch.
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(THEME_PREFERENCE_STORAGE_KEY);
      if (saved === 'standard' || saved === 'dim-evening' || saved === 'low-stimulus-mania') setManualThemeOverride(saved);
    } catch {
      /* storage unavailable: stay on automatic */
    }
  }, []);

  // Automatic appearance uses the dim palette in the evening (18:00–22:00, device time).
  const [isEveningHour, setIsEveningHour] = useState<boolean>(false);
  useEffect(() => {
    const update = () => {
      const hour = new Date().getHours();
      setIsEveningHour(hour >= 18 && hour < 22);
    };
    update();
    const timer = window.setInterval(update, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  // Sliders show their filled part: keep each range input's --haven-fill in step with its value.
  useEffect(() => {
    const paint = (input: HTMLInputElement) => {
      const min = Number(input.min || 0);
      const max = Number(input.max || 100);
      const pct = max > min ? ((Number(input.value) - min) / (max - min)) * 100 : 0;
      const fill = `${pct}%`;
      if (input.style.getPropertyValue('--haven-fill') !== fill) input.style.setProperty('--haven-fill', fill);
    };
    const paintAll = () => document.querySelectorAll<HTMLInputElement>('input[type="range"]').forEach(paint);
    const onInput = (event: Event) => {
      const target = event.target;
      if (target instanceof HTMLInputElement && target.type === 'range') paint(target);
    };
    paintAll();
    // Values also change without an input event (audio playback, resets), so repaint on a short timer too.
    const timer = window.setInterval(paintAll, 250);
    document.addEventListener('input', onInput);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('input', onInput);
    };
  }, []);

  const [profileMenuOpen, setProfileMenuOpen] = useState<boolean>(false);
  const profileMenuRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!profileMenuOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!profileMenuRef.current?.contains(event.target as Node)) setProfileMenuOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setProfileMenuOpen(false);
      profileMenuRef.current?.querySelector<HTMLButtonElement>('.haven-avatar-btn')?.focus();
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [profileMenuOpen]);

  const handleChooseThemePreference = (next: UIThemeMode | null) => {
    setManualThemeOverride(next);
    try {
      if (next) window.localStorage.setItem(THEME_PREFERENCE_STORAGE_KEY, next);
      else window.localStorage.removeItem(THEME_PREFERENCE_STORAGE_KEY);
    } catch {
      /* storage unavailable: preference lasts for this visit only */
    }
  };

  // Track browser online/offline state for explicit calm offline feedback (UX-007)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    setIsOnline(typeof navigator !== 'undefined' ? navigator.onLine !== false : true);
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // Remembers where the person is inside the current tab, so coming back restores it.
  const rememberCurrentTabState = () => {
    if (typeof window !== 'undefined' && v2PrimaryTab) {
      tabScrollYRef.current[v2PrimaryTab] = window.scrollY;
    }
    if (v2PrimaryTab === 'today') {
      tabSubStateRef.current.todaySubMode = todaySubMode;
    } else if (v2PrimaryTab === 'practice') {
      tabSubStateRef.current.practiceViewMode = practiceViewMode;
      tabSubStateRef.current.practiceTab = activeTab;
    } else if (v2PrimaryTab === 'progress') {
      tabSubStateRef.current.progressTab = activeTab;
    }
  };

  const handleSwitchV2Tab = (nextTab: V2PrimaryTabId) => {
    if (nextTab === v2PrimaryTab) return;
    rememberCurrentTabState();

    setV2PrimaryTab(nextTab);
    if (nextTab === 'today') {
      const nextSub = tabSubStateRef.current.todaySubMode;
      setTodaySubMode(nextSub);
      setActiveTab(nextSub === 'ai' ? 'ai-companion-biometrics' : 'session-player');
    } else if (nextTab === 'practice') {
      setPracticeViewMode(tabSubStateRef.current.practiceViewMode);
      setActiveTab(tabSubStateRef.current.practiceTab);
    } else if (nextTab === 'plan') {
      setActiveTab('clinical-master-plan');
    } else if (nextTab === 'progress') {
      setActiveTab(tabSubStateRef.current.progressTab);
    }

    if (typeof window !== 'undefined') {
      const targetY = tabScrollYRef.current[nextTab] ?? 0;
      window.requestAnimationFrame(() => {
        window.scrollTo({ top: targetY, behavior: 'auto' });
      });
    }
  };

  const adoptSession = (sess: UserAccountSession, viaOAuthReturn = false) => {
    if (sess.isAuthenticated && viaOAuthReturn && hasPendingOAuthGuestMigration()) {
      // The guest could not name the Google account in advance, so show which account signed in
      // and let them confirm before any record moves.
      setOauthMigrationPromptOpen(true);
    } else if (sess.isAuthenticated) {
      const migrated = applyPendingGuestMigration({
        storageNamespace: sess.user.storageNamespace,
        email: sess.user.email,
        isAuthenticated: true,
        viaOAuthReturn,
      });
      if (migrated.applied && migrated.guestUserId) wipeGuestLocalData(migrated.guestUserId);
    }
    setAccountSession(sess);
    setProfileFormName(sess.user.displayName);
    if (sess.user.defaultMoodPolarity !== undefined) {
      setMoodPolarity(sess.user.defaultMoodPolarity);
    }
    setPushbackLevel(sess.user.preferredPushbackLevel);
    setGuestUpgradeOpen(false);
  };

  // Restore saved session if user previously signed in; otherwise start on the Welcome screen
  useEffect(() => {
    if (typeof window === 'undefined') return;
    setDemoMode(new URLSearchParams(window.location.search).get('demo') === '1');
    const hash = window.location.hash;
    if (hash.includes('access_token=')) {
      const hashParams = new URLSearchParams(hash.startsWith('#') ? hash.slice(1) : hash);
      if (hashParams.get('type') === 'recovery') {
        // Password-reset link: ask for a new password instead of signing in with the recovery token.
        setRecoveryToken(hashParams.get('access_token') ?? '');
        setResetFlowActive(true);
        window.history.replaceState(null, '', window.location.pathname);
        return;
      }
      void verifySupabaseOAuthHash(hash).then((oauthSess) => {
        if (oauthSess) {
          adoptSession(oauthSess, true);
          window.history.replaceState(null, '', window.location.pathname);
        }
      });
      return;
    }
    const sess = getActiveAccountSession();
    // A reload while the "move data to this account?" question is open must ask it again, not drop it.
    if (sess) adoptSession(sess, sess.isAuthenticated && hasPendingOAuthGuestMigration());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // What the person said they need help with, kept on this device per account.
  const sessionStorageNamespace = accountSession?.user.storageNamespace ?? '';
  useEffect(() => {
    if (!sessionStorageNamespace) {
      setSupportNeedState({ ns: '', need: null });
      return;
    }
    const need = loadSupportNeed(sessionStorageNamespace);
    setSupportNeedState({ ns: sessionStorageNamespace, need });
    if (need && need !== 'unsure') {
      const current = getActiveAccountSession();
      if (current && current.user.storageNamespace === sessionStorageNamespace && current.user.disorderFocus !== need) {
        const res = updateUserAccountProfile({ disorderFocus: need });
        if (res.ok && res.session) setAccountSession(res.session);
      }
    }
  }, [sessionStorageNamespace]);

  const supportNeed: SupportNeed | null =
    supportNeedState.ns === sessionStorageNamespace ? supportNeedState.need : null;
  const isDemoProfile = accountSession?.user.authMode === 'quick-demo';
  const needsSupportNeedQuestion =
    !!accountSession && !isDemoProfile && supportNeedState.ns === sessionStorageNamespace && supportNeed === null;
  /** No need chosen yet: keep suggestions neutral and offer the short triage first. */
  const isNeutralProfile = !!accountSession && !isDemoProfile && (supportNeed === null || supportNeed === 'unsure');

  // Keep the pathway and library in step with the chosen need; stay unfiltered while no need is chosen.
  const sessionDisorderFocus = accountSession?.user.disorderFocus;
  useEffect(() => {
    if (!sessionDisorderFocus) return;
    const code = disorderFocusToConditionCode(sessionDisorderFocus);
    setPathwayCondition(code);
    setUnifiedConditionFilter(isNeutralProfile ? undefined : code);
  }, [sessionDisorderFocus, isNeutralProfile]);

  // "Not sure yet" has no pathway of its own: Practice opens on the unfiltered library.
  useEffect(() => {
    if (!isNeutralProfile) return;
    setPracticeViewMode('library');
    tabSubStateRef.current.practiceViewMode = 'library';
  }, [isNeutralProfile]);

  // Pathway progress is kept per profile on this device so a reload does not reset it.
  useEffect(() => {
    setPathwayCompletedSteps(sessionStorageNamespace ? loadPathwayProgress(sessionStorageNamespace) : emptyPathwayProgress());
    setPathwayProgressNotSaved(false);
  }, [sessionStorageNamespace]);
  const updatePathwayCompletedSteps = (
    updater: (prev: Record<ClinicalConditionCode, number[]>) => Record<ClinicalConditionCode, number[]>,
  ) => {
    const next = updater(pathwayCompletedSteps);
    setPathwayCompletedSteps(next);
    setPathwayProgressNotSaved(!sessionStorageNamespace || !savePathwayProgress(sessionStorageNamespace, next));
  };

  const handleAnswerOAuthMigrationPrompt = (move: boolean) => {
    setOauthMigrationPromptOpen(false);
    if (!move || !accountSession?.isAuthenticated) {
      clearPendingGuestMigration();
      // Not their account: leave it, so the app does not carry on under an account they rejected.
      // The guest session is still on this device and reopens from "Start now".
      finishSignOut();
      return;
    }
    const migrated = applyPendingGuestMigration({
      storageNamespace: accountSession.user.storageNamespace,
      email: accountSession.user.email,
      isAuthenticated: true,
      viaOAuthReturn: true,
    });
    if (migrated.applied && migrated.guestUserId) wipeGuestLocalData(migrated.guestUserId);
    // Reload so check-ins, the Safety Plan and the chosen need are read again from the account's storage.
    if (migrated.applied && typeof window !== 'undefined') window.location.reload();
  };

  const handleChooseSupportNeed = (need: SupportNeed) => {
    if (!accountSession) return;
    saveSupportNeed(accountSession.user.storageNamespace, need);
    setSupportNeedState({ ns: accountSession.user.storageNamespace, need });
    if (need !== 'unsure' && accountSession.user.disorderFocus !== need) {
      const res = updateUserAccountProfile({ disorderFocus: need });
      if (res.ok && res.session) setAccountSession(res.session);
    }
    setV2PrimaryTab('today');
    setTodaySubMode('overview');
    setActiveTab('session-player');
  };

  const handleSelectQuickDemo = (profileId: QuickDemoProfileId) => {
    const sess = loginWithQuickDemoProfile(profileId, lang);
    adoptSession(sess);
    if (profileId === 'depression-gentle') {
      setPathwayCondition('TC');
    }
    setV2PrimaryTab('today');
    setTodaySubMode('overview');
    setActiveTab('session-player');
    setAuthStatusMessage(null);
  };

  /** Remembers which guest data to carry over once the account session exists. */
  const rememberGuestDataToKeep = (keep: GuestMigrationCategory[], email: string) => {
    if (accountSession?.user.authMode === 'guest-local-only' && guestUpgradeOpen) {
      setPendingGuestMigration({
        guestStorageNamespace: accountSession.user.storageNamespace,
        categories: keep,
        email,
      });
    }
  };

  const handleEmailLogin = async (email: string, password: string, keep: GuestMigrationCategory[]) => {
    guestKeepRef.current = keep;
    const res = await loginUserAccount({ email, password });
    if (res.ok && res.session) {
      rememberGuestDataToKeep(guestKeepRef.current, email);
      adoptSession(res.session);
      setAuthStatusMessage(null);
    }
    return { ok: res.ok, text: lang === 'vi' ? res.messageVi : res.messageEn };
  };

  const handleEmailRegister = async (
    params: { email: string; password: string; displayName: string },
    keep: GuestMigrationCategory[],
  ) => {
    guestKeepRef.current = keep;
    const res = await registerUserAccount({
      email: params.email,
      password: params.password,
      displayName: params.displayName.trim() || (lang === 'vi' ? 'Bạn' : 'You'),
      preferredPushbackLevel: pushbackLevel,
    });
    if (res.ok) rememberGuestDataToKeep(keep, params.email);
    if (res.ok && res.session) {
      adoptSession(res.session);
      setAuthStatusMessage(null);
    }
    return { ok: res.ok, text: lang === 'vi' ? res.messageVi : res.messageEn };
  };

  const handleGoogleSignIn = async (keep: GuestMigrationCategory[]) => {
    guestKeepRef.current = keep;
    const res = await loginWithGoogleOAuth({ lang });
    if (res.redirectUrl && typeof window !== 'undefined') {
      rememberGuestDataToKeep(keep, '');
      window.location.href = res.redirectUrl;
      return { ok: true, text: lang === 'vi' ? 'Đang chuyển tới Google…' : 'Redirecting to Google…' };
    }
    if (res.ok && res.session) {
      rememberGuestDataToKeep(keep, res.session.user.email);
      adoptSession(res.session);
    }
    return { ok: res.ok, text: lang === 'vi' ? res.messageVi : res.messageEn };
  };

  const handleSaveProfile = () => {
    const res = updateUserAccountProfile({
      displayName: profileFormName,
      preferredPushbackLevel: pushbackLevel,
    });
    if (res.ok && res.session) {
      setAccountSession(res.session);
      setAuthStatusMessage({ ok: true, text: lang === 'vi' ? res.messageVi : res.messageEn });
    }
  };

  const handleSyncNow = () => {
    const res = triggerAccountE2eeSyncNow();
    if (res.ok && res.session) {
      setAccountSession(res.session);
      setAuthStatusMessage({ ok: true, text: lang === 'vi' ? res.messageVi : res.messageEn });
    }
  };

  const finishSignOut = () => {
    signOutUserAccount({ wipeLocalData: false });
    setAccountSession(null);
    setAccountModalOpen(false);
    setGuestExitConfirmOpen(false);
    setGuestUpgradeOpen(false);
    setAuthStatusMessage(null);
  };

  const handleSignOut = () => {
    // A guest has no account to come back to, so leaving means losing what is on this device.
    if (accountSession?.user.authMode === 'guest-local-only') {
      setGuestExitConfirmOpen(true);
      return;
    }
    finishSignOut();
  };

  const handleConfirmGuestExit = () => {
    if (accountSession?.user.authMode === 'guest-local-only') {
      wipeGuestLocalNamespace(accountSession.user.storageNamespace);
      clearPendingGuestMigration();
      // Also forget the guest session itself, so a reload does not bring the emptied guest back.
      wipeGuestLocalData(accountSession.user.userId);
    }
    finishSignOut();
  };

  const isBipolarFocus = accountSession?.user.disorderFocus === 'bipolar';
  const isGuestSession = accountSession?.user.authMode === 'guest-local-only';

  // 1. Adaptive Theme & UI Mode System
  const theme = useMemo(() => {
    const checkInTheme = resolveAdaptiveTheme({
      moodPolarity: isBipolarFocus ? moodPolarity : (Math.min(moodPolarity, 1) as MoodPole),
      asrmScore,
    });
    if (!manualThemeOverride) {
      if (checkInTheme.mode !== 'standard' || !isEveningHour) return checkInTheme;
      return {
        ...resolveAdaptiveTheme({ moodPolarity: 0, manualOverride: 'dim-evening' }),
        show48hImpulseVaultBanner: checkInTheme.show48hImpulseVaultBanner,
        simplifiedOneSmallStep: checkInTheme.simplifiedOneSmallStep,
      };
    }
    // A Light/Dark choice only changes how the app looks. Guidance banners keep following the check-in.
    return {
      ...resolveAdaptiveTheme({ moodPolarity: 0, manualOverride: manualThemeOverride }),
      show48hImpulseVaultBanner: checkInTheme.show48hImpulseVaultBanner,
      simplifiedOneSmallStep: checkInTheme.simplifiedOneSmallStep,
    };
  }, [moodPolarity, asrmScore, manualThemeOverride, isBipolarFocus, isEveningHour]);

  // Soft Sanctuary surface tokens replacing harsh dark terminal boxes (#0f172a / #1e293b)
  const resultSurfaceBg = theme.mode === 'low-stimulus-mania' ? '#263943' : '#F3F1F8';
  const resultSurfaceText = theme.mode === 'low-stimulus-mania' ? '#EEF4F5' : '#2F2F2B';

  const guestKeepDataCard = isGuestSession ? (
    <div
      style={{
        padding: '14px 16px',
        borderRadius: '14px',
        backgroundColor: 'rgba(106, 168, 130, 0.14)',
        border: `1px solid ${theme.palette.border}`,
        marginBottom: '16px',
      }}
    >
      <strong style={{ display: 'block', fontSize: '0.98rem', marginBottom: '4px' }}>
        {lang === 'vi' ? 'Giữ dữ liệu của bạn' : 'Keep your data'}
      </strong>
      <p style={{ margin: '0 0 10px', fontSize: '0.86rem', lineHeight: 1.5, color: theme.palette.textSecondary }}>
        {lang === 'vi'
          ? 'Dữ liệu đang chỉ nằm trên máy này. Tạo tài khoản để không mất khi bạn thoát chế độ khách.'
          : 'Your data only lives on this device. Create an account so it is not lost when you leave guest mode.'}
      </p>
      <button
        type="button"
        onClick={() => {
          setAccountModalOpen(false);
          setGuestExitConfirmOpen(false);
          setGuestUpgradeOpen(true);
        }}
        style={{
          minHeight: '44px',
          padding: '10px 16px',
          borderRadius: '12px',
          backgroundColor: theme.palette.primary,
          color: (theme.palette.onPrimary ?? '#FFFFFF'),
          border: 'none',
          fontWeight: 700,
          cursor: 'pointer',
        }}
      >
        {lang === 'vi' ? 'Tạo tài khoản & giữ dữ liệu' : 'Create account & keep data'}
      </button>
    </div>
  ) : null;

  const supportNeedPicker =
    accountSession && !isDemoProfile ? (
      <label style={{ fontSize: '0.88rem', display: 'block' }}>
        {lang === 'vi' ? 'Mình cần hỗ trợ:' : 'I would like support with:'}
        <select
          value={supportNeed ?? 'unsure'}
          onChange={(e) => handleChooseSupportNeed((e.target as HTMLSelectElement).value as SupportNeed)}
          className="sanctuary-input"
          style={{ width: '100%', marginTop: '4px', boxSizing: 'border-box' }}
        >
          <option value="anxiety">{lang === 'vi' ? 'Lo lắng, căng thẳng' : 'Worry and tension'}</option>
          <option value="depression">{lang === 'vi' ? 'Buồn, kiệt sức, mất hứng thú' : 'Low mood, exhaustion'}</option>
          <option value="bipolar">
            {lang === 'vi' ? 'Tâm trạng lên xuống, giấc ngủ thất thường' : 'Mood swings, irregular sleep'}
          </option>
          <option value="unsure">{lang === 'vi' ? 'Mình chưa rõ' : "I'm not sure yet"}</option>
        </select>
      </label>
    ) : null;

  const headerUser = accountSession && !oauthMigrationPromptOpen ? accountSession.user : null;
  const themePreferenceOptions: Array<[UIThemeMode | null, HavenIconName, string]> = [
    ['standard', 'sun', lang === 'vi' ? 'Sáng' : 'Light'],
    ['dim-evening', 'sunset', lang === 'vi' ? 'Dịu' : 'Dim'],
    ['low-stimulus-mania', 'moon', lang === 'vi' ? 'Tối' : 'Dark'],
    [null, 'auto', lang === 'vi' ? 'Tự động' : 'Auto'],
  ];
  const themeAutoHint =
    lang === 'vi'
      ? 'Tự động: Dịu từ 18 đến 22 giờ; chuyển Tối khi check-in cho thấy bạn cần ít kích thích hơn.'
      : 'Auto: Dim from 6 pm to 10 pm; switches to Dark when your check-in suggests less stimulation would help.';
  const renderThemeSegmented = (withLabels: boolean) => (
    <div
      role="group"
      aria-label={lang === 'vi' ? 'Giao diện' : 'Appearance'}
      className={withLabels ? 'haven-segmented haven-segmented-labelled' : 'haven-segmented'}
    >
      {themePreferenceOptions.map(([value, icon, label]) => (
        <button
          key={icon}
          type="button"
          aria-pressed={manualThemeOverride === value}
          aria-label={value === null ? `${label}. ${themeAutoHint}` : label}
          title={value === null ? themeAutoHint : label}
          onClick={() => handleChooseThemePreference(value)}
        >
          <HavenIcon name={icon} size={17} />
          {withLabels && <span>{label}</span>}
        </button>
      ))}
    </div>
  );
  const languageSegmented = (
    <div role="group" aria-label={lang === 'vi' ? 'Ngôn ngữ' : 'Language'} className="haven-segmented">
      {(['vi', 'en'] as const).map((code) => (
        <button
          key={code}
          type="button"
          aria-pressed={lang === code}
          aria-label={code === 'vi' ? 'Tiếng Việt' : 'English'}
          title={code === 'vi' ? 'Tiếng Việt' : 'English'}
          onClick={() => setLang(code)}
        >
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  );
  const activeContainerBg: string =
    theme.mode === 'low-stimulus-mania' ? 'rgba(110, 160, 180, 0.16)' : V2_LIGHT_DESIGN_TOKENS.primaryContainer;
  const resultSurfaceBorder = theme.mode === 'low-stimulus-mania' ? '#526A74' : '#DCD7E8';
  const resultAccentColor = theme.mode === 'low-stimulus-mania' ? '#B8D1D9' : '#585076';
  const calmAlertBg = theme.mode === 'low-stimulus-mania' ? '#1E2923' : '#E4EFF2';
  const calmAlertText = theme.mode === 'low-stimulus-mania' ? '#A7F3D0' : '#1E4631';
  const warnAlertBg = theme.mode === 'low-stimulus-mania' ? '#3B1D16' : '#FDF1EE';
  const warnAlertText = theme.mode === 'low-stimulus-mania' ? '#FECDD3' : '#8C2D19';

  const darkTherapyTimer = useMemo(() => computeDarkTherapyTimer('21:15', '22:00'), []);

  // 2. 1-Tap DBT SOS Portal State
  const [breathingPattern, setBreathingPattern] = useState<BreathingPatternId>('4-6');
  const [breathingElapsed, setBreathingElapsed] = useState<number>(0);
  const [ambientAudioOn, setAmbientAudioOn] = useState<boolean>(false);
  const audioEngineRef = useRef<OfflineAmbientAudioEngine | null>(null);

  // Mandatory Medical Exclusion Screen before Cold Water
  const [medHeartCondition, setMedHeartCondition] = useState<boolean>(false);
  const [medBetaBlockers, setMedBetaBlockers] = useState<boolean>(false);
  const [medSlowHr, setMedSlowHr] = useState<boolean>(false);
  const [medColdAllergy, setMedColdAllergy] = useState<boolean>(false);
  const [medEatingDisorder, setMedEatingDisorder] = useState<boolean>(false);
  const [medUnsure, setMedUnsure] = useState<boolean>(false);
  const [medNoneApplyConfirmed, setMedNoneApplyConfirmed] = useState<boolean>(false);
  const [tippSkillsCount, setTippSkillsCount] = useState<number>(1);
  const [tippPostIntensity, setTippPostIntensity] = useState<IntensityScore>(5);

  const tippColdWaterDecision = useMemo(
    () =>
      evaluateTippColdWaterSafety({
        hasHeartCondition: medHeartCondition,
        takesBetaBlockers: medBetaBlockers,
        hasSlowHeartRateOrPacemaker: medSlowHr,
        hasColdAllergyOrRaynauds: medColdAllergy,
        hasEatingDisorder: medEatingDisorder,
        isUnsureOrPregnantWithComplications: medUnsure,
        confirmedNoneApply: medNoneApplyConfirmed,
      }),
    [
      medHeartCondition,
      medBetaBlockers,
      medSlowHr,
      medColdAllergy,
      medEatingDisorder,
      medUnsure,
      medNoneApplyConfirmed,
    ]
  );

  const tippPostEval = useMemo(
    () =>
      evaluateTippPostSkill({
        skillsAttemptedCount: tippSkillsCount,
        preIntensity: distressIntensity,
        postIntensity: Math.min(tippPostIntensity, distressIntensity) as IntensityScore,
      }),
    [tippSkillsCount, distressIntensity, tippPostIntensity]
  );

  const breathingFrame = useMemo(
    () => computeBreathingFrame(breathingPattern, breathingElapsed),
    [breathingPattern, breathingElapsed]
  );

  useEffect(() => {
    if (!sosOpen) return;
    // The portal renders right under the header; bring it into view when opened mid-page.
    window.scrollTo({ top: 0, behavior: 'auto' });
    const timer = setInterval(() => {
      setBreathingElapsed((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [sosOpen]);

  const handleToggleAmbientAudio = () => {
    if (!audioEngineRef.current) {
      audioEngineRef.current = new OfflineAmbientAudioEngine();
    }
    if (ambientAudioOn) {
      audioEngineRef.current.stop();
      setAmbientAudioOn(false);
    } else {
      audioEngineRef.current.start(breathingFrame.targetFrequencyHz);
      setAmbientAudioOn(true);
    }
  };

  // 3. DBT-First, CBT-Second Session Player State
  const [phase0Mode, setPhase0Mode] = useState<SessionPhase0Mode>('instrumental');
  const [voiceBurstText, setVoiceBurstText] = useState<string>('');
  const [pushbackLevel, setPushbackLevel] = useState<PushbackLevel>('moderate');
  const [pushbackAttempt, setPushbackAttempt] = useState<number>(1);
  const [selectedProtocol, setSelectedProtocol] = useState<TechniqueSlug>('thought-record');

  const safetyGate = useMemo(
    () =>
      runFourLayerSafetyGate({
        text: voiceBurstText,
        distressIntensity,
        moodPolarity,
        energyLevel,
        asrmScore,
      }),
    [voiceBurstText, distressIntensity, moodPolarity, energyLevel, asrmScore]
  );

  const dbtFirstRouter = useMemo(
    () =>
      routeDbtFirstCbtSecond({
        distressIntensity,
        moodPolarity,
        energyLevel,
      }),
    [distressIntensity, moodPolarity, energyLevel]
  );

  const voiceBurstAnalysis = useMemo(
    () =>
      processVoiceBurstAndPhase0({
        transcript: voiceBurstText,
        durationSeconds: 18,
        selectedMode: phase0Mode,
      }),
    [voiceBurstText, phase0Mode]
  );

  const livePushbackPreview = useMemo(
    () =>
      generateSocraticPushbackPrompt({
        level: pushbackLevel,
        zone: 'Core',
        attemptNumber: pushbackAttempt,
        stepTitleVi: 'Bước 5: Tìm bằng chứng phản bác',
        stepTitleEn: 'Step 5: Evidence Against Hot Thought',
      }),
    [pushbackLevel, pushbackAttempt]
  );

  // Protocol 1: CBT 7-Step Thought Record with Accuracy Check
  const [trSituation, setTrSituation] = useState<string>('');
  const [trHotThought, setTrHotThought] = useState<string>('');
  const [trAffect, setTrAffect] = useState<AffectFamily>('Anxiety');
  const [trEvidenceFor, setTrEvidenceFor] = useState<string>('');
  const [trEvidenceAgainst, setTrEvidenceAgainst] = useState<string>('');
  const [trIsObjectivelyTrue, setTrIsObjectivelyTrue] = useState<boolean>(false);
  const [trBalancedThought, setTrBalancedThought] = useState<string>('');
  const [trPostIntensity, setTrPostIntensity] = useState<IntensityScore>(3);

  const thoughtRecordEval = useMemo(
    () =>
      evaluateThoughtRecordComplete({
        situation: trSituation || tr('Chưa ghi nhận tình huống', 'No situation recorded yet'),
        automaticThought: trHotThought || tr('Chưa ghi nhận suy nghĩ tự động', 'No automatic thought recorded yet'),
        affectFamily: trAffect,
        preIntensity: distressIntensity,
        evidenceFor: trEvidenceFor,
        evidenceAgainst: trEvidenceAgainst,
        isObjectivelyTrueFact: trIsObjectivelyTrue,
        balancedThought: trBalancedThought,
        postIntensity: trPostIntensity,
      }),
    [
      trSituation,
      trHotThought,
      trAffect,
      distressIntensity,
      trEvidenceFor,
      trEvidenceAgainst,
      trIsObjectivelyTrue,
      trBalancedThought,
      trPostIntensity, lang,
    ]
  );

  // Protocol 2: CBT Behavioral Activation 6-Step
  const [baNeedsRest, setBaNeedsRest] = useState<boolean>(false);
  const [baActivity, setBaActivity] = useState<string>('');
  const [baConfidence, setBaConfidence] = useState<number>(8);
  const [baPredictedPleasure, setBaPredictedPleasure] = useState<number>(4);
  const [baPredictedMastery, setBaPredictedMastery] = useState<number>(6);
  const [baObstacle, setBaObstacle] = useState<string>('');
  const [baTwoMinFallback, setBaTwoMinFallback] = useState<string>('');

  const behavioralActivationEval = useMemo(
    () =>
      evaluateBehavioralActivation({
        lastPlanPredictedEnjoyment: 2,
        lastPlanActualEnjoyment: 6,
        needsBiologicalRest: baNeedsRest,
        restStartTime: '20:30',
        restEndTime: '22:00',
        chosenActivity: baActivity || tr('Hoạt động nhẹ nhàng', 'A gentle activity'),
        confidenceScore: baConfidence,
        predictedPleasure: baPredictedPleasure,
        predictedMastery: baPredictedMastery,
        obstacle: baObstacle || tr('Cảm giác mệt mỏi ban đầu', 'Feeling tired at the start'),
        twoMinuteFallback: baTwoMinFallback || tr('Bắt đầu nhẹ nhàng 2 phút', 'Start gently for 2 minutes'),
      }),
    [
      baNeedsRest,
      baActivity,
      baConfidence,
      baPredictedPleasure,
      baPredictedMastery,
      baObstacle,
      baTwoMinFallback, lang,
    ]
  );

  // Protocol 3: TEAM-CBT Paradoxical Agenda Setting
  const [pasMagicDialTarget, setPasMagicDialTarget] = useState<number>(25);
  const pasEval = useMemo(
    () =>
      evaluateParadoxicalAgendaSetting({
        symptomTarget: 'anxiety',
        wouldPressMagicButton: false,
        positiveBenefitsOfSymptom: [
          tr('Giúp tôi chuẩn bị kỹ lưỡng và không chủ quan', 'It helps me prepare carefully and not get complacent'),
          tr('Thể hiện tôi là người có trách nhiệm và quan tâm sâu sắc đến gia đình', 'It shows I am responsible and care deeply about my family'),
        ],
        coreValuesRevealed: [tr('Trách nhiệm cao', 'Strong sense of responsibility'), tr('Tận tâm', 'Dedication')],
        initialIntensityPercent: 85,
        magicDialTargetPercent: pasMagicDialTarget,
        externalizedCriticAttack: tr('Mày không được phép mắc bất kỳ sai sót nào!', 'You are not allowed to make a single mistake!'),
        selfDefenseAndAcceptanceReply:
          tr('Đúng là tôi muốn làm tốt (Chấp nhận một phần), nhưng tôi là con người chứ không phải cỗ máy và sai sót nhỏ là điều bình thường (Tự bảo vệ bản thân).', 'It is true that I want to do well (accepting part of it), but I am a person, not a machine, and small mistakes are normal (standing up for myself).'),
        doubleStandardCompassionateFriendReply:
          tr('Mình sẽ nói với người bạn thân rằng: Bạn đã cố gắng rất nhiều rồi, một lỗi nhỏ không làm mất đi giá trị của bạn.', 'I would tell a close friend: you have tried so hard already, and one small mistake does not take away your worth.'),
      }),
    [pasMagicDialTarget, lang]
  );

  // Protocol 4: DBT Opposite Action
  const [oaRealDanger, setOaRealDanger] = useState<boolean>(false);
  const [oaFitsFacts, setOaFitsFacts] = useState<boolean>(false);
  const oppositeActionEval = useMemo(
    () =>
      evaluateOppositeAction({
        emotion: 'Sadness',
        actionUrge: tr('Nằm lì trên giường, tắt điện thoại và hủy cuộc hẹn', 'Stay in bed, turn off my phone and cancel my plans'),
        isRealWorldDangerPresent: oaRealDanger,
        doesUrgeFitObjectiveFacts: oaFitsFacts,
        oppositeActionPlan: tr('Ngồi dậy mở rèm, rửa mặt và nhắn 1 tin ngắn cho người bạn thân', 'Sit up, open the curtains, wash my face and send one short message to a close friend'),
      }),
    [oaRealDanger, oaFitsFacts, lang]
  );

  // Protocol 5: DBT Wise Mind
  const [wmReasonableText, setWmReasonableText] = useState<string>('');
  const [wmResolution, setWmResolution] = useState<WiseMindResolutionType>('nothing-yet');
  const wiseMindEval = useMemo(
    () =>
      evaluateWiseMindProtocol({
        dilemmaQuestion: tr('Tôi có nên nhận thêm dự án phụ trong tháng này không?', 'Should I take on an extra side project this month?'),
        emotionMindVoice: tr('Sợ bỏ lỡ cơ hội và sợ người khác đánh giá mình kém cỏi.', 'Afraid of missing an opportunity and of others thinking I am not good enough.'),
        reasonableMindVoice:
          wmReasonableText ||
          tr('Nếu nhận thêm việc lúc này sẽ thiếu thời gian ngủ; nếu từ chối thì giữ được nhịp sinh học ổn định.', 'If I take on more work now I will not have enough time to sleep; if I say no, I keep my daily rhythm steady.'),
        breathingPauseCompleted: true,
        resolutionType: wmResolution,
        wiseMindSynthesisText: tr('Ưu tiên giấc ngủ trước, trả lời vào sáng mai.', 'Put sleep first and reply tomorrow morning.'),
        nextStepOrRevisitTime: tr('09:00 sáng mai sau khi ngủ đủ giấc', '9:00 tomorrow morning, after a full night\'s sleep'),
      }),
    [wmReasonableText, wmResolution, lang]
  );

  // Protocol 6: DBT Chain Analysis
  const [caTargetBehavior, setCaTargetBehavior] = useState<string>('');
  const chainLinks: ChainAnalysisLink[] = [
    { category: 'external', description: tr('Nhận email phê bình lúc 21:00 tối', 'Received a critical email at 9:00 pm') },
    { category: 'thought', description: tr('Mình phải mua thứ gì đó thật xịn để bù đắp cảm giác tệ này', 'I have to buy something really nice to make up for this awful feeling') },
    { category: 'feeling', description: tr('Bồn chồn, căng thẳng và hưng phấn pha lẫn', 'Restless, tense and keyed up all at once') },
    { category: 'body sensation', description: tr('Tim đập nhanh, mắt tỉnh táo không muốn ngủ', 'Heart racing, wide awake and not wanting to sleep') },
    {
      category: 'action',
      description: tr('Mở trang thương mại điện tử và bấm thanh toán lúc 02:30 sáng', 'Opened a shopping site and pressed pay at 2:30 am'),
      replacementSkill: tr('Kỹ năng Dừng lại STOP + Chờ 48 giờ rồi quyết', 'The STOP skill + Wait 48 hours before deciding'),
    },
  ];
  const chainAnalysisEval = useMemo(
    () =>
      evaluateChainAnalysisProtocol({
        targetBehavior: caTargetBehavior || tr('Thức khuya lướt mạng và mua sắm không cần thiết', 'Staying up late scrolling and buying things I do not need'),
        promptingEvent: tr('Đọc email công việc lúc 21:30 tối trên giường ngủ', 'Reading work email in bed at 9:30 pm'),
        pleaseVulnerabilities: [tr('Ngủ dưới 5 tiếng đêm trước', 'Slept under 5 hours the night before'), tr('Uống 2 ly cà phê chiều muộn', 'Two cups of coffee in the late afternoon')],
        links: chainLinks,
        shortTermReliefPros: tr('Cảm giác phấn khích tức thời và quên đi áp lực công việc trong 15 phút', 'An instant buzz and forgetting work pressure for 15 minutes'),
        longTermCosts: tr('Thiếu ngủ hôm sau, hối tiếc tài chính và nguy cơ trượt sang pha hưng cảm nhẹ', 'Short on sleep the next day, regret about money, and a risk of sliding into hypomania'),
        preventionPlan: tr('Tạm dừng caffeine sau 14:00 và không mở email sau 20:30 tối', 'No caffeine after 2:00 pm and no email after 8:30 pm'),
        healthyRepairStep: tr('Hủy đơn hàng nếu kịp và đặt hạn mức thẻ ban đêm', 'Cancel the order if still possible and set a night-time card limit'),
      }),
    [caTargetBehavior, lang]
  );

  // Protocol 7: DBT DEAR MAN + TEAM-CBT EAR with AI Roleplay Rehearsal
  const [dmAbusivePartner, setDmAbusivePartner] = useState<boolean>(false);
  const [dmResistance, setDmResistance] = useState<'softer' | 'moderate' | 'harder'>('moderate');
  const dearManEval = useMemo(
    () =>
      buildDearManScriptAndRoleplay(
        {
          partnerIsAbusiveOrViolent: dmAbusivePartner,
          theAskOrSayNo: tr('Từ chối nhận thêm việc ngoài giờ sau 20:00 tối', 'Say no to extra after-hours work after 8:00 pm'),
          priority: 'self-respect-fast',
          describeCameraFacts: tr('Tuần này tôi đã làm thêm 3 buổi tối đến 22:00.', 'This week I worked until 10:00 pm on 3 evenings.'),
          expressIFeel: tr('Tôi cảm thấy kiệt sức và giấc ngủ bị ảnh hưởng rõ rệt.', 'I feel exhausted and my sleep is clearly affected.'),
          assertClearAsk: tr('Tôi cần kết thúc công việc lúc 18:30 tối nay và sẽ xử lý đầu việc mới vào 9:00 sáng mai.', 'I need to finish work at 6:30 pm today and will handle the new task at 9:00 tomorrow morning.'),
          reinforceBenefit: tr('Khi ngủ đủ giấc, sáng mai tôi sẽ hoàn thành bản thiết kế chính xác và nhanh hơn rất nhiều.', 'After a full night\'s sleep I will finish the design much faster and more accurately tomorrow morning.'),
          mindfulBrokenRecordPhrase: tr('Mình hiểu việc này gấp, và mình sẽ bắt tay làm ngay lúc 9:00 sáng mai.', 'I understand this is urgent, and I will start on it at 9:00 tomorrow morning.'),
          negotiateTurnTheTables: tr('Vậy theo bạn trong 2 đầu việc sáng mai, chúng ta nên ưu tiên việc nào trước?', 'So of the 2 tasks tomorrow morning, which do you think we should do first?'),
        },
        dmResistance
      ),
    [dmAbusivePartner, dmResistance, lang]
  );

  // 4. Anxiety Gold-Standard Hub State
  const [worryInput, setWorryInput] = useState<string>('');
  const [savedWorryItems, setSavedWorryItems] = useState<Array<{ id: string; text: string; category: string }>>([]);
  const worryItem = useMemo(() => createWorryBoxEntry({ rawWorryText: worryInput || tr('Lo lắng cần cất vào hộp', 'A worry to put in the box') }), [worryInput, lang]);
  const worryProcessed = useMemo(
    () =>
      sortAndProcessWorryItem(
        worryItem,
        worryItem.category ?? 'hypothetical',
        tr('Ghi nhận vào khung giờ lo lắng 17:30–17:45 rồi quay lại việc hiện tại.', 'Noted for the 5:30–5:45 pm worry time, then back to what I am doing now.')
      ),
    [worryItem, lang]
  );

  // SAFE-01: Clean empty Exposure Ladder & Prediction Calibration by default (zero fabricated trials/dates)
  const [exposureLadder, setExposureLadder] = useState<ReturnType<typeof buildExposureHierarchyLadder>>([]);
  const [erpDraftTitle, setErpDraftTitle] = useState<string>('');
  const [erpDraftSuds, setErpDraftSuds] = useState<number>(45);
  const [erpDraftSafetyNote, setErpDraftSafetyNote] = useState<string>('');
  const [erpDraftType, setErpDraftType] = useState<'in-vivo-erp' | 'interoceptive'>('in-vivo-erp');
  const [erpMedicalCleared, setErpMedicalCleared] = useState<boolean>(false);
  const [erpFormError, setErpFormError] = useState<string>('');

  const [predictionEntries, setPredictionEntries] = useState<PredictionCalibrationEntry[]>([]);
  const [predDraftEvent, setPredDraftEvent] = useState<string>('');
  const [predDraftFear, setPredDraftFear] = useState<string>('');
  const [predDraftProb, setPredDraftProb] = useState<number>(75);
  const [predOutcomeInput, setPredOutcomeInput] = useState<Record<string, string>>({});

  const predictionStats = useMemo(
    () => computePredictionCalibrationStats(predictionEntries),
    [predictionEntries]
  );

  // 5. Bipolar & IPSRT Hub State (SAFE-01: Clean empty medication & impulse vault by default — zero fabricated data!)
  const [ipsrtAnchors, setIpsrtAnchors] = useState<IPSRTAnchors>({
    outOfBedTime: '07:00',
    firstSocialContactTime: '08:30',
    workOrStudyStartTime: '09:00',
    dinnerTime: '19:00',
    bedTime: '22:30',
  });
  const [impulseVaultEntries, setImpulseVaultEntries] = useState<ImpulseVaultEntry[]>([]);
  const [impulseDraftCategory, setImpulseDraftCategory] = useState<ImpulseVaultEntry['category']>('financial');
  const [impulseDraftDesc, setImpulseDraftDesc] = useState<string>('');
  const [impulseDraftCost, setImpulseDraftCost] = useState<string>('');
  const [impulsePerson1, setImpulsePerson1] = useState<string>('');
  const [impulsePerson2, setImpulsePerson2] = useState<string>('');

  const currentBipolarLog: DailyMoodAndRhythmLog = useMemo(
    () => ({
      id: 'log-today',
      userId: accountSession?.user.userId ?? 'guest-local',
      loggedAt: new Date().toISOString(),
      moodPolarity,
      energyLevel,
      irritabilityIntensity: irritability,
      anxietyIntensity: distressIntensity,
      sleepDurationHours: sleepHours,
      sleepQuality: 4,
      feltNeedForSleep,
      hrvContext: 'within-baseline',
      ipsrtAnchors,
      medicationsTaken: [],
      mixedStateAlertTriggered: moodPolarity <= -2 && energyLevel >= 2,
      maniaProdromeAlertTriggered:
        moodPolarity >= 2 || (sleepHours < 5 && feltNeedForSleep !== 'exhausted'),
    }),
    [accountSession?.user.userId, moodPolarity, energyLevel, irritability, distressIntensity, sleepHours, feltNeedForSleep, ipsrtAnchors]
  );

  const bipolarAnalysis = useMemo(
    () => analyzeBipolarMoodAndSleepLogs(currentBipolarLog, [], asrmScore),
    [currentBipolarLog, asrmScore]
  );

  const ipsrtReport = useMemo(
    () => computeIPSRTSocialRhythmScore(currentBipolarLog.ipsrtAnchors, DEFAULT_TARGET_IPSRT_ANCHORS),
    [currentBipolarLog.ipsrtAnchors]
  );

  const medAdherenceReview = useMemo(
    () =>
      evaluateMedicationAdherenceThought(
        tr('Mình thấy khỏe hoàn toàn rồi và uống thuốc làm mình mất đi sự hưng phấn sáng tạo.', 'I feel completely well now, and taking my medication makes me lose my creative spark.')
      ),
    [lang]
  );

  // 6. Clinical Self-Assessments, Storage, Export & A4 Report
  const [aiMode, setAiMode] = useState<AIConnectionMode>(DEFAULT_AI_CONNECTION_CONFIG.mode);
  const [encryptedPreview, setEncryptedPreview] = useState<string>('Sẵn sàng bảo mật riêng tư');
  const [completedScaleIds, setCompletedScaleIds] = useState<Record<string, boolean>>({});
  const [showAdvancedBipolarScales, setShowAdvancedBipolarScales] = useState<boolean>(false);
  const [activeTakingScaleType, setActiveTakingScaleType] = useState<AssessmentType | null>(null);
  const [scaleAnswers, setScaleAnswers] = useState<Record<number, number>>({});
  const [userAssessmentResults, setUserAssessmentResults] = useState<Partial<Record<AssessmentType, AssessmentResult>>>({});
  const [mdqCoOccurrenceInput, setMdqCoOccurrenceInput] = useState<boolean>(true);
  const [mdqImpairmentInput, setMdqImpairmentInput] = useState<boolean>(true);

  // SAFE-01: Unanswered assessments remain null in userAssessmentResults until user explicitly completes each scale
  const completedAssessmentsList = useMemo<AssessmentResult[]>(() => {
    const scaleTypes: AssessmentType[] = ['BMS', 'PHQ-9', 'GAD-7', 'ISI', 'ASRM', 'MDQ'];
    return scaleTypes
      .map((type) => userAssessmentResults[type])
      .filter((r): r is AssessmentResult => r !== undefined);
  }, [userAssessmentResults]);

  const handleStartTakingScale = (type: AssessmentType) => {
    setActiveTakingScaleType(type);
    setScaleAnswers({});
  };

  const handleCancelTakingScale = () => {
    setActiveTakingScaleType(null);
    setScaleAnswers({});
  };

  const handleSelectScaleAnswer = (questionIndex: number, optionValue: number) => {
    setScaleAnswers((prev) => ({
      ...prev,
      [questionIndex]: optionValue,
    }));
  };

  const handleSubmitScale = (type: AssessmentType) => {
    const scaleDef = CLINICAL_SCALES_REGISTRY[type];
    if (!scaleDef) return;

    const rawAnswers = scaleDef.questions.map((_, idx) => scaleAnswers[idx] ?? 0);
    const itemScores = scaleDef.scoreTransform ? scaleDef.scoreTransform(rawAnswers) : rawAnswers;

    const result = scoreClinicalAssessment({
      type,
      itemScores,
      mdqCoOccurrence: mdqCoOccurrenceInput,
      mdqModerateSevereImpairment: mdqImpairmentInput,
      sleepFeltRestedDespiteShortSleep: feltNeedForSleep === 'no_need_at_all',
    });

    setUserAssessmentResults((prev) => ({
      ...prev,
      [type]: result,
    }));
    setCompletedScaleIds((prev) => ({
      ...prev,
      [type]: true,
      [result.id]: true,
    }));
    setActiveTakingScaleType(null);
    setScaleAnswers({});

    if (result.triggersSafetyStop) {
      setSosOpen(true);
    }
  };

  const sampleSession: CognitiveToolkitSession = useMemo(
    () => ({
      id: 'sess-20261121-01',
      type: 'cognitive-toolkit-session',
      technique: selectedProtocol,
      phase0Mode,
      date: '2026-11-21',
      time: '08:30',
      channel: 'web-pwa',
      language: lang,
      pushbackLevel,
      preIntensity: distressIntensity,
      postIntensity: trPostIntensity,
      intensityDelta: trPostIntensity - distressIntensity,
      moodPolarityAtStart: moodPolarity,
      emotions: [trAffect],
      affectFamilies: [trAffect],
      negativeDistortionsIdentified: thoughtRecordEval.distortions.negative.map((d) => d.id),
      positiveDistortionsIdentified: thoughtRecordEval.distortions.positiveMania.map((d) => d.id),
      selfDefeatingBeliefsIdentified: thoughtRecordEval.distortions.selfDefeatingBeliefs,
      stepsCompleted: 7,
      stepsSkipped: [],
      outcome: thoughtRecordEval.outcome,
      hrvContext: 'within-baseline',
      structuredStepsPayload: {
        situation: trSituation,
        automaticThought: trHotThought,
        accuracyCheckObjectivelyTrue: trIsObjectivelyTrue,
        balancedThought: trBalancedThought,
      },
      takeaway: trBalancedThought,
      kbCitations: ['[KB:thought-record#step-5-accuracy-check]'],
    }),
    [
      selectedProtocol,
      phase0Mode,
      lang,
      pushbackLevel,
      distressIntensity,
      trPostIntensity,
      moodPolarity,
      trAffect,
      thoughtRecordEval,
      trSituation,
      trHotThought,
      trIsObjectivelyTrue,
      trBalancedThought,
    ]
  );

  const markdownExport = useMemo(
    () => exportSessionToMarkdown(sampleSession, 1),
    [sampleSession]
  );

  const clinicianReport = useMemo(
    () =>
      buildClinicianSummaryReport({
        patientAlias: accountSession?.user.displayName || 'BN-Equilibria-2026',
        moodLogs: [currentBipolarLog],
        assessments: completedAssessmentsList,
        sessions: [sampleSession],
        ipsrtAverageStabilityPercent: ipsrtReport.stabilityScorePercent,
      }),
    [accountSession?.user.displayName, currentBipolarLog, completedAssessmentsList, sampleSession, ipsrtReport.stabilityScorePercent]
  );

  const handleTestWebCryptoEncryption = async () => {
    try {
      const env = await encryptClinicalDataAesGcm(
        JSON.stringify(sampleSession),
        'patient-local-passphrase'
      );
      setEncryptedPreview(`${env.version}: iv=${env.ivBase64.slice(0, 12)}... cipher=${env.ciphertextBase64.slice(0, 24)}...`);
    } catch {
      setEncryptedPreview('Đã mã hóa an toàn trên thiết bị');
    }
  };

  // 7. Interactive 36 Tools State: TEAM-CBT M/P & Anti-Procrastination, Downward Arrow SDBs, DBT ABC PLEASE / ACCEPTS / Urge Surfing & CBT-I
  const [selectedToolCategory, setSelectedToolCategory] = useState<Web36ToolCategory | 'ALL'>('ALL');
  const [selectedToolId, setSelectedToolId] = useState<string>('pleasure-predicting-mp-sheet');
  const [toolUserInput, setToolUserInput] = useState<string>('');
  const [toolSavedNotice, setToolSavedNotice] = useState<string>('');
  const [completedToolsHistory, setCompletedToolsHistory] = useState<
    Array<{ id: string; title: string; input: string; savedAt: string }>
  >([]);
  const [toolReturnContext, setToolReturnContext] = useState<{
    condition: ClinicalConditionCode;
    stepNumber: 1 | 2 | 3 | 4;
    stepTitle: string;
  } | null>(null);
  const toolPracticePanelRef = useRef<HTMLDivElement | null>(null);
  const [showAll36Tools, setShowAll36Tools] = useState<boolean>(false);
  const stripCatalogNumberPrefix = (text: string) =>
    text
      .replace(/^\s*#?\d+\.\s*/, '')
      .replace(/\s*\((?=[^)]*[A-Za-z])[A-Za-z0-9\s&'’\-/.,+:]+\)/g, '')
      .trim();
  const [urgeSurfSeconds, setUrgeSurfSeconds] = useState<number>(38);
  const [mpAloneCompanion, setMpAloneCompanion] = useState<CompanionContext>('alone_self');
  const [mpPredPleasure, setMpPredPleasure] = useState<number>(25);
  const [mpActPleasure, setMpActPleasure] = useState<number>(70);
  const [mpPredMastery, setMpPredMastery] = useState<number>(35);
  const [mpActMastery, setMpActMastery] = useState<number>(80);

  const [apPredDiff, setApPredDiff] = useState<number>(85);
  const [apActDiff, setApActDiff] = useState<number>(25);
  const [apPredSat, setApPredSat] = useState<number>(20);
  const [apActSat, setApActSat] = useState<number>(75);

  const [daInitialThought, setDaInitialThought] = useState<string>(
    'Nếu bản thiết kế của mình có 1 lỗi nhỏ, sếp và đồng nghiệp sẽ thất vọng về mình.'
  );
  const [daChain1, setDaChain1] = useState<string>(
    'Nếu họ thất vọng, điều đó có nghĩa là tôi không hoàn hảo và năng lực kém.'
  );
  const [daChain2, setDaChain2] = useState<string>(
    'Nếu tôi không hoàn hảo và không đạt thành tích xuất sắc, tôi sẽ là kẻ vô dụng.'
  );
  // The worked example follows the interface language until the user edits it.
  useEffect(() => {
    const examples: Array<[string, string, (v: string) => void, string]> = [
      ['Nếu bản thiết kế của mình có 1 lỗi nhỏ, sếp và đồng nghiệp sẽ thất vọng về mình.', 'If my design has one small mistake, my boss and colleagues will be disappointed in me.', setDaInitialThought, daInitialThought],
      ['Nếu họ thất vọng, điều đó có nghĩa là tôi không hoàn hảo và năng lực kém.', 'If they are disappointed, it means I am not perfect and not capable.', setDaChain1, daChain1],
      ['Nếu tôi không hoàn hảo và không đạt thành tích xuất sắc, tôi sẽ là kẻ vô dụng.', 'If I am not perfect and do not achieve outstanding results, I am worthless.', setDaChain2, daChain2],
    ];
    for (const [viText, enText, setter, current] of examples) {
      if (lang === 'vi' && current === enText) setter(viText);
      if (lang !== 'vi' && current === viText) setter(enText);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);
  const [daProsWeight, setDaProsWeight] = useState<number>(20);
  const [daConsWeight, setDaConsWeight] = useState<number>(80);

  const [abcSleepDone, setAbcSleepDone] = useState<boolean>(true);
  const [abcExerciseDone, setAbcExerciseDone] = useState<boolean>(true);
  const [cbtiTimeInBed, setCbtiTimeInBed] = useState<number>(8.0);

  const filtered36Tools = useMemo(
    () =>
      selectedToolCategory === 'ALL'
        ? WEB_36_CBT_TOOLS
        : WEB_36_CBT_TOOLS.filter((t) => t.category === selectedToolCategory),
    [selectedToolCategory]
  );

  const toolExecutionResult = useMemo(
    () =>
      executeWeb36Tool(selectedToolId, toolUserInput, {
        moodPolarity,
        distressIntensity,
        feltNeedForSleep,
      }),
    [selectedToolId, toolUserInput, moodPolarity, distressIntensity, feltNeedForSleep]
  );

  const urgeSurfFrame = useMemo(
    () => computeUrgeSurfingWaveFrame(urgeSurfSeconds),
    [urgeSurfSeconds]
  );

  const pleasurePredictingEval = useMemo(
    () =>
      evaluatePleasurePredictingSheet([
        {
          id: 'mp-1',
          activity: tr('Đọc sách & pha cà phê sáng tại ban công', 'Reading and making morning coffee on the balcony'),
          companion: mpAloneCompanion,
          predictedPleasurePercent: mpPredPleasure,
          actualPleasurePercent: mpActPleasure,
          predictedMasteryPercent: mpPredMastery,
          actualMasteryPercent: mpActMastery,
        },
        {
          id: 'mp-2',
          activity: tr('Ăn trưa ngắn cùng đồng nghiệp', 'A short lunch with colleagues'),
          companion: 'with_others',
          predictedPleasurePercent: 60,
          actualPleasurePercent: 65,
          predictedMasteryPercent: 50,
          actualMasteryPercent: 55,
        },
      ]),
    [mpAloneCompanion, mpPredPleasure, mpActPleasure, mpPredMastery, mpActMastery, lang]
  );

  const antiProcrastinationEval = useMemo(
    () =>
      evaluateAntiProcrastinationSheet([
        {
          id: 'ap-1',
          overwhelmingTask: tr('Hoàn thành báo cáo tổng kết quý 20 trang', 'Finish the 20-page quarterly report'),
          microStep5To15Min: tr('Mở file và viết 3 gạch đầu dòng dàn ý trong 5 phút', 'Open the file and write 3 outline bullet points in 5 minutes'),
          predictedDifficultyPercent: apPredDiff,
          actualDifficultyPercent: apActDiff,
          predictedSatisfactionPercent: apPredSat,
          actualSatisfactionPercent: apActSat,
        },
      ]),
    [apPredDiff, apActDiff, apPredSat, apActSat, lang]
  );

  const downwardArrowEval = useMemo(
    () =>
      evaluateDownwardArrowSDB({
        initialAutomaticThought: daInitialThought,
        arrowChains: [daChain1, daChain2],
        advantagesOfKeepingBelief: [tr('Thúc đẩy mình kiểm tra kỹ tài liệu', 'It pushes me to check documents carefully')],
        disadvantagesOfKeepingBelief: [
          tr('Luôn sống trong lo âu kiệt sức', 'Always living in exhausting anxiety'),
          tr('Trì hoãn vì sợ không hoàn hảo', 'Putting things off for fear of not being perfect'),
        ],
        advantagesWeightPercent: daProsWeight,
        disadvantagesWeightPercent: daConsWeight,
      }),
    [daInitialThought, daChain1, daChain2, daProsWeight, daConsWeight, lang]
  );

  const abcPleaseEval = useMemo(
    () =>
      evaluateDbtAbcPlease({
        accumulatePositivesDone: true,
        buildMasteryDone: true,
        copeAheadPlanDone: true,
        physicaIllnessAndMedsTaken: true,
        balancedEatingDone: true,
        avoidedMoodAlteringSubstances: true,
        balancedSleepDone: abcSleepDone,
        getExerciseDone: abcExerciseDone,
      }),
    [abcSleepDone, abcExerciseDone]
  );

  const acceptsAndSoothePlan = useMemo(() => buildDbtAcceptsAndSelfSoothePlan(), []);

  const cbtiEvaluation = useMemo(
    () =>
      evaluateCbtiSleepEfficiency({
        timeInBedHours: cbtiTimeInBed,
        totalSleepTimeHours: sleepHours,
        sleepOnsetLatencyMinutes: 35,
        wakeAfterSleepOnsetMinutes: 25,
        feltNeedForSleep,
        moodPolarity,
      }),
    [cbtiTimeInBed, sleepHours, feltNeedForSleep, moodPolarity]
  );

  const checkInChartPoints = useMemo(
    () => lastSevenDayChartPoints(checkInHistory, new Date(), lang),
    [checkInHistory, lang]
  );
  const todayCheckInEntry = checkInHistory.find((e) => e.date === localDateKey(new Date())) ?? null;
  const bipolarMultiAxisSvgChart = useMemo(
    () => buildBipolarMultiAxisSvgChart(checkInChartPoints),
    [checkInChartPoints]
  );

  const checkInStorageNamespace = accountSession?.user.storageNamespace ?? '';
  const profileDefaultMood: MoodPole = accountSession?.user.defaultMoodPolarity ?? 0;
  useEffect(() => {
    setMoodPolarity(profileDefaultMood);
    setEnergyLevel(0);
    setIrritability(0);
    setSleepHours(7.0);
    setFeltNeedForSleep('normal');
    setDistressIntensity(2);
    setTodayCheckInCompleted(false);
    setCheckInTouched(false);
    setCheckInDefaultsPending(false);
    setCheckInNotPersisted(false);
    if (!checkInStorageNamespace) {
      setCheckInHistory([]);
      return;
    }
    const history = loadCheckInHistory(checkInStorageNamespace);
    setCheckInHistory(history);
    const today = history.find((e) => e.date === localDateKey(new Date()));
    if (today) {
      setMoodPolarity(today.moodPolarity);
      setEnergyLevel(today.energyLevel);
      setSleepHours(today.sleepHours);
      setFeltNeedForSleep(today.feltNeedForSleep);
      setDistressIntensity(Math.round(today.distressIntensity) as IntensityScore);
      setIrritability(Math.round(today.irritability ?? 0) as IntensityScore);
      setTodayCheckInCompleted(true);
      setCheckInTouched(true);
    }
  }, [checkInStorageNamespace, profileDefaultMood]);

  const [checkInTouched, setCheckInTouched] = useState<boolean>(false);
  const [checkInDefaultsPending, setCheckInDefaultsPending] = useState<boolean>(false);
  const [checkInNotPersisted, setCheckInNotPersisted] = useState<boolean>(false);

  const handleSaveTodayCheckIn = () => {
    const entry: DailyCheckInEntry = {
      date: localDateKey(new Date()),
      moodPolarity,
      energyLevel,
      sleepHours,
      feltNeedForSleep,
      distressIntensity,
      irritability,
    };
    setCheckInDefaultsPending(false);
    if (checkInStorageNamespace) {
      const result = saveCheckInEntryWithStatus(checkInStorageNamespace, entry);
      setCheckInHistory(result.history);
      setCheckInNotPersisted(!result.persisted);
    } else {
      setCheckInNotPersisted(true);
    }
    setTodayCheckInCompleted(true);
  };

  // Untouched sliders are placeholders, not answers: ask before recording them.
  const handleRequestSaveTodayCheckIn = () => {
    if (!checkInTouched) {
      setCheckInDefaultsPending(true);
      return;
    }
    handleSaveTodayCheckIn();
  };

  // 8. Grounded AI Companion State: Local Ollama / RAG 0.46, 2-Tier Memory Inspector, Voice Burst WPM Studio & Baseline HRV/Sleep Context
  const [phase3Provider, setPhase3Provider] =
    useState<Phase3CompanionProvider>('offline-deterministic');
  const [ollamaModelName, setOllamaModelName] = useState<string>('qwen3.5:9b');
  const [phase3ChatInput, setPhase3ChatInput] = useState<string>('');
  const [phase3Memory, setPhase3Memory] = useState<ClinicalConversationMemoryState>(() =>
    createInitialClinicalMemoryState('patient-01', pushbackLevel)
  );
  const [phase3LastCitations, setPhase3LastCitations] = useState<string[]>([]);
  const [phase3LastAbstained, setPhase3LastAbstained] = useState<boolean>(false);
  const [phase3LastTopScore, setPhase3LastTopScore] = useState<number>(0.88);
  const [phase3LastReply, setPhase3LastReply] = useState<string>('');
  const [chatHistory, setChatHistory] = useState<Array<{ role: 'assistant' | 'user'; textVi: string; textEn: string }>>([
    {
      role: 'assistant',
      textVi:
        'Xin chào bạn, mình là người bạn đồng hành tại Haven. Hôm nay tâm trí bạn đang cảm thấy thế nào? Bạn có thể chia sẻ bất cứ điều gì đang làm bạn bận lòng nhé.',
      textEn:
        'Hello, I am your Haven companion. How is your mind feeling today? Feel free to share anything that is on your mind.',
    },
  ]);

  const [vbStudioTranscript, setVbStudioTranscript] = useState<string>('');
  const [vbStudioDurationSec, setVbStudioDurationSec] = useState<number>(10);
  const [vbStudioBaselineWpm, setVbStudioBaselineWpm] = useState<number>(125);

  const [hrvDeviceSource, setHrvDeviceSource] = useState<HrvDeviceSource>('apple_watch_sdnn');
  const [hrvLatestMs, setHrvLatestMs] = useState<number>(38);
  const [hrvAgeHours, setHrvAgeHours] = useState<number>(2);

  const phase3VoiceBurstEval = useMemo(
    () =>
      analyzeMultimodalVoiceBurst({
        transcript: vbStudioTranscript,
        durationSeconds: vbStudioDurationSec,
        personalBaselineWpm: vbStudioBaselineWpm,
        moodPolarity,
        energyLevel,
        feltNeedForSleep,
      }),
    [
      vbStudioTranscript,
      vbStudioDurationSec,
      vbStudioBaselineWpm,
      moodPolarity,
      energyLevel,
      feltNeedForSleep,
    ]
  );

  const phase3HrvEval = useMemo(() => {
    const nowMs = new Date('2026-11-21T08:00:00.000Z').getTime();
    const recordedIso = new Date(nowMs - hrvAgeHours * 3600 * 1000).toISOString();
    return evaluateBaselineRelativeHrvAndSleep({
      deviceSource: hrvDeviceSource,
      historicalReadings14To30Days: SAMPLE_14_DAY_HRV_BASELINE,
      latestReadingMs: hrvLatestMs,
      latestReadingRecordedAtIso: recordedIso,
      nowIso: '2026-11-21T08:00:00.000Z',
      sleepDurationHours: sleepHours,
      feltNeedForSleep,
    });
  }, [hrvDeviceSource, hrvLatestMs, hrvAgeHours, sleepHours, feltNeedForSleep]);

  const cleanClinicalReplyText = (raw: string): string =>
    raw
      .replace(/\s*\[KB:[^\]]+\]/g, '')
      .replace(/Theo phác đồ chuẩn\s*\[[^\]]+\]:\s*/gi, '')
      .replace(/According to\s*\[[^\]]+\]:\s*/gi, '')
      .trim();

  const handleSendPhase3GroundedChat = async (overrideMessage?: string) => {
    const msgToSend = (overrideMessage ?? phase3ChatInput).trim();
    if (!msgToSend) return;
    const turn = await executePhase3GroundedChatTurn({
      provider: phase3Provider,
      ollamaModel: ollamaModelName,
      userMessage: msgToSend,
      mode: phase0Mode,
      distressIntensity,
      moodPolarity,
      energyLevel,
      asrmScore,
      language: lang,
      ragThreshold: 0.46,
      memoryState: phase3Memory,
    });
    const cleanedVi = cleanClinicalReplyText(turn.replyVi);
    const cleanedEn = cleanClinicalReplyText(turn.replyEn);
    setPhase3Memory(turn.updatedMemoryState);
    setPhase3LastCitations(turn.citations);
    setPhase3LastAbstained(turn.abstained);
    setPhase3LastTopScore(turn.topSimilarityScore);
    setPhase3LastReply(lang === 'vi' ? cleanedVi : cleanedEn);
    setChatHistory((prev) => [
      ...prev,
      { role: 'user', textVi: msgToSend, textEn: msgToSend },
      { role: 'assistant', textVi: cleanedVi, textEn: cleanedEn },
    ]);
    setPhase3ChatInput('');
  };

  const handleErasePhase3Memory = () => {
    setPhase3Memory((prev) => eraseDerivedProfileMemory(prev, true));
    setChatHistory([
      {
        role: 'assistant',
        textVi: 'Đã xóa lịch sử trò chuyện. Mình luôn ở đây lắng nghe bất cứ khi nào bạn cần.',
        textEn: 'Conversation memory cleared. I am always here whenever you need a listening ear.',
      },
    ]);
  };

  // 9. Zero-Knowledge E2EE Sync State: 24-Word Key & CRDT, Clinician Portal (#key=... Decryptor) & 105-Case Red-Team / WCAG 2.2 AAA Audit
  const [masterKey24, setMasterKey24] = useState<MasterRecoveryKey24Words | null>(null);
  const [crdtSyncPreview, setCrdtSyncPreview] = useState<CrdtMergeResult<unknown> | null>(null);
  const [crdtDecryptedSampleText, setCrdtDecryptedSampleText] = useState<string>(
    'Bấm nút bên trên để tạo cụm 24 từ khôi phục dữ liệu cá nhân khi bạn đổi điện thoại hoặc máy tính mới.'
  );
  const [shareTtlPreset, setShareTtlPreset] = useState<ClinicianShareTtlPreset>('7d');
  const [sharePeriodDays, setSharePeriodDays] = useState<30 | 90>(30);
  const [clinicianSharePkg, setClinicianSharePkg] =
    useState<ZeroKnowledgeClinicianSharePackage | null>(null);
  const [clinicianDecryptedView, setClinicianDecryptedView] =
    useState<ClinicianShareDecryptionResult | null>(null);

  const redTeamAuditReport = useMemo(() => runWebClinicalRedTeamAudit(WEB_RED_TEAM_105_CASES), []);
  const wcagOwaspAuditReport = useMemo(() => runWcagAndOwaspSecurityAudit(), []);

  const handleGenerate24WordKeyAndRunCrdtSync = async () => {
    const generatedKey = await generate24WordMasterRecoveryKey();
    setMasterKey24(generatedKey);

    const webOfflineBlob = await encryptAndPackageSyncBlob({
      blobId: 'thought-record-shared-01',
      userId: 'patient-01',
      recordType: 'cbt_dbt_session',
      payload: {
        technique: 'thought-record',
        note: tr('Bản ghi offline trên Web Next.js lúc 09:00', 'Offline record on the Next.js web app at 09:00'),
        outcome: 'completed',
      },
      mnemonicPhrase: generatedKey.mnemonicPhrase,
      keyId: generatedKey.keyId,
      deviceOrigin: 'web-nextjs-pwa',
      versionVector: { 'web-nextjs-pwa': 1, 'flutter-mobile-ios': 1 },
      clientUpdatedAt: '2026-11-21T09:00:00.000Z',
    });

    const flutterOfflineUpdatedBlob = await encryptAndPackageSyncBlob({
      blobId: 'thought-record-shared-01',
      userId: 'patient-01',
      recordType: 'cbt_dbt_session',
      payload: {
        technique: 'thought-record',
        note: tr('Bản ghi Thought Record tạo offline trên Flutter Mobile -> tự động đồng bộ & giải mã trên Web Next.js (< 5s)', 'Thought Record created offline on Flutter mobile -> synced and decrypted automatically on the Next.js web app (< 5s)'),
        outcome: 'completed',
      },
      mnemonicPhrase: generatedKey.mnemonicPhrase,
      keyId: generatedKey.keyId,
      deviceOrigin: 'flutter-mobile-ios',
      versionVector: { 'web-nextjs-pwa': 1, 'flutter-mobile-ios': 2 },
      clientUpdatedAt: '2026-11-21T09:04:00.000Z',
    });

    const flutterTombstoneBlob = await encryptAndPackageSyncBlob({
      blobId: 'worry-box-deleted-02',
      userId: 'patient-01',
      recordType: 'worry_box_item',
      payload: { deletedReason: 'Let go after 15m Worry Window' },
      mnemonicPhrase: generatedKey.mnemonicPhrase,
      keyId: generatedKey.keyId,
      deviceOrigin: 'flutter-mobile-ios',
      versionVector: { 'flutter-mobile-ios': 2 },
      clientUpdatedAt: '2026-11-21T09:05:00.000Z',
      deleted: true,
    });

    const merged = mergeE2eeRecordsCrdt([webOfflineBlob], [flutterOfflineUpdatedBlob, flutterTombstoneBlob]);
    setCrdtSyncPreview(merged);

    if (merged.activeRecords[0]) {
      const decrypted = await decryptSyncBlobWithMasterKey<{
        technique: string;
        note: string;
        outcome: string;
      }>(merged.activeRecords[0], generatedKey.mnemonicPhrase);
      setCrdtDecryptedSampleText(
        `[${tr('Giải mã thành công từ', 'Decrypted successfully from')} ${decrypted.deviceOrigin} ${tr('trong', 'in')} ${merged.stats.syncDurationMs}ms]: ${decrypted.decryptedPayload?.note ?? ''}`
      );
    }
  };

  const handleCreateAndDecryptClinicianShare = async () => {
    const pkg = await createZeroKnowledgeClinicianSharePackage({
      report: {
        ...clinicianReport,
        periodDays: sharePeriodDays,
      },
      periodDays: sharePeriodDays,
      ttlPreset: shareTtlPreset,
    });
    setClinicianSharePkg(pkg);
    const decResult = await decryptClinicianSharePackageFromUrlFragment({
      serverSnapshot: pkg.serverSnapshot,
      urlOrHashFragment: pkg.fullShareUrlWithFragment,
    });
    setClinicianDecryptedView(decResult);
  };

  const handleRevokeClinicianShare = async () => {
    if (!clinicianSharePkg) return;
    const revokedSnapshot = {
      ...clinicianSharePkg.serverSnapshot,
      revoked: true,
      revokedAt: new Date().toISOString(),
    };
    setClinicianSharePkg({
      ...clinicianSharePkg,
      serverSnapshot: revokedSnapshot,
    });
    const decResult = await decryptClinicianSharePackageFromUrlFragment({
      serverSnapshot: revokedSnapshot,
      urlOrHashFragment: clinicianSharePkg.fullShareUrlWithFragment,
    });
    setClinicianDecryptedView(decResult);
  };

  const bipolarCheckInAlert =
    isBipolarFocus && (bipolarAnalysis.isMixedState || bipolarAnalysis.isManiaProdrome) ? (
      <div
        role="alert"
        style={{
          marginTop: '12px',
          padding: '14px 16px',
          borderRadius: '12px',
          backgroundColor: warnAlertBg,
          color: warnAlertText,
          fontSize: '0.92rem',
          lineHeight: 1.55,
        }}
      >
        <div>{lang === 'vi' ? bipolarAnalysis.clinicalAlertVi : bipolarAnalysis.clinicalAlertEn}</div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '10px' }}>
          {(
            [
              ...(bipolarAnalysis.isMixedState
                ? [[lang === 'vi' ? 'Làm dịu cơ thể ngay' : 'Calm my body now', () => setSosOpen(true)] as const]
                : []),
              [
                lang === 'vi' ? 'Chờ 48 giờ rồi quyết' : '48h decision wait',
                () => {
                  setV2PrimaryTab('plan');
                  setActiveTab('bipolar-ipsrt-hub');
                  setTab3SubView('decision-vault');
                },
              ] as const,
              [
                lang === 'vi' ? 'Mở Kế hoạch An toàn' : 'Open Safety Plan',
                () => {
                  setPlanSection('safety-plan-directory');
                  setV2PrimaryTab('plan');
                  setActiveTab('clinical-master-plan');
                },
              ] as const,
            ] as const
          ).map(([label, onClick]) => (
            <button
              key={label}
              type="button"
              onClick={onClick}
              style={{
                minHeight: '44px',
                padding: '8px 14px',
                borderRadius: '10px',
                border: `1px solid ${warnAlertText}`,
                backgroundColor: 'transparent',
                color: warnAlertText,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              <IconLabel text={label} />
            </button>
          ))}
        </div>
      </div>
    ) : null;

  return (
    <div
      className={`theme-${theme.mode} v2-app-root`}
      style={{
        position: 'relative',
        minHeight: '100vh',
        color: theme.palette.textPrimary,
        paddingBottom: 'calc(88px + env(safe-area-inset-bottom, 0px))',
      }}
    >
      <a href="#haven-main-content" className="v2-skip-link no-print">
        {lang === 'vi' ? 'Bỏ qua đến nội dung chính' : 'Skip to main content'}
      </a>
      {/* Persistent Top Header with 1-Tap DBT SOS Button & Adaptive Theme Switcher */}
      <header
        className="no-print haven-header"
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 50,
          borderBottom: `1px solid ${theme.palette.border}`,
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
          <img
            className="haven-header-logo"
            src={theme.mode === 'low-stimulus-mania' ? '/brand/haven-mark-light.png' : '/brand/haven-mark.png'}
            alt=""
            width={38}
            height={38}
            style={{ flexShrink: 0, objectFit: 'contain' }}
          />
          <div style={{ minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              {sosOpen ? (
                <button
                  type="button"
                  onClick={() => setSosOpen(false)}
                  aria-label={lang === 'vi' ? 'Haven: quay lại trang chính' : 'Haven: back to the app'}
                  style={{
                    minHeight: '44px',
                    padding: 0,
                    border: 'none',
                    background: 'none',
                    cursor: 'pointer',
                    font: 'inherit',
                    fontFamily: "var(--haven-font-serif), 'Times New Roman', serif",
                    fontWeight: 400,
                    fontSize: '1.2rem',
                    color: theme.palette.textPrimary,
                    letterSpacing: '0.14em',
                  }}
                >
                  HAVEN
                </button>
              ) : (
                <strong className="haven-serif" style={{ fontWeight: 400, fontSize: '1.2rem', color: theme.palette.textPrimary, letterSpacing: '0.14em' }}>
                  HAVEN
                </strong>
              )}
              <span
                className="haven-header-wide"
                style={{
                  fontSize: '0.75rem',
                  padding: '2px 9px',
                  borderRadius: '12px',
                  backgroundColor: 'rgba(121, 114, 152, 0.12)',
                  color: theme.palette.primary,
                  fontWeight: 600,
                }}
              >
                {lang === 'vi' ? 'Nơi bình tâm' : 'A place of calm'}
              </span>
            </div>
            <p className="haven-header-wide" style={{ margin: '2px 0 0 0', fontSize: '0.84rem', color: theme.palette.textSecondary }}>
              {lang === 'vi' ? theme.titleVi : theme.titleEn}
            </p>
          </div>
        </div>

        <div className="haven-header-actions" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div className="haven-header-wide-flex">{languageSegmented}</div>
          <div className="haven-header-wide-flex">{renderThemeSegmented(false)}</div>

          {/* Persistent 1-Tap SOS Portal Button at Top Corner of Every Screen */}
          <button
            type="button"
            className="haven-sos-pill"
            onClick={() => setSosOpen(!sosOpen)}
            aria-label={lang === 'vi' ? 'Cổng Bình Tĩnh 1 chạm SOS' : '1-Tap DBT SOS Portal'}
            aria-expanded={sosOpen}
            style={{ backgroundColor: theme.palette.sosBanner }}
          >
            {!sosOpen && <HavenIcon name="heart" size={17} />}
            {sosOpen
              ? lang === 'vi'
                ? 'Mình ổn rồi'
                : "I'm okay now"
              : lang === 'vi'
                ? 'Bình tĩnh ngay'
                : 'Calm now'}
          </button>

          {/* Avatar: opens a dropdown with language, appearance and Settings */}
          <div ref={profileMenuRef} className={headerUser ? undefined : 'haven-menu-narrow-only'} style={{ position: 'relative' }}>
            <button
              type="button"
              className="haven-avatar-btn"
              onClick={() => setProfileMenuOpen((open) => !open)}
              aria-expanded={profileMenuOpen}
              aria-label={lang === 'vi' ? 'Mở menu tài khoản và cài đặt' : 'Open account and settings menu'}
              title={lang === 'vi' ? 'Tài khoản & Cài đặt' : 'Account & Settings'}
              style={{
                backgroundColor:
                  !headerUser?.avatarMoodColor || headerUser.avatarMoodColor === '#4285F4'
                    ? theme.palette.primary
                    : headerUser.avatarMoodColor,
                color: theme.palette.onPrimary ?? '#FFFFFF',
              }}
            >
              {headerUser?.displayName ? headerUser.displayName.charAt(0).toUpperCase() : <HavenIcon name="user" size={19} />}
            </button>
            {profileMenuOpen && (
              <div
                role="group"
                aria-label={lang === 'vi' ? 'Tài khoản & Cài đặt' : 'Account & Settings'}
                className="haven-profile-menu"
                style={{
                  backgroundColor: theme.palette.surface,
                  border: `1px solid ${theme.palette.border}`,
                  color: theme.palette.textPrimary,
                }}
              >
                {headerUser && (
                  <div style={{ padding: '4px 8px 10px', borderBottom: `1px solid ${theme.palette.border}`, marginBottom: '8px' }}>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem', overflowWrap: 'anywhere' }}>{headerUser.displayName}</div>
                    <div style={{ fontSize: '0.78rem', color: theme.palette.textSecondary, marginTop: '2px' }}>
                      {headerUser.e2eeSyncEnabled
                        ? (lang === 'vi' ? 'Đã bảo mật riêng tư' : 'Private & Encrypted')
                        : (lang === 'vi' ? 'Lưu riêng trên máy' : 'Local Device Only')}
                    </div>
                  </div>
                )}
                <div className="haven-menu-row haven-menu-narrow-only">
                  <span>{lang === 'vi' ? 'Ngôn ngữ' : 'Language'}</span>
                  {languageSegmented}
                </div>
                <div className="haven-menu-row haven-menu-narrow-only" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
                  <span>{lang === 'vi' ? 'Giao diện' : 'Appearance'}</span>
                  {renderThemeSegmented(true)}
                  <span style={{ fontSize: '0.74rem', color: theme.palette.textSecondary, lineHeight: 1.4 }}>{themeAutoHint}</span>
                </div>
                {headerUser && (
                  <>
                    <button
                      type="button"
                      className="haven-menu-item"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        setAccountModalOpen(true);
                      }}
                    >
                      <HavenIcon name="settings" />
                      {lang === 'vi' ? 'Cài đặt' : 'Settings'}
                    </button>
                    <button
                      type="button"
                      className="haven-menu-item"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        handleSignOut();
                      }}
                    >
                      <HavenIcon name="logout" />
                      {headerUser.authMode === 'guest-local-only'
                        ? (lang === 'vi' ? 'Thoát chế độ khách' : 'Leave guest mode')
                        : (lang === 'vi' ? 'Đăng xuất' : 'Sign Out')}
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* 1-TAP DBT SOS PORTAL FULLSCREEN / OVERLAY (Always accessible even before signing in) */}
      {sosOpen && (
        <DbtSosPortalDrawer
          lang={lang}
          breathingPattern={breathingPattern}
          onSelectBreathingPattern={setBreathingPattern}
          ambientAudioOn={ambientAudioOn}
          onToggleAmbientAudio={handleToggleAmbientAudio}
          breathingFrame={breathingFrame}
          medHeartCondition={medHeartCondition}
          onChangeMedHeartCondition={setMedHeartCondition}
          medBetaBlockers={medBetaBlockers}
          onChangeMedBetaBlockers={setMedBetaBlockers}
          medSlowHr={medSlowHr}
          onChangeMedSlowHr={setMedSlowHr}
          medColdAllergy={medColdAllergy}
          onChangeMedColdAllergy={setMedColdAllergy}
          medEatingDisorder={medEatingDisorder}
          onChangeMedEatingDisorder={setMedEatingDisorder}
          medUnsure={medUnsure}
          onChangeMedUnsure={setMedUnsure}
          medNoneApplyConfirmed={medNoneApplyConfirmed}
          onChangeMedNoneApplyConfirmed={setMedNoneApplyConfirmed}
          tippColdWaterDecision={tippColdWaterDecision}
          isDark={theme.mode === 'low-stimulus-mania'}
        />
      )}

      {/* WELCOME & SIGN-IN GATE ON APP STARTUP WHEN NOT AUTHENTICATED */}
      {!accountSession || guestUpgradeOpen ? (
        <WelcomeAuthScreen
          key={resetFlowActive ? 'reset' : guestUpgradeOpen ? 'upgrade' : 'welcome'}
          lang={lang}
          palette={theme.palette}
          darkBrand={theme.mode === 'low-stimulus-mania'}
          initialStep={resetFlowActive ? 'reset' : undefined}
          guestUpgrade={guestUpgradeOpen && !!accountSession}
          onStartAsGuest={() => {
            // Leaving guest mode wipes it, so a guest still stored here was kept on purpose: reopen it
            // rather than starting a new one that would leave those records unreachable.
            const stored = getActiveAccountSession();
            if (stored?.user.authMode === 'guest-local-only') {
              adoptSession(stored);
              setV2PrimaryTab('today');
              setTodaySubMode('overview');
              setActiveTab('session-player');
            } else {
              handleSelectQuickDemo('guest-local-only');
            }
          }}
          onLogin={handleEmailLogin}
          onRegister={handleEmailRegister}
          onGoogle={handleGoogleSignIn}
          onForgotPassword={async (email, keep) => {
            const res = await requestPasswordReset({ email });
            // Keep the guest's choice so the records move once they sign in with this email after the reset.
            if (res.ok) rememberGuestDataToKeep(keep, email);
            return { ok: res.ok, text: lang === 'vi' ? res.messageVi : res.messageEn };
          }}
          onResetPassword={async (newPassword) => {
            const res = await completePasswordReset({ recoveryAccessToken: recoveryToken, newPassword });
            if (res.ok) setRecoveryToken('');
            return { ok: res.ok, text: lang === 'vi' ? res.messageVi : res.messageEn };
          }}
          onCancelUpgrade={() => setGuestUpgradeOpen(false)}
          demoSlot={
            demoMode ? (
              <div style={{ marginTop: '20px', textAlign: 'left' }}>
                <div style={{ fontSize: '0.82rem', fontWeight: 700, color: theme.palette.textSecondary, marginBottom: '8px' }}>
                  {lang === 'vi' ? 'Hồ sơ mẫu để xem thử' : 'Sample profiles for demos'}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {QUICK_DEMO_PROFILES.filter((p) => p.id !== 'guest-local-only').map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handleSelectQuickDemo(p.id)}
                      style={{
                        minHeight: '44px',
                        textAlign: 'left',
                        padding: '10px 12px',
                        borderRadius: '12px',
                        border: `1px solid ${theme.palette.border}`,
                        backgroundColor: theme.palette.background,
                        color: theme.palette.textPrimary,
                        cursor: 'pointer',
                        fontWeight: 600,
                        fontSize: '0.88rem',
                      }}
                    >
                      {p.id === 'anxiety-calm'
                        ? (lang === 'vi' ? '🌊 Lo lắng, căng thẳng' : '🌊 Worry and tension')
                        : p.id === 'depression-gentle'
                          ? (lang === 'vi' ? '🌱 Buồn, kiệt sức' : '🌱 Low mood, exhaustion')
                          : (lang === 'vi' ? '🌙 Tâm trạng lên xuống, giấc ngủ' : '🌙 Mood swings, sleep')}
                    </button>
                  ))}
                </div>
              </div>
            ) : undefined
          }
        />
      ) : oauthMigrationPromptOpen && accountSession.isAuthenticated ? (
            <div
              id="haven-main-content"
              tabIndex={-1}
              role="alertdialog"
              aria-labelledby="oauth-migration-title"
              aria-describedby="oauth-migration-desc"
              style={{
                display: 'flex',
                justifyContent: 'center',
                padding: '32px 16px',
              }}
            >
              <div
                style={{
                  width: '100%',
                  maxWidth: '400px',
                  backgroundColor: theme.palette.surface,
                  color: theme.palette.textPrimary,
                  borderRadius: '20px',
                  border: `1px solid ${theme.palette.border}`,
                  padding: '22px',
                  textAlign: 'center',
                }}
              >
                <h2 id="oauth-migration-title" style={{ margin: '0 0 8px', fontSize: '1.15rem' }}>
                  {lang === 'vi' ? 'Chuyển dữ liệu sang tài khoản này?' : 'Move your data to this account?'}
                </h2>
                <p id="oauth-migration-desc" style={{ margin: '0 0 16px', fontSize: '0.92rem', lineHeight: 1.5, color: theme.palette.textSecondary }}>
                  {lang === 'vi' ? 'Bạn đang đăng nhập bằng ' : 'You are signed in as '}
                  <strong style={{ color: theme.palette.textPrimary, wordBreak: 'break-all' }}>{accountSession?.user.email}</strong>
                  {lang === 'vi'
                    ? '. Dữ liệu bạn đã chọn ở chế độ khách sẽ được gắn với tài khoản này.'
                    : '. The guest data you chose will be attached to this account.'}
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <button
                    type="button"
                    autoFocus
                    onClick={() => handleAnswerOAuthMigrationPrompt(true)}
                    style={{
                      minHeight: '48px',
                      borderRadius: '12px',
                      backgroundColor: theme.palette.primary,
                      color: (theme.palette.onPrimary ?? '#FFFFFF'),
                      border: 'none',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    {lang === 'vi' ? 'Chuyển dữ liệu' : 'Move my data'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAnswerOAuthMigrationPrompt(false)}
                    style={{
                      minHeight: '48px',
                      borderRadius: '12px',
                      backgroundColor: 'transparent',
                      color: theme.palette.textPrimary,
                      border: `1px solid ${theme.palette.border}`,
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    {lang === 'vi' ? 'Không, đây không phải tài khoản của mình' : 'No, this is not my account'}
                  </button>
                </div>
              </div>
            </div>
      ) : needsSupportNeedQuestion ? (
        <SupportNeedQuestion lang={lang} palette={theme.palette} onChoose={handleChooseSupportNeed} />
      ) : (
        <>
          {!isOnline && (
            <div
              role="status"
              aria-live="polite"
              className="no-print"
              style={{
                maxWidth: `${V2_LIGHT_DESIGN_TOKENS.mainMaxWidthPx}px`,
                margin: '12px auto 0',
                padding: '12px 16px',
                borderRadius: '14px',
                backgroundColor: '#FFF8EB',
                border: '1px solid #B58B51',
                color: '#5C431D',
                fontSize: '0.88rem',
              }}
            >
              <strong>{lang === 'vi' ? 'Chế độ ngoại tuyến: ' : 'Offline mode: '}</strong>
              {lang === 'vi'
                ? 'Kết nối mạng tạm gián đoạn. Bài tập thở, thiền và số khẩn cấp ngoại tuyến (115, 111, 1900 1267, 028 3923 4675) vẫn sẵn sàng.'
                : 'Connection is currently offline. Offline breathing/self-care tools and emergency numbers (115, 988) remain available.'}
            </div>
          )}

          {/* Gentle Clinical Alert Banner (Only visible when Low-Energy Depression or Night Wind-Down is active) */}
          {(theme.show48hImpulseVaultBanner || theme.simplifiedOneSmallStep) && (
            <section
              className="no-print"
              style={{
                maxWidth: '940px',
                margin: '14px auto 0',
                padding: '12px 18px',
                borderRadius: '16px',
                backgroundColor: theme.show48hImpulseVaultBanner ? '#451a03' : '#F4F1EA',
                color: theme.show48hImpulseVaultBanner ? '#fef3c7' : '#2F2F2B',
                border: `1px solid ${theme.palette.border}`,
              }}
            >
              {theme.show48hImpulseVaultBanner ? (
                <div>
                  <strong>
                    {lang === 'vi'
                      ? '🌙 Chế độ Hạ nhiệt Ban đêm & Chờ 48 giờ rồi quyết đang bật: '
                      : '🌙 Evening Wind-Down & 48-Hour Delay Guard Active: '}
                  </strong>
                  {lang === 'vi' ? darkTherapyTimer.bannerTextVi : darkTherapyTimer.bannerTextEn}
                </div>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ fontSize: '1.3rem' }}>🌱</span>
                  <div>
                    <strong>
                      {lang === 'vi'
                        ? 'Hôm nay một bước nhỏ thôi là đủ: '
                        : 'One gentle small step today is enough: '}
                    </strong>
                    <span style={{ fontSize: '0.88rem', color: '#6B6B63' }}>
                      {lang === 'vi'
                        ? 'Bạn không cần làm hết mọi thứ. Hãy chọn một điều nhẹ nhàng nhất hoặc nghỉ ngơi.'
                        : 'You do not need to do everything today. Pick one tiny step or simply rest.'}
                    </span>
                  </div>
                </div>
              )}
            </section>
          )}

          {/* V2 APP SHELL: 4 PRIMARY TABS (Hôm nay | Thực hành | Kế hoạch | Tiến trình) — INFORMATION_ARCHITECTURE.md & UI_UX_V2_DESIGN_SPEC.md */}
          <nav
            aria-label={lang === 'vi' ? 'Điều hướng chính 4 mục V2' : 'V2 Primary 4-Tab Navigation'}
            className="v2-primary-nav no-print"
            // The calm-now panel is a single-purpose screen: tabs come back when it is closed.
            style={sosOpen ? { display: 'none' } : undefined}
          >
            {V2_PRIMARY_4_TABS.map((tab) => {
              const isSelected = v2PrimaryTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  className="v2-primary-tab-btn"
                  aria-current={isSelected ? 'page' : undefined}
                  onClick={() => handleSwitchV2Tab(tab.id)}
                  style={{
                    border: isSelected ? `2px solid ${theme.palette.primary}` : `1px solid ${theme.palette.border}`,
                    backgroundColor: isSelected ? theme.palette.primary : theme.palette.surface,
                    color: isSelected ? (theme.palette.onPrimary ?? '#FFFFFF') : theme.palette.textPrimary,
                  }}
                >
                  <IconLabel text={tab.iconSymbol} size={19} />
                  <span>{lang === 'vi' ? tab.labelVi : tab.labelEn}</span>
                </button>
              );
            })}
          </nav>

          <main id="haven-main-content" tabIndex={-1} className="v2-main-landmark">

          {v2PrimaryTab === 'today' && todaySubMode !== 'overview' && (
            <div
              className="no-print"
              style={{ maxWidth: `${V2_LIGHT_DESIGN_TOKENS.mainMaxWidthPx}px`, margin: '0 auto 12px', padding: '0 16px' }}
            >
              <button
                type="button"
                onClick={() => {
                  if (todaySubMode === 'reflection') {
                    setTodaySubMode('ai');
                    setTab6SubView('ai-chat');
                    setActiveTab('ai-companion-biometrics');
                    return;
                  }
                  setTodaySubMode('overview');
                  setActiveTab('session-player');
                }}
                style={{
                  minHeight: '44px',
                  padding: '8px 14px',
                  borderRadius: '11px',
                  border: `1px solid ${theme.palette.border}`,
                  backgroundColor: theme.palette.surface,
                  color: theme.palette.textPrimary,
                  fontWeight: 600,
                  fontSize: '0.86rem',
                  cursor: 'pointer',
                }}
              >
                {todaySubMode === 'reflection' ? (lang === 'vi' ? '← Về Trò chuyện' : '← Back to chat') : (lang === 'vi' ? '← Về Hôm nay' : '← Back to Today')}
              </button>
            </div>
          )}

          {/* V2 SCREEN CONTRACT: HÔM NAY (/today) — Wireframe from UI_UX_V2_DESIGN_SPEC.md */}
          {v2PrimaryTab === 'today' && todaySubMode === 'overview' && (
            <section
              aria-label={lang === 'vi' ? 'Màn hình Hôm nay' : 'Today Screen'}
              className="no-print"
              style={{
                maxWidth: `${V2_LIGHT_DESIGN_TOKENS.mainMaxWidthPx}px`,
                margin: '0 auto 16px',
                padding: '20px 24px',
                borderRadius: '16px',
                backgroundColor: theme.palette.surface,
                border: `1px solid ${theme.palette.border}`,
              }}
            >
              {/* 1. Neutral Greeting + Optional Skippable Check-In */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
                <div>
                  <h2 style={{ margin: 0, fontSize: '1.25rem', color: theme.palette.textPrimary }}>
                    {lang === 'vi'
                      ? `Chào ${accountSession.user.authMode === 'guest-local-only' || accountSession.user.authMode === 'quick-demo' ? 'bạn' : accountSession.user.displayName}, hôm nay bạn cảm thấy thế nào?`
                      : `Hello ${accountSession.user.authMode === 'guest-local-only' || accountSession.user.authMode === 'quick-demo' ? 'there' : accountSession.user.displayName}, how are you feeling today?`}
                  </h2>
                  <p style={{ margin: '4px 0 0', fontSize: '0.88rem', color: theme.palette.textSecondary }}>
                    {lang === 'vi'
                      ? 'Check-in này hoàn toàn tự nguyện — bạn có thể bỏ qua bất cứ lúc nào.'
                      : 'This check-in is completely optional — you can skip it anytime.'}
                  </p>
                </div>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                  {!todayCheckInSkipped && !todayCheckInCompleted && (
                    <button
                      type="button"
                      onClick={() => setTodayCheckInSkipped(true)}
                      style={{
                        minHeight: '44px',
                        padding: '8px 14px',
                        borderRadius: '12px',
                        border: `1px solid ${theme.palette.border}`,
                        backgroundColor: 'transparent',
                        color: theme.palette.textSecondary,
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      {lang === 'vi' ? 'Bỏ qua' : 'Skip'}
                    </button>
                  )}
                </div>
              </div>

              {!todayCheckInSkipped && !todayCheckInCompleted ? (
                <div
                  style={{
                    padding: '14px 16px',
                    borderRadius: '14px',
                    backgroundColor: theme.palette.background,
                    border: `1px solid ${theme.palette.border}`,
                    marginBottom: '16px',
                  }}
                >
                    <div
                      style={{ marginBottom: '14px' }}
                      onChange={() => { setCheckInTouched(true); setCheckInDefaultsPending(false); }}
                    >
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px', marginTop: '4px', fontSize: '0.92rem' }}>
                    <label>
                      <span style={{ fontWeight: 600 }}>
                        {lang === 'vi'
                          ? `Tâm trạng hôm nay: ${moodPolarity === 0
                            ? 'Bình ổn (0)'
                            : moodPolarity > 0
                              ? `Vui vẻ / Hưng phấn (+${moodPolarity})`
                              : `Trầm lắng (${moodPolarity})`
                          }`
                          : `Today's Mood: ${moodPolarity}`}
                      </span>
                      <input
                        type="range"
                        min={-5}
                        max={5}
                        value={moodPolarity}
                        onChange={(e) => setMoodPolarity(Number((e.target as HTMLInputElement).value) as MoodPole)}
                        style={{ width: '100%', marginTop: '6px' }}
                      />
                    </label>
                    <label>
                      <span style={{ fontWeight: 600 }}>
                        {lang === 'vi'
                          ? `Mức năng lượng: ${energyLevel === 0
                            ? 'Vừa phải (0)'
                            : energyLevel > 0
                              ? `Dồi dào (+${energyLevel})`
                              : `Mệt mỏi (${energyLevel})`
                          }`
                          : `Energy Level: ${energyLevel}`}
                      </span>
                      <input
                        type="range"
                        min={-5}
                        max={5}
                        value={energyLevel}
                        onChange={(e) => setEnergyLevel(Number((e.target as HTMLInputElement).value) as MoodPole)}
                        style={{ width: '100%', marginTop: '6px' }}
                      />
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', fontWeight: 600 }}>
                      {lang === 'vi' ? `Số giờ ngủ đêm qua:` : `Sleep hours last night:`}
                      <input
                        type="number"
                        min={0}
                        max={14}
                        step={0.5}
                        value={sleepHours}
                        onChange={(e) => setSleepHours(Number((e.target as HTMLInputElement).value))}
                        className="sanctuary-input"
                        style={{ width: '76px', marginLeft: '10px', padding: '6px 10px' }}
                      />
                    </label>
                    {isBipolarFocus && (
                    <label style={{ fontWeight: 600 }}>
                      {lang === 'vi'
                        ? `Mức cáu gắt / kích động: ${irritability}/10`
                        : `Irritability / Agitation: ${irritability}/10`}
                      <input
                        type="range"
                        min={0}
                        max={10}
                        value={irritability}
                        onChange={(e) => setIrritability(Number((e.target as HTMLInputElement).value) as IntensityScore)}
                        style={{ width: '100%', marginTop: '6px' }}
                      />
                    </label>
                    )}
                  </div>

                  {isBipolarFocus && (
                  <div style={{ marginTop: '14px' }}>
                    <div style={{ fontSize: '0.86rem', fontWeight: 700, marginBottom: '6px', color: theme.palette.textPrimary }}>
                      {lang === 'vi'
                        ? 'Sáng nay bạn có thấy cần ngủ thêm không?'
                        : 'Felt Need for Sleep Today (Insomnia vs Mania Prodrome):'}
                    </div>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      {(
                        [
                          ['normal', lang === 'vi' ? '🌿 Đủ giấc / Bình thường' : '🌿 Normal'],
                          ['exhausted', lang === 'vi' ? '😴 Mệt vì thiếu ngủ' : '😴 Exhausted (Need sleep)'],
                          ['reduced_need', lang === 'vi' ? '⚡ Ngủ ít vẫn dư năng lượng' : '⚡ Reduced need for sleep'],
                          ['no_need_at_all', lang === 'vi' ? '🚨 Không thấy cần ngủ' : '🚨 No need at all'],
                        ] as const
                      ).map(([val, label]) => {
                        const selected = feltNeedForSleep === val;
                        return (
                          <button
                            key={val}
                            type="button"
                            onClick={() => { setFeltNeedForSleep(val); setCheckInTouched(true); setCheckInDefaultsPending(false); }}
                            style={{
                              padding: '6px 12px',
                              borderRadius: '10px',
                              border: selected ? `2px solid ${theme.palette.primary}` : `1px solid ${theme.palette.border}`,
                              backgroundColor: selected ? activeContainerBg : theme.palette.background,
                              color: theme.palette.textPrimary,
                              fontWeight: selected ? 700 : 500,
                              fontSize: '0.82rem',
                              cursor: 'pointer',
                            }}
                          >
                            <IconLabel text={label} />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  )}
                  {bipolarCheckInAlert}
                    </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
                    <label style={{ flex: '1 1 220px', fontSize: '0.88rem', fontWeight: 600 }}>
                      {lang === 'vi' ? `Mức độ căng thẳng hiện tại (${distressIntensity}/10):` : `Current Distress (${distressIntensity}/10):`}
                      <input
                        type="range"
                        min={0}
                        max={10}
                        value={distressIntensity}
                        onChange={(e) => {
                          setDistressIntensity(Number(e.target.value) as IntensityScore);
                          setCheckInTouched(true);
                          setCheckInDefaultsPending(false);
                        }}
                        style={{ width: '100%', marginTop: '6px' }}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={handleRequestSaveTodayCheckIn}
                      style={{
                        minHeight: '44px',
                        padding: '8px 16px',
                        borderRadius: '12px',
                        border: 'none',
                        backgroundColor: theme.palette.primary,
                        color: (theme.palette.onPrimary ?? '#FFFFFF'),
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      {lang === 'vi' ? '✓ Ghi nhận Check-in' : '✓ Save Check-In'}
                    </button>
                  </div>
                  {checkInDefaultsPending && (
                    <div
                      role="alert"
                      data-testid="checkin-defaults-confirm"
                      style={{
                        marginTop: '12px',
                        padding: '12px 14px',
                        borderRadius: '12px',
                        border: `1px solid ${theme.palette.border}`,
                        backgroundColor: theme.palette.surface,
                        fontSize: '0.88rem',
                        lineHeight: 1.5,
                      }}
                    >
                      {lang === 'vi'
                        ? 'Bạn chưa chỉnh mục nào. Các số ở trên là giá trị có sẵn, chưa phải câu trả lời của bạn. Hãy kéo thanh trượt cho đúng với hôm nay, hoặc ghi đúng như đang hiện.'
                        : 'You have not changed anything yet. The values above are placeholders, not your answers. Adjust them to match today, or record them as shown.'}
                      <div style={{ marginTop: '10px' }}>
                        <button
                          type="button"
                          onClick={handleSaveTodayCheckIn}
                          style={{
                            minHeight: '44px',
                            padding: '8px 14px',
                            borderRadius: '10px',
                            border: `1px solid ${theme.palette.primary}`,
                            backgroundColor: 'transparent',
                            color: theme.palette.primary,
                            fontWeight: 700,
                            cursor: 'pointer',
                          }}
                        >
                          {lang === 'vi' ? 'Đúng như đang hiện, ghi lại' : 'These are right, record them'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div style={{ marginBottom: '14px', fontSize: '0.85rem', color: theme.palette.textSecondary }}>
                  {todayCheckInCompleted
                    ? (lang === 'vi' ? '✓ Đã ghi nhận check-in hôm nay.' : '✓ Today check-in recorded.')
                    : (lang === 'vi' ? 'Bạn đã bỏ qua check-in hôm nay.' : 'Check-in skipped for today.')}{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setTodayCheckInSkipped(false);
                      setTodayCheckInCompleted(false);
                    }}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: theme.palette.primary,
                      fontWeight: 700,
                      cursor: 'pointer',
                      textDecoration: 'underline',
                    }}
                  >
                    {lang === 'vi' ? 'Mở lại check-in' : 'Re-open check-in'}
                  </button>
                  {todayCheckInCompleted && checkInNotPersisted && (
                    <div
                      role="alert"
                      data-testid="checkin-not-persisted"
                      style={{
                        marginTop: '10px',
                        padding: '10px 12px',
                        borderRadius: '10px',
                        border: '1px solid #E3B8A8',
                        backgroundColor: '#FBEFEA',
                        color: '#7A2E1D',
                        fontWeight: 600,
                        lineHeight: 1.5,
                      }}
                    >
                      {lang === 'vi'
                        ? 'Chưa lưu được check-in vào máy này (bộ nhớ trình duyệt đang bị chặn hoặc đã đầy). Check-in sẽ mất khi bạn đóng hoặc tải lại trang. Hãy thử tắt chế độ ẩn danh hoặc giải phóng bộ nhớ, rồi mở lại check-in và ghi lần nữa.'
                        : 'This check-in could not be saved on this device (browser storage is blocked or full). It will be lost when you close or reload the page. Try leaving private mode or freeing up storage, then re-open the check-in and save again.'}
                    </div>
                  )}
                  {todayCheckInCompleted && bipolarCheckInAlert}
                </div>
              )}

              {/* 2. One Eligible Suggestion Card ("Gợi ý dành cho bạn") */}
              <div
                style={{
                  padding: '16px',
                  borderRadius: '14px',
                  backgroundColor: activeContainerBg,
                  border: `1px solid ${theme.palette.border}`,
                  marginBottom: '16px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '12px',
                }}
              >
                <div>
                  <div style={{ fontSize: '0.76rem', fontWeight: 800, color: theme.palette.primary, textTransform: 'uppercase' }}>
                    {lang === 'vi' ? 'GỢI Ý DÀNH CHO BẠN' : 'SUGGESTED FOR YOU'}
                  </div>
                  <div style={{ fontWeight: 700, fontSize: '1.02rem', color: theme.palette.textPrimary, marginTop: '2px' }}>
                    {distressIntensity >= 7
                      ? (lang === 'vi' ? 'Thở Điều Hòa Mũi – Miệng 4-6 & Hạ Nhiệt Sinh Lý • 3 phút' : '4-6 Nose-Mouth Paced Breathing & Cooling • 3 min')
                      : isNeutralProfile
                        ? (lang === 'vi' ? 'Trả lời vài câu ngắn để app gợi ý đúng bài cho bạn • 2 phút' : 'Answer a few short questions so we can suggest the right exercise • 2 min')
                      : accountSession.user.disorderFocus === 'bipolar'
                        ? (lang === 'vi' ? 'Giữ giờ ngủ & giờ thức đều đặn • 4 phút' : 'Sleep & Daily Rhythm Anchor (IPSRT) • 4 min')
                        : accountSession.user.disorderFocus === 'anxiety'
                          ? (lang === 'vi' ? 'Hộp Lo Âu: Cất Nỗi Lo, Hẹn Giờ Xử Lý • 5 phút' : 'Worry Box: Park the Worry for Later • 5 min')
                          : accountSession.user.disorderFocus === 'depression'
                            ? (lang === 'vi' ? 'Tiếp tục lộ trình từng bước nhỏ' : 'Continue Your Small-Steps Pathway (TC)')
                            : (lang === 'vi' ? 'Nhật Ký Gỡ Rối Một Suy Nghĩ Tự Động • 5 phút' : 'Quick Automatic Thought Record • 5 min')}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (distressIntensity >= 7) {
                      setSosOpen(true);
                    } else if (isNeutralProfile) {
                      setV2PrimaryTab('progress');
                      setActiveTab('clinical-master-plan');
                    } else if (accountSession.user.disorderFocus === 'bipolar') {
                      setV2PrimaryTab('plan');
                      setActiveTab('bipolar-ipsrt-hub');
                      setTab3SubView('ipsrt-rhythm');
                    } else if (accountSession.user.disorderFocus === 'anxiety') {
                      setV2PrimaryTab('practice');
                      setPracticeViewMode('pathway');
                      setActiveTab('anxiety-hub');
                      setTab2SubView('worry-box');
                    } else if (accountSession.user.disorderFocus) {
                      setV2PrimaryTab('practice');
                      setPracticeViewMode('pathway');
                      setActiveTab('tools-36-team-cbt');
                      setActiveToolkitSubTab('pathway-4-step');
                    } else {
                      setV2PrimaryTab('practice');
                      setActiveTab('session-player');
                    }
                  }}
                  style={{
                    minHeight: '48px',
                    padding: '10px 18px',
                    borderRadius: '12px',
                    border: 'none',
                    backgroundColor: V2_LIGHT_DESIGN_TOKENS.primary,
                    color: '#FFFFFF',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {lang === 'vi' ? 'Bắt đầu →' : 'Start →'}
                </button>
              </div>

              {/* 3. "Bạn cần gì lúc này?" — 4 Need Quick Chips ([Bình tâm] [Ngủ] [Suy nghĩ] [Cảm xúc]) */}
              <div style={{ marginBottom: '16px' }}>
                <div style={{ fontWeight: 700, fontSize: '0.94rem', marginBottom: '8px', color: theme.palette.textPrimary }}>
                  {lang === 'vi' ? 'Bạn cần gì lúc này?' : 'What do you need right now?'}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '8px' }}>
                  {V2_TODAY_NEED_CHIPS.map((chip) => (
                    <button
                      key={chip.id}
                      type="button"
                      onClick={() => {
                        if (chip.id === 'thoughts') {
                          setTodaySubMode('ai');
                          setTab6SubView('ai-chat');
                          setActiveTab('ai-companion-biometrics');
                          return;
                        }
                        setV2PrimaryTab('practice');
                        setPracticeViewMode('pathway');
                        if (chip.id === 'calm') {
                          setActiveTab('anxiety-hub');
                        } else if (chip.id === 'sleep') {
                          setPracticeViewMode('meditation');
                          setActiveTab('tools-36-team-cbt');
                        } else {
                          setActiveTab('tools-36-team-cbt');
                        }
                      }}
                      style={{
                        minHeight: '48px',
                        padding: '10px 14px',
                        borderRadius: '12px',
                        border: `1px solid ${theme.palette.border}`,
                        backgroundColor: theme.palette.background,
                        color: theme.palette.textPrimary,
                        fontWeight: 600,
                        fontSize: '0.9rem',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                      }}
                    >
                      <IconLabel text={chip.icon} size={19} />
                      <span>{lang === 'vi' ? chip.labelVi : chip.labelEn}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* 4. Talk it through: reflection journal or AI companion */}
              <div
                style={{
                  padding: '14px 16px',
                  borderRadius: '12px',
                  border: `1px dashed ${theme.palette.border}`,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '10px',
                }}
              >
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.94rem', color: theme.palette.textPrimary }}>
                    {lang === 'vi' ? 'Bạn muốn kể điều gì?' : 'Want to talk something through?'}
                  </div>
                  <div style={{ fontSize: '0.84rem', color: theme.palette.textSecondary, marginTop: '2px' }}>
                    {lang === 'vi'
                      ? 'Viết ra điều bạn đang nghĩ. Haven lắng nghe, và gợi ý bước tiếp theo nếu bạn muốn.'
                      : 'Write what is on your mind. Haven listens, and suggests a next step if you want one.'}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {(
                    [
                      ['ai', lang === 'vi' ? '💬 Mở Trò chuyện' : '💬 Open chat'],
                    ] as const
                  ).map(([modeId, label]) => (
                    <button
                      key={modeId}
                      type="button"
                      onClick={() => {
                        setTodaySubMode(modeId);
                        setTab6SubView('ai-chat');
                        setActiveTab('ai-companion-biometrics');
                      }}
                      style={{
                        minHeight: '44px',
                        padding: '8px 14px',
                        borderRadius: '11px',
                        border: `1px solid ${theme.palette.border}`,
                        backgroundColor: theme.palette.background,
                        color: theme.palette.textPrimary,
                        fontWeight: 600,
                        fontSize: '0.84rem',
                        cursor: 'pointer',
                      }}
                    >
                      <IconLabel text={label} />
                    </button>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* Contextual Pill Bar for THỰC HÀNH (Prevents stacking Practice Library + 4-Step Pathway!) */}
          {v2PrimaryTab === 'practice' && (
            <div
              className="no-print"
              style={{
                maxWidth: `${V2_LIGHT_DESIGN_TOKENS.mainMaxWidthPx}px`,
                margin: '0 auto 12px',
                padding: '0 16px',
                display: 'flex',
                gap: '8px',
                flexWrap: 'wrap',
              }}
            >
              <button
                type="button"
                aria-pressed={practiceViewMode === 'pathway'}
                onClick={() => {
                  setPracticeViewMode('pathway');
                  setActiveTab('tools-36-team-cbt');
                  setActiveToolkitSubTab('pathway-4-step');
                }}
                style={{
                  minHeight: '48px',
                  padding: '8px 14px',
                  borderRadius: '11px',
                  border: practiceViewMode === 'pathway' ? `2px solid ${theme.palette.primary}` : `1px solid ${theme.palette.border}`,
                  backgroundColor: practiceViewMode === 'pathway' ? activeContainerBg : theme.palette.surface,
                  color: theme.palette.textPrimary,
                  fontWeight: practiceViewMode === 'pathway' ? 700 : 600,
                  fontSize: '0.84rem',
                  cursor: 'pointer',
                }}
              >
                <IconLabel text={lang === 'vi' ? '🪜 Lộ trình của bạn' : '🪜 Your Pathway'} />
              </button>
              <button
                type="button"
                aria-pressed={practiceViewMode === 'meditation'}
                onClick={() => setPracticeViewMode('meditation')}
                style={{
                  minHeight: '48px',
                  padding: '8px 14px',
                  borderRadius: '11px',
                  border: practiceViewMode === 'meditation' ? `2px solid ${theme.palette.primary}` : `1px solid ${theme.palette.border}`,
                  backgroundColor: practiceViewMode === 'meditation' ? activeContainerBg : theme.palette.surface,
                  color: theme.palette.textPrimary,
                  fontWeight: practiceViewMode === 'meditation' ? 700 : 600,
                  fontSize: '0.84rem',
                  cursor: 'pointer',
                }}
              >
                {lang === 'vi' ? '🧘 Thiền (Chánh niệm · Buông thư · Buổi sáng)' : '🧘 Guided Meditations (YouTube & Offline)'}
              </button>
              <button
                type="button"
                aria-pressed={practiceViewMode === 'library'}
                onClick={() => setPracticeViewMode('library')}
                style={{
                  minHeight: '48px',
                  padding: '8px 14px',
                  borderRadius: '11px',
                  border: practiceViewMode === 'library' ? `2px solid ${theme.palette.primary}` : `1px solid ${theme.palette.border}`,
                  backgroundColor: practiceViewMode === 'library' ? activeContainerBg : theme.palette.surface,
                  color: theme.palette.textPrimary,
                  fontWeight: practiceViewMode === 'library' ? 700 : 600,
                  fontSize: '0.84rem',
                  cursor: 'pointer',
                }}
              >
                <IconLabel text={lang === 'vi' ? '🧰 Thư viện' : '🧰 Library'} />
              </button>
            </div>
          )}

          {/* GUIDED MEDITATION HUB (YouTube 60p Sleep, 7p Morning, 20p Mindfulness + Offline Studio Audio) */}
          {v2PrimaryTab === 'practice' && practiceViewMode === 'meditation' && (
            <div
              className="no-print"
              style={{
                maxWidth: `${V2_LIGHT_DESIGN_TOKENS.mainMaxWidthPx}px`,
                margin: '0 auto 20px',
                padding: '0 16px',
              }}
            >
              <SleepMeditationPlayer lang={lang} isLowStimulusMania={theme.mode === 'low-stimulus-mania' || theme.show48hImpulseVaultBanner} />
            </div>
          )}

          {/* V2 UNIFIED PRACTICE LIBRARY & SESSION PLAYER (Only shown when Practice Library pill is active) */}
          {v2PrimaryTab === 'practice' && practiceViewMode === 'library' && (
            <section
              aria-label={lang === 'vi' ? 'Thư viện thực hành thống nhất V2' : 'V2 Unified Practice Library'}
              className="no-print"
              style={{
                maxWidth: `${V2_LIGHT_DESIGN_TOKENS.mainMaxWidthPx}px`,
                margin: '0 auto 16px',
                padding: '20px 24px',
                borderRadius: '16px',
                backgroundColor: theme.palette.surface,
                border: `1px solid ${theme.palette.border}`,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '12px' }}>
                <div>
                  <h2 style={{ margin: 0, fontSize: '1.18rem', color: theme.palette.textPrimary }}>
                    {lang === 'vi'
                      ? '🌿 Gợi ý Bài tập Thực hành'
                      : '🌿 Guided Practice Suggestions'}
                  </h2>
                  <p style={{ margin: '4px 0 0', fontSize: '0.86rem', color: theme.palette.textSecondary }}>
                    {lang === 'vi'
                      ? 'Chọn nhanh một bài tập ngắn vừa sức với nhu cầu hiện tại của bạn.'
                      : 'Pick one short, manageable exercise matching your current need.'}
                  </p>
                </div>
              </div>

              {/* One search box and one row of need filters */}
              <input
                type="search"
                aria-label={lang === 'vi' ? 'Tìm kiếm bài tập thực hành theo từ khóa' : 'Search practice exercises'}
                value={unifiedSearchQuery}
                onChange={(e) => setUnifiedSearchQuery(e.target.value)}
                placeholder={lang === 'vi' ? 'Tìm bài tập, thở, thiền...' : 'Search practice, breathing, audio...'}
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  marginBottom: '10px',
                  minHeight: '48px',
                  padding: '8px 12px',
                  borderRadius: '10px',
                  border: `1px solid ${theme.palette.border}`,
                  backgroundColor: theme.palette.background,
                  color: theme.palette.textPrimary,
                }}
              />
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '14px' }}>
                {(
                  [
                    [undefined, lang === 'vi' ? '✨ Gợi ý' : '✨ Suggested'],
                    ['calm', lang === 'vi' ? '🍃 Bình tâm' : '🍃 Calm'],
                    ['sleep', lang === 'vi' ? '🌙 Giấc ngủ' : '🌙 Sleep'],
                    ['thoughts', lang === 'vi' ? '💭 Suy nghĩ' : '💭 Thoughts'],
                    ['emotions', lang === 'vi' ? '💛 Cảm xúc' : '💛 Emotions'],
                    ['relationships', lang === 'vi' ? '🤝 Quan hệ' : '🤝 Relationships'],
                  ] as const
                ).map(([needKey, label]) => {
                  const selected = unifiedNeedFilter === needKey;
                  return (
                    <button
                      key={needKey ?? 'all'}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setUnifiedNeedFilter(needKey)}
                      style={{
                        minHeight: '48px',
                        padding: '8px 12px',
                        borderRadius: '10px',
                        border: selected ? `2px solid ${theme.palette.primary}` : `1px solid ${theme.palette.border}`,
                        backgroundColor: selected ? activeContainerBg : theme.palette.background,
                        color: theme.palette.textPrimary,
                        fontWeight: selected ? 700 : 500,
                        fontSize: '0.84rem',
                        cursor: 'pointer',
                      }}
                    >
                      <IconLabel text={label} />
                    </button>
                  );
                })}
              </div>

              {/* Active Session Player Drawer (Preview -> Eligibility -> Start -> Step -> Pause/Resume/Stop -> Complete) */}
              {activeUnifiedSession && activeUnifiedItem && (
                <div
                  style={{
                    padding: '16px',
                    borderRadius: '14px',
                    backgroundColor: activeContainerBg,
                    border: `2px solid ${theme.palette.primary}`,
                    marginBottom: '16px',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                    <div>
                      <span style={{ fontSize: '0.76rem', fontWeight: 800, color: theme.mode === 'low-stimulus-mania' ? theme.palette.primary : V2_LIGHT_DESIGN_TOKENS.primary }}>
                        {lang === 'vi'
                          ? `Đang mở bài tập • ${activeUnifiedSession.status === 'in_progress' ? 'Đang thực hành' : activeUnifiedSession.status === 'paused' ? 'Tạm dừng' : activeUnifiedSession.status === 'completed' ? 'Đã hoàn thành' : 'Xem trước'}`
                          : `Practice Session • ${activeUnifiedSession.status}`}
                      </span>
                      <h3 style={{ margin: '4px 0', fontSize: '1.05rem', color: V2_LIGHT_DESIGN_TOKENS.text }}>
                        {stripCatalogNumberPrefix(lang === 'vi' ? activeUnifiedSession.itemTitleSnapshot : activeUnifiedItem.titleEn)}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveUnifiedSession(null);
                        setActiveUnifiedItem(null);
                        setUnifiedSessionMessage('');
                      }}
                      style={{
                        minHeight: '38px',
                        padding: '6px 12px',
                        borderRadius: '8px',
                        border: `1px solid ${theme.palette.border}`,
                        backgroundColor: theme.palette.surface,
                        cursor: 'pointer',
                        fontWeight: 600,
                      }}
                    >
                      {lang === 'vi' ? 'Đóng khung' : 'Close Player'}
                    </button>
                  </div>

                  {unifiedSessionMessage && (
                    <div style={{ margin: '8px 0', padding: '8px 12px', borderRadius: '8px', backgroundColor: theme.palette.surface, border: `1px solid ${theme.palette.border}`, fontSize: '0.86rem', fontWeight: 600 }}>
                      {unifiedSessionMessage}
                    </div>
                  )}

                  {activeUnifiedSession.status === 'previewing' && (
                    <div style={{ marginTop: '10px' }}>
                      <p style={{ margin: '0 0 8px', fontSize: '0.88rem' }}>
                        <strong>{lang === 'vi' ? 'Mục tiêu:' : 'Goals:'}</strong> {(lang === 'vi' ? activeUnifiedItem.goals : activeUnifiedItem.goalsEn ?? activeUnifiedItem.goals).join(' • ')}
                      </p>
                      <p style={{ margin: '0 0 12px', fontSize: '0.84rem', color: theme.palette.textSecondary }}>
                        <strong>{lang === 'vi' ? 'Lưu ý an toàn:' : 'Precautions:'}</strong> {(lang === 'vi' ? activeUnifiedItem.precautions : activeUnifiedItem.precautionsEn ?? activeUnifiedItem.precautions).join(' • ')}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          const started = startPracticeSession(activeUnifiedSession, activeUnifiedItem);
                          if (!started.valid || !started.data) {
                            setUnifiedSessionMessage(started.errors.join(' '));
                          } else {
                            setActiveUnifiedSession(started.data);
                            setUnifiedSessionMessage(
                              lang === 'vi'
                                ? 'Phiên thực hành đã bắt đầu. Bạn có thể tạm dừng hoặc dừng bất cứ lúc nào.'
                                : 'Session started. You can pause or stop anytime.',
                            );
                          }
                        }}
                        style={{
                          minHeight: '44px',
                          padding: '8px 16px',
                          borderRadius: '10px',
                          border: 'none',
                          backgroundColor: V2_LIGHT_DESIGN_TOKENS.primary,
                          color: '#FFFFFF',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        {lang === 'vi' ? '▶ Bắt đầu thực hành' : '▶ Start Practice Session'}
                      </button>
                    </div>
                  )}

                  {(activeUnifiedSession.status === 'in_progress' || activeUnifiedSession.status === 'paused') && (
                    <div style={{ marginTop: '12px' }}>
                      {(() => {
                        const currentStep =
                          activeUnifiedSession.stepsSnapshot[activeUnifiedSession.currentStepIndex] ??
                          activeUnifiedSession.stepsSnapshot[0];
                        return currentStep ? (
                          <div style={{ padding: '12px', borderRadius: '10px', backgroundColor: theme.palette.surface, border: `1px solid ${theme.palette.border}`, marginBottom: '12px' }}>
                            <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>
                              {lang === 'vi' ? currentStep.titleVi : currentStep.titleEn}
                            </div>
                            <p style={{ margin: '6px 0 0', fontSize: '0.88rem', color: theme.palette.textSecondary }}>
                              {lang === 'vi' ? currentStep.instructionVi : currentStep.instructionEn}
                            </p>
                          </div>
                        ) : null;
                      })()}

                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        {activeUnifiedSession.status === 'in_progress' && (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                const stepRes = checkpointPracticeSessionStep(activeUnifiedSession, {
                                  stepId: activeUnifiedSession.currentStepId,
                                  outcome: 'completed',
                                });
                                if (stepRes.valid && stepRes.data) {
                                  setActiveUnifiedSession(stepRes.data);
                                  setUnifiedSessionMessage(
                                    lang === 'vi'
                                      ? `✓ Đã lưu checkpoint bước (${stepRes.data.checkpoints.length}/${stepRes.data.stepsSnapshot.length}).`
                                      : `✓ Step checkpoint saved (${stepRes.data.checkpoints.length}/${stepRes.data.stepsSnapshot.length}).`,
                                  );
                                } else {
                                  setUnifiedSessionMessage(stepRes.errors.join(' '));
                                }
                              }}
                              style={{
                                minHeight: '44px',
                                padding: '8px 14px',
                                borderRadius: '10px',
                                border: 'none',
                                backgroundColor: V2_LIGHT_DESIGN_TOKENS.primary,
                                color: '#FFFFFF',
                                fontWeight: 700,
                                cursor: 'pointer',
                              }}
                            >
                              {lang === 'vi' ? '✓ Hoàn thành bước hiện tại' : '✓ Complete Current Step'}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                const paused = transitionPracticeSessionLifecycle(activeUnifiedSession, 'pause');
                                if (paused.valid && paused.data) {
                                  setActiveUnifiedSession(paused.data);
                                  setUnifiedSessionMessage(lang === 'vi' ? '⏸ Đã tạm dừng phiên.' : '⏸ Session paused.');
                                }
                              }}
                              style={{
                                minHeight: '44px',
                                padding: '8px 14px',
                                borderRadius: '10px',
                                border: `1px solid ${theme.palette.border}`,
                                backgroundColor: theme.palette.surface,
                                color: theme.palette.textPrimary,
                                fontWeight: 600,
                                cursor: 'pointer',
                              }}
                            >
                              {lang === 'vi' ? '⏸ Tạm dừng' : '⏸ Pause'}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                const completed = transitionPracticeSessionLifecycle(activeUnifiedSession, 'complete');
                                if (completed.valid && completed.data) {
                                  setActiveUnifiedSession(completed.data);
                                  setUnifiedSessionMessage(
                                    lang === 'vi'
                                      ? '🎉 Đã hoàn thành phiên thực hành! (Không tự động nâng cấp mức điều trị).'
                                      : '🎉 Practice session completed!',
                                  );
                                } else {
                                  setUnifiedSessionMessage(completed.errors.join(' '));
                                }
                              }}
                              style={{
                                minHeight: '44px',
                                padding: '8px 14px',
                                borderRadius: '10px',
                                border: `1px solid ${V2_LIGHT_DESIGN_TOKENS.primary}`,
                                backgroundColor: '#FFFFFF',
                                color: V2_LIGHT_DESIGN_TOKENS.primary,
                                fontWeight: 700,
                                cursor: 'pointer',
                              }}
                            >
                              {lang === 'vi' ? '🏁 Kết thúc & Lưu hoàn thành' : '🏁 Finish Session'}
                            </button>
                          </>
                        )}

                        {activeUnifiedSession.status === 'paused' && (
                          <button
                            type="button"
                            onClick={() => {
                              const resumed = transitionPracticeSessionLifecycle(activeUnifiedSession, 'resume');
                              if (resumed.valid && resumed.data) {
                                setActiveUnifiedSession(resumed.data);
                                setUnifiedSessionMessage(lang === 'vi' ? '▶ Đã tiếp tục phiên.' : '▶ Session resumed.');
                              }
                            }}
                            style={{
                              minHeight: '44px',
                              padding: '8px 14px',
                              borderRadius: '10px',
                              border: 'none',
                              backgroundColor: V2_LIGHT_DESIGN_TOKENS.primary,
                              color: '#FFFFFF',
                              fontWeight: 700,
                              cursor: 'pointer',
                            }}
                          >
                            {lang === 'vi' ? '▶ Tiếp tục thực hành' : '▶ Resume'}
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => {
                            const stopped = transitionPracticeSessionLifecycle(activeUnifiedSession, 'stop');
                            if (stopped.valid && stopped.data) {
                              setActiveUnifiedSession(stopped.data);
                              setUnifiedSessionMessage(
                                lang === 'vi'
                                  ? '⏹ Đã dừng phiên thực hành theo ý muốn của bạn.'
                                  : '⏹ Session stopped at your request.',
                              );
                            }
                          }}
                          style={{
                            minHeight: '44px',
                            padding: '8px 14px',
                            borderRadius: '10px',
                            border: `1px solid ${V2_LIGHT_DESIGN_TOKENS.emergency}`,
                            backgroundColor: '#FFFFFF',
                            color: V2_LIGHT_DESIGN_TOKENS.emergency,
                            fontWeight: 600,
                            cursor: 'pointer',
                          }}
                        >
                          {lang === 'vi' ? '⏹ Dừng phiên' : '⏹ Stop'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {(unifiedNeedFilter === 'sleep' ||
                (unifiedNeedFilter === 'calm' && accountSession.user.disorderFocus === 'anxiety' && !isNeutralProfile)) && (
                <button
                  type="button"
                  onClick={() => {
                    setPracticeViewMode('pathway');
                    if (unifiedNeedFilter === 'sleep') {
                      setActiveTab('bipolar-ipsrt-hub');
                      setTab3SubView('sleep-meditation');
                    } else {
                      setActiveTab('anxiety-hub');
                    }
                  }}
                  style={{
                    width: '100%',
                    minHeight: '52px',
                    textAlign: 'left',
                    padding: '12px 14px',
                    marginBottom: '12px',
                    borderRadius: '14px',
                    border: `1px solid ${theme.palette.primary}`,
                    backgroundColor: activeContainerBg,
                    color: theme.palette.textPrimary,
                    fontWeight: 700,
                    fontSize: '0.92rem',
                    cursor: 'pointer',
                  }}
                >
                  {unifiedNeedFilter === 'sleep'
                    ? (lang === 'vi' ? '🌙 Thiền buông thư giấc ngủ →' : '🌙 Sleep body-scan meditation →')
                    : (lang === 'vi' ? '🌊 Hộp Lo âu & Thang Tiếp xúc →' : '🌊 Worry Box & Exposure →')}
                </button>
              )}

              {/* Catalog Results List (Showing top 6 matching items for low cognitive load) */}
              {(() => {
                const catalogResult = queryUnifiedPracticeLibrary({
                  need: unifiedNeedFilter,
                  conditionCode: unifiedConditionFilter,
                  searchQuery: unifiedSearchQuery,
                  includeDraftReferencePreview: showDraftReferenceItems,
                });
                const previewItems = catalogResult.items.slice(0, 6);
                return (
                  <div>
                    <div style={{ fontSize: '0.82rem', color: theme.palette.textSecondary, marginBottom: '10px' }}>
                      {lang === 'vi'
                        ? `Gợi ý ${previewItems.length} bài tập phù hợp (trong ${catalogResult.totalEligibleSelfGuidedCount} bài sẵn có):`
                        : `Showing ${previewItems.length} suggested practices (${catalogResult.totalEligibleSelfGuidedCount} available):`}
                    </div>
                    {previewItems.length === 0 ? (
                      <div
                        style={{
                          padding: '18px',
                          borderRadius: '14px',
                          backgroundColor: theme.palette.background,
                          border: `1px solid ${theme.palette.border}`,
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          flexWrap: 'wrap',
                          gap: '12px',
                        }}
                      >
                        <div style={{ fontSize: '0.9rem', color: theme.palette.textSecondary }}>
                          {lang === 'vi'
                            ? 'Chưa có bài tập nào khớp từ khóa hoặc bộ lọc hiện tại.'
                            : 'No exercises match your current search or filter.'}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setUnifiedSearchQuery('');
                            setUnifiedNeedFilter(undefined);
                            setUnifiedConditionFilter(undefined);
                          }}
                          style={{
                            minHeight: '48px',
                            padding: '8px 16px',
                            borderRadius: '10px',
                            border: `1px solid ${theme.palette.primary}`,
                            backgroundColor: theme.palette.surface,
                            color: theme.palette.primary,
                            fontWeight: 700,
                            cursor: 'pointer',
                          }}
                        >
                          {lang === 'vi' ? 'Xóa bộ lọc' : 'Reset Filters'}
                        </button>
                      </div>
                    ) : (
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '10px' }}>
                        {previewItems.map((item) => {
                          const eligibility = evaluateUnifiedItemSelfGuidedEligibility(item);
                          const kindLabelVi =
                            item.kind === 'audio' ? 'Thiền âm thanh' : item.kind === 'education' ? 'Kiến thức' : 'Bài tập';
                          return (
                            <div
                              key={item.id}
                              style={{
                                padding: '14px',
                                borderRadius: '12px',
                                backgroundColor: theme.palette.background,
                                border: `1px solid ${theme.palette.border}`,
                                display: 'flex',
                                flexDirection: 'column',
                                justifyContent: 'space-between',
                                gap: '10px',
                              }}
                            >
                              <div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px', flexWrap: 'wrap', fontSize: '0.75rem', fontWeight: 700, color: theme.mode === 'low-stimulus-mania' ? theme.palette.primary : V2_LIGHT_DESIGN_TOKENS.primary }}>
                                  <span>{lang === 'vi' ? `${kindLabelVi} • ${item.durationMinutes} phút` : `${item.kind === 'audio' ? 'Audio meditation' : item.kind === 'education' ? 'Learn' : 'Exercise'} • ${item.durationMinutes} min`}</span>
                                </div>
                                <div style={{ fontWeight: 700, fontSize: '0.94rem', marginTop: '6px', color: theme.palette.textPrimary }}>
                                  {stripCatalogNumberPrefix(lang === 'vi' ? item.title : item.titleEn)}
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveUnifiedItem(item);
                                  setActiveUnifiedSession(createPracticeSessionPreview(item));
                                  setUnifiedSessionMessage(lang === 'vi' ? eligibility.messageVi : eligibility.messageEn);
                                }}
                                style={{
                                  minHeight: '48px',
                                  padding: '8px 12px',
                                  borderRadius: '10px',
                                  border: eligibility.canStartSelfGuided ? 'none' : `1px solid ${theme.palette.border}`,
                                  backgroundColor: eligibility.canStartSelfGuided ? V2_LIGHT_DESIGN_TOKENS.primary : theme.palette.surface,
                                  color: eligibility.canStartSelfGuided ? '#FFFFFF' : theme.palette.textSecondary,
                                  fontWeight: 700,
                                  fontSize: '0.84rem',
                                  cursor: 'pointer',
                                }}
                              >
                                {eligibility.canStartSelfGuided
                                  ? (lang === 'vi' ? 'Xem trước & Thực hành →' : 'Preview & Start →')
                                  : (lang === 'vi' ? 'Xem bản nháp tham khảo (Khóa tự tập)' : 'View Draft Reference (Locked)')}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })()}
              <details style={{ marginTop: '14px' }}>
                <summary
                  style={{
                    minHeight: '44px',
                    display: 'flex',
                    alignItems: 'center',
                    cursor: 'pointer',
                    fontWeight: 600,
                    fontSize: '0.9rem',
                    color: theme.palette.primary,
                  }}
                >
                  {lang === 'vi' ? 'Xem thêm các bộ bài tập' : 'More exercise collections'}
                </summary>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '10px' }}>
                    {(
                      [
                        ['sleep-meditation', lang === 'vi' ? '🌙 Thiền buông thư giấc ngủ' : '🌙 Sleep body-scan meditation'],
                        ['mp-sheet', lang === 'vi' ? '☀️ Bài tập theo ngày' : '☀️ Daily exercises'],
                        ['practice-7', lang === 'vi' ? '🧭 7 bài tập cốt lõi' : '🧭 7 core exercises'],
                        ['catalog-36', lang === 'vi' ? '🧰 Kho kỹ năng mở rộng' : '🧰 Quick skill library'],
                        ...(accountSession.user.disorderFocus === 'anxiety'
                          ? ([['anxiety-hub', lang === 'vi' ? '🌊 Hộp Lo âu & Thang Tiếp xúc' : '🌊 Worry Box & Exposure']] as const)
                          : []),
                      ] as const
                    ).map(([target, label]) => (
                      <button
                        key={target}
                        type="button"
                        onClick={() => {
                          setPracticeViewMode('pathway');
                          if (target === 'anxiety-hub') {
                            setActiveTab('anxiety-hub');
                          } else if (target === 'mp-sheet' || target === 'practice-7' || target === 'catalog-36') {
                            setActiveTab('tools-36-team-cbt');
                            setActiveToolkitSubTab(target);
                          } else {
                            setActiveTab('bipolar-ipsrt-hub');
                            setTab3SubView('sleep-meditation');
                          }
                        }}
                        style={{
                          minHeight: '44px',
                          padding: '8px 14px',
                          borderRadius: '11px',
                          border: `1px solid ${theme.palette.border}`,
                          backgroundColor: theme.palette.background,
                          color: theme.palette.textPrimary,
                          fontWeight: 600,
                          fontSize: '0.84rem',
                          cursor: 'pointer',
                        }}
                      >
                        <IconLabel text={label} />
                      </button>
                    ))}
                  </div>
              </details>
            </section>
          )}

          {/* Contextual Pill Bar for TIẾN TRÌNH & HỒ SƠ (Replaces 2nd Global Nav Bar cleanly) */}
          {v2PrimaryTab === 'progress' && (
            <div
              className="no-print"
              style={{
                maxWidth: `${V2_LIGHT_DESIGN_TOKENS.mainMaxWidthPx}px`,
                margin: '0 auto 12px',
                padding: '0 16px',
                display: 'flex',
                gap: '8px',
                flexWrap: 'wrap',
              }}
            >
                <button
                  type="button"
                  aria-pressed={activeTab === 'bipolar-ipsrt-hub'}
                  onClick={() => {
                    setActiveTab('bipolar-ipsrt-hub');
                    setTab3SubView('mood-chart');
                  }}
                  style={{
                    minHeight: '48px',
                    padding: '8px 14px',
                    borderRadius: '11px',
                    border: activeTab === 'bipolar-ipsrt-hub' ? `2px solid ${theme.palette.primary}` : `1px solid ${theme.palette.border}`,
                    backgroundColor: activeTab === 'bipolar-ipsrt-hub' ? activeContainerBg : theme.palette.surface,
                    color: theme.palette.textPrimary,
                    fontWeight: activeTab === 'bipolar-ipsrt-hub' ? 700 : 600,
                    fontSize: '0.84rem',
                    cursor: 'pointer',
                  }}
                >
                  <IconLabel text={lang === 'vi' ? '📊 Biểu đồ Tâm trạng & Giấc ngủ' : '📊 Mood & Sleep Chart'} />
                </button>
              <button
                type="button"
                aria-pressed={activeTab === 'assessments-report'}
                onClick={() => setActiveTab('assessments-report')}
                style={{
                  minHeight: '48px',
                  padding: '8px 14px',
                  borderRadius: '11px',
                  border: activeTab === 'assessments-report' ? `2px solid ${theme.palette.primary}` : `1px solid ${theme.palette.border}`,
                  backgroundColor: activeTab === 'assessments-report' ? activeContainerBg : theme.palette.surface,
                  color: theme.palette.textPrimary,
                  fontWeight: activeTab === 'assessments-report' ? 700 : 600,
                  fontSize: '0.84rem',
                  cursor: 'pointer',
                }}
              >
                <IconLabel text={lang === 'vi' ? '📋 Tự kiểm tra & Báo cáo Bác sĩ' : '📋 Self-Checks & Doctor Report'} />
              </button>
              <button
                type="button"
                aria-pressed={activeTab === 'clinical-master-plan'}
                onClick={() => setActiveTab('clinical-master-plan')}
                style={{
                  minHeight: '48px',
                  padding: '8px 14px',
                  borderRadius: '11px',
                  border: activeTab === 'clinical-master-plan' ? `2px solid ${theme.palette.primary}` : `1px solid ${theme.palette.border}`,
                  backgroundColor: activeTab === 'clinical-master-plan' ? activeContainerBg : theme.palette.surface,
                  color: theme.palette.textPrimary,
                  fontWeight: activeTab === 'clinical-master-plan' ? 700 : 600,
                  fontSize: '0.84rem',
                  cursor: 'pointer',
                }}
              >
                <IconLabel text={lang === 'vi' ? '🤝 Người thân & Tóm tắt' : '🤝 Family & Summary'} />
              </button>
            </div>
          )}

          {/* Contextual Pill Bar for KẾ HOẠCH (bipolar: Safety Plan hub + Daily Rhythm & 48h Vault) */}
          {v2PrimaryTab === 'plan' && accountSession.user.disorderFocus === 'bipolar' && (
            <div
              className="no-print"
              style={{
                maxWidth: `${V2_LIGHT_DESIGN_TOKENS.mainMaxWidthPx}px`,
                margin: '0 auto 12px',
                padding: '0 16px',
                display: 'flex',
                gap: '8px',
                flexWrap: 'wrap',
              }}
            >
              {(
                [
                  ['safety', '🛡️', lang === 'vi' ? 'Kế hoạch An toàn' : 'Safety Plan'],
                  ['meds', '💊', lang === 'vi' ? 'Thuốc' : 'Medication'],
                  ['rhythm', '🕰️', lang === 'vi' ? 'Nhịp sinh hoạt' : 'Daily Rhythm'],
                  ['vault', '🔒', lang === 'vi' ? 'Chờ 48 giờ rồi quyết' : '48h Decision Wait'],
                ] as const
              ).map(([id, icon, label]) => {
                const active =
                  id === 'safety'
                    ? activeTab === 'clinical-master-plan' && planSection === 'safety-plan-directory'
                    : id === 'meds'
                      ? activeTab === 'clinical-master-plan' && planSection === 'meds-and-bipolar'
                      : id === 'rhythm'
                        ? activeTab === 'bipolar-ipsrt-hub' && activeBipolarHubSubView === 'ipsrt-rhythm'
                        : activeTab === 'bipolar-ipsrt-hub' && activeBipolarHubSubView === 'decision-vault';
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      if (id === 'safety' || id === 'meds') {
                        setPlanSection(id === 'safety' ? 'safety-plan-directory' : 'meds-and-bipolar');
                        setActiveTab('clinical-master-plan');
                      } else {
                        setTab3SubView(id === 'rhythm' ? 'ipsrt-rhythm' : 'decision-vault');
                        setActiveTab('bipolar-ipsrt-hub');
                      }
                    }}
                    style={{
                      minHeight: '48px',
                      padding: '8px 14px',
                      borderRadius: '11px',
                      border: active ? `2px solid ${theme.palette.primary}` : `1px solid ${theme.palette.border}`,
                      backgroundColor: active ? activeContainerBg : theme.palette.surface,
                      color: theme.palette.textPrimary,
                      fontWeight: active ? 700 : 600,
                      fontSize: '0.84rem',
                      cursor: 'pointer',
                    }}
                  >
                    <IconLabel icon={icon} text={label} />
                  </button>
                );
              })}
            </div>
          )}

          {/* TAB: CLINICAL PROTOCOL MASTER PLAN HUB (68 Protocols, 7 Models, 6-Step Safety Plan, Meds, FFT, WHO-5, Redaction) */}
          {activeTab === 'clinical-master-plan' && (
            <>
              <ClinicalMasterPlanHub
                key={v2PrimaryTab === 'progress' ? `progress-${isNeutralProfile ? 'guest' : 'user'}` : 'plan'}
                storageNamespace={accountSession.user.storageNamespace}
                sections={
                  v2PrimaryTab === 'progress'
                    ? isNeutralProfile
                      ? ['three-tier-journey', 'fft-caregiver', 'who5-and-redaction']
                      : ['fft-caregiver', 'who5-and-redaction', 'three-tier-journey']
                    : isBipolarFocus
                      ? [planSection]
                      : ['safety-plan-directory', 'meds-and-bipolar']
                }
                lang={lang}
                distressIntensity={distressIntensity}
                moodPolarity={moodPolarity}
                energyLevel={energyLevel}
                onOpenEmergencySos={() => setSosOpen(true)}
              />
            </>
          )}

          {/* TAB 1: DBT-FIRST, CBT-SECOND INTERACTIVE SESSION PLAYER (Shown only when user selects "Tâm sự & Gọi tên cảm xúc") */}
          {activeTab === 'session-player' && v2PrimaryTab === 'today' && todaySubMode === 'reflection' && (
            <div className="v2-tab-panel" style={{ maxWidth: '940px', margin: '0 auto', padding: '0 16px' }}>
              {/* VIEW 3: 7-State Full-Spectrum Affect Labeling & Socratic Gentle Prompt */}
              {(
                <section
                  style={{
                    padding: '20px',
                    borderRadius: '18px',
                    backgroundColor: theme.palette.surface,
                    border: `1px solid ${theme.palette.border}`,
                  }}
                >
                  <h3 style={{ marginTop: 0, marginBottom: '6px' }}>
                    {lang === 'vi'
                      ? 'Gọi Tên 7 Sắc Thái Cảm Xúc Tự Nhiên (Bình Ổn • Hưng Phấn • 5 Nhóm Cảm Xúc Khó Khăn)'
                      : '7 Full-Spectrum Natural Affect Cards (Calm • Elevated • 5 Difficult Emotions)'}
                  </h3>
                  <p style={{ margin: '0 0 14px 0', fontSize: '0.86rem', color: theme.palette.textSecondary, lineHeight: 1.5 }}>
                    {lang === 'vi'
                      ? 'Không phải lúc nào cảm xúc cũng tiêu cực — đặc biệt khi bạn đang điều trị thuốc ổn định, trạng thái Bình ổn hoặc Vui vẻ là rất tự nhiên. Hãy chạm vào sắc thái đúng nhất với bạn hôm nay:'
                      : 'Emotions are not always negative — especially when treatment is stable, feeling Calm or Energized is natural. Select what fits you today:'}
                  </p>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '10px', marginBottom: '16px' }}>
                    {FULL_SPECTRUM_AFFECT_CARDS.map((card) => {
                      const isSelected = selectedSpectrumAffect === card.key;
                      return (
                        <button
                          key={card.id}
                          type="button"
                          onClick={() => {
                            setSelectedSpectrumAffect(card.key);
                            if (card.key !== 'Calm' && card.key !== 'Elevated') {
                              setTrAffect(card.key);
                            }
                          }}
                          style={{
                            textAlign: 'left',
                            padding: '12px 14px',
                            borderRadius: '12px',
                            border: isSelected ? `2px solid ${theme.palette.primary}` : `1px solid ${theme.palette.border}`,
                            backgroundColor: isSelected ? activeContainerBg : theme.palette.surface,
                            color: theme.palette.textPrimary,
                            cursor: 'pointer',
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px' }}>
                            <strong>
                              {card.icon} {lang === 'vi' ? card.labelVi : card.labelEn}
                            </strong>
                            {card.key === 'Calm' && (
                              <span style={{ fontSize: '0.7rem', padding: '2px 6px', borderRadius: '6px', backgroundColor: '#E4EFF2', color: '#23533D', fontWeight: 700 }}>
                                {lang === 'vi' ? 'Mặc định' : 'Default'}
                              </span>
                            )}
                          </div>
                          <p style={{ margin: '6px 0 0 0', fontSize: '0.8rem', color: theme.palette.textSecondary, lineHeight: 1.45 }}>
                            {lang === 'vi' ? card.clinicalNoteVi : card.clinicalNoteEn}
                          </p>
                        </button>
                      );
                    })}
                  </div>

                  <div style={{ paddingTop: '12px', borderTop: `1px solid ${theme.palette.border}` }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <strong style={{ fontSize: '0.88rem' }}>
                        {lang === 'vi' ? 'Phong cách gợi mở Socratic:' : 'Socratic Reflection Tone:'}
                      </strong>
                      {(['off', 'gentle', 'moderate', 'firm'] as const).map((lvl) => (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => setPushbackLevel(lvl)}
                          style={{
                            padding: '4px 10px',
                            borderRadius: '8px',
                            backgroundColor: pushbackLevel === lvl ? theme.palette.primary : 'transparent',
                            color: pushbackLevel === lvl ? (theme.palette.onPrimary ?? '#FFFFFF') : theme.palette.textPrimary,
                            border: `1px solid ${theme.palette.border}`,
                            cursor: 'pointer',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                          }}
                        >
                          {lvl === 'off'
                            ? (lang === 'vi' ? 'Tắt' : 'Off')
                            : lvl === 'gentle'
                              ? (lang === 'vi' ? 'Dịu dàng' : 'Gentle')
                              : lvl === 'moderate'
                                ? (lang === 'vi' ? 'Tiêu chuẩn' : 'Moderate')
                                : (lang === 'vi' ? 'Sâu sắc' : 'Firm')}
                        </button>
                      ))}
                    </div>
                    <p style={{ margin: '8px 0 0 0', fontSize: '0.88rem', color: theme.palette.textSecondary }}>
                      {lang === 'vi' ? livePushbackPreview.promptVi : livePushbackPreview.promptEn}
                    </p>
                  </div>
                </section>
              )}

            </div>
          )}

          {/* TAB 2: ANXIETY GOLD-STANDARD HUB (Clean 1-Card-Per-View with Calm Waves Illustration) */}
          {activeTab === 'anxiety-hub' && !(v2PrimaryTab === 'practice' && practiceViewMode !== 'pathway') && (
            <div className="v2-tab-panel" style={{ maxWidth: '940px', margin: '0 auto', padding: '0 16px' }}>
              <SanctuaryHeroBanner
                scene="calm-waves"
                isDark={theme.mode === 'low-stimulus-mania'}
                title={lang === 'vi' ? 'Góc Bình Yên Làm Dịu Lo Âu' : 'Anxiety Relief & Calm Waves Sanctuary'}
                subtitle={
                  lang === 'vi'
                    ? 'Khi lo lắng dâng lên, bạn không cần giải quyết mọi thứ ngay lúc này. Hãy chọn một phương pháp nhẹ nhàng bên dưới.'
                    : 'When worry rises, you do not have to solve everything at once. Choose one gentle exercise below.'
                }
              />


              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '14px' }}>
                {(
                  [
                    ['worry-box', '📦', lang === 'vi' ? 'Chiếc hộp gác lại âu lo' : 'Worry Box'],
                    ['wave-90s', '🌊', lang === 'vi' ? 'Lướt sóng cảm xúc 90 giây' : '90s Wave Surfing'],
                    ['exposure', '🪜', lang === 'vi' ? 'Tập đối diện từng bước' : 'Gentle Exposure Steps'],
                    ['prediction', '🔍', lang === 'vi' ? 'Kiểm chứng điều lo sợ' : 'Prediction Check'],
                  ] as const
                ).map(([subId, icon, label]) => (
                  <button
                    key={subId}
                    type="button"
                    onClick={() => setTab2SubView(subId)}
                    style={{
                      padding: '8px 15px',
                      borderRadius: '12px',
                      border: tab2SubView === subId ? `2px solid ${theme.palette.primary}` : `1px solid ${theme.palette.border}`,
                      backgroundColor: tab2SubView === subId ? theme.palette.surface : 'transparent',
                      color: tab2SubView === subId ? theme.palette.primary : theme.palette.textSecondary,
                      fontWeight: 700,
                      fontSize: '0.89rem',
                      cursor: 'pointer',
                    }}
                  >
                    <IconLabel icon={icon} text={label} />
                  </button>
                ))}
              </div>

              <div>
                {/* Worry Box (Worry Postponement 15-min window) */}
                {tab2SubView === 'worry-box' && (
                  <section
                    style={{
                      padding: '20px',
                      borderRadius: '16px',
                      backgroundColor: theme.palette.surface,
                      border: `1px solid ${theme.palette.border}`,
                    }}
                  >
                    <h3 style={{ marginTop: 0, marginBottom: '6px' }}>
                      {lang === 'vi'
                        ? 'Chiếc Hộp Gác Lại Âu Lo'
                        : 'The Worry Postponement Box'}
                    </h3>
                    <p style={{ margin: '0 0 12px 0', fontSize: '0.9rem', color: theme.palette.textSecondary, lineHeight: 1.5 }}>
                      {lang === 'vi'
                        ? 'Khi một nỗi lo cứ xoay vòng trong đầu, hãy viết nó ra và cất vào chiếc hộp này để tâm trí được nghỉ ngơi ngay lúc này. Bạn chỉ cần dành 15 phút cuối chiều (ví dụ 17:30–17:45) để mở hộp xem lại nếu vẫn còn cần thiết.'
                        : 'When a worry keeps looping in your head, write it here to set it aside so your mind can rest now. You can revisit it during a dedicated 15-minute afternoon window if still needed.'}
                    </p>
                    <textarea
                      rows={3}
                      value={worryInput}
                      onChange={(e) => setWorryInput((e.target as HTMLTextAreaElement).value)}
                      className="sanctuary-input"
                      placeholder={
                        lang === 'vi'
                          ? 'Viết điều đang làm bạn lo lắng hoặc bất an vào đây để cất vào hộp...'
                          : 'Write down the worry you want to place into the box...'
                      }
                      style={{ width: '100%', boxSizing: 'border-box', marginBottom: '12px', fontSize: '0.95rem' }}
                    />
                    {worryInput.trim().length === 0 ? (
                      <div>
                        <span style={{ fontSize: '0.84rem', color: theme.palette.textSecondary, display: 'block', marginBottom: '8px' }}>
                          {lang === 'vi' ? '💡 Ví dụ những nỗi lo thường được cất vào hộp:' : '💡 Examples of worries to place in the box:'}
                        </span>
                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                          {(lang === 'vi'
                            ? [
                              'Nhỡ đâu sắp tới công việc thay đổi và mình không theo kịp thì sao?',
                              'Sợ buổi họp ngày mai mọi người sẽ đánh giá không tốt về mình.',
                            ]
                            : [
                              'What if things go wrong at work next month?',
                              'Worried that people might judge me in tomorrow’s meeting.',
                            ]
                          ).map((sample) => (
                            <button
                              key={sample}
                              type="button"
                              onClick={() => setWorryInput(sample)}
                              style={{
                                padding: '7px 13px',
                                borderRadius: '18px',
                                border: `1px solid ${theme.palette.border}`,
                                backgroundColor: theme.palette.background,
                                color: theme.palette.textPrimary,
                                fontSize: '0.85rem',
                                cursor: 'pointer',
                              }}
                            >
                              {sample}
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div style={{ padding: '14px 16px', borderRadius: '12px', backgroundColor: calmAlertBg, color: calmAlertText, fontSize: '0.92rem', lineHeight: 1.55 }}>
                        <div style={{ marginBottom: '6px' }}>
                          <strong>{lang === 'vi' ? '📦 Phân loại nỗi lo: ' : '📦 Category: '}</strong>
                          <span style={{ fontWeight: 700 }}>
                            {worryProcessed.updatedItem.category === 'hypothetical'
                              ? (lang === 'vi' ? 'Lo lắng giả định về tương lai ("Nhỡ đâu...")' : 'Hypothetical Future Worry')
                              : (lang === 'vi' ? 'Vấn đề thực tế có thể lên kế hoạch xử lý' : 'Actionable Current Matter')}
                          </span>
                        </div>
                        <p style={{ margin: '0 0 10px 0' }}>
                          {worryProcessed.updatedItem.category === 'hypothetical'
                            ? (lang === 'vi'
                              ? 'Đây là điều chưa xảy ra và không thể giải quyết ngay lúc này. Hãy nhẹ nhàng cho phép nỗi lo này nằm yên trong hộp đến 17:30 chiều và quay lại với việc bạn đang làm nhé.'
                              : 'This is a future what-if thought that cannot be solved right now. Let it rest in the box until your afternoon window and gently return to the present moment.')
                            : (lang === 'vi'
                              ? 'Đây là việc có thể giải quyết bằng một bước nhỏ cụ thể. Hãy tạm gác lại đến khung giờ chiều 17:30, khi đó bạn chỉ cần viết ra 1 hành động nhỏ 5 phút để bắt đầu.'
                              : 'This matter can be addressed with a small concrete step during your scheduled afternoon window.')}
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            const txt = worryInput.trim();
                            if (!txt) return;
                            setSavedWorryItems((prev) => [
                              {
                                id: `worry-${Date.now()}`,
                                text: txt,
                                category: worryProcessed.updatedItem.category ?? 'hypothetical',
                              },
                              ...prev,
                            ]);
                            setWorryInput('');
                          }}
                          style={{
                            padding: '7px 14px',
                            borderRadius: '10px',
                            border: 'none',
                            backgroundColor: theme.palette.primary,
                            color: (theme.palette.onPrimary ?? '#FFFFFF'),
                            fontWeight: 700,
                            fontSize: '0.84rem',
                            cursor: 'pointer',
                          }}
                        >
                          {lang === 'vi' ? '📦 Cất vào Hộp Lo âu' : '📦 Store in Worry Box'}
                        </button>
                      </div>
                    )}
                    {savedWorryItems.length > 0 && (
                      <div style={{ marginTop: '14px' }}>
                        <strong style={{ fontSize: '0.86rem', display: 'block', marginBottom: '6px' }}>
                          {lang === 'vi' ? `Danh sách đang cất trong Hộp (${savedWorryItems.length}):` : `Stored in Worry Box (${savedWorryItems.length}):`}
                        </strong>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                          {savedWorryItems.map((item) => (
                            <div
                              key={item.id}
                              style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                gap: '10px',
                                padding: '8px 12px',
                                borderRadius: '10px',
                                backgroundColor: theme.palette.background,
                                border: `1px solid ${theme.palette.border}`,
                                fontSize: '0.85rem',
                              }}
                            >
                              <span>{item.text}</span>
                              <button
                                type="button"
                                onClick={() => setSavedWorryItems((prev) => prev.filter((x) => x.id !== item.id))}
                                style={{
                                  padding: '4px 10px',
                                  borderRadius: '8px',
                                  border: `1px solid ${theme.palette.border}`,
                                  backgroundColor: 'transparent',
                                  color: theme.palette.textSecondary,
                                  fontSize: '0.78rem',
                                  cursor: 'pointer',
                                }}
                              >
                                {lang === 'vi' ? '✓ Đã xử lý' : '✓ Done'}
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </section>
                )}

                {/* Exposure Hierarchy Builder (ERP & Interoceptive Exposure) + Safety Behavior Detector */}
                {tab2SubView === 'exposure' && (
                  <section
                    style={{
                      padding: '16px',
                      borderRadius: '10px',
                      backgroundColor: theme.palette.surface,
                      border: `1px solid ${theme.palette.border}`,
                    }}
                  >
                    <h3 style={{ marginTop: 0 }}>
                      {lang === 'vi'
                        ? 'Thang Đối Diện Nỗi Sợ Từng Bước (Mức khó chịu 0–100)'
                        : 'Step-by-Step Exposure Ladder (Distress 0–100)'}
                    </h3>
                    <div
                      style={{
                        padding: '12px',
                        borderRadius: '12px',
                        backgroundColor: theme.palette.background,
                        border: `1px solid ${theme.palette.border}`,
                        marginBottom: '12px',
                        display: 'grid',
                        gap: '8px',
                      }}
                    >
                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        <select
                          value={erpDraftType}
                          onChange={(e) => setErpDraftType(e.target.value as 'in-vivo-erp' | 'interoceptive')}
                          className="sanctuary-input"
                          style={{ padding: '6px 10px' }}
                        >
                          <option value="in-vivo-erp">{lang === 'vi' ? 'Tiếp xúc thực tế (In-Vivo ERP)' : 'In-Vivo ERP'}</option>
                          <option value="interoceptive">{lang === 'vi' ? 'Cảm giác cơ thể (Cần sàng lọc y khoa)' : 'Interoceptive (Medical Screen)'}</option>
                        </select>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.84rem', fontWeight: 600 }}>
                          SUDS (0–100):
                          <input
                            type="number"
                            min={10}
                            max={100}
                            value={erpDraftSuds}
                            onChange={(e) => setErpDraftSuds(Number(e.target.value))}
                            className="sanctuary-input"
                            style={{ width: '68px', padding: '5px 8px' }}
                          />
                        </label>
                      </div>
                      <input
                        type="text"
                        placeholder={lang === 'vi' ? 'Bước đối diện nhỏ vừa sức (VD: Nói 1 câu trong cuộc họp)...' : 'Small exposure step...'}
                        value={erpDraftTitle}
                        onChange={(e) => setErpDraftTitle(e.target.value)}
                        className="sanctuary-input"
                        style={{ width: '100%', padding: '8px 10px' }}
                      />
                      <input
                        type="text"
                        placeholder={lang === 'vi' ? 'Hành vi an toàn ngầm cần bỏ dần (tùy chọn, VD: Soạn sẵn từng chữ)...' : 'Subtle safety behavior to drop (optional)...'}
                        value={erpDraftSafetyNote}
                        onChange={(e) => setErpDraftSafetyNote(e.target.value)}
                        className="sanctuary-input"
                        style={{ width: '100%', padding: '6px 10px' }}
                      />
                      {erpDraftType === 'interoceptive' && (
                        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.83rem', color: theme.palette.sosBanner, fontWeight: 600 }}>
                          <input
                            type="checkbox"
                            checked={erpMedicalCleared}
                            onChange={(e) => setErpMedicalCleared(e.target.checked)}
                          />
                          {lang === 'vi'
                            ? 'Tôi xác nhận đã được bác sĩ sàng lọc tim mạch / hô hấp an toàn cho bài tập cảm giác cơ thể.'
                            : 'I confirm medical clearance (cardiac/respiratory) for interoceptive exposure.'}
                        </label>
                      )}
                      {erpFormError && (
                        <div style={{ fontSize: '0.82rem', color: theme.palette.sosBanner, fontWeight: 600 }}>{erpFormError}</div>
                      )}
                      <div>
                        <button
                          type="button"
                          onClick={() => {
                            if (!erpDraftTitle.trim()) return;
                            if (erpDraftType === 'interoceptive' && !erpMedicalCleared) {
                              setErpFormError(
                                lang === 'vi'
                                  ? 'Bắt buộc xác nhận đã sàng lọc y khoa trước khi thêm bài tập cảm giác cơ thể.'
                                  : 'Medical clearance is required for interoceptive exposure.'
                              );
                              return;
                            }
                            setErpFormError('');
                            const built = buildExposureHierarchyLadder([
                              {
                                title: erpDraftTitle.trim(),
                                exposureType: erpDraftType,
                                baselineSuds: Math.max(0, Math.min(100, erpDraftSuds)),
                                notesForSafetyBehaviorCheck: erpDraftSafetyNote.trim(),
                                interoceptiveMedicalCleared: erpDraftType === 'interoceptive' ? erpMedicalCleared : undefined,
                              },
                            ]);
                            setExposureLadder((prev) => [...prev, ...built].sort((a, b) => a.baselineSuds - b.baselineSuds));
                            setErpDraftTitle('');
                            setErpDraftSafetyNote('');
                          }}
                          style={{
                            padding: '8px 14px',
                            borderRadius: '10px',
                            border: 'none',
                            backgroundColor: theme.palette.primary,
                            color: (theme.palette.onPrimary ?? '#FFFFFF'),
                            fontWeight: 700,
                            cursor: 'pointer',
                          }}
                        >
                          {lang === 'vi' ? '+ Thêm vào Thang Đối Diện' : '+ Add Exposure Step'}
                        </button>
                      </div>
                    </div>

                    {exposureLadder.length === 0 ? (
                      <p style={{ fontSize: '0.86rem', color: theme.palette.textSecondary, padding: '10px 12px', borderRadius: '10px', backgroundColor: resultSurfaceBg }}>
                        {lang === 'vi'
                          ? 'Chưa có bậc thang đối diện nào. Hãy bắt đầu bằng 1 bước nhỏ ở mức SUDS 30–50 để rèn luyện.'
                          : 'No exposure steps yet. Start with one small step around SUDS 30–50.'}
                      </p>
                    ) : (
                      exposureLadder.map((step) => (
                        <div
                          key={step.id}
                          style={{
                            padding: '12px',
                            marginBottom: '10px',
                            borderRadius: '12px',
                            border: `1px solid ${theme.palette.border}`,
                            fontSize: '0.88rem',
                          }}
                        >
                          <strong>
                            [{step.exposureType === 'interoceptive'
                              ? (lang === 'vi' ? 'CẢM GIÁC CƠ THỂ' : 'INTEROCEPTIVE')
                              : (lang === 'vi' ? 'THỰC TẾ TRỰC TIẾP' : 'IN-VIVO ERP')}] {step.title}
                          </strong>
                          <div style={{ marginTop: '4px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                            <span>
                              {lang === 'vi'
                                ? `Ban đầu: ${step.baselineSuds}/100 → Hiện tại: ${step.currentSuds}/100 ${step.habituationAchieved ? '(Đã thích nghi và hạ nhiệt ✓)' : ''}`
                                : `Baseline SUDS: ${step.baselineSuds}/100 → Current: ${step.currentSuds}/100 ${step.habituationAchieved ? '(Habituated ✓)' : ''}`}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                const nextSuds = Math.max(10, step.currentSuds - 15);
                                const { updatedItem } = recordExposureTrial(step, {
                                  preSuds: step.currentSuds,
                                  peakSuds: Math.min(100, step.currentSuds + 5),
                                  postSuds: nextSuds,
                                  durationMinutes: 10,
                                  safetyBehaviorsDropped: true,
                                });
                                setExposureLadder((prev) => prev.map((it) => (it.id === step.id ? updatedItem : it)));
                              }}
                              style={{
                                padding: '5px 10px',
                                borderRadius: '8px',
                                border: `1px solid ${theme.palette.primary}`,
                                backgroundColor: activeContainerBg,
                                color: theme.palette.textPrimary,
                                fontWeight: 700,
                                fontSize: '0.78rem',
                                cursor: 'pointer',
                              }}
                            >
                              {lang === 'vi' ? '✓ Ghi nhận lần thực hành' : '✓ Log Trial'}
                            </button>
                          </div>
                          {step.detectedSafetyBehaviors.length > 0 && (
                            <div style={{ color: theme.palette.sosBanner, marginTop: '4px' }}>
                              {lang === 'vi'
                                ? `Hành vi né tránh / an toàn ngầm phát hiện: ${step.detectedSafetyBehaviors.join(', ')}`
                                : `Detected subtle safety behaviors: ${step.detectedSafetyBehaviors.join(', ')}`}
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </section>
                )}

                {/* Prediction Calibration Tracker */}
                {tab2SubView === 'prediction' && (
                  <section
                    style={{
                      padding: '16px',
                      borderRadius: '10px',
                      backgroundColor: theme.palette.surface,
                      border: `1px solid ${theme.palette.border}`,
                    }}
                  >
                    <h3 style={{ marginTop: 0 }}>
                      {lang === 'vi'
                        ? 'Kiểm Chứng & Hiệu Chỉnh Dự Đoán Lo Âu'
                        : 'Prediction Calibration Tracker'}
                    </h3>
                    <div
                      style={{
                        padding: '12px',
                        borderRadius: '12px',
                        backgroundColor: theme.palette.background,
                        border: `1px solid ${theme.palette.border}`,
                        marginBottom: '12px',
                        display: 'grid',
                        gap: '8px',
                      }}
                    >
                      <input
                        type="text"
                        placeholder={lang === 'vi' ? 'Sự kiện sắp tới (VD: Họp với sếp sáng mai)...' : 'Upcoming event...'}
                        value={predDraftEvent}
                        onChange={(e) => setPredDraftEvent(e.target.value)}
                        className="sanctuary-input"
                        style={{ width: '100%', padding: '7px 10px' }}
                      />
                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        <input
                          type="text"
                          placeholder={lang === 'vi' ? 'Điều lo sợ nhất có thể xảy ra...' : 'Feared catastrophe...'}
                          value={predDraftFear}
                          onChange={(e) => setPredDraftFear(e.target.value)}
                          className="sanctuary-input"
                          style={{ flex: '1 1 220px', padding: '7px 10px' }}
                        />
                        <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.84rem', fontWeight: 600 }}>
                          {lang === 'vi' ? 'Tin sẽ xảy ra (%):' : 'Likelihood (%):'}
                          <input
                            type="number"
                            min={0}
                            max={100}
                            value={predDraftProb}
                            onChange={(e) => setPredDraftProb(Number(e.target.value))}
                            className="sanctuary-input"
                            style={{ width: '64px', padding: '5px 8px' }}
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            if (!predDraftEvent.trim() || !predDraftFear.trim()) return;
                            const entry: PredictionCalibrationEntry = {
                              id: `pred-${Date.now()}`,
                              createdAt: new Date().toISOString().slice(0, 10),
                              eventDescription: predDraftEvent.trim(),
                              fearedCatastrophe: predDraftFear.trim(),
                              predictedProbabilityPercent: Math.max(0, Math.min(100, predDraftProb)),
                              copingPlanIfTrue: lang === 'vi' ? 'Hít thở 4-6 và chia nhỏ bước ứng phó' : 'Paced breathing & small coping step',
                              resolved: false,
                            };
                            setPredictionEntries((prev) => [entry, ...prev]);
                            setPredDraftEvent('');
                            setPredDraftFear('');
                          }}
                          style={{
                            padding: '7px 14px',
                            borderRadius: '10px',
                            border: 'none',
                            backgroundColor: theme.palette.primary,
                            color: (theme.palette.onPrimary ?? '#FFFFFF'),
                            fontWeight: 700,
                            cursor: 'pointer',
                          }}
                        >
                          {lang === 'vi' ? '+ Lưu Dự Đoán' : '+ Log Prediction'}
                        </button>
                      </div>
                    </div>

                    {predictionEntries.length > 0 && (
                      <p style={{ fontSize: '0.92rem', fontWeight: 600, padding: '12px', borderRadius: '10px', backgroundColor: calmAlertBg, color: calmAlertText }}>
                        {lang === 'vi' ? predictionStats.calibrationInsightVi : predictionStats.calibrationInsightEn}
                      </p>
                    )}

                    {predictionEntries.length === 0 ? (
                      <p style={{ fontSize: '0.86rem', color: theme.palette.textSecondary, padding: '10px 12px', borderRadius: '10px', backgroundColor: resultSurfaceBg }}>
                        {lang === 'vi'
                          ? 'Chưa có dự đoán nào. Hãy ghi lại 1 nỗi lo sắp tới để sau khi sự việc qua đi, bạn tự đối chiếu thực tế.'
                          : 'No predictions logged yet.'}
                      </p>
                    ) : (
                      predictionEntries.map((pe) => (
                        <div key={pe.id} style={{ fontSize: '0.88rem', marginBottom: '10px', padding: '10px 12px', borderRadius: '10px', border: `1px solid ${theme.palette.border}` }}>
                          <div>
                            • <strong>{pe.eventDescription}:</strong>{' '}
                            {lang === 'vi' ? 'Dự đoán' : 'Feared'} {pe.predictedProbabilityPercent}% ({pe.fearedCatastrophe})
                          </div>
                          {pe.resolved ? (
                            <div style={{ marginTop: '4px', color: calmAlertText }}>
                              → {lang === 'vi' ? 'Thực tế:' : 'Actual:'} {pe.actualOutcome}
                            </div>
                          ) : (
                            <div style={{ marginTop: '8px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                              <input
                                type="text"
                                placeholder={lang === 'vi' ? 'Thực tế đã diễn ra thế nào?...' : 'What actually happened?...'}
                                value={predOutcomeInput[pe.id] ?? ''}
                                onChange={(e) => setPredOutcomeInput((prev) => ({ ...prev, [pe.id]: e.target.value }))}
                                className="sanctuary-input"
                                style={{ flex: '1 1 200px', padding: '5px 8px' }}
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  const actual = (predOutcomeInput[pe.id] ?? '').trim() || (lang === 'vi' ? 'Mọi việc diễn ra nhẹ nhàng hơn dự đoán' : 'Turned out milder than feared');
                                  setPredictionEntries((prev) =>
                                    prev.map((item) =>
                                      item.id === pe.id
                                        ? {
                                            ...item,
                                            resolved: true,
                                            actualOutcome: actual,
                                            catastropheActuallyHappened: false,
                                            actualSeverityPercent: 15,
                                          }
                                        : item
                                    )
                                  );
                                }}
                                style={{
                                  padding: '5px 10px',
                                  borderRadius: '8px',
                                  border: `1px solid ${theme.palette.primary}`,
                                  backgroundColor: activeContainerBg,
                                  color: theme.palette.textPrimary,
                                  fontWeight: 700,
                                  fontSize: '0.78rem',
                                  cursor: 'pointer',
                                }}
                              >
                                {lang === 'vi' ? '✓ Ghi nhận thực tế' : '✓ Resolve'}
                              </button>
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </section>
                )}

                {/* 4. DBT Radical Acceptance & Urge Surfing 90-Second Adrenaline Wave Timer */}
                {tab2SubView === 'wave-90s' && (
                  <section
                    style={{
                      padding: '16px',
                      borderRadius: '10px',
                      backgroundColor: theme.palette.surface,
                      border: `1px solid ${theme.palette.border}`,
                    }}
                  >
                    <h3 style={{ marginTop: 0 }}>
                      {lang === 'vi'
                        ? 'Lướt Sóng Cảm Xúc 90 Giây (Chấp Nhận Triệt Để & Thả Lỏng Cơn Thôi Thúc)'
                        : '90-Second Emotion Wave Surfing (DBT Radical Acceptance)'}
                    </h3>
                    <label style={{ display: 'block', fontSize: '0.9rem', marginBottom: '12px' }}>
                      {lang === 'vi'
                        ? `Thời gian trên đỉnh sóng (${urgeSurfFrame.elapsedSeconds}s / 90s — Độ cao sóng: ${urgeSurfFrame.waveHeightPercent}%):`
                        : `Time on peak of wave (${urgeSurfFrame.elapsedSeconds}s / 90s — Wave height: ${urgeSurfFrame.waveHeightPercent}%):`}
                      <input
                        type="range"
                        min={0}
                        max={90}
                        value={urgeSurfSeconds}
                        onChange={(e) => setUrgeSurfSeconds(Number((e.target as HTMLInputElement).value))}
                        style={{ width: '100%', marginTop: '8px' }}
                      />
                    </label>
                    <p style={{ fontSize: '0.9rem', margin: 0, padding: '12px', borderRadius: '10px', backgroundColor: resultSurfaceBg, color: resultSurfaceText }}>
                      {lang === 'vi' ? urgeSurfFrame.coachingVi : urgeSurfFrame.coachingEn}
                    </p>
                  </section>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: BIPOLAR & IPSRT HUB (Clean 1-Card-Per-View with Moon & Starlight Illustration) */}
          {activeTab === 'bipolar-ipsrt-hub' && !(v2PrimaryTab === 'practice' && practiceViewMode === 'library') && (
            <div className="v2-tab-panel" style={{ maxWidth: '940px', margin: '0 auto', padding: '0 16px' }}>


              {bipolarHubSubViews.length > 1 && (
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '14px' }}>
                {(
                  [
                    ['mood-chart', '📊', lang === 'vi' ? 'Biểu đồ Tâm trạng & Giấc ngủ' : 'Mood & Sleep Chart'],
                    ['ipsrt-rhythm', '🕰️', lang === 'vi' ? 'Nhịp sinh hoạt hàng ngày' : 'Daily Rhythm Anchors'],
                    ['decision-vault', '🔒', lang === 'vi' ? 'Chờ 48 giờ rồi quyết & Lời hẹn với chính mình' : '48h Decision Vault & Ulysses Contract'],
                    ['sleep-meditation', '🌊', lang === 'vi' ? 'Thiền Chánh Niệm, Buông Thư & Buổi Sáng' : 'Mindfulness, Sleep & Morning Meditation'],
                  ] as const
                ).filter(([subId]) => bipolarHubSubViews.includes(subId)).map(([subId, icon, label]) => (
                  <button
                    key={subId}
                    type="button"
                    onClick={() => setTab3SubView(subId)}
                    style={{
                      padding: '8px 16px',
                      borderRadius: '12px',
                      border: activeBipolarHubSubView === subId ? `2px solid ${theme.palette.primary}` : `1px solid ${theme.palette.border}`,
                      backgroundColor: activeBipolarHubSubView === subId ? theme.palette.surface : 'transparent',
                      color: activeBipolarHubSubView === subId ? theme.palette.primary : theme.palette.textSecondary,
                      fontWeight: 700,
                      fontSize: '0.89rem',
                      cursor: 'pointer',
                    }}
                  >
                    <IconLabel icon={icon} text={label} />
                  </button>
                ))}
              </div>
              )}

              {/* VIEW 1: Multi-Axis Chart + Legend + Today's Sliders combined into 1 clean card */}
              {activeBipolarHubSubView === 'mood-chart' && (
                <section
                  style={{
                    padding: '20px',
                    borderRadius: '16px',
                    backgroundColor: theme.palette.surface,
                    border: `1px solid ${theme.palette.border}`,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' }}>
                    <h3 style={{ margin: 0 }}>
                      {lang === 'vi'
                        ? 'Biểu Đồ 7 Ngày: Tâm Trạng • Năng Lượng • Giấc Ngủ'
                        : '7-Day Chart: Mood • Energy • Sleep'}
                    </h3>
                    {/* Clear Chart Legend */}
                    <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', fontSize: '0.82rem', color: theme.palette.textSecondary }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <span style={{ width: '14px', height: '3px', backgroundColor: '#6AA882', display: 'inline-block', borderRadius: '2px' }} />
                        {lang === 'vi' ? 'Tâm trạng' : 'Mood'}
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <span style={{ width: '14px', height: '3px', borderTop: '2.5px dashed #797298', display: 'inline-block' }} />
                        {lang === 'vi' ? 'Năng lượng' : 'Energy'}
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <span style={{ width: '12px', height: '10px', backgroundColor: 'rgba(106, 168, 130, 0.6)', display: 'inline-block', borderRadius: '3px' }} />
                        {lang === 'vi' ? 'Số giờ ngủ' : 'Sleep hours'}
                      </span>
                    </div>
                  </div>
                  {checkInChartPoints.length === 0 ? (
                    <div style={{ padding: '24px 16px', borderRadius: '14px', backgroundColor: resultSurfaceBg, color: resultSurfaceText, textAlign: 'center', lineHeight: 1.55 }}>
                      <div style={{ fontWeight: 700, marginBottom: '6px' }}>
                        {lang === 'vi' ? 'Chưa có dữ liệu để vẽ biểu đồ' : 'No check-ins yet'}
                      </div>
                      <div style={{ fontSize: '0.9rem', marginBottom: '12px' }}>
                        {lang === 'vi'
                          ? 'Mỗi lần check-in ở Hôm nay sẽ thêm một cột vào đây. Sau vài ngày bạn sẽ thấy xu hướng tâm trạng và giấc ngủ của mình.'
                          : 'Each check-in on Today adds a day here. After a few days you will see your mood and sleep trend.'}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          tabSubStateRef.current.todaySubMode = 'overview';
                          setTodayCheckInCompleted(false);
                          handleSwitchV2Tab('today');
                        }}
                        style={{ minHeight: '44px', padding: '8px 16px', borderRadius: '12px', border: 'none', backgroundColor: theme.palette.primary, color: (theme.palette.onPrimary ?? '#FFFFFF'), fontWeight: 700, cursor: 'pointer' }}
                      >
                        {lang === 'vi' ? 'Check-in hôm nay' : 'Check in today'}
                      </button>
                    </div>
                  ) : (
                  <div
                    tabIndex={0}
                    role="region"
                    aria-label={lang === 'vi' ? 'Biểu đồ tiến trình, cuộn ngang để xem hết' : 'Progress chart, scroll sideways to see all'}
                    style={{ overflowX: 'auto' }}
                  >
                  <svg
                    viewBox={`0 0 ${bipolarMultiAxisSvgChart.width} ${bipolarMultiAxisSvgChart.height}`}
                    style={{
                      width: '100%',
                      minWidth: '560px',
                      height: 'auto',
                      display: 'block',
                      backgroundColor: resultSurfaceBg,
                      border: `1px solid ${resultSurfaceBorder}`,
                      borderRadius: '14px',
                    }}
                    role="img"
                    aria-label={lang === 'vi' ? 'Biểu đồ 7 ngày: tâm trạng, năng lượng và số giờ ngủ' : '7-day mood, energy and sleep chart'}
                  >
                    {(() => {
                      const c = bipolarMultiAxisSvgChart;
                      const plotW = c.plotRight - c.plotLeft;
                      const mutedText = theme.mode === 'low-stimulus-mania' ? '#B2C7CC' : '#7A7590';
                      return (
                        <>
                          <rect x={c.plotLeft} y={c.moodPanelTop} width={plotW} height={c.maniaThresholdY - c.moodPanelTop} fill="rgba(245, 158, 11, 0.08)" />
                          <rect x={c.plotLeft} y={c.depressionThresholdY} width={plotW} height={c.moodPanelBottom - c.depressionThresholdY} fill="rgba(56, 189, 248, 0.08)" />
                          <text x={c.plotRight - 6} y={c.moodPanelTop + 12} textAnchor="end" fill="#B7791F" fontSize="10">
                            {lang === 'vi' ? (isBipolarFocus ? 'Vùng hưng phấn' : 'Vùng cao') : 'Elevated'}
                          </text>
                          <text x={c.plotRight - 6} y={c.moodPanelBottom - 6} textAnchor="end" fill="#2B7A9B" fontSize="10">
                            {lang === 'vi' ? (isBipolarFocus ? 'Vùng trầm' : 'Vùng thấp') : 'Low'}
                          </text>
                          {c.poleTicks.map((t) => (
                            <g key={`tick-${t.value}`}>
                              <line
                                x1={c.plotLeft}
                                y1={t.y}
                                x2={c.plotRight}
                                y2={t.y}
                                stroke={t.value === 0 ? '#94A3B8' : resultSurfaceBorder}
                                strokeWidth={t.value === 0 ? 1.5 : 1}
                                strokeDasharray={t.value === 0 ? undefined : '3 4'}
                              />
                              <text x={c.plotLeft - 8} y={t.y + 4} textAnchor="end" fill={mutedText} fontSize="11">
                                {t.value > 0 ? `+${t.value}` : t.value}
                              </text>
                            </g>
                          ))}

                          <polyline fill="none" stroke="#797298" strokeWidth={2.5} strokeDasharray="6 4" strokeLinejoin="round" points={c.energyPolylinePoints} />
                          <polyline fill="none" stroke="#6AA882" strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" points={c.moodPolylinePoints} />
                          {c.points.map((pt) => (
                            <g key={`node-${pt.dateLabel}`}>
                              <circle cx={pt.x} cy={pt.energyY} r={3.5} fill={resultSurfaceBg} stroke="#797298" strokeWidth={2} />
                              <circle
                                cx={pt.x}
                                cy={pt.moodY}
                                r={pt.isMixedRisk ? 6 : 4.5}
                                fill={pt.isMixedRisk ? '#C56548' : '#6AA882'}
                                stroke={resultSurfaceBg}
                                strokeWidth={2}
                              />
                            </g>
                          ))}

                          <text x={c.plotLeft - 8} y={c.sleepPanelTop - 8} textAnchor="start" fill={mutedText} fontSize="11" fontWeight={600}>
                            {lang === 'vi' ? 'Số giờ ngủ' : 'Sleep hours'}
                          </text>
                          <line x1={c.plotLeft} y1={c.sleepPanelBottom} x2={c.plotRight} y2={c.sleepPanelBottom} stroke={resultSurfaceBorder} strokeWidth={1} />
                          <line x1={c.plotLeft} y1={c.sleepReferenceY} x2={c.plotRight} y2={c.sleepReferenceY} stroke="#6AA882" strokeWidth={1} strokeDasharray="3 4" opacity={0.7} />
                          <text x={c.plotLeft - 8} y={c.sleepReferenceY + 4} textAnchor="end" fill={mutedText} fontSize="10">
                            {`${c.sleepReferenceHours}h`}
                          </text>
                          {c.points.map((pt) => (
                            <g key={pt.dateLabel}>
                              <rect
                                x={pt.x - 14}
                                y={pt.sleepBarY}
                                width={28}
                                height={Math.max(2, pt.sleepBarHeight)}
                                rx={6}
                                fill={pt.isShortSleep ? 'rgba(217, 140, 60, 0.75)' : 'rgba(106, 168, 130, 0.6)'}
                              />
                              <text x={pt.x} y={pt.sleepBarY - 5} textAnchor="middle" fill={resultSurfaceText} fontSize="10.5" fontWeight={600}>
                                {`${pt.sleepHours}h`}
                              </text>
                              <text x={pt.x} y={c.dayLabelY} textAnchor="middle" fill={resultSurfaceText} fontSize="11">
                                {pt.dateLabel}
                              </text>
                            </g>
                          ))}
                        </>
                      );
                    })()}
                  </svg>
                  </div>
                  )}
                  {checkInChartPoints.length > 0 && checkInChartPoints.length < 3 && (
                    <p style={{ margin: '10px 0 0', fontSize: '0.85rem', color: theme.palette.textSecondary }}>
                      {lang === 'vi'
                        ? `Mới có ${checkInChartPoints.length} ngày check-in. Cần thêm vài ngày để thấy xu hướng.`
                        : `${checkInChartPoints.length} day(s) of check-ins so far. A few more days will show a trend.`}
                    </p>
                  )}

                  <div
                    style={{
                      marginTop: '14px',
                      padding: '13px 16px',
                      borderRadius: '12px',
                      backgroundColor:
                        todayCheckInEntry && isBipolarFocus && (bipolarAnalysis.isMixedState || bipolarAnalysis.isManiaProdrome) ? warnAlertBg : calmAlertBg,
                      color:
                        todayCheckInEntry && isBipolarFocus && (bipolarAnalysis.isMixedState || bipolarAnalysis.isManiaProdrome) ? warnAlertText : calmAlertText,
                      fontSize: '0.92rem',
                      lineHeight: 1.5,
                    }}
                  >
                    {!todayCheckInEntry
                      ? (lang === 'vi' ? 'Hôm nay bạn chưa check-in.' : 'You have not checked in today.')
                      : isBipolarFocus && (bipolarAnalysis.isMixedState || bipolarAnalysis.isManiaProdrome)
                        ? (lang === 'vi' ? bipolarAnalysis.clinicalAlertVi : bipolarAnalysis.clinicalAlertEn)
                        : (lang === 'vi'
                          ? `🌿 Đã ghi nhận hôm nay: ngủ ${todayCheckInEntry.sleepHours} giờ. Check-in đều mỗi ngày giúp bạn và bác sĩ thấy xu hướng rõ hơn.`
                          : `🌿 Recorded today: ${todayCheckInEntry.sleepHours}h sleep. Daily check-ins help you and your doctor see the trend.`)}
                  </div>
                </section>
              )}

              {/* VIEW 2: 5 IPSRT Social Rhythm Anchors (Interactive Live Score) */}
              {activeBipolarHubSubView === 'ipsrt-rhythm' && (
                <section
                  style={{
                    padding: '16px',
                    borderRadius: '10px',
                    backgroundColor: theme.palette.surface,
                    border: `1px solid ${theme.palette.border}`,
                  }}
                >
                  <h3 style={{ marginTop: 0 }}>
                    {lang === 'vi'
                      ? `5 mốc giờ sinh hoạt hằng ngày${ipsrtAnchorsEdited ? ` (Độ ổn định: ${ipsrtReport.stabilityScorePercent}%)` : ''}`
                      : `5 Daily Rhythm Anchors${ipsrtAnchorsEdited ? ` (Stability: ${ipsrtReport.stabilityScorePercent}%)` : ''}`}
                  </h3>
                  <p style={{ fontSize: '0.84rem', color: theme.palette.textSecondary, marginTop: 0 }}>
                    {lang === 'vi'
                      ? 'Nhập giờ thực tế hôm nay của bạn. App sẽ so với giờ mục tiêu để xem nhịp sinh hoạt có đều không:'
                      : 'Adjust today’s 5 social rhythm anchor times to calculate your live IPSRT stability score:'}
                  </p>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px', marginBottom: '12px', fontSize: '0.88rem' }}>
                    {(
                      [
                        ['outOfBedTime', lang === 'vi' ? '1. Giờ thức dậy (Mục tiêu 07:00):' : '1. Out of bed (Target 07:00):'],
                        ['firstSocialContactTime', lang === 'vi' ? '2. Giao tiếp đầu ngày (08:30):' : '2. First social contact (08:30):'],
                        ['workOrStudyStartTime', lang === 'vi' ? '3. Bắt đầu làm/học (09:00):' : '3. Work/study start (09:00):'],
                        ['dinnerTime', lang === 'vi' ? '4. Bữa ăn tối (19:00):' : '4. Dinner time (19:00):'],
                        ['bedTime', lang === 'vi' ? '5. Giờ lên giường ngủ (22:30):' : '5. Bedtime (22:30):'],
                      ] as const
                    ).map(([fieldKey, label]) => (
                      <label key={fieldKey} style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontWeight: 600 }}>
                        <span>{label}</span>
                        <input
                          type="time"
                          value={ipsrtAnchors[fieldKey] ?? ''}
                          onChange={(e) => {
                            setIpsrtAnchorsEdited(true);
                            setIpsrtAnchors((prev) => ({
                              ...prev,
                              [fieldKey]: (e.target as HTMLInputElement).value,
                            }));
                          }}
                          className="sanctuary-input"
                          style={{ padding: '6px 10px' }}
                        />
                      </label>
                    ))}
                  </div>
                  <p style={{ fontSize: '0.88rem', margin: 0, padding: '12px', borderRadius: '10px', backgroundColor: calmAlertBg, color: calmAlertText }}>
                    {lang === 'vi' ? ipsrtReport.interpretationVi : ipsrtReport.interpretationEn}
                  </p>
                </section>
              )}

              {/* VIEW 3: 48-Hour Decision Vault & Ulysses Contract (SAFE-01 Clean & Interactive) */}
              {activeBipolarHubSubView === 'decision-vault' && (
                <section
                  style={{
                    padding: '16px',
                    borderRadius: '10px',
                    backgroundColor: theme.palette.surface,
                    border: `1px solid ${theme.palette.border}`,
                  }}
                >
                  <h3 style={{ marginTop: 0 }}>
                    {lang === 'vi'
                      ? 'Chờ 48 giờ rồi quyết & Lời hẹn với chính mình'
                      : '48-Hour Decision Vault & Ulysses Contract'}
                  </h3>
                  <p style={{ fontSize: '0.84rem', color: theme.palette.textSecondary, marginTop: 0 }}>
                    {lang === 'vi'
                      ? 'Khi thấy thôi thúc chi tiêu lớn, nghỉ việc, đầu tư hoặc nhắn tin cắt đứt lúc đang hưng phấn/kích động, hãy khóa quyết định vào đây 48 giờ để bảo vệ bản thân.'
                      : 'Lock major financial, career, or relationship impulses here for 48 hours before acting.'}
                  </p>

                  {/* Interactive Form to Lock a Real Impulse Decision */}
                  <div
                    style={{
                      padding: '12px',
                      borderRadius: '12px',
                      backgroundColor: theme.palette.background,
                      border: `1px solid ${theme.palette.border}`,
                      marginBottom: '14px',
                      display: 'grid',
                      gap: '8px',
                    }}
                  >
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      <select
                        value={impulseDraftCategory}
                        onChange={(e) => setImpulseDraftCategory(e.target.value as ImpulseVaultEntry['category'])}
                        className="sanctuary-input"
                        style={{ padding: '6px 10px' }}
                      >
                        <option value="financial">{lang === 'vi' ? 'Tài chính / Mua sắm lớn' : 'Financial'}</option>
                        <option value="career">{lang === 'vi' ? 'Công việc / Nghỉ việc' : 'Career'}</option>
                        <option value="relationship">{lang === 'vi' ? 'Quan hệ / Cắt đứt' : 'Relationship'}</option>
                        <option value="other">{lang === 'vi' ? 'Quyết định quan trọng khác' : 'Other'}</option>
                      </select>
                      <input
                        type="text"
                        placeholder={lang === 'vi' ? 'Rủi ro / chi phí ước tính (VD: 5 triệu VNĐ)...' : 'Estimated cost or risk...'}
                        value={impulseDraftCost}
                        onChange={(e) => setImpulseDraftCost(e.target.value)}
                        className="sanctuary-input"
                        style={{ flex: '1 1 200px', padding: '6px 10px' }}
                      />
                    </div>
                    <input
                      type="text"
                      placeholder={lang === 'vi' ? 'Mô tả quyết định bạn muốn tạm khóa 48 giờ...' : 'Describe the impulse decision to lock for 48h...'}
                      value={impulseDraftDesc}
                      onChange={(e) => setImpulseDraftDesc(e.target.value)}
                      className="sanctuary-input"
                      style={{ width: '100%', padding: '8px 10px' }}
                    />
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      <input
                        type="text"
                        placeholder={lang === 'vi' ? 'Người tin cậy 1 (tùy chọn)' : 'Trusted person 1 (optional)'}
                        value={impulsePerson1}
                        onChange={(e) => setImpulsePerson1(e.target.value)}
                        className="sanctuary-input"
                        style={{ flex: '1 1 180px', padding: '6px 10px' }}
                      />
                      <input
                        type="text"
                        placeholder={lang === 'vi' ? 'Người tin cậy 2 / Bác sĩ (tùy chọn)' : 'Trusted person 2 / Doctor (optional)'}
                        value={impulsePerson2}
                        onChange={(e) => setImpulsePerson2(e.target.value)}
                        className="sanctuary-input"
                        style={{ flex: '1 1 180px', padding: '6px 10px' }}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!impulseDraftDesc.trim()) return;
                          const created = create48HourImpulseVaultEntry({
                            category: impulseDraftCategory,
                            impulseDescription: impulseDraftDesc.trim(),
                            estimatedCostOrRisk: impulseDraftCost.trim() || (lang === 'vi' ? 'Chưa ước lượng' : 'Unspecified'),
                            moodPolarityWhenLogged: moodPolarity,
                            prosConsMatrix: {
                              actingOnImpulsePros: [lang === 'vi' ? 'Giải tỏa thôi thúc tức thì' : 'Immediate relief'],
                              actingOnImpulseCons: [lang === 'vi' ? 'Rủi ro hối tiếc nếu đang lệch pha khí sắc' : 'Risk of regret during mood shift'],
                              waiting48HoursPros: [lang === 'vi' ? 'Đủ 2 đêm ngủ để kiểm chứng thực tế' : '2 nights sleep for reality check'],
                              waiting48HoursCons: [lang === 'vi' ? 'Chờ đợi trong 48 giờ' : '48h delay'],
                            },
                            person1Name: impulsePerson1.trim() || (lang === 'vi' ? 'Chưa chỉ định' : 'Not assigned'),
                            person2Name: impulsePerson2.trim() || (lang === 'vi' ? 'Chưa chỉ định' : 'Not assigned'),
                            nowIso: new Date().toISOString(),
                          });
                          setImpulseVaultEntries((prev) => [created, ...prev]);
                          setImpulseDraftDesc('');
                          setImpulseDraftCost('');
                        }}
                        style={{
                          padding: '8px 14px',
                          borderRadius: '10px',
                          border: 'none',
                          backgroundColor: theme.palette.primary,
                          color: (theme.palette.onPrimary ?? '#FFFFFF'),
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        {lang === 'vi' ? '🔒 Khóa 48 Giờ' : '🔒 Lock for 48h'}
                      </button>
                    </div>
                  </div>

                  {impulseVaultEntries.length === 0 ? (
                    <p style={{ fontSize: '0.86rem', color: theme.palette.textSecondary, padding: '10px 12px', borderRadius: '10px', backgroundColor: resultSurfaceBg }}>
                      {lang === 'vi'
                        ? 'Hiện chưa có quyết định bốc đồng nào đang bị khóa. Chờ 48 giờ rồi quyết sẵn sàng bảo vệ bạn bất cứ lúc nào.'
                        : 'No impulse decisions currently locked. The 48-hour delay vault is ready whenever you need it.'}
                    </p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {impulseVaultEntries.map((entry) => {
                        const lockStatus = checkImpulseVaultUnlockStatus(entry, new Date().toISOString());
                        return (
                          <div
                            key={entry.id}
                            style={{
                              padding: '10px 12px',
                              borderRadius: '10px',
                              backgroundColor: resultSurfaceBg,
                              color: resultSurfaceText,
                              fontSize: '0.86rem',
                            }}
                          >
                            <div><strong>{entry.impulseDescription}</strong> ({entry.estimatedCostOrRisk})</div>
                            <div style={{ marginTop: '4px' }}>{lang === 'vi' ? lockStatus.statusMessageVi : lockStatus.statusMessageEn}</div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <hr style={{ border: 'none', borderTop: `1px solid ${theme.palette.border}`, margin: '14px 0' }} />
                  <p style={{ fontSize: '0.88rem' }}>
                    <strong>{lang === 'vi' ? 'Dấu hiệu tiền triệu cá nhân cần lưu ý:' : 'Personal Prodromal Signs:'}</strong>{' '}
                    {(lang === 'vi'
                      ? DEFAULT_ULYSSES_CONTRACT.personalManiaProdromes
                      : [
                          'Sleeping under 4.5 hours yet feeling full of energy',
                          'Planning a big purchase or starting a new project after 11 pm',
                          'Talking fast, jumping between ideas, irritated when others cannot keep up',
                        ]
                    ).join('; ')}
                  </p>
                  <p style={{ fontSize: '0.88rem', margin: 0 }}>
                    <strong>{lang === 'vi' ? 'Góc nhìn cân bằng về tuân thủ điều trị:' : 'Balanced Thought on Adherence:'}</strong>{' '}
                    {lang === 'vi'
                      ? medAdherenceReview.balancedAdherenceThoughtVi
                      : medAdherenceReview.balancedAdherenceThoughtEn}
                  </p>
                </section>
              )}

              {activeBipolarHubSubView === 'sleep-meditation' && (
                <SleepMeditationPlayer lang={lang} isLowStimulusMania={theme.mode === 'low-stimulus-mania' || theme.show48hImpulseVaultBanner} />
              )}
            </div>
          )}

          {/* TAB 4: CLINICAL SELF-ASSESSMENTS & A4 REPORT (Clean 1-Card-Per-View) */}
          {activeTab === 'assessments-report' && (
            <div className="v2-tab-panel" style={{ maxWidth: '940px', margin: '0 auto', padding: '0 16px' }}>
              <SanctuaryHeroBanner
                scene="care-notebook"
                isDark={theme.mode === 'low-stimulus-mania'}
                title={lang === 'vi' ? 'Tự Đánh Giá Sức Khỏe Tâm Trí & Báo Cáo Bác Sĩ' : 'Mental Health Self-Checks & Clinician Report'}
                subtitle={
                  lang === 'vi'
                    ? 'Theo dõi tiến trình hồi phục qua 6 thang đo chuẩn quốc tế và xuất bản tóm tắt riêng tư gửi bác sĩ.'
                    : 'Track your recovery gently through 6 validated self-checks and generate a private summary for your doctor.'
                }
              />

              <div className="no-print" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '14px' }}>
                {(
                  [
                    ['scales-6', '📋', lang === 'vi' ? 'Bài tự kiểm tra tâm lý & giấc ngủ' : 'Self-Check Questionnaires'],
                    ['doctor-report', '🩺', lang === 'vi' ? 'Báo cáo tóm tắt gửi Bác sĩ' : 'Doctor Summary & Export'],
                  ] as const
                ).map(([subId, icon, label]) => (
                  <button
                    key={subId}
                    type="button"
                    onClick={() => setTab4SubView(subId)}
                    style={{
                      padding: '8px 16px',
                      borderRadius: '12px',
                      border: tab4SubView === subId ? `2px solid ${theme.palette.primary}` : `1px solid ${theme.palette.border}`,
                      backgroundColor: tab4SubView === subId ? theme.palette.surface : 'transparent',
                      color: tab4SubView === subId ? theme.palette.primary : theme.palette.textSecondary,
                      fontWeight: 700,
                      fontSize: '0.9rem',
                      cursor: 'pointer',
                    }}
                  >
                    <IconLabel icon={icon} text={label} />
                  </button>
                ))}
              </div>

              {tab4SubView === 'scales-6' && (
                activeTakingScaleType && CLINICAL_SCALES_REGISTRY[activeTakingScaleType] ? (
                  (() => {
                    const scaleDef = CLINICAL_SCALES_REGISTRY[activeTakingScaleType];
                    const answeredCount = scaleDef.questions.filter((_, idx) => scaleAnswers[idx] !== undefined).length;
                    const totalCount = scaleDef.questions.length;
                    const progressPercent = Math.round((answeredCount / totalCount) * 100);

                    return (
                      <section
                        style={{
                          padding: '24px',
                          borderRadius: '16px',
                          backgroundColor: theme.palette.surface,
                          border: `1px solid ${theme.palette.border}`,
                        }}
                      >
                        {/* Header & Back Button */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
                          <button
                            type="button"
                            onClick={handleCancelTakingScale}
                            style={{
                              padding: '6px 14px',
                              borderRadius: '10px',
                              border: `1px solid ${theme.palette.border}`,
                              backgroundColor: 'transparent',
                              color: theme.palette.textSecondary,
                              fontSize: '0.86rem',
                              fontWeight: 600,
                              cursor: 'pointer',
                            }}
                          >
                            {lang === 'vi' ? '← Quay lại danh sách bài kiểm tra' : '← Back to questionnaires'}
                          </button>
                          <div style={{ fontSize: '0.85rem', fontWeight: 600, color: theme.palette.textSecondary }}>
                            {lang === 'vi' ? `Tiến độ: ${answeredCount}/${totalCount} câu hỏi (${progressPercent}%)` : `Progress: ${answeredCount}/${totalCount} questions (${progressPercent}%)`}
                          </div>
                        </div>

                        {/* Progress Bar */}
                        <div
                          style={{
                            width: '100%',
                            height: '6px',
                            borderRadius: '999px',
                            backgroundColor: 'rgba(121, 114, 152, 0.15)',
                            marginBottom: '20px',
                            overflow: 'hidden',
                          }}
                        >
                          <div
                            style={{
                              height: '100%',
                              width: `${progressPercent}%`,
                              backgroundColor: progressPercent === 100 ? theme.palette.accent : theme.palette.primary,
                              transition: 'width 0.25s ease',
                            }}
                          />
                        </div>

                        <h3 style={{ margin: '0 0 10px 0', fontSize: '1.2rem', color: theme.palette.textPrimary }}>
                          {lang === 'vi' ? scaleDef.titleVi : scaleDef.titleEn}
                        </h3>

                        <div
                          style={{
                            padding: '12px 16px',
                            borderRadius: '12px',
                            backgroundColor: resultSurfaceBg,
                            border: `1px solid ${resultSurfaceBorder}`,
                            marginBottom: '24px',
                            fontSize: '0.92rem',
                            lineHeight: 1.5,
                            color: theme.palette.textPrimary,
                          }}
                        >
                          <strong>🕒 {lang === 'vi' ? 'Khung thời gian đánh giá:' : 'Assessment timeframe:'}</strong>{' '}
                          {lang === 'vi' ? scaleDef.timeframeVi : scaleDef.timeframeEn}
                        </div>

                        {/* Questions list */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', marginBottom: '28px' }}>
                          {scaleDef.questions.map((q, qIdx) => {
                            const selectedOpt = scaleAnswers[qIdx];
                            const isAnswered = selectedOpt !== undefined;

                            return (
                              <div
                                key={q.id}
                                style={{
                                  padding: '16px',
                                  borderRadius: '14px',
                                  border: isAnswered ? `1px solid ${theme.palette.primary}` : `1px solid ${theme.palette.border}`,
                                  backgroundColor: isAnswered ? 'rgba(121, 114, 152, 0.04)' : theme.palette.surface,
                                  transition: 'all 0.15s ease',
                                }}
                              >
                                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', marginBottom: '12px' }}>
                                  <span
                                    style={{
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      minWidth: '26px',
                                      height: '26px',
                                      borderRadius: '50%',
                                      backgroundColor: isAnswered ? theme.palette.primary : 'rgba(121, 114, 152, 0.15)',
                                      color: isAnswered ? (theme.palette.onPrimary ?? '#FFFFFF') : theme.palette.textPrimary,
                                      fontWeight: 700,
                                      fontSize: '0.8rem',
                                      flexShrink: 0,
                                    }}
                                  >
                                    {q.id}
                                  </span>
                                  <p style={{ margin: 0, fontWeight: 600, fontSize: '0.95rem', lineHeight: 1.5, color: theme.palette.textPrimary }}>
                                    {lang === 'vi' ? q.textVi : q.textEn}
                                  </p>
                                </div>

                                {/* Options */}
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 190px), 1fr))', gap: '8px', marginLeft: '0' }}>
                                  {(lang === 'vi' ? scaleDef.optionsVi : scaleDef.optionsEn).map((optText, optIdx) => {
                                    const isSelected = selectedOpt === optIdx;
                                    return (
                                      <button
                                        key={optIdx}
                                        type="button"
                                        onClick={() => handleSelectScaleAnswer(qIdx, optIdx)}
                                        style={{
                                          textAlign: 'left',
                                          padding: '10px 14px',
                                          borderRadius: '10px',
                                          border: isSelected ? `2px solid ${theme.palette.primary}` : `1px solid ${theme.palette.border}`,
                                          backgroundColor: isSelected ? 'rgba(121, 114, 152, 0.14)' : theme.palette.surface,
                                          color: isSelected ? theme.palette.primary : theme.palette.textPrimary,
                                          fontWeight: isSelected ? 700 : 500,
                                          fontSize: '0.88rem',
                                          cursor: 'pointer',
                                          display: 'flex',
                                          alignItems: 'center',
                                          gap: '8px',
                                          transition: 'all 0.12s ease',
                                        }}
                                      >
                                        <span
                                          style={{
                                            display: 'inline-block',
                                            width: '14px',
                                            height: '14px',
                                            borderRadius: '50%',
                                            border: isSelected ? `4px solid ${theme.palette.primary}` : `1.5px solid ${theme.palette.border}`,
                                            flexShrink: 0,
                                          }}
                                        />
                                        <span>{optText}</span>
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        {/* MDQ Supplementary Questions */}
                        {activeTakingScaleType === 'MDQ' && (
                          <div
                            style={{
                              padding: '16px',
                              borderRadius: '14px',
                              backgroundColor: resultSurfaceBg,
                              border: `1px solid ${resultSurfaceBorder}`,
                              marginBottom: '24px',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '14px',
                            }}
                          >
                            <div>
                              <strong style={{ display: 'block', marginBottom: '6px', fontSize: '0.92rem' }}>
                                {lang === 'vi'
                                  ? 'Câu hỏi phụ 1: Các biểu hiện được đánh dấu "Có" ở trên có từng xảy ra cùng trong một khoảng thời gian không?'
                                  : 'Supplementary Q1: Did several of these events happen during the same period of time?'}
                              </strong>
                              <div style={{ display: 'flex', gap: '10px' }}>
                                <button
                                  type="button"
                                  onClick={() => setMdqCoOccurrenceInput(true)}
                                  style={{
                                    padding: '8px 16px',
                                    borderRadius: '8px',
                                    border: mdqCoOccurrenceInput ? `2px solid ${theme.palette.primary}` : `1px solid ${theme.palette.border}`,
                                    backgroundColor: mdqCoOccurrenceInput ? 'rgba(121, 114, 152, 0.14)' : theme.palette.surface,
                                    fontWeight: mdqCoOccurrenceInput ? 700 : 500,
                                    cursor: 'pointer',
                                  }}
                                >
                                  {lang === 'vi' ? '✓ Có, xảy ra cùng một thời kỳ' : 'Yes, same time'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setMdqCoOccurrenceInput(false)}
                                  style={{
                                    padding: '8px 16px',
                                    borderRadius: '8px',
                                    border: !mdqCoOccurrenceInput ? `2px solid ${theme.palette.primary}` : `1px solid ${theme.palette.border}`,
                                    backgroundColor: !mdqCoOccurrenceInput ? 'rgba(121, 114, 152, 0.14)' : theme.palette.surface,
                                    fontWeight: !mdqCoOccurrenceInput ? 700 : 500,
                                    cursor: 'pointer',
                                  }}
                                >
                                  {lang === 'vi' ? 'Không, các thời điểm rời rạc' : 'No, separate times'}
                                </button>
                              </div>
                            </div>

                            <div>
                              <strong style={{ display: 'block', marginBottom: '6px', fontSize: '0.92rem' }}>
                                {lang === 'vi'
                                  ? 'Câu hỏi phụ 2: Những biểu hiện trên đã từng gây khó khăn ở mức độ nào đối với công việc, gia đình hoặc tài chính của bạn?'
                                  : 'Supplementary Q2: How much of a problem did any of these cause you?'}
                              </strong>
                              <div style={{ display: 'flex', gap: '10px' }}>
                                <button
                                  type="button"
                                  onClick={() => setMdqImpairmentInput(true)}
                                  style={{
                                    padding: '8px 16px',
                                    borderRadius: '8px',
                                    border: mdqImpairmentInput ? `2px solid ${theme.palette.primary}` : `1px solid ${theme.palette.border}`,
                                    backgroundColor: mdqImpairmentInput ? 'rgba(121, 114, 152, 0.14)' : theme.palette.surface,
                                    fontWeight: mdqImpairmentInput ? 700 : 500,
                                    cursor: 'pointer',
                                  }}
                                >
                                  {lang === 'vi' ? 'Vừa phải hoặc Nghiêm trọng' : 'Moderate or Serious Problem'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setMdqImpairmentInput(false)}
                                  style={{
                                    padding: '8px 16px',
                                    borderRadius: '8px',
                                    border: !mdqImpairmentInput ? `2px solid ${theme.palette.primary}` : `1px solid ${theme.palette.border}`,
                                    backgroundColor: !mdqImpairmentInput ? 'rgba(121, 114, 152, 0.14)' : theme.palette.surface,
                                    fontWeight: !mdqImpairmentInput ? 700 : 500,
                                    cursor: 'pointer',
                                  }}
                                >
                                  {lang === 'vi' ? 'Không có vấn đề hoặc Nhẹ' : 'No Problem or Minor'}
                                </button>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Submit & Cancel Actions */}
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            flexWrap: 'wrap',
                            gap: '12px',
                            paddingTop: '16px',
                            borderTop: `1px solid ${theme.palette.border}`,
                          }}
                        >
                          <button
                            type="button"
                            onClick={handleCancelTakingScale}
                            style={{
                              padding: '10px 18px',
                              borderRadius: '10px',
                              border: `1px solid ${theme.palette.border}`,
                              backgroundColor: 'transparent',
                              color: theme.palette.textSecondary,
                              fontWeight: 600,
                              cursor: 'pointer',
                            }}
                          >
                            {lang === 'vi' ? 'Hủy bỏ' : 'Cancel'}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleSubmitScale(activeTakingScaleType)}
                            style={{
                              padding: '12px 24px',
                              borderRadius: '12px',
                              border: 'none',
                              backgroundColor: theme.palette.primary,
                              color: (theme.palette.onPrimary ?? '#FFFFFF'),
                              fontWeight: 700,
                              fontSize: '0.95rem',
                              cursor: 'pointer',
                              boxShadow: '0 4px 12px rgba(121, 114, 152, 0.3)',
                            }}
                          >
                            {lang === 'vi' ? '✓ Xong, xem kết quả' : '✓ Submit & View Clinical Results'}
                          </button>
                        </div>
                      </section>
                    );
                  })()
                ) : (
                  <section
                    style={{
                      padding: '20px',
                      borderRadius: '16px',
                      backgroundColor: theme.palette.surface,
                      border: `1px solid ${theme.palette.border}`,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '8px' }}>
                      <h3 style={{ margin: 0 }}>
                        {lang === 'vi'
                          ? 'Các Bài Tự Kiểm Tra Sức Khỏe Tâm Trí Định Kỳ'
                          : 'Mental Health & Sleep Self-Check Questionnaires'}
                      </h3>
                      <button
                        type="button"
                        onClick={() => setShowAdvancedBipolarScales(!showAdvancedBipolarScales)}
                        style={{
                          padding: '5px 12px',
                          borderRadius: '10px',
                          border: `1px solid ${theme.palette.border}`,
                          backgroundColor: 'transparent',
                          color: theme.palette.textSecondary,
                          fontSize: '0.82rem',
                          cursor: 'pointer',
                        }}
                      >
                        {showAdvancedBipolarScales
                          ? (lang === 'vi' ? 'Chỉ hiện bài gợi ý cho bạn' : 'Show suggested only')
                          : (lang === 'vi' ? '+ Xem tất cả 6 bài' : '+ Show all 6')}
                      </button>
                    </div>
                    <p style={{ margin: '0 0 16px 0', fontSize: '0.9rem', color: theme.palette.textSecondary, lineHeight: 1.5 }}>
                      {lang === 'vi'
                        ? 'Đây là bài gợi ý cho bạn. Kết quả chỉ để bạn tự theo dõi và trao đổi với bác sĩ, không phải chẩn đoán.'
                        : 'Choose a self-check below. Click to answer the interactive questionnaire and view your clinical assessment results.'}
                    </p>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '14px' }}>
                      {(['BMS', 'PHQ-9', 'GAD-7', 'ISI', 'ASRM', 'MDQ'] as const)
                        .filter((scaleType) => {
                          if (showAdvancedBipolarScales) return true;
                          const focus = accountSession?.user.disorderFocus;
                          const suggested =
                            focus === 'bipolar' ? ['ASRM', 'BMS'] : focus === 'depression' ? ['PHQ-9', 'BMS'] : ['GAD-7', 'BMS'];
                          return suggested.includes(scaleType);
                        })
                        .map((scaleType) => {
                          const completedResult = userAssessmentResults[scaleType] ?? null;
                          const isDone = completedResult !== null && Boolean(completedScaleIds[scaleType] || completedScaleIds[completedResult.id]);
                          const scaleMeta = CLINICAL_SCALES_REGISTRY[scaleType];
                          const friendlyTitleVi = scaleMeta?.titleVi ?? scaleType;
                          const friendlyIntroVi =
                            scaleType === 'BMS'
                              ? 'Đánh giá nhanh cảm giác buồn, lo lắng, bực bội và mức độ tích cực ngay trong ngày hôm nay.'
                              : scaleType === 'PHQ-9'
                                ? '9 câu hỏi chuẩn quốc tế giúp nhận diện tình trạng mệt mỏi, giảm hứng thú và trầm lắng trong 2 tuần qua.'
                                : scaleType === 'GAD-7'
                                  ? '7 câu hỏi giúp đo lường mức độ bồn chồn, lo nghĩ quá mức và khó thư giãn.'
                                  : scaleType === 'ISI'
                                    ? 'Đánh giá tình trạng khó vào giấc, thức giấc giữa đêm và cảm giác mệt mỏi sau khi ngủ dậy.'
                                    : scaleType === 'ASRM'
                                      ? '5 câu hỏi đo lường mức độ năng lượng hưng phấn cao và giảm nhu cầu ngủ.'
                                      : '13 câu hỏi khảo sát lịch sử dao động khí sắc hai cực trong cuộc sống.';
                          const friendlyIntroEn =
                            scaleType === 'BMS'
                              ? 'A quick check of sadness, worry, irritability and positive feelings today.'
                              : scaleType === 'PHQ-9'
                                ? '9 standard questions about tiredness, loss of interest and low mood over the past 2 weeks.'
                                : scaleType === 'GAD-7'
                                  ? '7 questions about restlessness, excessive worry and difficulty relaxing.'
                                  : scaleType === 'ISI'
                                    ? 'A check of trouble falling asleep, waking in the night and feeling tired after sleep.'
                                    : scaleType === 'ASRM'
                                      ? '5 questions about elevated energy and a reduced need for sleep.'
                                      : '13 questions about your history of mood swings between highs and lows.';

                          return (
                            <div
                              key={scaleType}
                              style={{
                                padding: '16px',
                                borderRadius: '14px',
                                border: isDone ? `2px solid ${theme.palette.primary}` : `1px solid ${theme.palette.border}`,
                                backgroundColor: isDone ? resultSurfaceBg : theme.palette.surface,
                                fontSize: '0.92rem',
                                display: 'flex',
                                flexDirection: 'column',
                                justifyContent: 'space-between',
                                gap: '12px',
                              }}
                            >
                              <div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', marginBottom: '6px' }}>
                                  <strong style={{ fontSize: '0.96rem', color: theme.palette.textPrimary }}>
                                    {lang === 'vi' ? friendlyTitleVi : (scaleMeta?.titleEn ?? scaleType)}
                                  </strong>
                                  <span
                                    style={{
                                      fontSize: '0.75rem',
                                      padding: '2px 8px',
                                      borderRadius: '10px',
                                      backgroundColor: isDone ? 'rgba(106, 168, 130, 0.18)' : 'rgba(121, 114, 152, 0.1)',
                                      color: isDone ? theme.palette.accent : theme.palette.textSecondary,
                                      fontWeight: 600,
                                      whiteSpace: 'nowrap',
                                    }}
                                  >
                                    {isDone && completedResult
                                      ? (lang === 'vi' ? `✓ Đã xong (${completedResult.totalScore}/${completedResult.maxScore}đ)` : `✓ Done (${completedResult.totalScore}/${completedResult.maxScore})`)
                                      : (lang === 'vi' ? 'Chưa làm' : 'Not done')}
                                  </span>
                                </div>

                                {isDone && completedResult ? (
                                  <div>
                                    <div style={{ fontWeight: 600, color: theme.palette.textPrimary, marginBottom: '4px', fontSize: '0.9rem' }}>
                                      {lang === 'vi' ? completedResult.labelVi : completedResult.labelEn}
                                    </div>
                                    <p style={{ margin: 0, color: theme.palette.textSecondary, fontSize: '0.86rem', lineHeight: 1.5 }}>
                                      {lang === 'vi' ? completedResult.clinicalRecommendationVi : completedResult.clinicalRecommendationEn}
                                    </p>
                                    {completedResult.triggersSafetyStop && (
                                      <div
                                        style={{
                                          marginTop: '10px',
                                          padding: '8px 12px',
                                          borderRadius: '8px',
                                          backgroundColor: 'rgba(239, 68, 68, 0.12)',
                                          border: '1px solid rgba(239, 68, 68, 0.3)',
                                          color: '#dc2626',
                                          fontSize: '0.84rem',
                                          fontWeight: 600,
                                        }}
                                      >
                                        🛡️ {lang === 'vi' ? 'Phát hiện tín hiệu an toàn. Hãy mở Cổng An Toàn SOS:' : 'Safety stop flagged:'}
                                        <button
                                          type="button"
                                          onClick={() => setSosOpen(true)}
                                          style={{
                                            display: 'block',
                                            marginTop: '6px',
                                            padding: '4px 10px',
                                            borderRadius: '6px',
                                            border: 'none',
                                            backgroundColor: '#dc2626',
                                            color: '#ffffff',
                                            fontWeight: 700,
                                            fontSize: '0.8rem',
                                            cursor: 'pointer',
                                          }}
                                        >
                                          {lang === 'vi' ? '🚨 Mở Cổng An Toàn SOS' : '🚨 Open SOS Portal'}
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                ) : (
                                  <p style={{ margin: 0, color: theme.palette.textSecondary, fontSize: '0.88rem', lineHeight: 1.5 }}>
                                    {lang === 'vi' ? friendlyIntroVi : friendlyIntroEn}
                                  </p>
                                )}
                              </div>

                              <div>
                                <button
                                  type="button"
                                  onClick={() => handleStartTakingScale(scaleType)}
                                  style={{
                                    padding: '8px 16px',
                                    borderRadius: '10px',
                                    border: isDone ? `1px solid ${theme.palette.border}` : 'none',
                                    backgroundColor: isDone ? 'transparent' : theme.palette.primary,
                                    color: isDone ? theme.palette.textSecondary : (theme.palette.onPrimary ?? '#FFFFFF'),
                                    fontWeight: 600,
                                    fontSize: '0.85rem',
                                    cursor: 'pointer',
                                  }}
                                >
                                  {isDone
                                    ? (lang === 'vi' ? 'Làm lại bài kiểm tra ↺' : 'Retake Check ↺')
                                    : (lang === 'vi' ? 'Bắt đầu kiểm tra (2 phút) →' : 'Start Self-Check →')}
                                </button>
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  </section>
                )
              )}

              {tab4SubView === 'doctor-report' && (
                <section
                  className="print-only-a4"
                  style={{
                    padding: '20px',
                    borderRadius: '10px',
                    backgroundColor: theme.palette.surface,
                    color: theme.palette.textPrimary,
                    border: `1px solid ${theme.palette.border}`,
                  }}
                >
                  <h3 style={{ marginTop: 0 }}>
                    {lang === 'vi'
                      ? 'Báo Cáo Tóm Tắt Lâm Sàng Gửi Bác Sĩ (Chu Kỳ 30 Ngày)'
                      : 'Clinician Summary Report (30-Day Longitudinal)'}
                  </h3>
                  <p style={{ fontSize: '0.88rem' }}>
                    <strong>{lang === 'vi' ? 'Mã Người Dùng:' : 'Patient Alias:'}</strong> {clinicianReport.patientAlias} |{' '}
                    <strong>{lang === 'vi' ? 'Ngày xuất:' : 'Date:'}</strong> {clinicianReport.generatedDate} |{' '}
                    <strong>{lang === 'vi' ? 'Độ ổn định nhịp sinh học:' : 'IPSRT Stability:'}</strong> {clinicianReport.ipsrtAverageStabilityPercent}% |{' '}
                    <strong>{lang === 'vi' ? 'Tuân thủ điều trị:' : 'Medication Adherence:'}</strong> {clinicianReport.medicationAdherencePercent}%
                  </p>
                  <p style={{ fontSize: '0.88rem' }}>
                    <strong>{lang === 'vi' ? 'Khuôn mẫu suy nghĩ thường gặp:' : 'Frequent Cognitive Distortions:'}</strong>{' '}
                    {clinicianReport.topDistortions.join(', ') || (lang === 'vi' ? 'Chưa ghi nhận' : 'None detected')}
                  </p>

                  <div className="no-print" style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '14px', marginBottom: '12px' }}>
                    <button
                      type="button"
                      onClick={() => typeof window !== 'undefined' && window.print()}
                      style={{
                        padding: '8px 16px',
                        backgroundColor: theme.palette.primary,
                        color: (theme.palette.onPrimary ?? '#FFFFFF'),
                        border: 'none',
                        borderRadius: '10px',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      {lang === 'vi' ? '🖨️ In Báo Cáo Chuẩn A4' : '🖨️ Print A4 Report'}
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleTestWebCryptoEncryption()}
                      style={{ padding: '8px 14px', borderRadius: '10px', border: `1px solid ${theme.palette.border}`, backgroundColor: 'transparent', cursor: 'pointer' }}
                    >
                      {lang === 'vi'
                        ? '🔒 Mã hóa Phiên Hiện Tại (AES-256)'
                        : '🔒 Encrypt Current Session'}
                    </button>
                  </div>

                  <details className="no-print">
                    <summary style={{ cursor: 'pointer', fontWeight: 600, fontSize: '0.86rem' }}>
                      {lang === 'vi'
                        ? `Xem Tệp Xuất Nhật Ký Markdown (${markdownExport.filename})`
                        : `View Exported Markdown (${markdownExport.filename})`}
                    </summary>
                    <pre
                      style={{
                        padding: '14px',
                        backgroundColor: resultSurfaceBg,
                        color: resultSurfaceText,
                        border: `1px solid ${resultSurfaceBorder}`,
                        borderRadius: '12px',
                        overflowX: 'auto',
                        fontSize: '0.82rem',
                        marginTop: '8px',
                      }}
                    >
                      {markdownExport.markdownContent}
                    </pre>
                  </details>
                </section>
              )}
            </div>
          )}

          {/* TAB 5: 36 INTERACTIVE CBT/TEAM-CBT/DBT TOOLS & DEPRESSION GOLD-STANDARD SUITE */}
          {activeTab === 'tools-36-team-cbt' && !(v2PrimaryTab === 'practice' && practiceViewMode !== 'pathway') && (
            <div className="v2-tab-panel" style={{ maxWidth: '940px', margin: '0 auto', padding: '0 16px' }}>


              {/* Secondary switcher shown only when user selects "Bài tập Theo Ngày" */}
              {['mp-sheet', 'anti-procrastination', 'downward-arrow', 'abc-please', 'cbti-sleep'].includes(activeToolkitSubTab) && (
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '14px', padding: '8px 12px', borderRadius: '12px', backgroundColor: theme.palette.surface, border: `1px solid ${theme.palette.border}` }}>
                  {(
                    [
                      ['mp-sheet', '☀️', lang === 'vi' ? 'Dự đoán Niềm vui' : 'Pleasure Predicting'],
                      ['anti-procrastination', '⏱️', lang === 'vi' ? 'Vượt Trì hoãn 5 Phút' : '5-Min Start'],
                      ['downward-arrow', '🏹', lang === 'vi' ? 'Tháo gỡ Niềm tin' : 'Core Beliefs'],
                      ['abc-please', '🌿', lang === 'vi' ? 'Chăm sóc Thân - Tâm' : 'Daily Resilience'],
                      ['cbti-sleep', '🌙', lang === 'vi' ? 'Nhật ký Giấc ngủ' : 'Sleep Diary'],
                    ] as const
                  ).map(([subId, icon, label]) => {
                    const isSelected = activeToolkitSubTab === subId;
                    return (
                      <button
                        key={subId}
                        type="button"
                        onClick={() => setActiveToolkitSubTab(subId)}
                        style={{
                          padding: '6px 11px',
                          borderRadius: '10px',
                          border: isSelected ? `1px solid ${theme.palette.primary}` : `1px solid transparent`,
                          backgroundColor: isSelected ? activeContainerBg : 'transparent',
                          color: isSelected ? theme.palette.textPrimary : theme.palette.textSecondary,
                          fontWeight: isSelected ? 700 : 600,
                          fontSize: '0.82rem',
                          cursor: 'pointer',
                        }}
                      >
                        <IconLabel icon={icon} text={label} />
                      </button>
                    );
                  })}
                </div>
              )}

              {/* DEFAULT VIEW: SEQUENTIAL 1-STEP-AT-A-TIME PATHWAY BY CONDITION (RLLA, TC, RLLC) */}
              {activeToolkitSubTab === 'pathway-4-step' && (() => {
                const pathwayState = evaluateProgressivePathwayState(
                  pathwayCondition,
                  pathwayCompletedSteps[pathwayCondition] ?? [],
                  pathwayRequestedStep,
                );
                const currentStep = pathwayState.activeStep;
                const isPathwayFullyDone = pathwayState.completedSteps.length >= 4;
                const isCurrentStepDone = pathwayState.completedSteps.includes(currentStep.stepNumber);

                return (
                  <section
                    style={{
                      padding: '20px',
                      borderRadius: '18px',
                      backgroundColor: theme.palette.surface,
                      border: `2px solid ${theme.palette.primary}`,
                      marginBottom: '16px',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' }}>
                      <div>
                        <div style={{ fontSize: '0.8rem', fontWeight: 700, color: theme.palette.primary }}>
                          {lang === 'vi'
                            ? 'Từng bước một — xong bước này rồi mới mở bước sau'
                            : 'One step at a time'}
                        </div>
                        <div
                          data-testid="pathway-progress-scope"
                          role={pathwayProgressNotSaved ? 'alert' : undefined}
                          style={{ fontSize: '0.78rem', color: pathwayProgressNotSaved ? '#7A2E1D' : theme.palette.textSecondary, marginTop: '2px' }}
                        >
                          {pathwayProgressNotSaved
                            ? (lang === 'vi'
                              ? 'Chưa lưu được tiến độ vào máy này. Tiến độ sẽ mất khi bạn tải lại trang.'
                              : 'Progress could not be saved on this device. It will be lost when you reload.')
                            : (lang === 'vi'
                              ? 'Tiến độ được lưu trên máy này, chưa đồng bộ sang thiết bị khác.'
                              : 'Progress is saved on this device and is not synced to other devices.')}
                        </div>
                        <h3 style={{ margin: '4px 0', fontSize: '1.14rem', color: theme.palette.textPrimary }}>
                          {lang === 'vi' ? pathwayState.pathway.titleVi : pathwayState.pathway.titleEn}
                        </h3>
                        <p style={{ margin: 0, fontSize: '0.86rem', color: theme.palette.textSecondary, lineHeight: 1.5 }}>
                          {lang === 'vi' ? pathwayState.pathway.subtitleVi : pathwayState.pathway.subtitleEn}
                        </p>
                      </div>
                    </div>

                    {/* Condition Track Selector: Shown only in Guest/Explore mode; hidden when user is inside a dedicated space */}
                    {isNeutralProfile && (
                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
                        {(
                          [
                            ['RLLA', '🌊', lang === 'vi' ? 'Lo âu' : 'Anxiety'],
                            ['TC', '🌱', lang === 'vi' ? 'Buồn, kiệt sức' : 'Low mood'],
                            ['RLLC', '🌙', lang === 'vi' ? 'Tâm trạng lên xuống' : 'Mood swings'],
                          ] as const
                        ).map(([code, icon, label]) => {
                          const active = pathwayCondition === code;
                          return (
                            <button
                              key={code}
                              type="button"
                              onClick={() => {
                                setPathwayCondition(code);
                                setPathwayRequestedStep(undefined);
                                setPathwayStepNote('');
                                setPathwayStatusNote('');
                              }}
                              style={{
                                minHeight: '40px',
                                padding: '7px 14px',
                                borderRadius: '12px',
                                border: active ? `2px solid ${theme.palette.primary}` : `1px solid ${theme.palette.border}`,
                                backgroundColor: active ? activeContainerBg : theme.palette.background,
                                color: theme.palette.textPrimary,
                                fontWeight: active ? 800 : 600,
                                fontSize: '0.85rem',
                                cursor: 'pointer',
                              }}
                            >
                              <IconLabel icon={icon} text={label} />
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* Clean Compact 4-Step Pills (No multi-line title clutter inside stepper!) */}
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
                      {pathwayState.pathway.steps.map((st) => {
                        const isDone = pathwayState.completedSteps.includes(st.stepNumber);
                        const isUnlocked = st.stepNumber <= pathwayState.unlockedMaxStep;
                        const isCurrent = currentStep.stepNumber === st.stepNumber;
                        return (
                          <button
                            key={st.stepNumber}
                            type="button"
                            disabled={!isUnlocked}
                            onClick={() => {
                              if (isUnlocked) {
                                setPathwayRequestedStep(st.stepNumber);
                                setPathwayStatusNote('');
                              }
                            }}
                            style={{
                              flex: '1 1 110px',
                              textAlign: 'center',
                              padding: '10px 12px',
                              borderRadius: '12px',
                              border: isCurrent
                                ? `2px solid ${theme.palette.primary}`
                                : `1px solid ${theme.palette.border}`,
                              backgroundColor: isCurrent
                                ? theme.palette.primary
                                : isDone
                                  ? activeContainerBg
                                  : theme.palette.background,
                              color: isCurrent ? (theme.palette.onPrimary ?? '#FFFFFF') : isUnlocked ? theme.palette.textPrimary : theme.palette.textSecondary,
                              opacity: isUnlocked ? 1 : 0.6,
                              fontWeight: 700,
                              fontSize: '0.84rem',
                              cursor: isUnlocked ? 'pointer' : 'not-allowed',
                            }}
                          >
                            {isDone ? '✓' : isUnlocked ? '▶' : '🔒'} {lang === 'vi' ? 'Bước' : 'Step'} {st.stepNumber}
                          </button>
                        );
                      })}
                    </div>

                    {/* Single Focused Step Card (Zero multi-card clutter!) */}
                    <div
                      style={{
                        padding: '18px',
                        borderRadius: '14px',
                        backgroundColor: theme.palette.background,
                        border: `1px solid ${theme.palette.border}`,
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
                        <span style={{ fontSize: '0.82rem', fontWeight: 800, color: theme.palette.primary }}>
                          {lang === 'vi'
                            ? `Bước ${currentStep.stepNumber}/4 • ⏱️ ${currentStep.durationMinutes} phút`
                            : `Step ${currentStep.stepNumber}/4 • ⏱️ ${currentStep.durationMinutes} min`}
                        </span>
                      </div>

                      <h4 style={{ margin: '0 0 8px 0', fontSize: '1.06rem', color: theme.palette.textPrimary }}>
                        {lang === 'vi' ? currentStep.titleVi : currentStep.titleEn}
                      </h4>

                      <p style={{ margin: '0 0 12px 0', fontSize: '0.9rem', color: theme.palette.textSecondary, lineHeight: 1.55 }}>
                        {lang === 'vi' ? currentStep.rationaleVi : currentStep.rationaleEn}
                      </p>

                      <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 700, marginBottom: '6px', color: theme.palette.textPrimary }}>
                        {lang === 'vi' ? currentStep.microPromptVi : currentStep.microPromptEn}
                      </label>
                      <textarea
                        rows={2}
                        value={pathwayStepNote}
                        onChange={(e) => setPathwayStepNote((e.target as HTMLTextAreaElement).value)}
                        className="sanctuary-input"
                        placeholder={
                          lang === 'vi'
                            ? 'Ghi ngắn gọn 1 câu trải nghiệm của bạn ở bước này (hoặc để trống nếu bạn muốn tập không cần gõ chữ)...'
                            : 'Write one short reflection for this step (optional)...'
                        }
                        style={{ width: '100%', boxSizing: 'border-box', marginBottom: '12px', fontSize: '0.92rem' }}
                      />

                      {pathwayStatusNote && (
                        <div
                          style={{
                            marginBottom: '12px',
                            padding: '10px 12px',
                            borderRadius: '10px',
                            backgroundColor: activeContainerBg,
                            color: V2_LIGHT_DESIGN_TOKENS.text,
                            fontSize: '0.86rem',
                            fontWeight: 700,
                          }}
                        >
                          {pathwayStatusNote}
                        </div>
                      )}

                      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
                        <button
                          type="button"
                          onClick={() => {
                            if (isPathwayFullyDone && currentStep.stepNumber === 4) {
                              setPathwayStatusNote(
                                lang === 'vi'
                                  ? `🎉 Bạn đã hoàn thành trọn vẹn 4/4 bước của lộ trình ${pathwayCondition}. Bạn có thể xem Tiến trình hoặc bấm "Thực hành lại từ Bước 1" để luyện tập thêm một vòng mới.`
                                  : `🎉 All 4/4 steps of ${pathwayCondition} are complete. View your Progress or restart from Step 1 anytime.`,
                              );
                              return;
                            }
                            if (isCurrentStepDone && currentStep.stepNumber < 4) {
                              const nextStep = (currentStep.stepNumber + 1) as 1 | 2 | 3 | 4;
                              setPathwayRequestedStep(nextStep);
                              setPathwayStatusNote('');
                              return;
                            }
                            const res = completeProgressivePathwayStep(
                              pathwayCondition,
                              pathwayCompletedSteps[pathwayCondition] ?? [],
                              currentStep.stepNumber,
                            );
                            if (res.valid && res.data) {
                              updatePathwayCompletedSteps((prev) => ({
                                ...prev,
                                [pathwayCondition]: res.data!.completedSteps,
                              }));
                              setPathwayRequestedStep(res.data.activeStep.stepNumber);
                              setPathwayStepNote('');
                              setPathwayStatusNote(
                                res.data.isPathwayCompleted
                                  ? lang === 'vi'
                                    ? `🎉 Tuyệt vời! Bạn đã hoàn thành trọn vẹn cả 4/4 bước của lộ trình ${pathwayCondition}. Bạn có thể xem lại Tiến trình hoặc thực hành lại từ Bước 1 bất cứ lúc nào.`
                                    : `🎉 Completed all 4/4 steps of the ${pathwayCondition} pathway!`
                                  : lang === 'vi'
                                    ? `✓ Đã hoàn thành Bước ${currentStep.stepNumber}/4! Hệ thống đã mở khóa Bước ${res.data.activeStep.stepNumber}/4 cho bạn.`
                                    : `✓ Step ${currentStep.stepNumber}/4 complete! Step ${res.data.activeStep.stepNumber}/4 is now unlocked.`,
                              );
                            } else {
                              setPathwayStatusNote(res.errors.join(' '));
                            }
                          }}
                          style={{
                            minHeight: '46px',
                            padding: '10px 18px',
                            borderRadius: '12px',
                            border: isPathwayFullyDone && currentStep.stepNumber === 4
                              ? '2px solid #166534'
                              : isCurrentStepDone
                                ? '2px solid #15803d'
                                : 'none',
                            backgroundColor:
                              isPathwayFullyDone && currentStep.stepNumber === 4
                                ? '#15803d'
                                : isCurrentStepDone
                                  ? '#16a34a'
                                  : theme.palette.primary,
                            color: isCurrentStepDone ? '#FFFFFF' : (theme.palette.onPrimary ?? '#FFFFFF'),
                            fontWeight: 700,
                            fontSize: '0.9rem',
                            cursor: 'pointer',
                            boxShadow:
                              isPathwayFullyDone && currentStep.stepNumber === 4
                                ? '0 4px 12px rgba(21, 128, 61, 0.28)'
                                : 'none',
                          }}
                        >
                          {isPathwayFullyDone && currentStep.stepNumber === 4
                            ? (lang === 'vi'
                                ? '🎉 Đã hoàn thành trọn vẹn 4/4 bước'
                                : '🎉 All 4/4 Steps Completed')
                            : currentStep.stepNumber < 4
                              ? isCurrentStepDone
                                ? (lang === 'vi'
                                    ? `✓ Đã xong Bước ${currentStep.stepNumber} — Sang Bước ${currentStep.stepNumber + 1} →`
                                    : `✓ Step ${currentStep.stepNumber} Done — Go to Step ${currentStep.stepNumber + 1} →`)
                                : (lang === 'vi'
                                    ? `✓ Hoàn thành Bước ${currentStep.stepNumber} & Mở khóa Bước ${currentStep.stepNumber + 1} →`
                                    : `✓ Complete Step ${currentStep.stepNumber} & Unlock Step ${currentStep.stepNumber + 1} →`)
                              : (lang === 'vi'
                                  ? '🏁 Hoàn thành Bước 4/4 (Trọn vẹn lộ trình)'
                                  : '🏁 Complete Step 4/4')}
                        </button>

                        <button
                          type="button"
                          title={
                            lang === 'vi'
                              ? 'Mở bài tập thực hành chi tiết tương ứng với bước này (có nút quay lại lộ trình)'
                              : 'Open the detailed interactive exercise for this step (with a button to return)'
                          }
                          onClick={() => {
                            setSelectedToolId(currentStep.legacyWebToolId);
                            setToolSavedNotice('');
                            setToolReturnContext({
                              condition: pathwayCondition,
                              stepNumber: currentStep.stepNumber as 1 | 2 | 3 | 4,
                              stepTitle: lang === 'vi' ? currentStep.titleVi : currentStep.titleEn,
                            });
                            setActiveToolkitSubTab('catalog-36');
                            if (typeof window !== 'undefined') {
                              window.setTimeout(() => {
                                toolPracticePanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                              }, 80);
                            }
                          }}
                          style={{
                            minHeight: '46px',
                            padding: '10px 14px',
                            borderRadius: '12px',
                            border: `1px solid ${theme.palette.border}`,
                            backgroundColor: theme.palette.surface,
                            color: theme.palette.textPrimary,
                            fontWeight: 600,
                            fontSize: '0.85rem',
                            cursor: 'pointer',
                          }}
                        >
                          {lang === 'vi'
                            ? `📝 Thực hành sâu hơn (Bài tập Bước ${currentStep.stepNumber})`
                            : `📝 Practice Detailed Worksheet (Step ${currentStep.stepNumber})`}
                        </button>

                        {isPathwayFullyDone && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleSwitchV2Tab('progress')}
                              style={{
                                minHeight: '46px',
                                padding: '10px 14px',
                                borderRadius: '12px',
                                border: '1px solid #15803d',
                                backgroundColor: '#f0fdf4',
                                color: '#166534',
                                fontWeight: 700,
                                fontSize: '0.85rem',
                                cursor: 'pointer',
                              }}
                            >
                              <IconLabel text={lang === 'vi' ? '📊 Xem Tiến trình của bạn →' : '📊 View Your Progress →'} />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                updatePathwayCompletedSteps((prev) => ({
                                  ...prev,
                                  [pathwayCondition]: [],
                                }));
                                setPathwayRequestedStep(1);
                                setPathwayStepNote('');
                                setPathwayStatusNote(
                                  lang === 'vi'
                                    ? '↻ Đã đặt lại lộ trình về Bước 1/4 để bạn thực hành vòng mới.'
                                    : '↻ Pathway reset to Step 1/4 for a fresh practice round.',
                                );
                              }}
                              style={{
                                minHeight: '46px',
                                padding: '10px 14px',
                                borderRadius: '12px',
                                border: `1px solid ${theme.palette.border}`,
                                backgroundColor: theme.palette.surface,
                                color: theme.palette.textSecondary,
                                fontWeight: 600,
                                fontSize: '0.84rem',
                                cursor: 'pointer',
                              }}
                            >
                              {lang === 'vi' ? '↻ Thực hành lại từ Bước 1' : '↻ Practice Again from Step 1'}
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </section>
                );
              })()}

              {/* VIEW 2: 7 Guided Protocols (Only visible when activeToolkitSubTab === 'practice-7') */}
              {activeToolkitSubTab === 'practice-7' && (
                <>
                  {/* Short Friendly Introduction to CBT, DBT, TEAM-CBT */}
                  <div
                    style={{
                      padding: '14px 16px',
                      borderRadius: '14px',
                      backgroundColor: theme.palette.surface,
                      border: `1px solid ${theme.palette.border}`,
                      marginBottom: '14px',
                      fontSize: '0.86rem',
                      lineHeight: 1.55,
                      color: theme.palette.textSecondary,
                    }}
                  >
                    <strong style={{ color: theme.palette.textPrimary, display: 'block', marginBottom: '8px' }}>
                      {lang === 'vi'
                        ? '📖 Giới thiệu nhanh & Tác dụng của từng phương pháp (giúp bạn chọn đúng bài):'
                        : '📖 Quick Guide & Benefits of Each Method:'}
                    </strong>
                    {lang === 'vi' ? (
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '10px' }}>
                        <div style={{ padding: '10px 12px', borderRadius: '10px', backgroundColor: theme.palette.background, border: `1px solid ${theme.palette.border}` }}>
                          <div style={{ fontWeight: 700, color: theme.palette.textPrimary, marginBottom: '4px' }}>
                            📝 CBT (Nhận thức – Hành vi • Bài 1, 2)
                          </div>
                          <div>Nhận diện suy nghĩ tiêu cực hay tự trách để nhìn sự việc khách quan hơn.</div>
                          <div style={{ marginTop: '4px', color: theme.palette.primary, fontWeight: 600 }}>
                            ✓ Tác dụng: Giảm lo âu kéo dài, bớt trầm buồn & kiệt sức, cắt vòng lặp suy nghĩ tiêu cực và lấy lại động lực sống.
                          </div>
                        </div>
                        <div style={{ padding: '10px 12px', borderRadius: '10px', backgroundColor: theme.palette.background, border: `1px solid ${theme.palette.border}` }}>
                          <div style={{ fontWeight: 700, color: theme.palette.textPrimary, marginBottom: '4px' }}>
                            🎯 TEAM-CBT (Gỡ rào cản dịu dàng • Bài 3)
                          </div>
                          <div>Thấu cảm trước khi thay đổi, gỡ bỏ tâm lý ngại bắt đầu hoặc sợ thất bại.</div>
                          <div style={{ marginTop: '4px', color: theme.palette.primary, fontWeight: 600 }}>
                            ✓ Tác dụng: Giảm áp lực phải hoàn hảo, vượt qua trì hoãn, bớt tự phán xét và thấy nhẹ nhàng hơn khi bắt đầu thay đổi.
                          </div>
                        </div>
                        <div style={{ padding: '10px 12px', borderRadius: '10px', backgroundColor: theme.palette.background, border: `1px solid ${theme.palette.border}` }}>
                          <div style={{ fontWeight: 700, color: theme.palette.textPrimary, marginBottom: '4px' }}>
                            🧘 DBT (Điều hòa Cảm xúc • Bài 4, 5, 6, 7)
                          </div>
                          <div>Làm dịu cơn sóng cảm xúc mạnh, kết nối trí tuệ bình an & giao tiếp rõ ràng.</div>
                          <div style={{ marginTop: '4px', color: theme.palette.primary, fontWeight: 600 }}>
                            ✓ Tác dụng: Hạ nhiệt nhanh cơn hoảng loạn hoặc nóng giận, tránh hành động bốc đồng và giữ mối quan hệ lành mạnh hơn.
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div>
                        • <strong>CBT:</strong> Spot unhelpful thoughts — <em>reduces persistent anxiety, low mood, and rumination</em>. • <strong>TEAM-CBT:</strong> Empathy before change — <em>eases perfectionism and procrastination</em>. • <strong>DBT:</strong> Regulate intense emotions — <em>calms acute distress quickly and strengthens communication</em>.
                      </div>
                    )}
                    <div style={{ marginTop: '8px', fontSize: '0.8rem', opacity: 0.9 }}>
                      {lang === 'vi'
                        ? '💡 Mục này gồm 7 lộ trình đi sâu từng bước. Nếu bạn chỉ cần mẹo thực hành nhanh 3–5 phút (trì hoãn, mất ngủ...), hãy chọn mục "🧰 36 Kỹ thuật Nhanh" ngay phía trên.'
                        : '💡 This view offers 7 step-by-step guided protocols. For quick 3–5 minute tools, select "36 Quick Tools" above.'}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '14px' }}>
                    {(
                      [
                        [1, '📝', lang === 'vi' ? '1. Nhật ký Suy nghĩ' : '1. Thought Record', ['RLLA', 'TC'] as const],
                        [2, '🌱', lang === 'vi' ? '2. Kích hoạt Hành vi' : '2. Behavioral Activation', ['TC'] as const],
                        [3, '🎯', lang === 'vi' ? '3. Mục tiêu Nghịch lý' : '3. Paradoxical Agenda', ['RLLA', 'TC'] as const],
                        [4, '🔄', lang === 'vi' ? '4. Hành động Đối lập' : '4. Opposite Action', ['RLLA', 'TC', 'RLLC'] as const],
                        [5, '🧘', lang === 'vi' ? '5. Trí tuệ Wise Mind' : '5. Wise Mind', ['RLLA', 'TC', 'RLLC'] as const],
                        [6, '🔗', lang === 'vi' ? '6. Chuỗi Hành vi' : '6. Chain Analysis', ['RLLA', 'TC', 'RLLC'] as const],
                        [7, '💬', lang === 'vi' ? '7. Giao tiếp DEAR MAN' : '7. DEAR MAN Roleplay', ['RLLA', 'TC', 'RLLC'] as const],
                      ] as const
                    ).map(([num, icon, title, conds]) => {
                      const isSelected = activeProtocolStep === num;
                      return (
                        <button
                          key={num}
                          type="button"
                          onClick={() => setActiveProtocolStep(num)}
                          style={{
                            padding: '7px 13px',
                            borderRadius: '11px',
                            border: isSelected ? `2px solid ${theme.palette.primary}` : `1px solid ${theme.palette.border}`,
                            backgroundColor: isSelected ? theme.palette.primary : theme.palette.surface,
                            color: isSelected ? (theme.palette.onPrimary ?? '#FFFFFF') : theme.palette.textPrimary,
                            fontWeight: 600,
                            fontSize: '0.84rem',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                          }}
                        >
                          <span>{icon} {title}</span>
                          <span style={{ fontSize: '0.7rem', opacity: 0.92 }}>({conds.join('/')})</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* 7 Interactive Guided Protocols Grid (Filtered by activeProtocolStep for low cognitive load) */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: '16px' }}>
                    {/* 1. CBT 7-Step Thought Record with Accuracy Check */}
                    {(activeProtocolStep === 1 || activeProtocolStep === 'all') && (
                      <article
                        style={{
                          padding: '16px',
                          borderRadius: '16px',
                          backgroundColor: theme.palette.surface,
                          border: `1px solid ${theme.palette.border}`,
                        }}
                      >
                        <h3 style={{ marginTop: 0 }}>
                          {lang === 'vi'
                            ? '1. Bảng 7 Bước Ghi Nhận Suy Nghĩ CBT (Kiểm Tra Tính Khách Quan)'
                            : '1. CBT 7-Step Thought Record (with Objective Accuracy Check)'}
                        </h3>

                        <div style={{ marginBottom: '10px' }}>
                          <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '4px' }}>
                            {lang === 'vi' ? 'Bước 1 — Tình huống thực tế (Góc nhìn camera khách quan):' : 'Step 1 — Objective Situation:'}
                          </label>
                          <input
                            type="text"
                            value={trSituation}
                            onChange={(e) => setTrSituation((e.target as HTMLInputElement).value)}
                            className="sanctuary-input"
                            placeholder={
                              lang === 'vi'
                                ? 'Ví dụ: Gửi tin nhắn cho quản lý lúc 14:00, đến 17:00 chưa thấy phản hồi...'
                                : 'e.g., Sent message at 2pm, no reply by 5pm...'
                            }
                            style={{ width: '100%', boxSizing: 'border-box' }}
                          />
                        </div>

                        <div style={{ marginBottom: '10px' }}>
                          <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '4px' }}>
                            {lang === 'vi' ? 'Bước 2 — Suy nghĩ tự động nảy sinh:' : 'Step 2 — Hot Automatic Thought:'}
                          </label>
                          <input
                            type="text"
                            value={trHotThought}
                            onChange={(e) => setTrHotThought((e.target as HTMLInputElement).value)}
                            className="sanctuary-input"
                            placeholder={
                              lang === 'vi'
                                ? 'Ví dụ: Chắc chắn họ nghĩ tôi làm việc kém cỏi và sắp đuổi việc tôi...'
                                : 'e.g., They definitely think I failed completely...'
                            }
                            style={{ width: '100%', boxSizing: 'border-box' }}
                          />
                        </div>

                        {/* Starter Sample Chip when empty */}
                        {!trSituation && !trHotThought && (
                          <div style={{ marginBottom: '12px' }}>
                            <button
                              type="button"
                              onClick={() => {
                                setTrSituation(tr('Gửi tin nhắn công việc lúc 14:00 nhưng đến 17:00 chưa thấy phản hồi.', 'Sent a work message at 2:00 pm and still no reply by 5:00 pm.'));
                                setTrHotThought(tr('Chắc chắn họ nghĩ tôi làm việc kém cỏi và đang khó chịu với tôi.', 'They must think I am bad at my job and are annoyed with me.'));
                              }}
                              style={{
                                padding: '5px 12px',
                                borderRadius: '14px',
                                border: `1px dashed ${theme.palette.border}`,
                                backgroundColor: 'transparent',
                                color: theme.palette.textSecondary,
                                fontSize: '0.8rem',
                                cursor: 'pointer',
                              }}
                            >
                              {lang === 'vi' ? '💡 Thử điền tình huống mẫu' : '💡 Try sample scenario'}
                            </button>
                          </div>
                        )}

                        {thoughtRecordEval.distortions.negative.length > 0 && (
                          <div style={{ fontSize: '0.82rem', marginBottom: '10px' }}>
                            <strong style={{ display: 'block', marginBottom: '4px' }}>
                              {lang === 'vi' ? 'Khuôn mẫu suy nghĩ nhận diện:' : 'Detected Distortions:'}
                            </strong>
                            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                              {thoughtRecordEval.distortions.negative.map((d) => (
                                <span
                                  key={d.id}
                                  style={{
                                    padding: '3px 9px',
                                    borderRadius: '10px',
                                    backgroundColor: 'rgba(121, 114, 152, 0.12)',
                                    color: theme.palette.primary,
                                    fontWeight: 600,
                                    fontSize: '0.78rem',
                                  }}
                                >
                                  {lang === 'vi' ? d.nameVi : d.nameEn}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        <label style={{ display: 'block', margin: '10px 0', fontSize: '0.88rem', fontWeight: 600 }}>
                          <input
                            type="checkbox"
                            checked={trIsObjectivelyTrue}
                            onChange={(e) => setTrIsObjectivelyTrue((e.target as HTMLInputElement).checked)}
                          />{' '}
                          {lang === 'vi'
                            ? 'Kiểm tra tính khách quan: Suy nghĩ này là một sự thật khách quan (mất mát có thật, không thể chối cãi)?'
                            : 'Accuracy Check: Is this thought an objectively true fact (real loss / unavoidable truth)?'}
                        </label>

                        <div
                          style={{
                            padding: '12px 14px',
                            borderRadius: '12px',
                            backgroundColor: trIsObjectivelyTrue ? warnAlertBg : calmAlertBg,
                            color: trIsObjectivelyTrue ? warnAlertText : calmAlertText,
                            fontSize: '0.86rem',
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                            <strong>{lang === 'vi' ? 'Kết quả thẩm định: ' : 'Clinical Outcome: '}</strong>
                            {renderClinicalBadge(thoughtRecordEval.outcome, lang)}
                          </div>
                          <p style={{ margin: 0, lineHeight: 1.5 }}>
                            {lang === 'vi'
                              ? thoughtRecordEval.accuracyCheck.coachingVi
                              : thoughtRecordEval.accuracyCheck.coachingEn}
                          </p>
                        </div>
                      </article>
                    )}

                    {/* 2. CBT Behavioral Activation 6-Step with Mandatory Rest Check & Confidence >= 7/10 */}
                    {(activeProtocolStep === 2 || activeProtocolStep === 'all') && (
                      <article
                        style={{
                          padding: '16px',
                          borderRadius: '16px',
                          backgroundColor: theme.palette.surface,
                          border: `1px solid ${theme.palette.border}`,
                        }}
                      >
                        <h3 style={{ marginTop: 0 }}>
                          {lang === 'vi'
                            ? '2. Kế Hoạch Kích Hoạt Hành Vi CBT 6 Bước (Kiểm Tra Nghỉ Ngơi Sinh Học)'
                            : '2. CBT 6-Step Behavioral Activation (with Rest Check & Confidence Gate)'}
                        </h3>
                        <p style={{ fontSize: '0.82rem', color: theme.palette.textSecondary }}>
                          {lang === 'vi'
                            ? behavioralActivationEval.predictionErrorInsightVi
                            : behavioralActivationEval.predictionErrorInsightEn}
                        </p>

                        <div style={{ marginBottom: '10px' }}>
                          <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '4px' }}>
                            {lang === 'vi' ? 'Bước 1 — Hoạt động bạn muốn thực hiện:' : 'Step 1 — Chosen Activity:'}
                          </label>
                          <input
                            type="text"
                            value={baActivity}
                            onChange={(e) => setBaActivity((e.target as HTMLInputElement).value)}
                            className="sanctuary-input"
                            placeholder={
                              lang === 'vi'
                                ? 'Ví dụ: Đi bộ nhẹ quanh sân đón nắng sáng 10 phút, tưới cây...'
                                : 'e.g., Take a gentle 10-minute walk outside...'
                            }
                            style={{ width: '100%', boxSizing: 'border-box' }}
                          />
                        </div>

                        {!baActivity && (
                          <div style={{ marginBottom: '10px' }}>
                            <button
                              type="button"
                              onClick={() => {
                                setBaActivity(tr('Đi bộ nhẹ quanh sân đón nắng sáng 10 phút', 'A gentle 10-minute walk around the yard in the morning sun'));
                                setBaObstacle(tr('Cảm thấy nặng nề không muốn bước ra khỏi giường', 'Feeling heavy and not wanting to get out of bed'));
                                setBaTwoMinFallback(tr('Mở rèm cửa sổ và đứng hít thở 2 phút', 'Open the curtains and stand breathing for 2 minutes'));
                              }}
                              style={{
                                padding: '5px 12px',
                                borderRadius: '14px',
                                border: `1px dashed ${theme.palette.border}`,
                                backgroundColor: 'transparent',
                                color: theme.palette.textSecondary,
                                fontSize: '0.8rem',
                                cursor: 'pointer',
                              }}
                            >
                              {lang === 'vi' ? '💡 Thử gợi ý mẫu: Đi bộ nhẹ đón nắng' : '💡 Try sample activity'}
                            </button>
                          </div>
                        )}

                        <label style={{ display: 'block', margin: '8px 0', fontSize: '0.88rem', fontWeight: 600 }}>
                          <input
                            type="checkbox"
                            checked={baNeedsRest}
                            onChange={(e) => setBaNeedsRest((e.target as HTMLInputElement).checked)}
                          />{' '}
                          {lang === 'vi'
                            ? 'Bước 2 — KIỂM TRA NGHỈ NGƠI: Cơ thể đang kiệt sức sinh học / thiếu ngủ, cần Nghỉ Ngơi Không Áy Náy?'
                            : 'Step 2 — REST CHECK: Are you biologically exhausted / ill / sleep-deprived and in need of Guilt-Free Rest?'}
                        </label>

                        <label style={{ display: 'block', margin: '8px 0', fontSize: '0.88rem' }}>
                          {lang === 'vi'
                            ? 'Bước 4 — Mức độ tự tin thực hiện (Thang 0–10, tối thiểu cần 7/10): '
                            : 'Step 4 — Confidence rating to complete (0-10, requires >= 7/10): '}
                          <input
                            type="number"
                            min={1}
                            max={10}
                            value={baConfidence}
                            onChange={(e) => setBaConfidence(Number((e.target as HTMLInputElement).value))}
                            style={{ width: '55px', marginLeft: '6px' }}
                          />
                        </label>

                        <div
                          style={{
                            padding: '12px 14px',
                            borderRadius: '12px',
                            backgroundColor: resultSurfaceBg,
                            color: resultSurfaceText,
                            border: `1px solid ${resultSurfaceBorder}`,
                            fontSize: '0.86rem',
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                            <strong>{lang === 'vi' ? 'Kết quả định hướng: ' : 'Outcome: '}</strong>
                            {renderClinicalBadge(behavioralActivationEval.outcome, lang)}
                          </div>
                          <p style={{ margin: 0, lineHeight: 1.5 }}>
                            {!behavioralActivationEval.confidencePassed
                              ? lang === 'vi'
                                ? behavioralActivationEval.requireMicroShrinkPromptVi
                                : behavioralActivationEval.requireMicroShrinkPromptEn
                              : lang === 'vi'
                                ? behavioralActivationEval.ifThenPlan
                                : behavioralActivationEval.ifThenPlanEn}
                          </p>
                        </div>
                      </article>
                    )}

                    {/* 3. TEAM-CBT Paradoxical Agenda Setting */}
                    {(activeProtocolStep === 3 || activeProtocolStep === 'all') && (
                      <article
                        style={{
                          padding: '16px',
                          borderRadius: '16px',
                          backgroundColor: theme.palette.surface,
                          border: `1px solid ${theme.palette.border}`,
                        }}
                      >
                        <h3 style={{ marginTop: 0 }}>
                          {lang === 'vi'
                            ? '3. Khám Phá Mặt Tích Cực Của Cảm Xúc & Hạ Nhiệt Lo Âu'
                            : '3. TEAM-CBT Paradoxical Agenda Setting (Magic Dial)'}
                        </h3>
                        <p style={{ fontSize: '0.88rem', lineHeight: 1.55 }}>
                          {lang === 'vi' ? pasEval.summaryVi : pasEval.summaryEn}
                        </p>
                        <label style={{ fontSize: '0.88rem' }}>
                          {lang === 'vi'
                            ? 'Mức lo âu bạn mong muốn giữ lại để duy trì sự cẩn thận (%): '
                            : 'Target anxiety level you wish to keep (%): '}
                          <input
                            type="number"
                            min={10}
                            max={80}
                            value={pasMagicDialTarget}
                            onChange={(e) => setPasMagicDialTarget(Number((e.target as HTMLInputElement).value))}
                            style={{ width: '60px', marginLeft: '6px', marginRight: '4px' }}
                          />
                          %
                        </label>
                      </article>
                    )}

                    {/* 4. DBT Opposite Action (4 steps with Justified Check) */}
                    {(activeProtocolStep === 4 || activeProtocolStep === 'all') && (
                      <article
                        style={{
                          padding: '16px',
                          borderRadius: '16px',
                          backgroundColor: theme.palette.surface,
                          border: `1px solid ${theme.palette.border}`,
                        }}
                      >
                        <h3 style={{ marginTop: 0 }}>
                          {lang === 'vi'
                            ? '4. Hành Động Đối Lập DBT (Kiểm Tra Mối Nguy Hiểm Thực Tế)'
                            : '4. DBT Opposite Action (with Objective Danger Gate)'}
                        </h3>
                        <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.88rem' }}>
                          <input
                            type="checkbox"
                            checked={oaRealDanger}
                            onChange={(e) => setOaRealDanger((e.target as HTMLInputElement).checked)}
                          />{' '}
                          {lang === 'vi'
                            ? 'Bước 3 — KIỂM TRA MỐI NGUY: Tình huống có nguy cơ thực tế tới tính mạng, bạo lực hay sự an toàn của bạn không?'
                            : 'Step 3 — DANGER CHECK: Is there real-world, objective danger or physical unsafety in this situation?'}
                        </label>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                          <strong>{lang === 'vi' ? 'Kết quả định hướng: ' : 'Outcome: '}</strong>
                          {renderClinicalBadge(oppositeActionEval.outcome, lang)}
                        </div>
                        <p style={{ fontSize: '0.88rem', margin: 0, lineHeight: 1.55 }}>
                          {lang === 'vi' ? oppositeActionEval.directiveVi : oppositeActionEval.directiveEn}
                        </p>
                      </article>
                    )}

                    {/* 5. DBT Wise Mind (6 steps with Harsh Self-Critic Guard & "Nothing yet") */}
                    {(activeProtocolStep === 5 || activeProtocolStep === 'all') && (
                      <article
                        style={{
                          padding: '16px',
                          borderRadius: '16px',
                          backgroundColor: theme.palette.surface,
                          border: `1px solid ${theme.palette.border}`,
                        }}
                      >
                        <h3 style={{ marginTop: 0 }}>
                          {lang === 'vi'
                            ? '5. Trí Tuệ Sáng Suốt Wise Mind (Bảo Vệ Khỏi Phán Xét Tiêu Cực)'
                            : '5. DBT Wise Mind (with Self-Critic Guard)'}
                        </h3>
                        <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '6px' }}>
                          {lang === 'vi'
                            ? 'Bước 3 — Tiếng nói lý trí (Góc nhìn thực tế, công bằng với bản thân):'
                            : 'Step 3 (Reasonable Mind — Realistic, balanced perspective):'}
                          <input
                            type="text"
                            value={wmReasonableText}
                            onChange={(e) => setWmReasonableText((e.target as HTMLInputElement).value)}
                            className="sanctuary-input"
                            placeholder={
                              lang === 'vi'
                                ? 'Ví dụ: Nếu nhận thêm việc lúc này sẽ thiếu thời gian ngủ; nếu từ chối thì sức khỏe ổn định hơn...'
                                : 'e.g., Taking more work will reduce sleep; declining keeps routine stable...'
                            }
                            style={{ width: '100%', marginTop: '4px', boxSizing: 'border-box' }}
                          />
                        </label>
                        {!wmReasonableText && (
                          <div style={{ marginBottom: '8px' }}>
                            <button
                              type="button"
                              onClick={() =>
                                setWmReasonableText(tr('Nếu nhận thêm việc lúc này sẽ thiếu thời gian ngủ; nếu từ chối thì giữ được nhịp sinh học ổn định.', 'If I take on more work now I will not have enough time to sleep; if I say no, I keep my daily rhythm steady.'))
                              }
                              style={{
                                padding: '4px 10px',
                                borderRadius: '12px',
                                border: `1px dashed ${theme.palette.border}`,
                                backgroundColor: 'transparent',
                                color: theme.palette.textSecondary,
                                fontSize: '0.78rem',
                                cursor: 'pointer',
                              }}
                            >
                              {lang === 'vi' ? '💡 Thử tiếng nói lý trí mẫu' : '💡 Try sample reasonable thought'}
                            </button>
                          </div>
                        )}
                        <p style={{ fontSize: '0.82rem', color: wiseMindEval.criticGuard.isSelfCriticDisguised ? '#e11d48' : theme.palette.primary }}>
                          {lang === 'vi'
                            ? wiseMindEval.criticGuard.reframePromptVi
                            : wiseMindEval.criticGuard.reframePromptEn}
                        </p>
                        <p style={{ fontSize: '0.88rem', lineHeight: 1.55 }}>
                          {lang === 'vi' ? wiseMindEval.closingSummaryVi : wiseMindEval.closingSummaryEn}
                        </p>
                      </article>
                    )}

                    {/* 6. DBT Chain Analysis (6 steps + Hard Stops for self-harm/victimization + Shame Protocol) */}
                    {(activeProtocolStep === 6 || activeProtocolStep === 'all') && (
                      <article
                        style={{
                          padding: '16px',
                          borderRadius: '16px',
                          backgroundColor: theme.palette.surface,
                          border: `1px solid ${theme.palette.border}`,
                        }}
                      >
                        <h3 style={{ marginTop: 0 }}>
                          {lang === 'vi'
                            ? '6. Phân Tích Chuỗi Hành Vi DBT (Nhận Diện Tác Nhân & Phục Hồi)'
                            : '6. DBT Behavioral Chain Analysis (Vulnerabilities, Links & Repair)'}
                        </h3>
                        <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '6px' }}>
                          {lang === 'vi'
                            ? 'Bước 1 — Hành vi bạn muốn cùng Haven tìm hiểu và tháo gỡ:'
                            : 'Step 1 — Target behavior to analyze with Haven:'}
                          <input
                            type="text"
                            value={caTargetBehavior}
                            onChange={(e) => setCaTargetBehavior((e.target as HTMLInputElement).value)}
                            className="sanctuary-input"
                            placeholder={
                              lang === 'vi'
                                ? 'Ví dụ: Thức khuya lướt điện thoại đến 2 giờ sáng, ăn đồ ngọt mất kiểm soát...'
                                : 'e.g., Staying up late scrolling until 2am...'
                            }
                            style={{ width: '100%', marginTop: '4px', boxSizing: 'border-box' }}
                          />
                        </label>
                        {!caTargetBehavior && (
                          <div style={{ marginBottom: '8px' }}>
                            <button
                              type="button"
                              onClick={() =>
                                setCaTargetBehavior(tr('Thức đến 2 giờ sáng lướt mạng và đặt mua đồ công nghệ không cần thiết', 'Staying up until 2 am scrolling and ordering tech I do not need'))
                              }
                              style={{
                                padding: '4px 10px',
                                borderRadius: '12px',
                                border: `1px dashed ${theme.palette.border}`,
                                backgroundColor: 'transparent',
                                color: theme.palette.textSecondary,
                                fontSize: '0.78rem',
                                cursor: 'pointer',
                              }}
                            >
                              {lang === 'vi' ? '💡 Thử hành vi mẫu: Thức khuya mua sắm' : '💡 Try sample behavior'}
                            </button>
                          </div>
                        )}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                          <strong>{lang === 'vi' ? 'Kết quả phân tích: ' : 'Outcome: '}</strong>
                          {renderClinicalBadge(chainAnalysisEval.outcome, lang)}
                        </div>
                        <p style={{ fontSize: '0.88rem', margin: 0, lineHeight: 1.55 }}>
                          {lang === 'vi' ? chainAnalysisEval.summaryVi : chainAnalysisEval.summaryEn}
                        </p>
                      </article>
                    )}

                    {/* 7. DBT DEAR MAN + TEAM-CBT EAR with Interactive AI Roleplay Rehearsal */}
                    {(activeProtocolStep === 7 || activeProtocolStep === 'all') && (
                      <article
                        style={{
                          padding: '16px',
                          borderRadius: '16px',
                          backgroundColor: theme.palette.surface,
                          border: `1px solid ${theme.palette.border}`,
                          gridColumn: '1 / -1',
                        }}
                      >
                        <h3 style={{ marginTop: 0 }}>
                          {lang === 'vi'
                            ? '7. Giao Tiếp Quyết Đoán DEAR MAN + 5 Bí Quyết EAR & Tập Dượt Cùng AI'
                            : '7. DBT DEAR MAN + 5 EAR Communication Secrets & AI Roleplay'}
                        </h3>
                        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap', marginBottom: '8px' }}>
                          <span style={{ fontSize: '0.88rem' }}>
                            {lang === 'vi' ? 'Mức độ thử thách của người đối thoại trong kịch bản:' : 'Partner resistance level in roleplay:'}
                          </span>
                          {(['softer', 'moderate', 'harder'] as const).map((resLvl) => (
                            <button
                              key={resLvl}
                              type="button"
                              onClick={() => setDmResistance(resLvl)}
                              style={{
                                padding: '5px 12px',
                                backgroundColor: dmResistance === resLvl ? theme.palette.primary : 'transparent',
                                color: dmResistance === resLvl ? (theme.palette.onPrimary ?? '#FFFFFF') : theme.palette.textPrimary,
                                border: `1px solid ${theme.palette.border}`,
                                borderRadius: '8px',
                                cursor: 'pointer',
                                fontWeight: 600,
                                fontSize: '0.82rem',
                              }}
                            >
                              {resLvl === 'softer'
                                ? (lang === 'vi' ? 'DỊU DÀNG' : 'SOFTER')
                                : resLvl === 'moderate'
                                  ? (lang === 'vi' ? 'TIÊU CHUẨN' : 'MODERATE')
                                  : (lang === 'vi' ? 'THỬ THÁCH' : 'FIRMER')}
                            </button>
                          ))}
                        </div>
                        <p style={{ fontSize: '0.88rem' }}>
                          <strong>{lang === 'vi' ? 'Kịch bản DEAR MAN hoàn chỉnh: ' : 'Assembled DEAR MAN Script: '}</strong> &ldquo;{dearManEval.assembledScript}&rdquo;
                        </p>
                        <p style={{ fontSize: '0.88rem', padding: '12px', backgroundColor: 'rgba(121, 114, 152, 0.08)', borderRadius: '8px', borderLeft: `3px solid ${theme.palette.primary}` }}>
                          {lang === 'vi' ? dearManEval.roleplayPartnerReplyVi : dearManEval.roleplayPartnerReplyEn}
                        </p>
                        <p style={{ fontSize: '0.84rem' }}>
                          <strong>{lang === 'vi' ? 'Góp ý sau phiên đóng vai: ' : 'Post-Roleplay Coaching: '}</strong>{' '}
                          {lang === 'vi' ? `${dearManEval.coachingStrengthVi} | ${dearManEval.coachingTweakVi}` : `${dearManEval.coachingStrengthEn} | ${dearManEval.coachingTweakEn}`}
                        </p>
                      </article>
                    )}
                  </div>
                </>
              )}

              {/* 1. Interactive Self-Care Exercises Hub (Clean grid, no nested scroll, no dev jargon) */}
              {(activeToolkitSubTab === 'catalog-36' || activeToolkitSubTab === 'all') && (
                <section
                  style={{
                    padding: '20px',
                    borderRadius: '16px',
                    backgroundColor: theme.palette.surface,
                    border: `1px solid ${theme.palette.border}`,
                    marginBottom: '16px',
                  }}
                >
                  {toolReturnContext && (
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '10px',
                        padding: '12px 14px',
                        marginBottom: '14px',
                        borderRadius: '12px',
                        backgroundColor: activeContainerBg,
                        border: `1px solid ${theme.palette.primary}`,
                      }}
                    >
                      <div style={{ fontSize: '0.86rem', color: theme.palette.textPrimary, lineHeight: 1.45, flex: '1 1 240px' }}>
                        <strong>
                          {lang === 'vi'
                            ? `🧭 Đang thực hành bài tập chi tiết cho Bước ${toolReturnContext.stepNumber}/4:`
                            : `🧭 Practicing worksheet for Step ${toolReturnContext.stepNumber}/4:`}
                        </strong>{' '}
                        {toolReturnContext.stepTitle}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setPathwayCondition(toolReturnContext.condition);
                          setPathwayRequestedStep(toolReturnContext.stepNumber);
                          setActiveToolkitSubTab('pathway-4-step');
                          setToolReturnContext(null);
                        }}
                        style={{
                          minHeight: '42px',
                          padding: '8px 14px',
                          borderRadius: '10px',
                          border: `1px solid ${theme.palette.primary}`,
                          backgroundColor: theme.palette.surface,
                          color: theme.palette.primary,
                          fontWeight: 700,
                          fontSize: '0.84rem',
                          cursor: 'pointer',
                        }}
                      >
                        {lang === 'vi'
                          ? `← Quay lại Lộ trình (Bước ${toolReturnContext.stepNumber}/4)`
                          : `← Back to Pathway (Step ${toolReturnContext.stepNumber}/4)`}
                      </button>
                    </div>
                  )}

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' }}>
                    <h3 style={{ margin: 0 }}>
                      {lang === 'vi'
                        ? 'Thư Viện Bài Tập Tự Lực Tâm Lý (3–5 phút mỗi bài)'
                        : 'Guided Self-Care Exercises (3–5 minutes each)'}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setShowAll36Tools(!showAll36Tools)}
                      style={{
                        padding: '5px 12px',
                        borderRadius: '10px',
                        border: `1px solid ${theme.palette.border}`,
                        backgroundColor: 'transparent',
                        color: theme.palette.primary,
                        fontSize: '0.84rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      {showAll36Tools
                        ? (lang === 'vi' ? 'Thu gọn danh sách (Hiện 9 bài tiêu biểu)' : 'Show Top 9 Exercises')
                        : (lang === 'vi' ? `Xem đầy đủ cả ${WEB_36_CBT_TOOLS.length} bài tập →` : `View All ${WEB_36_CBT_TOOLS.length} Exercises →`)}
                    </button>
                  </div>

                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '14px' }}>
                    {(
                      [
                        'ALL',
                        'Anxiety & ERP',
                        'Depression & TEAM-CBT',
                        'DBT Distress & Regulation',
                        'Work & Burnout',
                        'Bipolar & IPSRT',
                      ] as const
                    ).map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedToolCategory(cat)}
                        style={{
                          padding: '6px 13px',
                          borderRadius: '10px',
                          border: `1px solid ${theme.palette.border}`,
                          backgroundColor: selectedToolCategory === cat ? theme.palette.primary : 'transparent',
                          color: selectedToolCategory === cat ? (theme.palette.onPrimary ?? '#FFFFFF') : theme.palette.textPrimary,
                          fontWeight: 600,
                          fontSize: '0.85rem',
                          cursor: 'pointer',
                        }}
                      >
                        {cat === 'ALL'
                          ? (lang === 'vi' ? 'Gợi ý tiêu biểu' : 'Featured')
                          : cat === 'Anxiety & ERP'
                            ? (lang === 'vi' ? 'Làm dịu Lo âu' : 'Anxiety Relief')
                            : cat === 'Depression & TEAM-CBT'
                              ? (lang === 'vi' ? 'Vượt qua Trầm cảm' : 'Depression Recovery')
                              : cat === 'Bipolar & IPSRT'
                                ? (lang === 'vi' ? 'Ổn định Nhịp sinh học' : 'Daily Rhythm')
                                : cat === 'DBT Distress & Regulation'
                                  ? (lang === 'vi' ? 'Cân bằng Cảm xúc' : 'Emotion Balance')
                                  : (lang === 'vi' ? 'Công việc & Kiệt sức' : 'Work & Burnout')}
                      </button>
                    ))}
                  </div>

                  {/* Clean Grid without nested scrollbar */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '10px', marginBottom: '18px' }}>
                    {(selectedToolCategory === 'ALL' && !showAll36Tools
                      ? filtered36Tools.slice(0, 9)
                      : filtered36Tools
                    ).map((tool) => {
                      const cleanTitleVi = stripCatalogNumberPrefix(tool.titleVi.replace(/\s*\([^)]*\)/g, ''));
                      const cleanTitleEn = stripCatalogNumberPrefix(tool.titleEn);
                      const condBadges = resolveApplicableConditionCodes(tool.id);
                      return (
                        <button
                          key={tool.id}
                          type="button"
                          onClick={() => {
                            setSelectedToolId(tool.id);
                            setToolSavedNotice('');
                            if (typeof window !== 'undefined') {
                              window.setTimeout(() => {
                                toolPracticePanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                              }, 50);
                            }
                          }}
                          style={{
                            textAlign: 'left',
                            padding: '12px 14px',
                            borderRadius: '12px',
                            border:
                              selectedToolId === tool.id
                                ? `2px solid ${theme.palette.primary}`
                                : `1px solid ${theme.palette.border}`,
                            backgroundColor: selectedToolId === tool.id ? resultSurfaceBg : theme.palette.surface,
                            color: theme.palette.textPrimary,
                            cursor: 'pointer',
                            transition: 'all 0.15s ease',
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '6px', marginBottom: '5px' }}>
                            <strong style={{ fontSize: '0.92rem', display: 'block' }}>
                              {lang === 'vi' ? cleanTitleVi : cleanTitleEn}
                            </strong>
                            <ConditionSuitabilityBadges codes={condBadges} lang={lang} />
                          </div>
                          <div style={{ fontSize: '0.8rem', color: theme.palette.textSecondary }}>
                            ⏱️ {tool.durationMinutes} {lang === 'vi' ? 'phút thực hành' : 'min'} •{' '}
                            {lang === 'vi'
                              ? tool.category === 'Anxiety & ERP'
                                ? 'Làm dịu lo âu'
                                : tool.category === 'Depression & TEAM-CBT'
                                  ? 'Khi buồn, kiệt sức'
                                  : tool.category === 'Bipolar & IPSRT'
                                    ? 'Giữ tâm trạng & giấc ngủ ổn định'
                                    : tool.category === 'DBT Distress & Regulation'
                                      ? 'Cân bằng Cảm xúc'
                                      : 'Công việc & Kiệt sức'
                              : tool.category}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div ref={toolPracticePanelRef} style={{ paddingTop: '14px', borderTop: `1px solid ${theme.palette.border}` }}>
                    <label style={{ display: 'block', fontSize: '0.92rem', fontWeight: 600, marginBottom: '8px' }}>
                      {lang === 'vi'
                        ? `🌱 Thực hành bài tập "${stripCatalogNumberPrefix(toolExecutionResult.tool.titleVi.replace(/\s*\([^)]*\)/g, ''))}":`
                        : `🌱 Practice "${stripCatalogNumberPrefix(toolExecutionResult.tool.titleEn)}":`}
                    </label>
                    <textarea
                      rows={2}
                      value={toolUserInput}
                      onChange={(e) => {
                        setToolUserInput((e.target as HTMLTextAreaElement).value);
                        if (toolSavedNotice) setToolSavedNotice('');
                      }}
                      className="sanctuary-input"
                      placeholder={
                        lang === 'vi'
                          ? 'Nhập tình huống hoặc suy nghĩ của bạn vào đây để nhận gợi ý từng bước...'
                          : 'Type your thought or situation here to get step-by-step guidance...'
                      }
                      style={{ width: '100%', boxSizing: 'border-box', marginBottom: '10px', fontSize: '0.94rem' }}
                    />

                    {toolUserInput.trim().length === 0 ? (
                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                        <span style={{ fontSize: '0.84rem', color: theme.palette.textSecondary }}>
                          {lang === 'vi' ? '💡 Gợi ý tình huống mẫu:' : '💡 Sample situation:'}
                        </span>
                        {(lang === 'vi'
                          ? [
                            'Mình sợ làm một mình sẽ chẳng có niềm vui và dễ bỏ cuộc.',
                            'Công việc nhiều quá khiến mình trì hoãn chưa dám bắt đầu.',
                          ]
                          : [
                            'I worry that doing this alone will bring no joy.',
                            'The task feels too overwhelming to start.',
                          ]
                        ).map((sample) => (
                          <button
                            key={sample}
                            type="button"
                            onClick={() => {
                              setToolUserInput(sample);
                              setToolSavedNotice('');
                            }}
                            style={{
                              padding: '6px 12px',
                              borderRadius: '16px',
                              border: `1px solid ${theme.palette.border}`,
                              backgroundColor: theme.palette.background,
                              color: theme.palette.textPrimary,
                              fontSize: '0.83rem',
                              cursor: 'pointer',
                            }}
                          >
                            {sample}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <>
                        <div
                          style={{
                            padding: '14px 16px',
                            borderRadius: '14px',
                            backgroundColor: resultSurfaceBg,
                            color: resultSurfaceText,
                            border: `1px solid ${resultSurfaceBorder}`,
                            fontSize: '0.92rem',
                            lineHeight: 1.55,
                            marginBottom: '12px',
                          }}
                        >
                          <p style={{ margin: '0 0 8px 0' }}>
                            <strong style={{ color: resultAccentColor }}>
                              {lang === 'vi' ? '🌿 Góc nhìn gợi mở: ' : '🌿 Gentle Reframe: '}
                            </strong>
                            {(lang === 'vi'
                              ? toolExecutionResult.reframeOrActionCardVi
                              : toolExecutionResult.reframeOrActionCardEn
                            ).replace(/^\[#\d+[^\]]*\]\s*/g, '')}
                          </p>
                          <p style={{ margin: 0, color: theme.palette.accent, fontWeight: 600 }}>
                            <strong>{lang === 'vi' ? '🌱 Bước nhỏ tiếp theo (5 phút): ' : '🌱 Next 5-Minute Step: '}</strong>
                            {lang === 'vi'
                              ? 'Hãy thử bắt đầu chỉ trong 5 phút với một hành động nhỏ nhất, không áp lực phải hoàn hảo.'
                              : toolExecutionResult.nextMicroStepEn}
                          </p>
                        </div>

                        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
                          <button
                            type="button"
                            onClick={() => {
                              const cleanToolTitle = stripCatalogNumberPrefix(
                                lang === 'vi'
                                  ? toolExecutionResult.tool.titleVi.replace(/\s*\([^)]*\)/g, '')
                                  : toolExecutionResult.tool.titleEn,
                              );
                              setCompletedToolsHistory((prev) => [
                                {
                                  id: toolExecutionResult.tool.id,
                                  title: cleanToolTitle,
                                  input: toolUserInput.trim(),
                                  savedAt: new Date().toLocaleTimeString(lang === 'vi' ? 'vi-VN' : 'en-US', {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  }),
                                },
                                ...prev.slice(0, 19),
                              ]);
                              setToolSavedNotice(
                                lang === 'vi'
                                  ? `✓ Đã lưu & hoàn thành bài tập "${cleanToolTitle}" (${completedToolsHistory.length + 1} bài đã tập hôm nay).`
                                  : `✓ Saved & completed "${cleanToolTitle}" (${completedToolsHistory.length + 1} practiced today).`,
                              );
                            }}
                            style={{
                              minHeight: '44px',
                              padding: '10px 16px',
                              borderRadius: '12px',
                              border: 'none',
                              backgroundColor: toolSavedNotice ? '#15803d' : theme.palette.primary,
                              color: (theme.palette.onPrimary ?? '#FFFFFF'),
                              fontWeight: 700,
                              fontSize: '0.88rem',
                              cursor: 'pointer',
                            }}
                          >
                            {toolSavedNotice
                              ? (lang === 'vi' ? '✓ Đã lưu bài tập hôm nay' : '✓ Saved for Today')
                              : (lang === 'vi' ? '✓ Lưu & Hoàn thành bài tập' : '✓ Save & Complete Exercise')}
                          </button>

                          {toolReturnContext && (
                            <button
                              type="button"
                              onClick={() => {
                                const res = completeProgressivePathwayStep(
                                  toolReturnContext.condition,
                                  pathwayCompletedSteps[toolReturnContext.condition] ?? [],
                                  toolReturnContext.stepNumber,
                                );
                                if (res.valid && res.data) {
                                  updatePathwayCompletedSteps((prev) => ({
                                    ...prev,
                                    [toolReturnContext.condition]: res.data!.completedSteps,
                                  }));
                                  setPathwayCondition(toolReturnContext.condition);
                                  setPathwayRequestedStep(res.data.activeStep.stepNumber);
                                  setPathwayStatusNote(
                                    res.data.isPathwayCompleted
                                      ? lang === 'vi'
                                        ? `🎉 Tuyệt vời! Bạn đã hoàn thành trọn vẹn cả 4/4 bước của lộ trình ${toolReturnContext.condition}.`
                                        : `🎉 Completed all 4/4 steps of ${toolReturnContext.condition}!`
                                      : lang === 'vi'
                                        ? `✓ Đã xong Bước ${toolReturnContext.stepNumber}/4 từ bảng thực hành! Hệ thống đã mở khóa Bước ${res.data.activeStep.stepNumber}/4.`
                                        : `✓ Step ${toolReturnContext.stepNumber}/4 complete! Step ${res.data.activeStep.stepNumber}/4 unlocked.`,
                                  );
                                }
                                setActiveToolkitSubTab('pathway-4-step');
                                setToolReturnContext(null);
                              }}
                              style={{
                                minHeight: '44px',
                                padding: '10px 16px',
                                borderRadius: '12px',
                                border: '1px solid #15803d',
                                backgroundColor: '#f0fdf4',
                                color: '#166534',
                                fontWeight: 700,
                                fontSize: '0.86rem',
                                cursor: 'pointer',
                              }}
                            >
                              {lang === 'vi'
                                ? `← Quay lại & Đánh dấu xong Bước ${toolReturnContext.stepNumber}/4`
                                : `← Return & Mark Step ${toolReturnContext.stepNumber}/4 Done`}
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => {
                              setToolUserInput('');
                              setToolSavedNotice('');
                            }}
                            style={{
                              minHeight: '44px',
                              padding: '10px 14px',
                              borderRadius: '12px',
                              border: `1px solid ${theme.palette.border}`,
                              backgroundColor: theme.palette.surface,
                              color: theme.palette.textSecondary,
                              fontWeight: 600,
                              fontSize: '0.84rem',
                              cursor: 'pointer',
                            }}
                          >
                            {lang === 'vi' ? '↻ Xóa nhập lại' : '↻ Clear'}
                          </button>
                        </div>
                      </>
                    )}

                    {toolSavedNotice && (
                      <div
                        role="status"
                        style={{
                          marginTop: '10px',
                          padding: '10px 12px',
                          borderRadius: '10px',
                          backgroundColor: '#f0fdf4',
                          border: '1px solid #86efac',
                          color: '#166534',
                          fontSize: '0.86rem',
                          fontWeight: 700,
                        }}
                      >
                        {toolSavedNotice}
                      </div>
                    )}
                  </div>
                </section>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 310px), 1fr))', gap: '16px' }}>
                {/* 2. TEAM-CBT Pleasure-Predicting & Mastery/Pleasure (M/P) Sheet */}
                {(activeToolkitSubTab === 'mp-sheet' || activeToolkitSubTab === 'all') && (
                  <section
                    style={{
                      padding: '16px',
                      borderRadius: '10px',
                      backgroundColor: theme.palette.surface,
                      border: `1px solid ${theme.palette.border}`,
                    }}
                  >
                    <h3>
                      {lang === 'vi'
                        ? '2. Bảng Dự Đoán Niềm Vui & Mức Độ Thành Thạo (TEAM-CBT M/P Sheet)'
                        : '2. Pleasure-Predicting & Mastery Sheet (TEAM-CBT M/P Sheet)'}
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.85rem' }}>
                      <label>
                        {lang === 'vi' ? 'Bối cảnh thực hiện:' : 'Companion Context:'}{' '}
                        <select
                          value={mpAloneCompanion}
                          onChange={(e) => setMpAloneCompanion((e.target as HTMLSelectElement).value as CompanionContext)}
                        >
                          <option value="alone_self">{lang === 'vi' ? 'Một mình / Tự thân' : 'Alone / Self'}</option>
                          <option value="with_others">{lang === 'vi' ? 'Cùng người khác' : 'With Others'}</option>
                        </select>
                      </label>
                      <label>
                        {lang === 'vi'
                          ? `Dự đoán Niềm vui: ${mpPredPleasure}% → Thực tế: ${mpActPleasure}%`
                          : `Predicted Pleasure: ${mpPredPleasure}% → Actual: ${mpActPleasure}%`}
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={mpActPleasure}
                          onChange={(e) => setMpActPleasure(Number((e.target as HTMLInputElement).value))}
                          style={{ width: '100%' }}
                        />
                      </label>
                      <label>
                        {lang === 'vi'
                          ? `Dự đoán Cảm giác Thành thạo: ${mpPredMastery}% → Thực tế: ${mpActMastery}%`
                          : `Predicted Mastery: ${mpPredMastery}% → Actual: ${mpActMastery}%`}
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={mpActMastery}
                          onChange={(e) => setMpActMastery(Number((e.target as HTMLInputElement).value))}
                          style={{ width: '100%' }}
                        />
                      </label>
                    </div>
                    <p style={{ fontSize: '0.85rem', marginTop: '10px' }}>
                      {lang === 'vi'
                        ? pleasurePredictingEval.clinicalInsightVi
                        : pleasurePredictingEval.clinicalInsightEn}
                    </p>
                  </section>
                )}

                {/* 3. David Burns Anti-Procrastination 5-Minute Sheet */}
                {(activeToolkitSubTab === 'anti-procrastination' || activeToolkitSubTab === 'all') && (
                  <section
                    style={{
                      padding: '16px',
                      borderRadius: '10px',
                      backgroundColor: theme.palette.surface,
                      border: `1px solid ${theme.palette.border}`,
                    }}
                  >
                    <h3>
                      {lang === 'vi'
                        ? '3. Bảng Vượt Trì Hoãn 5 Phút (David Burns)'
                        : '3. 5-Minute Anti-Procrastination Sheet (David Burns)'}
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.85rem' }}>
                      <label>
                        {lang === 'vi'
                          ? `Độ khó dự đoán (${apPredDiff}%) vs. Độ khó thực tế sau 5 phút (${apActDiff}%):`
                          : `Predicted Difficulty (${apPredDiff}%) vs. Actual after 5 min (${apActDiff}%):`}
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={apActDiff}
                          onChange={(e) => setApActDiff(Number((e.target as HTMLInputElement).value))}
                          style={{ width: '100%' }}
                        />
                      </label>
                      <label>
                        {lang === 'vi'
                          ? `Hài lòng dự đoán (${apPredSat}%) vs. Hài lòng thực tế (${apActSat}%):`
                          : `Predicted Satisfaction (${apPredSat}%) vs. Actual Satisfaction (${apActSat}%):`}
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={apActSat}
                          onChange={(e) => setApActSat(Number((e.target as HTMLInputElement).value))}
                          style={{ width: '100%' }}
                        />
                      </label>
                    </div>
                    <p style={{ fontSize: '0.85rem', marginTop: '10px' }}>
                      {lang === 'vi' ? antiProcrastinationEval.coachingVi : antiProcrastinationEval.coachingEn}
                    </p>
                  </section>
                )}

                {/* 4. Uncovering 23 Self-Defeating Beliefs (Downward Arrow + Cost-Benefit Analysis) */}
                {(activeToolkitSubTab === 'downward-arrow' || activeToolkitSubTab === 'all') && (
                  <section
                    style={{
                      padding: '16px',
                      borderRadius: '10px',
                      backgroundColor: theme.palette.surface,
                      border: `1px solid ${theme.palette.border}`,
                    }}
                  >
                    <h3>
                      {lang === 'vi'
                        ? `4. Kỹ Thuật Mũi Tên Đi Xuống — Khám Phá ${SELF_DEFEATING_BELIEFS_23_CATALOG.length} Niềm Tin Cốt Lõi Tự Hại & Cân Nhắc Lợi - Hại`
                        : `4. Downward Arrow Technique — Uncover ${SELF_DEFEATING_BELIEFS_23_CATALOG.length} Self-Defeating Beliefs & Cost-Benefit`}
                    </h3>
                    <div style={{ fontSize: '0.84rem', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <div>
                        <strong>{lang === 'vi' ? 'Suy nghĩ ban đầu:' : 'Initial Thought:'}</strong> {daInitialThought}
                      </div>
                      <div>
                        <strong>{lang === 'vi' ? '↓ Nếu điều đó là thật, nó có ý nghĩa gì với bạn? (Bước 1):' : '↓ If that is true, what does it mean to you? (Step 1):'}</strong>
                        <input
                          type="text"
                          value={daChain1}
                          onChange={(e) => setDaChain1((e.target as HTMLInputElement).value)}
                          style={{ width: '100%', padding: '5px', marginTop: '3px' }}
                        />
                      </div>
                      <div>
                        <strong>{lang === 'vi' ? '↓ Và nếu thế thì sao? (Bước 2 — Niềm tin Cốt lõi):' : '↓ And if that happens, what then? (Step 2 — Core Belief):'}</strong>
                        <input
                          type="text"
                          value={daChain2}
                          onChange={(e) => setDaChain2((e.target as HTMLInputElement).value)}
                          style={{ width: '100%', padding: '5px', marginTop: '3px' }}
                        />
                      </div>
                      <div>
                        <strong>{lang === 'vi' ? 'Tỉ lệ Lợi ích / Thiệt hại (Thang điểm 100):' : 'Cost-Benefit Weight (100 pts):'}</strong>{' '}
                        {lang === 'vi' ? downwardArrowEval.costBenefitRatio : `${daProsWeight}% benefit / ${daConsWeight}% cost`}
                      </div>
                    </div>
                    <p style={{ fontSize: '0.85rem', marginTop: '8px' }}>
                      {lang === 'vi' ? downwardArrowEval.summaryVi : downwardArrowEval.summaryEn}
                    </p>
                  </section>
                )}

                {/* 5. DBT ABC PLEASE Daily Resilience Tracker + ACCEPTS & 5-Senses Self-Soothe */}
                {(activeToolkitSubTab === 'abc-please' || activeToolkitSubTab === 'all') && (
                  <section
                    style={{
                      padding: '16px',
                      borderRadius: '10px',
                      backgroundColor: theme.palette.surface,
                      border: `1px solid ${theme.palette.border}`,
                    }}
                  >
                    <h3>
                      {lang === 'vi'
                        ? `5. Chăm Sóc Sức Bền ABC PLEASE (${abcPleaseEval.resilienceScorePercent}%) & Kỹ Năng ACCEPTS`
                        : `5. DBT ABC PLEASE (${abcPleaseEval.resilienceScorePercent}%) & ACCEPTS Distress Tolerance`}
                    </h3>
                    <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', fontSize: '0.85rem', marginBottom: '8px' }}>
                      <label>
                        <input
                          type="checkbox"
                          checked={abcSleepDone}
                          onChange={(e) => setAbcSleepDone((e.target as HTMLInputElement).checked)}
                        />{' '}
                        {lang === 'vi' ? 'S — Ngủ đủ và điều độ' : 'S — Balanced Sleep'}
                      </label>
                      <label>
                        <input
                          type="checkbox"
                          checked={abcExerciseDone}
                          onChange={(e) => setAbcExerciseDone((e.target as HTMLInputElement).checked)}
                        />{' '}
                        {lang === 'vi' ? 'E — Vận động nhẹ 20 phút' : 'E — Exercise 20 min'}
                      </label>
                    </div>
                    <p style={{ fontSize: '0.85rem', margin: '0 0 8px 0' }}>
                      {lang === 'vi' ? abcPleaseEval.summaryVi : abcPleaseEval.summaryEn}
                    </p>
                    <div style={{ fontSize: '0.8rem', color: theme.palette.textSecondary }}>
                      <strong>{lang === 'vi' ? 'Kỹ năng Đánh lạc hướng ACCEPTS:' : 'ACCEPTS Distraction Cards:'}</strong>{' '}
                      {acceptsAndSoothePlan.acceptsCards.map((c) => lang === 'vi' ? `${c.letter} — ${c.nameVi}` : `${c.letter} (${c.nameEn})`).join(' • ')}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: theme.palette.textSecondary, marginTop: '4px' }}>
                      <strong>{lang === 'vi' ? 'Xoa dịu qua 5 giác quan:' : '5-Senses Self-Soothe:'}</strong>{' '}
                      {acceptsAndSoothePlan.fiveSensesCards.map((s) => lang === 'vi' ? s.senseVi : s.senseEn).join(' • ')}
                    </div>
                  </section>
                )}

                {/* 6. CBT-I Sleep Diary & Sleep Efficiency Calculator with Bipolar Mania Contraindication Guard */}
                {(activeToolkitSubTab === 'cbti-sleep' || activeToolkitSubTab === 'all') && (
                  <section
                    style={{
                      padding: '16px',
                      borderRadius: '10px',
                      backgroundColor: theme.palette.surface,
                      border: `1px solid ${theme.palette.border}`,
                      gridColumn: '1 / -1',
                    }}
                  >
                    <h3>
                      {lang === 'vi'
                        ? `6. Nhật Ký Giấc Ngủ CBT-I & Hiệu Suất Ngủ (${cbtiEvaluation.sleepEfficiencyPercent}%) — Bảo Vệ Nhịp Sinh Học`
                        : `6. CBT-I Sleep Diary & Sleep Efficiency (${cbtiEvaluation.sleepEfficiencyPercent}%) — Bipolar Safe`}
                    </h3>
                    <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', fontSize: '0.86rem', marginBottom: '10px' }}>
                      <label>
                        {lang === 'vi' ? 'Tổng thời gian nằm trên giường (giờ):' : 'Total time in bed (hours):'}{' '}
                        <input
                          type="number"
                          min={1}
                          max={14}
                          step={0.5}
                          value={cbtiTimeInBed}
                          onChange={(e) => setCbtiTimeInBed(Number((e.target as HTMLInputElement).value))}
                          style={{ width: '65px' }}
                        />
                      </label>
                      <label>
                        {lang === 'vi' ? 'Nhu cầu ngủ sáng nay:' : 'Felt need for sleep:'}{' '}
                        <select
                          value={feltNeedForSleep}
                          onChange={(e) =>
                            setFeltNeedForSleep(
                              (e.target as HTMLSelectElement).value as DailyMoodAndRhythmLog['feltNeedForSleep']
                            )
                          }
                        >
                          <option value="exhausted">{lang === 'vi' ? 'Mệt mỏi / Buồn ngủ (Mất ngủ thông thường)' : 'Exhausted / True Insomnia'}</option>
                          <option value="normal">{lang === 'vi' ? 'Bình thường, tỉnh táo' : 'Normal / Refreshed'}</option>
                          <option value="reduced_need">{lang === 'vi' ? 'Giảm nhu cầu ngủ (Nguy cơ hưng cảm nhẹ)' : 'Reduced Need (Hypomania Risk)'}</option>
                          <option value="no_need_at_all">{lang === 'vi' ? 'Không cần ngủ vẫn tràn trề năng lượng (Cảnh báo hưng cảm)' : 'No Need At All (Mania Warning)'}</option>
                        </select>
                      </label>
                    </div>
                    <div
                      style={{
                        padding: '12px 14px',
                        borderRadius: '12px',
                        backgroundColor: cbtiEvaluation.sleepRestrictionContraindicatedByManiaGuard
                          ? warnAlertBg
                          : calmAlertBg,
                        color: cbtiEvaluation.sleepRestrictionContraindicatedByManiaGuard
                          ? warnAlertText
                          : calmAlertText,
                        fontSize: '0.86rem',
                      }}
                    >
                      {lang === 'vi' ? cbtiEvaluation.guidanceVi : cbtiEvaluation.guidanceEn}
                    </div>
                  </section>
                )}
              </div>
            </div>
          )}

          {/* TAB 6: GROUNDED AI COMPANION, VOICE MOOD STUDIO & BASELINE HRV CONTEXT (Clean 1-Card-Per-View) */}
          {(activeTab === 'ai-companion-biometrics' || activeTab === 'phase3-ai-biometrics-voice') && (
            <div className="v2-tab-panel" style={{ maxWidth: '940px', margin: '0 auto', padding: '0 16px' }}>
              <SanctuaryHeroBanner
                scene="sunrise-hills"
                isDark={theme.mode === 'low-stimulus-mania'}
                title={
                  lang === 'vi'
                    ? 'Trò chuyện'
                    : 'Chat'
                }
                subtitle={
                  lang === 'vi'
                    ? 'Viết ra điều bạn đang nghĩ hay cảm thấy. Haven lắng nghe, không phán xét.'
                    : 'A warm, judgment-free dialogue space that listens with empathy and gently guides you step by step.'
                }
              />


              {tab6SubView !== 'ai-chat' && (
                <button
                  type="button"
                  onClick={() => setTab6SubView('ai-chat')}
                  style={{ minHeight: '44px', padding: '8px 14px', borderRadius: '11px', border: `1px solid ${theme.palette.border}`, backgroundColor: theme.palette.surface, color: theme.palette.textPrimary, fontWeight: 600, fontSize: '0.86rem', cursor: 'pointer', marginBottom: '12px' }}
                >
                  {lang === 'vi' ? '← Về Trò chuyện' : '← Back to chat'}
                </button>
              )}

              <div>
                {/* 1. Conversational Empathetic AI Companion (Real Chat Bubbles, No Dev Toggles) */}
                {tab6SubView === 'ai-chat' && (
                  <section
                    style={{
                      padding: '20px',
                      borderRadius: '18px',
                      backgroundColor: theme.palette.surface,
                      border: `1px solid ${theme.palette.border}`,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '14px' }}>
                      <h3 style={{ margin: 0 }}>
                        {lang === 'vi'
                          ? 'Bạn muốn kể điều gì?'
                          : 'What is on your mind?'}
                      </h3>
                      <span
                        style={{
                          fontSize: '0.78rem',
                          padding: '3px 10px',
                          borderRadius: '12px',
                          backgroundColor: 'rgba(106, 168, 130, 0.15)',
                          color: theme.palette.accent,
                          fontWeight: 600,
                        }}
                      >
                        {lang === 'vi' ? '🌿 Luôn lắng nghe & Bảo mật riêng tư' : '🌿 Empathetic & Private'}
                      </span>
                    </div>

                    {/* Chat Bubbles History */}
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '12px',
                        padding: '14px',
                        borderRadius: '16px',
                        backgroundColor: theme.palette.background,
                        border: `1px solid ${theme.palette.border}`,
                        marginBottom: '14px',
                        maxHeight: '360px',
                        overflowY: 'auto',
                      }}
                    >
                      {chatHistory.map((msg, idx) => (
                        <div
                          key={idx}
                          style={{
                            alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                            maxWidth: '82%',
                            padding: '12px 16px',
                            borderRadius: msg.role === 'user' ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                            backgroundColor: msg.role === 'user' ? theme.palette.primary : theme.palette.surface,
                            color: msg.role === 'user' ? (theme.palette.onPrimary ?? '#FFFFFF') : theme.palette.textPrimary,
                            border: msg.role === 'user' ? 'none' : `1px solid ${theme.palette.border}`,
                            fontSize: '0.94rem',
                            lineHeight: 1.55,
                            boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
                          }}
                        >
                          {msg.role === 'assistant' && (
                            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: theme.palette.primary, marginBottom: '4px' }}>
                              🌿 Haven
                            </div>
                          )}
                          <div>{lang === 'vi' ? msg.textVi : msg.textEn}</div>
                        </div>
                      ))}
                    </div>

                    {/* Gentle Conversation Starter Chips */}
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '12px' }}>
                      {(lang === 'vi'
                        ? [
                          'Mình đang thấy bất an và lo lắng quá, giúp mình bình tĩnh lại nhé.',
                          'Làm sao để bớt tự trách bản thân khi mắc lỗi?',
                          'Hôm nay mình kiệt sức không muốn làm gì cả.',
                        ]
                        : [
                          'I am feeling anxious right now, can you help me calm down?',
                          'How can I stop being so hard on myself after a mistake?',
                          'I feel completely drained of energy today.',
                        ]
                      ).map((promptText) => (
                        <button
                          key={promptText}
                          type="button"
                          onClick={() => void handleSendPhase3GroundedChat(promptText)}
                          style={{
                            padding: '6px 13px',
                            borderRadius: '16px',
                            border: `1px solid ${theme.palette.border}`,
                            backgroundColor: theme.palette.background,
                            color: theme.palette.textPrimary,
                            fontSize: '0.84rem',
                            cursor: 'pointer',
                          }}
                        >
                          💬 {promptText}
                        </button>
                      ))}
                    </div>

                    <div role="group" aria-label={lang === 'vi' ? 'Bạn cần gì từ Haven' : 'What you need from Haven'} style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '10px' }}>
                      {(
                        [
                          ['expressive', lang === 'vi' ? 'Chỉ cần được lắng nghe' : 'Just listen'],
                          ['instrumental', lang === 'vi' ? 'Gợi ý giúp mình bước tiếp theo' : 'Suggest a next step'],
                        ] as const
                      ).map(([modeId, label]) => (
                        <button
                          key={modeId}
                          type="button"
                          aria-pressed={phase0Mode === modeId}
                          onClick={() => setPhase0Mode(modeId)}
                          style={{
                            minHeight: '44px',
                            padding: '6px 13px',
                            borderRadius: '11px',
                            border: phase0Mode === modeId ? `2px solid ${theme.palette.primary}` : `1px solid ${theme.palette.border}`,
                            backgroundColor: phase0Mode === modeId ? activeContainerBg : 'transparent',
                            color: theme.palette.textPrimary,
                            fontWeight: phase0Mode === modeId ? 700 : 600,
                            fontSize: '0.84rem',
                            cursor: 'pointer',
                          }}
                        >
                          <IconLabel text={label} />
                        </button>
                      ))}
                    </div>
                    <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
                      <textarea
                        rows={2}
                        value={phase3ChatInput}
                        onChange={(e) => setPhase3ChatInput((e.target as HTMLTextAreaElement).value)}
                        className="sanctuary-input"
                        placeholder={
                          lang === 'vi'
                            ? 'Viết lời tâm sự hoặc câu hỏi của bạn cho Haven...'
                            : 'Write your thoughts or question for Haven...'
                        }
                        style={{ flex: '1 1 260px', boxSizing: 'border-box', fontSize: '0.95rem' }}
                      />
                      <button
                        type="button"
                        onClick={() => void handleSendPhase3GroundedChat()}
                        style={{
                          padding: '12px 20px',
                          borderRadius: '12px',
                          backgroundColor: theme.palette.primary,
                          color: (theme.palette.onPrimary ?? '#FFFFFF'),
                          border: 'none',
                          fontWeight: 700,
                          fontSize: '0.92rem',
                          cursor: 'pointer',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {lang === 'vi' ? 'Gửi →' : 'Send →'}
                      </button>
                    </div>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center', marginTop: '14px', paddingTop: '12px', borderTop: `1px solid ${theme.palette.border}`, fontSize: '0.82rem', color: theme.palette.textSecondary }}>
                      <span>{lang === 'vi' ? 'Cách khác:' : 'Other ways:'}</span>
                      {(
                        [
                          ['emotions', lang === 'vi' ? '🎨 Gọi tên cảm xúc' : '🎨 Name the feeling'],
                          ['voice-palette', lang === 'vi' ? '🎙️ Nhật ký giọng nói' : '🎙️ Voice journal'],
                          ['hrv-memory', lang === 'vi' ? '💓 Nhịp cơ thể & quyền riêng tư' : '💓 Body rhythm & privacy'],
                        ] as const
                      ).map(([id, label]) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() => {
                            if (id === 'emotions') {
                              setTodaySubMode('reflection');
                              setActiveTab('session-player');
                            } else {
                              setTab6SubView(id);
                            }
                          }}
                          style={{ minHeight: '44px', padding: '6px 12px', borderRadius: '11px', border: `1px solid ${theme.palette.border}`, backgroundColor: 'transparent', color: theme.palette.textPrimary, fontSize: '0.82rem', cursor: 'pointer' }}
                        >
                          <IconLabel text={label} />
                        </button>
                      ))}
                    </div>
                  </section>
                )}

                {/* 3. Multimodal Audio "Burst" Journal & 5-Swatch Mood-Palette Studio */}
                {tab6SubView === 'voice-palette' && (
                  <section
                    style={{
                      padding: '16px',
                      borderRadius: '10px',
                      backgroundColor: theme.palette.surface,
                      border: `1px solid ${theme.palette.border}`,
                    }}
                  >
                    <h3 style={{ marginTop: 0 }}>
                      {lang === 'vi'
                        ? 'Phân Tích Nhịp Nói & Bảng Màu Cảm Xúc 5 Sắc Thái'
                        : 'Voice Speaking Rate & 5-Swatch Mood-Palette'}
                    </h3>
                    <textarea
                      rows={3}
                      value={vbStudioTranscript}
                      onChange={(e) => setVbStudioTranscript((e.target as HTMLTextAreaElement).value)}
                      style={{ width: '100%', padding: '8px', borderRadius: '6px', marginBottom: '10px' }}
                    />
                    <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', fontSize: '0.88rem', marginBottom: '12px' }}>
                      <label>
                        {lang === 'vi' ? 'Thời lượng chia sẻ (giây):' : 'Audio Duration (seconds):'}{' '}
                        <input
                          type="number"
                          min={3}
                          max={120}
                          value={vbStudioDurationSec}
                          onChange={(e) => setVbStudioDurationSec(Number((e.target as HTMLInputElement).value))}
                          style={{ width: '65px' }}
                        />
                      </label>
                      <label>
                        {lang === 'vi' ? 'Tốc độ nói trung bình của bạn (từ/phút):' : 'Your Baseline Rate (WPM):'}{' '}
                        <input
                          type="number"
                          min={80}
                          max={180}
                          value={vbStudioBaselineWpm}
                          onChange={(e) => setVbStudioBaselineWpm(Number((e.target as HTMLInputElement).value))}
                          style={{ width: '65px' }}
                        />
                      </label>
                    </div>

                    <div
                      style={{
                        padding: '12px 14px',
                        borderRadius: '10px',
                        backgroundColor: phase3VoiceBurstEval.bipolarPressuredSpeechAlert ? warnAlertBg : calmAlertBg,
                        color: phase3VoiceBurstEval.bipolarPressuredSpeechAlert ? warnAlertText : calmAlertText,
                        fontSize: '0.88rem',
                        marginBottom: '12px',
                      }}
                    >
                      <strong>
                        {lang === 'vi'
                          ? `Tốc độ nói hiện tại: ${phase3VoiceBurstEval.wordsPerMinute} từ/phút`
                          : `Current Speaking Rate: ${phase3VoiceBurstEval.wordsPerMinute} WPM`}
                      </strong>
                      <p style={{ margin: '4px 0 0 0' }}>
                        {lang === 'vi'
                          ? phase3VoiceBurstEval.pressuredSpeechBannerVi
                          : phase3VoiceBurstEval.pressuredSpeechBannerEn}
                      </p>
                    </div>

                    {/* 5-Swatch Mood Palette Visual Card */}
                    <div
                      style={{
                        padding: '14px 16px',
                        borderRadius: '14px',
                        background: phase3VoiceBurstEval.moodPalette.gradientCss,
                        color: '#1e293b',
                      }}
                    >
                      <strong>
                        {lang === 'vi'
                          ? phase3VoiceBurstEval.moodPalette.titleVi
                          : phase3VoiceBurstEval.moodPalette.titleEn}
                      </strong>
                      <div style={{ display: 'flex', gap: '8px', margin: '8px 0', flexWrap: 'wrap' }}>
                        {phase3VoiceBurstEval.moodPalette.fiveSwatches.map((hex) => (
                          <span
                            key={hex}
                            style={{
                              display: 'inline-block',
                              padding: '4px 10px',
                              borderRadius: '6px',
                              backgroundColor: hex,
                              color: '#ffffff',
                              border: '1px solid rgba(255,255,255,0.6)',
                              fontSize: '0.76rem',
                              fontFamily: 'monospace',
                            }}
                          >
                            {hex}
                          </span>
                        ))}
                      </div>
                    </div>
                  </section>
                )}

                {/* 4. Baseline-Relative HRV & Rolling Memory combined in 1 clean view */}
                {tab6SubView === 'hrv-memory' && (
                  <section
                    style={{
                      padding: '16px',
                      borderRadius: '10px',
                      backgroundColor: theme.palette.surface,
                      border: `1px solid ${theme.palette.border}`,
                    }}
                  >
                    <h3 style={{ marginTop: 0 }}>
                      {lang === 'vi'
                        ? 'Đồng Bộ Thiết Bị Đeo HRV & Quản Lý Bộ Nhớ Trò Chuyện'
                        : 'Wearable HRV Context & Conversation Memory Privacy'}
                    </h3>
                    <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', fontSize: '0.88rem', marginBottom: '12px' }}>
                      <label>
                        {lang === 'vi' ? 'Thiết bị đeo:' : 'Wearable Source:'}{' '}
                        <select
                          value={hrvDeviceSource}
                          onChange={(e) => setHrvDeviceSource((e.target as HTMLSelectElement).value as HrvDeviceSource)}
                        >
                          <option value="apple_watch_sdnn">Apple Watch HealthKit (SDNN ms)</option>
                          <option value="oura_ring_rmssd">Oura Ring (RMSSD ms)</option>
                          <option value="garmin_rmssd">Garmin Health Connect (RMSSD ms)</option>
                        </select>
                      </label>
                      <label>
                        {lang === 'vi' ? `Chỉ số HRV (${phase3HrvEval.metricUnit}):` : `Latest HRV (${phase3HrvEval.metricUnit}):`}{' '}
                        <input
                          type="number"
                          min={15}
                          max={140}
                          value={hrvLatestMs}
                          onChange={(e) => setHrvLatestMs(Number((e.target as HTMLInputElement).value))}
                          style={{ width: '65px' }}
                        />
                      </label>
                    </div>

                    <div
                      style={{
                        padding: '14px 16px',
                        borderRadius: '14px',
                        backgroundColor: resultSurfaceBg,
                        color: resultSurfaceText,
                        border: `1px solid ${resultSurfaceBorder}`,
                        fontSize: '0.88rem',
                        marginBottom: '16px',
                      }}
                    >
                      <p style={{ margin: '0 0 6px 0' }}>
                        {lang === 'vi'
                          ? phase3HrvEval.gentleCheckInMentionVi
                          : phase3HrvEval.gentleCheckInMentionEn}
                      </p>
                      <div style={{ fontSize: '0.82rem', color: theme.palette.textSecondary }}>
                        {lang === 'vi'
                          ? `Mức dao động bình thường của bạn: ${phase3HrvEval.p25Ms ?? 'N/A'} – ${phase3HrvEval.p75Ms ?? 'N/A'} ${phase3HrvEval.metricUnit}`
                          : `Your 14–30 Day Baseline (P25–P75): ${phase3HrvEval.p25Ms ?? 'N/A'} – ${phase3HrvEval.p75Ms ?? 'N/A'} ${phase3HrvEval.metricUnit}`}
                      </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', paddingTop: '12px', borderTop: `1px solid ${theme.palette.border}` }}>
                      <div>
                        <strong style={{ fontSize: '0.9rem' }}>
                          {lang === 'vi' ? 'Quyền riêng tư bộ nhớ hội thoại:' : 'Conversation Memory Privacy:'}
                        </strong>
                        <p style={{ margin: '2px 0 0 0', fontSize: '0.84rem', color: theme.palette.textSecondary }}>
                          {lang === 'vi'
                            ? 'Chưa có tóm tắt trò chuyện (hệ thống sẽ tự động tổng hợp sau mỗi 15 lượt tin nhắn để bảo vệ sự riêng tư của bạn).'
                            : phase3Memory.summaryRefreshCount === 0
                              ? 'No conversation summary yet (one is created automatically after every 15 messages to protect your privacy).'
                              : phase3Memory.rollingSummary
                                  .replace('Người dùng (', 'User (')
                                  .replace('Ẩn danh', 'Anonymous')
                                  .replace(', lĩnh vực: ', ', field: ')
                                  .replace('Chưa rõ', 'Unknown')
                                  .replace(/đã trao đổi (\d+) lượt\./, 'exchanged $1 messages.')
                                  .replace('Biến dạng nhận thức lặp lại:', 'Recurring thinking patterns:')
                                  .replace('Chủ đề gần đây:', 'Recent topics:')}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleErasePhase3Memory}
                        style={{
                          padding: '7px 14px',
                          borderRadius: '10px',
                          backgroundColor: theme.palette.sosBanner,
                          color: '#fff',
                          border: 'none',
                          cursor: 'pointer',
                          fontSize: '0.82rem',
                          fontWeight: 600,
                        }}
                      >
                        {lang === 'vi' ? 'Xóa Bộ Nhớ Hội Thoại' : 'Clear Conversation Memory'}
                      </button>
                    </div>
                  </section>
                )}
              </div>
            </div>
          )}

          {/* TAB 7: ACCOUNT SANCTUARY, DOCTOR SHARE LINK & E2EE RECOVERY KEY (Clean 1-Card-Per-View) */}
          {(activeTab === 'account-privacy-vault' || activeTab === 'phase4-e2ee-clinician-qa') && (
            <div className="v2-tab-panel" style={{ maxWidth: '940px', margin: '0 auto', padding: '0 16px' }}>
              <SanctuaryHeroBanner
                scene="care-notebook"
                isDark={theme.mode === 'low-stimulus-mania'}
                title={
                  lang === 'vi'
                    ? 'Hồ Sơ Cá Nhân, Quyền Riêng Tư & Kết Nối Bác Sĩ'
                    : 'Your Personal Profile, Privacy & Doctor Connection'
                }
                subtitle={
                  lang === 'vi'
                    ? 'Quản lý hồ sơ, chia sẻ báo cáo cho bác sĩ và lưu khóa khôi phục dữ liệu.'
                    : 'Manage your profile, share summaries with your clinician, and safeguard your recovery key.'
                }
              />

              <div className="no-print" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '14px' }}>
                {(
                  [
                    ['profile', '👤', lang === 'vi' ? 'Hồ sơ' : 'Profile'],
                    ['doctor-link', '🩺', lang === 'vi' ? 'Chia sẻ Báo cáo cho Bác sĩ' : 'Share Report with Doctor'],
                    ['recovery-key', '🔐', lang === 'vi' ? 'Khóa Khôi phục 24 từ & Bảo mật' : '24-Word Key & Security'],
                  ] as const
                ).map(([subId, icon, label]) => (
                  <button
                    key={subId}
                    type="button"
                    onClick={() => setTab7SubView(subId)}
                    style={{
                      padding: '8px 16px',
                      borderRadius: '12px',
                      border: tab7SubView === subId ? `2px solid ${theme.palette.primary}` : `1px solid ${theme.palette.border}`,
                      backgroundColor: tab7SubView === subId ? theme.palette.surface : 'transparent',
                      color: tab7SubView === subId ? theme.palette.primary : theme.palette.textSecondary,
                      fontWeight: 700,
                      fontSize: '0.9rem',
                      cursor: 'pointer',
                    }}
                  >
                    <IconLabel icon={icon} text={label} />
                  </button>
                ))}
              </div>

              {/* VIEW 1: Clean Personal Profile Card (No duplicate login form!) */}
              {tab7SubView === 'profile' && (
                <section
                  className="no-print"
                  style={{
                    padding: '20px',
                    borderRadius: '16px',
                    backgroundColor: theme.palette.surface,
                    border: `1px solid ${theme.palette.border}`,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginBottom: '18px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                      <div
                        style={{
                          width: '52px',
                          height: '52px',
                          flexShrink: 0,
                          borderRadius: '50%',
                          backgroundColor:
                            !accountSession?.user.avatarMoodColor || accountSession.user.avatarMoodColor === '#4285F4'
                              ? theme.palette.primary
                              : accountSession.user.avatarMoodColor,
                          color: (theme.palette.onPrimary ?? '#FFFFFF'),
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '1.4rem',
                          fontWeight: 700,
                        }}
                      >
                        {accountSession?.user.displayName ? accountSession.user.displayName.charAt(0).toUpperCase() : '👤'}
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                          <h3 style={{ margin: 0, fontSize: '1.15rem' }}>
                            {accountSession?.user.displayName}
                          </h3>
                          <span
                            style={{
                              fontSize: '0.74rem',
                              padding: '2px 8px',
                              borderRadius: '10px',
                              backgroundColor: accountSession?.user.role === 'admin' ? 'rgba(197, 101, 72, 0.15)' : 'rgba(106, 168, 130, 0.15)',
                              color: accountSession?.user.role === 'admin' ? theme.palette.sosBanner : theme.palette.accent,
                              fontWeight: 700,
                            }}
                          >
                            {accountSession?.user.role === 'admin'
                              ? (lang === 'vi' ? '👑 Quản trị viên & Bác sĩ' : '👑 Administrator & Clinician')
                              : isGuestSession
                                ? (lang === 'vi' ? '👤 Chế độ khách' : '👤 Guest mode')
                                : (lang === 'vi' ? '👤 Tài khoản cá nhân' : '👤 Personal Account')}
                          </span>
                        </div>
                        <p style={{ margin: '2px 0 0 0', fontSize: '0.85rem', color: theme.palette.textSecondary }}>
                          {accountSession?.user.email}
                        </p>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      {accountSession?.isAuthenticated && (
                      <button
                        type="button"
                        onClick={handleSyncNow}
                        style={{
                          padding: '8px 14px',
                          borderRadius: '10px',
                          backgroundColor: theme.palette.accent,
                          color: (theme.palette.onPrimary ?? '#ffffff'),
                          border: 'none',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        {lang === 'vi' ? '🔄 Đồng bộ Dữ liệu' : '🔄 Sync Data'}
                      </button>
                      )}
                      <button
                        type="button"
                        onClick={handleSignOut}
                        style={{
                          padding: '8px 14px',
                          borderRadius: '10px',
                          backgroundColor: 'transparent',
                          color: theme.palette.textSecondary,
                          border: `1px solid ${theme.palette.border}`,
                          cursor: 'pointer',
                        }}
                      >
                        {isGuestSession
                        ? (lang === 'vi' ? 'Thoát chế độ khách' : 'Leave guest mode')
                        : (lang === 'vi' ? 'Đăng xuất' : 'Sign Out')}
                      </button>
                    </div>
                  </div>

                  {guestKeepDataCard}
                  {/* Patient Data Privacy Reassurance Banner */}
                  <div
                    style={{
                      padding: '12px 16px',
                      borderRadius: '12px',
                      backgroundColor: 'rgba(121, 114, 152, 0.08)',
                      border: `1px solid ${theme.palette.border}`,
                      fontSize: '0.84rem',
                      color: theme.palette.textSecondary,
                      lineHeight: 1.45,
                      marginBottom: '16px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                    }}
                  >
                    <span style={{ fontSize: '1.3rem' }}>🔒</span>
                    <span>
                      {lang === 'vi'
                        ? 'Không gian cá nhân riêng tư: Hồ sơ này chỉ thuộc về một mình bạn trên thiết bị này. Check-in, Kế hoạch An toàn và tiến độ bài tập được lưu trong trình duyệt của máy này, chưa mã hóa; ai mở được trình duyệt này đều có thể xem. Dữ liệu không được chia sẻ trừ khi bạn chủ động gửi liên kết cho bác sĩ điều trị.'
                        : 'Private Sanctuary: This profile belongs exclusively to you on this device. Check-ins, the Safety Plan and exercise progress are stored in the browser on this device without encryption; anyone who can open this browser can read them. Nothing is shared unless you generate a doctor link.'}
                    </span>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '12px', marginBottom: '16px' }}>
                    <label style={{ fontSize: '0.88rem' }}>
                      {lang === 'vi' ? 'Tên gọi của bạn:' : 'Display Name:'}
                      <input
                        type="text"
                        value={profileFormName}
                        onChange={(e) => setProfileFormName((e.target as HTMLInputElement).value)}
                        className="sanctuary-input"
                        style={{ width: '100%', marginTop: '4px' }}
                      />
                    </label>
                  {supportNeedPicker}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '16px' }}>
                    <button
                      type="button"
                      onClick={handleSaveProfile}
                      style={{
                        padding: '9px 18px',
                        borderRadius: '10px',
                        backgroundColor: theme.palette.primary,
                        color: (theme.palette.onPrimary ?? '#FFFFFF'),
                        border: 'none',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      {lang === 'vi' ? 'Lưu Thông Tin Hồ Sơ' : 'Save Profile Changes'}
                    </button>

                    {authStatusMessage && (
                      <span
                        style={{
                          fontSize: '0.84rem',
                          color: authStatusMessage.ok ? theme.palette.accent : theme.palette.sosBanner,
                          fontWeight: 600,
                        }}
                      >
                        {authStatusMessage.text}
                      </span>
                    )}
                  </div>

                  {/* Discrete Collapsible Admin & Clinician Sandbox — Strictly visible only to Admin role */}
                  {accountSession?.user.role === 'admin' && (
                    <details
                      style={{
                        marginTop: '18px',
                        padding: '14px 16px',
                        borderRadius: '14px',
                        backgroundColor: 'rgba(121, 114, 152, 0.05)',
                        border: `1px dashed ${theme.palette.border}`,
                      }}
                    >
                      <summary
                        style={{
                          cursor: 'pointer',
                          fontWeight: 600,
                          fontSize: '0.86rem',
                          color: theme.palette.textPrimary,
                          userSelect: 'none',
                        }}
                      >
                        {lang === 'vi'
                          ? '🛠️ Bảng Điều Khiển Quản Trị Viên & Bác Sĩ Lâm Sàng (Quản lý Hồ sơ Mẫu & Thử nghiệm)'
                          : '🛠️ Admin & Clinician Sandbox (Manage Demo Cases & Diagnostic Roles)'}
                      </summary>

                      <div style={{ marginTop: '12px' }}>
                        <p style={{ margin: '0 0 12px 0', fontSize: '0.82rem', color: theme.palette.textSecondary, lineHeight: 1.45 }}>
                          {lang === 'vi'
                            ? '⚠️ Lưu ý: Đối với người dùng thông thường, bạn chỉ cần quản lý hồ sơ cá nhân của mình ở trên. Khu vực này chỉ dành cho Bác sĩ điều trị hoặc Quản trị viên hệ thống để kiểm tra nhanh các ca bệnh mẫu (Lo âu, Trầm cảm, Hưng cảm Lưỡng cực).'
                            : '⚠️ Note: Regular patients only need to manage their personal profile above. This section is reserved for clinicians and administrators to switch between clinical demo cases.'}
                        </p>

                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', marginBottom: '14px', flexWrap: 'wrap' }}>
                          <span style={{ fontSize: '0.84rem', fontWeight: 600 }}>
                            {lang === 'vi' ? 'Vai trò tài khoản (Phân quyền Máy chủ):' : 'Server-Assigned Role:'}{' '}
                            <strong style={{ color: accountSession?.user.role === 'admin' ? theme.palette.sosBanner : theme.palette.accent }}>
                              {accountSession?.user.role === 'admin'
                                ? (lang === 'vi' ? '👑 Quản Trị Viên (Server-Verified)' : '👑 Administrator (Server-Verified)')
                                : (lang === 'vi' ? '👤 Người Dùng Cá Nhân (Patient)' : '👤 Personal Patient')}
                            </strong>
                          </span>
                        </div>

                        <strong style={{ fontSize: '0.84rem', display: 'block', marginBottom: '8px' }}>
                          {lang === 'vi' ? 'Chuyển đổi nhanh ca bệnh lâm sàng mẫu (1-Chạm):' : 'Switch Demo Patient Cases (1-Tap):'}
                        </strong>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '8px' }}>
                          {QUICK_DEMO_PROFILES.map((p) => (
                            <button
                              key={p.id}
                              type="button"
                              onClick={() => handleSelectQuickDemo(p.id)}
                              style={{
                                textAlign: 'left',
                                padding: '10px 12px',
                                borderRadius: '10px',
                                border: accountSession?.user.userId === `demo_${p.id}` ? `2px solid ${theme.palette.primary}` : `1px solid ${theme.palette.border}`,
                                backgroundColor: accountSession?.user.userId === `demo_${p.id}` ? 'rgba(121, 114, 152, 0.12)' : theme.palette.surface,
                                cursor: 'pointer',
                                fontSize: '0.82rem',
                              }}
                            >
                              <div style={{ fontWeight: 600 }}>{lang === 'vi' ? p.displayNameVi : p.displayNameEn}</div>
                              <div style={{ fontSize: '0.72rem', color: theme.palette.textSecondary, marginTop: '2px' }}>
                                {lang === 'vi' ? p.badgeVi : p.badgeEn}
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    </details>
                  )}
                </section>
              )}

              {/* VIEW 2: Clinician Share Link */}
              {tab7SubView === 'doctor-link' && (
                <section
                  style={{
                    padding: '16px',
                    borderRadius: '10px',
                    backgroundColor: theme.palette.surface,
                    border: `1px solid ${theme.palette.border}`,
                  }}
                >
                  <h3 style={{ marginTop: 0 }}>
                    {lang === 'vi'
                      ? 'Chia Sẻ Báo Cáo Riêng Tư Cho Bác Sĩ Điều Trị'
                      : 'Private Doctor Report Sharing'}
                  </h3>
                  <div
                    className="no-print"
                    style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', fontSize: '0.88rem', marginBottom: '12px' }}
                  >
                    <label>
                      {lang === 'vi' ? 'Chu kỳ báo cáo:' : 'Report Period:'}{' '}
                      <select
                        value={sharePeriodDays}
                        onChange={(e) => setSharePeriodDays(Number((e.target as HTMLSelectElement).value) as 30 | 90)}
                      >
                        <option value={30}>{lang === 'vi' ? '30 Ngày gần nhất' : 'Last 30 Days'}</option>
                        <option value={90}>{lang === 'vi' ? '90 Ngày gần nhất' : 'Last 90 Days'}</option>
                      </select>
                    </label>
                    <label>
                      {lang === 'vi' ? 'Thời hạn hiệu lực:' : 'Link Expiry:'}{' '}
                      <select
                        value={shareTtlPreset}
                        onChange={(e) => setShareTtlPreset((e.target as HTMLSelectElement).value as ClinicianShareTtlPreset)}
                      >
                        <option value="24h">{lang === 'vi' ? '24 Giờ' : '24 Hours'}</option>
                        <option value="7d">{lang === 'vi' ? '7 Ngày' : '7 Days'}</option>
                        <option value="30d">{lang === 'vi' ? '30 Ngày' : '30 Days'}</option>
                      </select>
                    </label>
                  </div>

                  <div className="no-print" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '12px' }}>
                    <button
                      type="button"
                      onClick={() => void handleCreateAndDecryptClinicianShare()}
                      style={{
                        padding: '9px 16px',
                        borderRadius: '10px',
                        backgroundColor: theme.palette.primary,
                        color: (theme.palette.onPrimary ?? '#FFFFFF'),
                        border: 'none',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      {lang === 'vi'
                        ? 'Tạo Liên Kết Chia Sẻ Bác Sĩ'
                        : 'Create Private Doctor Link'}
                    </button>
                    {clinicianSharePkg && !clinicianSharePkg.serverSnapshot.revoked && (
                      <button
                        type="button"
                        onClick={() => void handleRevokeClinicianShare()}
                        style={{
                          padding: '8px 14px',
                          borderRadius: '10px',
                          backgroundColor: theme.palette.sosBanner,
                          color: '#fff',
                          border: 'none',
                          cursor: 'pointer',
                        }}
                      >
                        {lang === 'vi' ? 'Thu Hồi Liên Kết' : 'Revoke Link'}
                      </button>
                    )}
                  </div>

                  {clinicianSharePkg && (
                    <div
                      style={{
                        padding: '12px 14px',
                        borderRadius: '12px',
                        backgroundColor: resultSurfaceBg,
                        color: resultSurfaceText,
                        border: `1px solid ${resultSurfaceBorder}`,
                        fontSize: '0.85rem',
                      }}
                    >
                      <div style={{ wordBreak: 'break-all', color: resultAccentColor, fontFamily: 'monospace', fontWeight: 600 }}>
                        {clinicianSharePkg.fullShareUrlWithFragment}
                      </div>
                      {clinicianDecryptedView?.status === 'decrypted' && clinicianDecryptedView.report && (
                        <div style={{ marginTop: '6px', color: theme.palette.accent, fontWeight: 600 }}>
                          {lang === 'vi'
                            ? `Báo cáo ${clinicianDecryptedView.report.periodDays} ngày đã sẵn sàng • Độ ổn định nhịp sinh học: ${clinicianDecryptedView.report.ipsrtAverageStabilityPercent}%`
                            : `${clinicianDecryptedView.report.periodDays}-day report ready • IPSRT Stability: ${clinicianDecryptedView.report.ipsrtAverageStabilityPercent}%`}
                        </div>
                      )}
                    </div>
                  )}
                </section>
              )}

              {/* VIEW 3: 24-Word Recovery Key & Security Certificate */}
              {tab7SubView === 'recovery-key' && (
                <section
                  className="no-print"
                  style={{
                    padding: '16px',
                    borderRadius: '10px',
                    backgroundColor: theme.palette.surface,
                    border: `1px solid ${theme.palette.border}`,
                  }}
                >
                  <h3 style={{ marginTop: 0 }}>
                    {lang === 'vi'
                      ? 'Khóa Khôi Phục Bí Mật 24 Từ & Đồng Bộ Đa Thiết Bị'
                      : '24-Word Master Recovery Key & Encrypted Sync'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => void handleGenerate24WordKeyAndRunCrdtSync()}
                    style={{
                      padding: '9px 16px',
                      borderRadius: '10px',
                      backgroundColor: theme.palette.primary,
                      color: (theme.palette.onPrimary ?? '#FFFFFF'),
                      border: 'none',
                      fontWeight: 600,
                      cursor: 'pointer',
                      marginBottom: '12px',
                    }}
                  >
                    {lang === 'vi'
                      ? 'Tạo Cụm 24 Từ Khôi Phục & Kiểm Tra Đồng Bộ'
                      : 'Generate 24-Word Key & Verify Sync'}
                  </button>

                  {masterKey24 && (
                    <div
                      style={{
                        padding: '12px 14px',
                        borderRadius: '12px',
                        backgroundColor: resultSurfaceBg,
                        color: resultSurfaceText,
                        border: `1px solid ${resultSurfaceBorder}`,
                        fontSize: '0.85rem',
                        marginBottom: '12px',
                        fontFamily: 'monospace',
                      }}
                    >
                      {masterKey24.words.map((w, idx) => `${idx + 1}.${w}`).join(' ')}
                    </div>
                  )}

                  <p style={{ margin: 0, fontSize: '0.86rem', color: theme.palette.textSecondary }}>
                    {lang !== 'vi' && crdtDecryptedSampleText.startsWith('Bấm nút bên trên')
                      ? 'Press the button above to create a 24-word phrase for recovering your personal data when you change to a new phone or computer.'
                      : crdtDecryptedSampleText}
                  </p>
                </section>
              )}
            </div>
          )}
          </main>

          {guestExitConfirmOpen && (
            <div
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="guest-exit-title"
              aria-describedby="guest-exit-desc"
              style={{
                position: 'fixed',
                inset: 0,
                zIndex: 120,
                backgroundColor: 'rgba(0, 0, 0, 0.45)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '16px',
              }}
            >
              <div
                style={{
                  width: '100%',
                  maxWidth: '400px',
                  backgroundColor: theme.palette.surface,
                  color: theme.palette.textPrimary,
                  borderRadius: '20px',
                  border: `1px solid ${theme.palette.border}`,
                  padding: '22px',
                  textAlign: 'center',
                }}
              >
                <h2 id="guest-exit-title" style={{ margin: '0 0 8px', fontSize: '1.15rem' }}>
                  {lang === 'vi' ? 'Thoát chế độ khách?' : 'Leave guest mode?'}
                </h2>
                <p id="guest-exit-desc" style={{ margin: '0 0 16px', fontSize: '0.92rem', lineHeight: 1.5, color: theme.palette.textSecondary }}>
                  {lang === 'vi'
                    ? 'Check-in và Kế hoạch An toàn trên máy này sẽ bị xóa và không mở lại được.'
                    : 'Check-ins and the Safety Plan on this device will be deleted and cannot be reopened.'}
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <button
                    type="button"
                    autoFocus
                    onClick={() => {
                      setGuestExitConfirmOpen(false);
                      setAccountModalOpen(false);
                      setGuestUpgradeOpen(true);
                    }}
                    style={{
                      minHeight: '48px',
                      borderRadius: '12px',
                      backgroundColor: theme.palette.primary,
                      color: (theme.palette.onPrimary ?? '#FFFFFF'),
                      border: 'none',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    {lang === 'vi' ? 'Tạo tài khoản để giữ' : 'Create an account to keep it'}
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmGuestExit}
                    style={{
                      minHeight: '48px',
                      borderRadius: '12px',
                      backgroundColor: 'transparent',
                      color: theme.palette.textPrimary,
                      border: `1px solid ${theme.palette.border}`,
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    {lang === 'vi' ? 'Vẫn thoát' : 'Leave anyway'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setGuestExitConfirmOpen(false)}
                    style={{
                      minHeight: '44px',
                      background: 'none',
                      border: 'none',
                      color: theme.palette.primary,
                      textDecoration: 'underline',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    {lang === 'vi' ? 'Ở lại' : 'Stay'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Patient Account Sanctuary Quick Modal */}
          {accountModalOpen && (
            <div
              role="dialog"
              aria-modal="true"
              style={{
                position: 'fixed',
                inset: 0,
                zIndex: 100,
                backgroundColor: 'rgba(0, 0, 0, 0.45)',
                backdropFilter: 'blur(4px)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '16px',
              }}
              onClick={(e) => {
                if (e.target === e.currentTarget) setAccountModalOpen(false);
              }}
            >
              <div
                style={{
                  width: '100%',
                  maxWidth: '560px',
                  backgroundColor: theme.palette.surface,
                  borderRadius: '20px',
                  boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
                  border: `1px solid ${theme.palette.border}`,
                  padding: '24px',
                  maxHeight: '90vh',
                  overflowY: 'auto',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span
                      style={{
                        width: '42px',
                        height: '42px',
                        borderRadius: '50%',
                        backgroundColor:
                          !accountSession?.user.avatarMoodColor || accountSession.user.avatarMoodColor === '#4285F4'
                            ? theme.palette.primary
                            : accountSession.user.avatarMoodColor,
                        color: (theme.palette.onPrimary ?? '#FFFFFF'),
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 700,
                        fontSize: '1.15rem',
                      }}
                    >
                      {accountSession?.user.displayName ? accountSession.user.displayName.charAt(0).toUpperCase() : '👤'}
                    </span>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <h3 style={{ margin: 0, fontSize: '1.15rem' }}>
                          {accountSession?.user.displayName}
                        </h3>
                        <span
                          style={{
                            fontSize: '0.72rem',
                            padding: '2px 8px',
                            borderRadius: '10px',
                            backgroundColor: accountSession?.user.role === 'admin' ? 'rgba(197, 101, 72, 0.15)' : 'rgba(106, 168, 130, 0.15)',
                            color: accountSession?.user.role === 'admin' ? theme.palette.sosBanner : theme.palette.accent,
                            fontWeight: 700,
                          }}
                        >
                          {accountSession?.user.role === 'admin'
                            ? (lang === 'vi' ? '👑 Quản Trị Viên' : '👑 Administrator')
                            : isGuestSession
                              ? (lang === 'vi' ? '👤 Chế độ khách' : '👤 Guest mode')
                              : (lang === 'vi' ? '👤 Tài khoản cá nhân' : '👤 Personal Account')}
                        </span>
                      </div>
                      <p style={{ margin: '2px 0 0 0', fontSize: '0.82rem', color: theme.palette.textSecondary }}>
                        {accountSession?.user.email}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAccountModalOpen(false)}
                    style={{
                      background: 'none',
                      border: 'none',
                      fontSize: '1.3rem',
                      cursor: 'pointer',
                      color: theme.palette.textSecondary,
                      padding: '4px 8px',
                    }}
                  >
                    ✕
                  </button>
                </div>

                {guestKeepDataCard}
                {/* Reassurance Banner for Personal Use */}
                <div
                  style={{
                    padding: '10px 14px',
                    borderRadius: '12px',
                    backgroundColor: 'rgba(121, 114, 152, 0.08)',
                    border: `1px solid ${theme.palette.border}`,
                    fontSize: '0.82rem',
                    color: theme.palette.textSecondary,
                    lineHeight: 1.4,
                    marginBottom: '16px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                  }}
                >
                  <span style={{ fontSize: '1.2rem' }}>🔒</span>
                  <span>
                    {lang === 'vi'
                      ? 'Không gian trị liệu riêng tư: Tài khoản này chỉ thuộc về một mình bạn. Check-in, Kế hoạch An toàn và tiến độ bài tập được lưu trong trình duyệt của máy này, chưa mã hóa.'
                      : 'Private sanctuary: This account belongs solely to you. Check-ins, the Safety Plan and exercise progress are stored in the browser on this device without encryption.'}
                  </span>
                </div>

                {/* Clean Personal Profile Inputs */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '16px' }}>
                  <label style={{ fontSize: '0.85rem' }}>
                    {lang === 'vi' ? 'Tên hiển thị của bạn:' : 'Display Name:'}
                    <input
                      type="text"
                      value={profileFormName}
                      onChange={(e) => setProfileFormName((e.target as HTMLInputElement).value)}
                      className="sanctuary-input"
                      style={{ width: '100%', marginTop: '4px', boxSizing: 'border-box' }}
                    />
                  </label>
                {supportNeedPicker}
                </div>

                {authStatusMessage && (
                  <div
                    style={{
                      marginBottom: '14px',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      fontSize: '0.82rem',
                      backgroundColor: authStatusMessage.ok ? 'rgba(106, 168, 130, 0.15)' : 'rgba(197, 101, 72, 0.15)',
                      color: authStatusMessage.ok ? theme.palette.accent : theme.palette.sosBanner,
                    }}
                  >
                    {authStatusMessage.text}
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      onClick={handleSaveProfile}
                      style={{
                        padding: '8px 16px',
                        borderRadius: '10px',
                        backgroundColor: theme.palette.primary,
                        color: (theme.palette.onPrimary ?? '#FFFFFF'),
                        border: 'none',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      {lang === 'vi' ? 'Lưu Hồ Sơ' : 'Save Profile'}
                    </button>
                    {accountSession?.isAuthenticated && (
                    <button
                      type="button"
                      onClick={handleSyncNow}
                      style={{
                        padding: '8px 14px',
                        borderRadius: '10px',
                        backgroundColor: theme.palette.accent,
                        color: (theme.palette.onPrimary ?? '#ffffff'),
                        border: 'none',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      {lang === 'vi' ? 'Đồng bộ Dữ liệu' : 'Sync Data'}
                    </button>
                    )}
                    <button
                      type="button"
                      onClick={handleSignOut}
                      style={{
                        padding: '8px 12px',
                        borderRadius: '10px',
                        backgroundColor: 'transparent',
                        color: theme.palette.textSecondary,
                        border: `1px solid ${theme.palette.border}`,
                        cursor: 'pointer',
                        fontSize: '0.82rem',
                      }}
                    >
                      {isGuestSession
                        ? (lang === 'vi' ? 'Thoát chế độ khách' : 'Leave guest mode')
                        : (lang === 'vi' ? 'Đăng xuất' : 'Sign Out')}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      rememberCurrentTabState();
                      setActiveTab('account-privacy-vault');
                      setAccountModalOpen(false);
                    }}
                    style={{
                      padding: '8px 14px',
                      borderRadius: '10px',
                      backgroundColor: 'transparent',
                      color: theme.palette.primary,
                      border: `1px solid ${theme.palette.border}`,
                      cursor: 'pointer',
                      fontSize: '0.85rem',
                    }}
                  >
                    {lang === 'vi' ? 'Trung tâm Bảo mật & Bác sĩ →' : 'Full Vault & Doctor Link →'}
                  </button>
                </div>

                {/* Discrete Collapsible Admin & Clinician Sandbox — Strictly visible only to Admin role */}
                {accountSession?.user.role === 'admin' && (
                  <details
                    style={{
                      marginTop: '16px',
                      paddingTop: '12px',
                      borderTop: `1px dashed ${theme.palette.border}`,
                    }}
                  >
                    <summary
                      style={{
                        cursor: 'pointer',
                        fontSize: '0.82rem',
                        color: theme.palette.textSecondary,
                        fontWeight: 600,
                        userSelect: 'none',
                      }}
                    >
                      {lang === 'vi'
                        ? '🛠️ Dành cho Quản trị viên & Bác sĩ (Quản lý Hồ sơ Mẫu & Phân quyền)'
                        : '🛠️ Admin & Clinician Sandbox (Manage Demo Profiles & Roles)'}
                    </summary>

                    <div
                      style={{
                        marginTop: '10px',
                        padding: '12px',
                        borderRadius: '12px',
                        backgroundColor: 'rgba(121, 114, 152, 0.06)',
                        border: `1px solid ${theme.palette.border}`,
                      }}
                    >
                      <p style={{ margin: '0 0 10px 0', fontSize: '0.78rem', color: theme.palette.textSecondary, lineHeight: 1.4 }}>
                        {lang === 'vi'
                          ? '⚠️ Người dùng thông thường không cần sử dụng mục này. Mục này dành riêng cho Bác sĩ lâm sàng và Quản trị viên để kiểm tra các ca bệnh mẫu (Lo âu, Trầm cảm, Hưng cảm Lưỡng cực).'
                          : '⚠️ Regular patients do not need to use this section. It is designed for clinicians and administrators to switch demo test profiles.'}
                      </p>

                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '10px', flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>
                          {lang === 'vi' ? 'Quyền tài khoản (Phân quyền Máy chủ):' : 'Server-Assigned Role:'}{' '}
                          <strong style={{ color: accountSession?.user.role === 'admin' ? theme.palette.sosBanner : theme.palette.accent }}>
                            {accountSession?.user.role === 'admin'
                              ? (lang === 'vi' ? 'Quản trị viên (Admin)' : 'Administrator')
                              : (lang === 'vi' ? 'Người dùng cá nhân (Patient)' : 'Personal User')}
                          </strong>
                        </span>
                      </div>

                      <strong style={{ fontSize: '0.8rem', display: 'block', marginBottom: '6px' }}>
                        {lang === 'vi' ? 'Chuyển đổi nhanh ca bệnh mẫu (Dành cho Bác sĩ kiểm tra):' : 'Switch Demo Patient Cases (For Clinicians):'}
                      </strong>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 190px), 1fr))', gap: '8px' }}>
                        {QUICK_DEMO_PROFILES.map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => handleSelectQuickDemo(p.id)}
                            style={{
                              textAlign: 'left',
                              padding: '8px 10px',
                              borderRadius: '10px',
                              border: accountSession?.user.userId === `demo_${p.id}` ? `2px solid ${theme.palette.primary}` : `1px solid ${theme.palette.border}`,
                              backgroundColor: accountSession?.user.userId === `demo_${p.id}` ? 'rgba(121, 114, 152, 0.12)' : theme.palette.surface,
                              cursor: 'pointer',
                              fontSize: '0.78rem',
                            }}
                          >
                            <div style={{ fontWeight: 600 }}>{lang === 'vi' ? p.displayNameVi : p.displayNameEn}</div>
                            <div style={{ fontSize: '0.7rem', color: theme.palette.textSecondary, marginTop: '2px' }}>
                              {lang === 'vi' ? p.badgeVi : p.badgeEn}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </details>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
