import 'package:equilibria_mobile_flutter/presentation/screens/clinical_master_plan_screen.dart';
import 'package:equilibria_mobile_flutter/presentation/theme/adaptive_clinical_theme.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  testWidgets('safety plan text survives the screen being rebuilt from scratch',
      (tester) async {
    final draft = MasterPlanDraft();
    addTearDown(draft.dispose);
    Widget screen(Key key) => MaterialApp(
          home: Scaffold(
            body: ClinicalMasterPlanScreen(
              key: key,
              draft: draft,
              fixedSection: 2,
              currentMoodPolarity: 0,
              currentEnergyLevel: 0,
              onOpenEmergencySos: () {},
            ),
          ),
        );

    await tester.pumpWidget(screen(const ValueKey('a')));
    await tester.enterText(find.byType(TextField).first, 'Mất ngủ hai đêm');
    await tester.pumpWidget(const SizedBox());
    await tester.pumpWidget(screen(const ValueKey('b')));

    expect(find.text('Mất ngủ hai đêm'), findsOneWidget);
  });

  testWidgets('embedded plan keeps dark text on its light card in dark theme',
      (tester) async {
    await tester.pumpWidget(
      MaterialApp(
        theme: AdaptiveClinicalTheme.buildThemeData(
          ClinicalThemeMode.lowStimulusManiaDarkRest,
        ),
        home: Scaffold(
          body: ClinicalMasterPlanScreen(
            fixedSection: 2,
            currentMoodPolarity: 0,
            currentEnergyLevel: 0,
            onOpenEmergencySos: () {},
          ),
        ),
      ),
    );
    final field = find.byType(TextField).first;
    expect(Theme.of(tester.element(field)).brightness, Brightness.light);
    final style = DefaultTextStyle.of(tester.element(field)).style;
    expect(style.color!.computeLuminance(), lessThan(0.3));
  });

  test('a saved plan comes back after a restart', () async {
    Map<String, dynamic>? onDevice;
    Future<bool> persist(Map<String, dynamic> m) async {
      onDevice = m;
      return true;
    }

    final first = MasterPlanDraft(persist: persist);
    first.sp1.text = 'Mất ngủ hai đêm';
    first.sp4Name.text = 'Chị Lan';
    first.sp4Phone.text = '0900000000';
    first.consentContacts = true;
    expect(await first.persistSafetyPlan(), isTrue);
    first.medName.text = 'Thuốc A';
    first.medLogEntries.add('Thuốc A: Đã uống');
    expect(await first.persistMedication(), isTrue);

    final reopened = MasterPlanDraft(saved: onDevice, persist: persist);
    expect(reopened.sp1.text, 'Mất ngủ hai đêm');
    expect(reopened.sp4Phone.text, '0900000000');
    expect(reopened.consentContacts, isTrue);
    expect(reopened.medName.text, 'Thuốc A');
    expect(reopened.medLogEntries, ['Thuốc A: Đã uống']);
  });

  test('typing without saving is not written with the medication diary',
      () async {
    Map<String, dynamic>? onDevice;
    final draft = MasterPlanDraft(
      persist: (m) async {
        onDevice = m;
        return true;
      },
    );
    draft.sp4Phone.text = '0900000000';
    await draft.persistMedication();
    expect(onDevice!['safety'], isEmpty);
  });

  test('removing the trusted person removes them from the device', () async {
    Map<String, dynamic>? onDevice;
    final draft = MasterPlanDraft(
      persist: (m) async {
        onDevice = m;
        return true;
      },
    );
    draft.sp2.text = 'Đi bộ';
    draft.sp4Name.text = 'Chị Lan';
    draft.sp4Phone.text = '0900000000';
    await draft.persistSafetyPlan();
    await draft.persistContactRemoval();
    final safety = onDevice!['safety'] as Map;
    expect(safety['trustedName'], '');
    expect(safety['trustedPhone'], '');
    expect(safety['copingStrategies'], 'Đi bộ');
  });

  testWidgets('a refused write is reported, not shown as saved',
      (tester) async {
    final draft = MasterPlanDraft(persist: (_) async => false);
    addTearDown(draft.dispose);
    tester.view.physicalSize = const Size(1080, 6000);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.reset);
    await tester.pumpWidget(
      MaterialApp(
        home: Scaffold(
          body: ClinicalMasterPlanScreen(
            draft: draft,
            fixedSection: 2,
            currentMoodPolarity: 0,
            currentEnergyLevel: 0,
            onOpenEmergencySos: () {},
          ),
        ),
      ),
    );
    await tester.tap(find.byType(CheckboxListTile).first);
    await tester.pump();
    await tester.tap(find.text('Lưu Kế hoạch An toàn'));
    await tester.pumpAndSettle();
    expect(find.textContaining('Chưa lưu được'), findsOneWidget);
    expect(find.textContaining('Đã lưu'), findsNothing);
  });

  testWidgets('a plan without contacts saves without the consent box',
      (tester) async {
    Map<String, dynamic>? onDevice;
    final draft = MasterPlanDraft(persist: (m) async {
      onDevice = m;
      return true;
    });
    addTearDown(draft.dispose);
    draft.sp1.text = 'Mất ngủ hai đêm';
    tester.view.physicalSize = const Size(1080, 6000);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.reset);
    await tester.pumpWidget(
      MaterialApp(
        home: Scaffold(
          body: ClinicalMasterPlanScreen(
            draft: draft,
            fixedSection: 2,
            currentMoodPolarity: 0,
            currentEnergyLevel: 0,
            onOpenEmergencySos: () {},
          ),
        ),
      ),
    );
    await tester.tap(find.text('Lưu Kế hoạch An toàn'));
    await tester.pumpAndSettle();
    expect(find.textContaining('Đã lưu'), findsOneWidget);
    expect((onDevice!['safety'] as Map)['warningSigns'], 'Mất ngủ hai đêm');

    draft.sp5.text = 'BS Minh 0900000001';
    await tester.tap(find.text('Lưu Kế hoạch An toàn'));
    await tester.pumpAndSettle();
    expect(find.textContaining('Hãy tích ô đồng ý'), findsOneWidget);
    expect((onDevice!['safety'] as Map)['professionalContacts'], '');
  });

  test('a refused plan save is not carried along by a later diary save',
      () async {
    Map<String, dynamic>? onDevice;
    var deviceWorks = true;
    final draft = MasterPlanDraft(persist: (m) async {
      if (deviceWorks) onDevice = m;
      return deviceWorks;
    });
    addTearDown(draft.dispose);
    draft.sp1.text = 'Bản đã lưu';
    expect(await draft.persistSafetyPlan(), isTrue);

    deviceWorks = false;
    draft.sp1.text = 'Bản bị từ chối';
    expect(await draft.persistSafetyPlan(), isFalse);

    deviceWorks = true;
    draft.medName.text = 'Thuốc A';
    expect(await draft.persistMedication(), isTrue);
    expect((onDevice!['safety'] as Map)['warningSigns'], 'Bản đã lưu');
  });

  testWidgets('a trusted name alone still needs the consent box',
      (tester) async {
    var writes = 0;
    final draft = MasterPlanDraft(persist: (_) async {
      writes++;
      return true;
    });
    addTearDown(draft.dispose);
    draft.sp4Name.text = 'Chị Lan';
    tester.view.physicalSize = const Size(1080, 6000);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.reset);
    await tester.pumpWidget(
      MaterialApp(
        home: Scaffold(
          body: ClinicalMasterPlanScreen(
            draft: draft,
            fixedSection: 2,
            currentMoodPolarity: 0,
            currentEnergyLevel: 0,
            onOpenEmergencySos: () {},
          ),
        ),
      ),
    );
    await tester.tap(find.text('Lưu Kế hoạch An toàn'));
    await tester.pumpAndSettle();
    expect(find.textContaining('Hãy tích ô đồng ý'), findsOneWidget);
    expect(writes, 0);
  });

  test('removing the contact while a save is still running wins', () async {
    Map<String, dynamic>? onDevice;
    final draft = MasterPlanDraft(persist: (m) async {
      await Future<void>.delayed(const Duration(milliseconds: 5));
      onDevice = m;
      return true;
    });
    addTearDown(draft.dispose);
    draft.sp4Name.text = 'Chị Lan';
    draft.sp4Phone.text = '0900000000';
    draft.consentContacts = true;
    final saving = draft.persistSafetyPlan();
    final removing = draft.persistContactRemoval();
    expect(await saving, isTrue);
    expect(await removing, isTrue);
    expect((onDevice!['safety'] as Map)['trustedPhone'], '');
    expect(draft.hasStoredData, isTrue);
  });

  test('a save queued before sign-out does not write after it', () async {
    var writes = 0;
    final draft = MasterPlanDraft(persist: (_) async {
      await Future<void>.delayed(const Duration(milliseconds: 5));
      writes++;
      return true;
    });
    addTearDown(draft.dispose);
    draft.sp1.text = 'Mất ngủ hai đêm';
    final first = draft.persistSafetyPlan();
    expect(draft.hasStoredData, isTrue);
    final queued = draft.persistMedication();
    await Future<void>.delayed(Duration.zero);
    draft.close();
    expect(await first, isTrue);
    expect(await queued, isFalse);
    expect(writes, 1);
  });
}
