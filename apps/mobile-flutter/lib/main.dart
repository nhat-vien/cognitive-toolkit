// lib/main.dart
// Haven (Equilibria) — Multi-Platform Flutter Application Entry Point
// Wires Riverpod State Management, Hardware-Backed EncryptedDbService,
// Welcome Gate Sanctuary Onboarding, Adaptive Clinical Theme Engine,
// and the Persistent 1-Tap SOS Portal.

import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'core/security/encrypted_db_service.dart';
import 'domain/models/clinical_models.dart';
import 'domain/models/haven_account_model.dart';
import 'presentation/screens/app_lock_gate_screen.dart';
import 'presentation/screens/main_shell_screen.dart';
import 'presentation/screens/welcome_gate_screen.dart';
import 'presentation/theme/adaptive_clinical_theme.dart';

final encryptedDbServiceProvider = Provider<EncryptedDbService>((ref) {
  return EncryptedDbService();
});

class AppClinicalState {
  final HavenAccountProfile? accountProfile;
  final int currentMoodPolarity;
  final int currentEnergyLevel;
  final double lastSleepDurationHours;
  final FeltNeedForSleep feltNeedForSleep;
  final int latestAsrmScore;
  final List<DailyMoodAndRhythmLog> moodLogs;
  final List<CognitiveToolkitSession> sessions;
  final List<ImpulseVaultItem> impulseVaultItems;
  final List<WorryBoxItem> worryBoxItems;
  final List<ExposureStep> exposureSteps;
  final List<AssessmentRecord> assessments;
  final UlyssesContract ulyssesContract;

  /// Appearance chosen by hand (Sáng / Dịu / Tối); null follows check-in and time of day.
  final ClinicalThemeMode? themePreference;

  const AppClinicalState({
    this.accountProfile,
    this.themePreference,
    required this.currentMoodPolarity,
    required this.currentEnergyLevel,
    required this.lastSleepDurationHours,
    required this.feltNeedForSleep,
    required this.latestAsrmScore,
    required this.moodLogs,
    required this.sessions,
    required this.impulseVaultItems,
    required this.worryBoxItems,
    required this.exposureSteps,
    required this.assessments,
    required this.ulyssesContract,
  });

  ClinicalThemeMode get adaptiveThemeMode =>
      AdaptiveClinicalTheme.resolveThemeMode(
        moodPolarity: currentMoodPolarity,
        latestAsrmScore: latestAsrmScore,
        lowStimulusThreshold:
            ulyssesContract.autoActivateLowStimulusUiAtPole,
        manualOverride: themePreference,
        now: DateTime.now(),
      );

  AppClinicalState copyWith({
    HavenAccountProfile? accountProfile,
    bool clearAccountProfile = false,
    int? currentMoodPolarity,
    int? currentEnergyLevel,
    double? lastSleepDurationHours,
    FeltNeedForSleep? feltNeedForSleep,
    int? latestAsrmScore,
    List<DailyMoodAndRhythmLog>? moodLogs,
    List<CognitiveToolkitSession>? sessions,
    List<ImpulseVaultItem>? impulseVaultItems,
    List<WorryBoxItem>? worryBoxItems,
    List<ExposureStep>? exposureSteps,
    List<AssessmentRecord>? assessments,
    UlyssesContract? ulyssesContract,
    ClinicalThemeMode? themePreference,
    bool clearThemePreference = false,
  }) {
    return AppClinicalState(
      themePreference: clearThemePreference
          ? null
          : (themePreference ?? this.themePreference),
      accountProfile:
          clearAccountProfile ? null : (accountProfile ?? this.accountProfile),
      currentMoodPolarity: currentMoodPolarity ?? this.currentMoodPolarity,
      currentEnergyLevel: currentEnergyLevel ?? this.currentEnergyLevel,
      lastSleepDurationHours:
          lastSleepDurationHours ?? this.lastSleepDurationHours,
      feltNeedForSleep: feltNeedForSleep ?? this.feltNeedForSleep,
      latestAsrmScore: latestAsrmScore ?? this.latestAsrmScore,
      moodLogs: moodLogs ?? this.moodLogs,
      sessions: sessions ?? this.sessions,
      impulseVaultItems: impulseVaultItems ?? this.impulseVaultItems,
      worryBoxItems: worryBoxItems ?? this.worryBoxItems,
      exposureSteps: exposureSteps ?? this.exposureSteps,
      assessments: assessments ?? this.assessments,
      ulyssesContract: ulyssesContract ?? this.ulyssesContract,
    );
  }
}

class AppClinicalStateNotifier extends StateNotifier<AppClinicalState> {
  final EncryptedDbService _db;

  AppClinicalStateNotifier(
    this._db, {
    HavenAccountProfile? initialProfile,
    ClinicalThemeMode? initialThemePreference,
  }) : super(
          AppClinicalState(
            accountProfile: initialProfile,
            themePreference: initialThemePreference,
            currentMoodPolarity: 0,
            currentEnergyLevel: 0,
            lastSleepDurationHours: 7.5,
            feltNeedForSleep: FeltNeedForSleep.normal,
            latestAsrmScore: 2,
            moodLogs: _db.getDailyMoodLogs(),
            sessions: _db.getSessions(),
            impulseVaultItems: _db.getImpulseVaultItems(),
            worryBoxItems: _db.getWorryBoxItems(),
            exposureSteps: _db.getExposureSteps(),
            assessments: _db.getAssessments(),
            ulyssesContract: UlyssesContract(
              enabled: false,
              createdAtWhileEuthymic: DateTime.utc(2026, 1, 15),
              personalManiaProdromes: const [],
              personalDepressionProdromes: const [],
              trustedContacts: const [],
            ),
          ),
        );

  void signInWithProfile({
    required HavenAccountProfile profile,
    int initialMood = 0,
    int initialEnergy = 0,
  }) {
    unawaited(_db.saveAccountProfile(profile));
    state = state.copyWith(
      accountProfile: profile,
      currentMoodPolarity: initialMood,
      currentEnergyLevel: initialEnergy,
    );
  }

  void signOut() {
    unawaited(_db.clearAccountProfile());
    unawaited(_db.clearMasterPlan());
    state = state.copyWith(clearAccountProfile: true);
  }

  void submitQuickCheckIn({
    required int moodPolarity,
    required int energyLevel,
    required double sleepHours,
    int? distressIntensity,
    FeltNeedForSleep? feltNeedForSleep,
  }) {
    // Only what the person actually entered is stored. Irritability, anxiety and
    // the routine anchors are not asked in the quick check-in, so they stay empty.
    final newLog = DailyMoodAndRhythmLog.createValidated(
      id: 'log-${DateTime.now().millisecondsSinceEpoch}',
      userId: state.accountProfile?.userId ?? 'local-user',
      loggedAt: DateTime.now(),
      moodPolarity: moodPolarity,
      energyLevel: energyLevel,
      sleepDurationHours: sleepHours,
      distressIntensity: distressIntensity,
      feltNeedForSleep: feltNeedForSleep,
      ipsrtAnchors: const IpsrtAnchors(),
    );
    unawaited(_db.saveDailyMoodLog(newLog));
    state = state.copyWith(
      currentMoodPolarity: moodPolarity,
      currentEnergyLevel: energyLevel,
      lastSleepDurationHours: sleepHours,
      feltNeedForSleep: feltNeedForSleep ?? FeltNeedForSleep.normal,
      moodLogs: [newLog, ...state.moodLogs],
    );
  }

  void addSession(CognitiveToolkitSession session) {
    unawaited(_db.saveSession(session));
    state = state.copyWith(sessions: [session, ...state.sessions]);
  }

  void addImpulseVaultItem(ImpulseVaultItem item) {
    unawaited(_db.saveImpulseVaultItem(item));
    state = state.copyWith(
      impulseVaultItems: [item, ...state.impulseVaultItems],
    );
  }

  void addWorryBoxItem(WorryBoxItem item) {
    unawaited(_db.saveWorryBoxItem(item));
    state = state.copyWith(worryBoxItems: [item, ...state.worryBoxItems]);
  }

  void addExposureStep(ExposureStep step) {
    unawaited(_db.saveExposureStep(step));
    state = state.copyWith(exposureSteps: [...state.exposureSteps, step]);
  }

  void addAssessment(AssessmentRecord record) {
    unawaited(_db.saveAssessmentRecord(record));
    final updatedAsrm =
        record.scaleCode == 'ASRM' ? record.totalScore : state.latestAsrmScore;
    final filtered = state.assessments
        .where((a) => a.scaleCode != record.scaleCode)
        .toList();
    state = state.copyWith(
      latestAsrmScore: updatedAsrm,
      assessments: [record, ...filtered],
    );
  }

  Map<String, dynamic>? get savedMasterPlan => _db.masterPlanSnapshot;

  Future<bool> saveMasterPlan(Map<String, dynamic> plan) =>
      _db.saveMasterPlan(plan);

  void setThemePreference(ClinicalThemeMode? mode) {
    unawaited(_db.saveThemePreference(mode?.code));
    state = mode == null
        ? state.copyWith(clearThemePreference: true)
        : state.copyWith(themePreference: mode);
  }

  void updateUlyssesContract(UlyssesContract contract) {
    state = state.copyWith(ulyssesContract: contract);
  }

  Future<bool> authenticateBiometrics() => _db.authenticateWithBiometrics();

  Future<bool> isDeviceLockAvailable() => _db.isDeviceLockAvailable();
}

final initialHavenProfileProvider = Provider<HavenAccountProfile?>((ref) {
  return null;
});

final initialThemePreferenceProvider = Provider<ClinicalThemeMode?>((ref) {
  return null;
});

final appClinicalStateProvider =
    StateNotifierProvider<AppClinicalStateNotifier, AppClinicalState>((ref) {
  final db = ref.watch(encryptedDbServiceProvider);
  final initialProfile = ref.watch(initialHavenProfileProvider);
  return AppClinicalStateNotifier(
    db,
    initialProfile: initialProfile,
    initialThemePreference: ref.watch(initialThemePreferenceProvider),
  );
});

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  final dbService = EncryptedDbService();
  await dbService.initializeSqlCipherPragma();
  await dbService.hydrateVaultFromSecureStorage();
  await dbService.loadMasterPlan();
  final savedProfile = await dbService.loadAccountProfile();
  final savedThemeCode = await dbService.loadThemePreference();
  final savedTheme = AdaptiveClinicalTheme.selectableModes
      .where((m) => m.code == savedThemeCode)
      .firstOrNull;

  runApp(
    ProviderScope(
      overrides: [
        encryptedDbServiceProvider.overrideWithValue(dbService),
        initialHavenProfileProvider.overrideWithValue(savedProfile),
        initialThemePreferenceProvider.overrideWithValue(savedTheme),
      ],
      child: const EquilibriaMobileApp(),
    ),
  );
}

/// Ticks every minute so the automatic appearance follows the clock at 18:00 and 22:00.
final _themeClockProvider = StreamProvider<int>((ref) {
  return Stream<int>.periodic(const Duration(minutes: 1), (tick) => tick);
});

class EquilibriaMobileApp extends ConsumerWidget {
  const EquilibriaMobileApp({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    ref.watch(_themeClockProvider);
    final clinicalState = ref.watch(appClinicalStateProvider);
    final notifier = ref.read(appClinicalStateProvider.notifier);
    final themeMode = clinicalState.adaptiveThemeMode;
    final profile = clinicalState.accountProfile;

    return MaterialApp(
      title: 'Haven — Nơi Bình Yên',
      debugShowCheckedModeBanner: false,
      theme: AdaptiveClinicalTheme.buildThemeData(themeMode),
      home: profile == null
          ? WelcomeGateScreen(
              onEnterSanctuary: (payload) => notifier.signInWithProfile(
                profile: payload.profile,
                initialMood: payload.initialMood,
                initialEnergy: payload.initialEnergy,
              ),
            )
          : AppLockGate(
              // A new key per profile so signing in again locks again.
              key: ValueKey('lock-${profile.userId}'),
              lockEnabled: profile.biometricLockEnabled,
              authenticate: notifier.authenticateBiometrics,
              isDeviceLockAvailable: notifier.isDeviceLockAvailable,
              child: MainShellScreen(
              accountProfile: profile,
              moodPolarity: clinicalState.currentMoodPolarity,
              energyLevel: clinicalState.currentEnergyLevel,
              sleepDurationHours: clinicalState.lastSleepDurationHours,
              feltNeedForSleep: clinicalState.feltNeedForSleep,
              latestAsrmScore: clinicalState.latestAsrmScore,
              activeThemeMode: themeMode,
              themePreference: clinicalState.themePreference,
              onThemePreferenceChanged: notifier.setThemePreference,
              moodLogs: clinicalState.moodLogs,
              sessions: clinicalState.sessions,
              impulseVaultItems: clinicalState.impulseVaultItems,
              worryBoxItems: clinicalState.worryBoxItems,
              exposureSteps: clinicalState.exposureSteps,
              assessments: clinicalState.assessments,
              ulyssesContract: clinicalState.ulyssesContract,
              onQuickCheckInSubmit: notifier.submitQuickCheckIn,
              onSessionSaved: notifier.addSession,
              onAddImpulseVaultItem: notifier.addImpulseVaultItem,
              onAddWorryBoxItem: notifier.addWorryBoxItem,
              onAddExposureStep: notifier.addExposureStep,
              onAddAssessment: notifier.addAssessment,
              onUpdateUlyssesContract: notifier.updateUlyssesContract,
              onAuthenticateBiometrics: notifier.authenticateBiometrics,
              onSignOut: notifier.signOut,
              savedMasterPlan: notifier.savedMasterPlan,
              onSaveMasterPlan: notifier.saveMasterPlan,
            ),
            ),
    );
  }
}
