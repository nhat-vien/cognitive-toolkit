// Regression tests for the independent review: no fabricated check-in fields,
// distinct-night counting, and the app lock gate.

import 'package:equilibria_mobile_flutter/domain/engine/bipolar_ipsrt_engine.dart';
import 'package:equilibria_mobile_flutter/domain/models/clinical_models.dart';
import 'package:equilibria_mobile_flutter/presentation/screens/app_lock_gate_screen.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

DailyMoodAndRhythmLog _log(
  String id,
  DateTime at, {
  double sleep = 4.0,
  FeltNeedForSleep? felt = FeltNeedForSleep.reducedNeed,
  int mood = 0,
  IpsrtAnchors anchors = const IpsrtAnchors(),
}) {
  return DailyMoodAndRhythmLog.createValidated(
    id: id,
    userId: 'u1',
    loggedAt: at,
    moodPolarity: mood,
    energyLevel: 0,
    sleepDurationHours: sleep,
    feltNeedForSleep: felt,
    ipsrtAnchors: anchors,
  );
}

void main() {
  const engine = BipolarIpsrtEngine();

  group('Short-sleep nights are distinct calendar days', () {
    test('two logs on the same day count as one night', () {
      final eval = engine.evaluateLogs(recentLogs: [
        _log('a', DateTime(2026, 12, 4, 9)),
        _log('b', DateTime(2026, 12, 4, 21)),
      ]);
      expect(eval.maniaProdromeDetected, isFalse);
    });

    test('two consecutive days count as two nights', () {
      final eval = engine.evaluateLogs(recentLogs: [
        _log('a', DateTime(2026, 12, 3, 9)),
        _log('b', DateTime(2026, 12, 4, 9)),
      ]);
      expect(eval.maniaProdromeDetected, isTrue);
    });

    test('a missing day breaks the run', () {
      final eval = engine.evaluateLogs(recentLogs: [
        _log('a', DateTime(2026, 12, 2, 9)),
        _log('b', DateTime(2026, 12, 4, 9)),
      ]);
      expect(eval.maniaProdromeDetected, isFalse);
    });

    test('a log just after midnight belongs to the previous day', () {
      final eval = engine.evaluateLogs(recentLogs: [
        _log('a', DateTime(2026, 12, 3, 22)),
        _log('b', DateTime(2026, 12, 4, 0, 30)),
      ]);
      expect(eval.maniaProdromeDetected, isFalse);
    });

    test('short sleep without a reported sleep feeling is not read as reduced need', () {
      final eval = engine.evaluateLogs(recentLogs: [
        _log('a', DateTime(2026, 12, 3, 9), felt: null),
        _log('b', DateTime(2026, 12, 4, 9), felt: null),
      ]);
      expect(eval.maniaProdromeDetected, isFalse);
    });
  });

  group('App lock gate recovers when the device has nothing enrolled', () {
    testWidgets('a failed attempt that reveals no credential offers the unprotected option', (tester) async {
      var available = true;
      await tester.pumpWidget(
        MaterialApp(
          home: AppLockGate(
            lockEnabled: true,
            authenticate: () async {
              available = false;
              return false;
            },
            isDeviceLockAvailable: () async => available,
            child: const Text('MAIN SHELL'),
          ),
        ),
      );
      await tester.pumpAndSettle();
      expect(find.text('MAIN SHELL'), findsNothing);
      expect(find.byKey(const Key('app-lock-continue-unprotected')), findsOneWidget);
    });
  });

  group('Unanswered check-in fields stay empty', () {
    test('missing fields survive a save / load round trip as null', () {
      final log = _log('a', DateTime(2026, 12, 4, 9), felt: null);
      expect(log.irritabilityIntensity, isNull);
      expect(log.anxietyIntensity, isNull);
      expect(log.feltNeedForSleep, isNull);
      expect(log.ipsrtAnchors.completedCount, equals(0));

      final restored = DailyMoodAndRhythmLog.fromJson(log.toJson());
      expect(restored.irritabilityIntensity, isNull);
      expect(restored.anxietyIntensity, isNull);
      expect(restored.feltNeedForSleep, isNull);
      expect(restored.ipsrtAnchors.completedCount, equals(0));
    });
  });

  group('App lock gate', () {
    Widget gate({
      required bool enabled,
      required Future<bool> Function() authenticate,
      bool available = true,
    }) {
      return MaterialApp(
        home: AppLockGate(
          lockEnabled: enabled,
          authenticate: authenticate,
          isDeviceLockAvailable: () async => available,
          child: const Text('MAIN SHELL'),
        ),
      );
    }

    testWidgets('lock off: main shell opens directly', (tester) async {
      await tester.pumpWidget(gate(enabled: false, authenticate: () async => false));
      await tester.pumpAndSettle();
      expect(find.text('MAIN SHELL'), findsOneWidget);
    });

    testWidgets('lock on: main shell stays hidden until authentication succeeds', (tester) async {
      var allow = false;
      await tester.pumpWidget(gate(enabled: true, authenticate: () async => allow));
      await tester.pumpAndSettle();
      expect(find.text('MAIN SHELL'), findsNothing);
      expect(find.byKey(const Key('app-lock-sos')), findsOneWidget);

      allow = true;
      await tester.tap(find.byKey(const Key('app-lock-unlock')));
      await tester.pumpAndSettle();
      expect(find.text('MAIN SHELL'), findsOneWidget);
    });

    testWidgets('lock on but device cannot lock: says so instead of opening silently', (tester) async {
      await tester.pumpWidget(
        gate(enabled: true, available: false, authenticate: () async => true),
      );
      await tester.pumpAndSettle();
      expect(find.text('MAIN SHELL'), findsNothing);
      expect(find.byKey(const Key('app-lock-continue-unprotected')), findsOneWidget);
    });
  });

  group('App lock gate locks again after the app was in the background', () {
    testWidgets('paused then resumed: shell is covered until authentication succeeds', (tester) async {
      var allow = true;
      var prompts = 0;
      await tester.pumpWidget(
        MaterialApp(
          home: AppLockGate(
            lockEnabled: true,
            authenticate: () async {
              prompts++;
              return allow;
            },
            isDeviceLockAvailable: () async => true,
            child: const Text('MAIN SHELL'),
          ),
        ),
      );
      await tester.pumpAndSettle();
      expect(find.text('MAIN SHELL'), findsOneWidget);
      expect(prompts, equals(1));

      allow = false;
      tester.binding.handleAppLifecycleStateChanged(AppLifecycleState.paused);
      await tester.pumpAndSettle();
      // No prompt while the app is in the background.
      expect(prompts, equals(1));

      tester.binding.handleAppLifecycleStateChanged(AppLifecycleState.resumed);
      // The first frame after coming back already shows the lock screen.
      await tester.pump();
      expect(find.byKey(const Key('app-lock-title')), findsOneWidget);
      expect(find.text('MAIN SHELL'), findsNothing);
      await tester.pumpAndSettle();
      expect(prompts, equals(2));
      expect(find.text('MAIN SHELL'), findsNothing);
      expect(find.byKey(const Key('app-lock-sos')), findsOneWidget);

      allow = true;
      await tester.tap(find.byKey(const Key('app-lock-unlock')));
      await tester.pumpAndSettle();
      expect(find.text('MAIN SHELL'), findsOneWidget);
      expect(find.byKey(const Key('app-lock-title')), findsNothing);
    });

    testWidgets('lock off: going to the background does not lock', (tester) async {
      await tester.pumpWidget(
        MaterialApp(
          home: AppLockGate(
            lockEnabled: false,
            authenticate: () async => false,
            isDeviceLockAvailable: () async => true,
            child: const Text('MAIN SHELL'),
          ),
        ),
      );
      tester.binding.handleAppLifecycleStateChanged(AppLifecycleState.paused);
      tester.binding.handleAppLifecycleStateChanged(AppLifecycleState.resumed);
      await tester.pumpAndSettle();
      expect(find.text('MAIN SHELL'), findsOneWidget);
    });
  });

  group('Rhythm stability score needs real rhythm times', () {
    test('no rhythm times logged: no score', () {
      final eval = engine.evaluateLogs(recentLogs: [
        _log('a', DateTime(2026, 12, 3, 9), sleep: 7, felt: null),
        _log('b', DateTime(2026, 12, 4, 9), sleep: 7, felt: null),
      ]);
      expect(eval.ipsrtStabilityScore, isNull);
      expect(engine.evaluateLogs(recentLogs: const []).ipsrtStabilityScore, isNull);
    });

    test('one day of rhythm times is not enough to compare', () {
      final day = _log(
        'a',
        DateTime(2026, 12, 4, 9),
        sleep: 7,
        anchors: const IpsrtAnchors(outOfBedTime: '07:00', bedTime: '23:00'),
      );
      expect(engine.calculateIpsrtStabilityScore([day]), isNull);
    });

    test('the same time on two days scores 100', () {
      DailyMoodAndRhythmLog day(String id, int d) => _log(
            id,
            DateTime(2026, 12, d, 9),
            sleep: 7,
            anchors: const IpsrtAnchors(outOfBedTime: '07:00'),
          );
      expect(
        engine.calculateIpsrtStabilityScore([day('a', 3), day('b', 4)]),
        equals(100.0),
      );
    });
  });
}
