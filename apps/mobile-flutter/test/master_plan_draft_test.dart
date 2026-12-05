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
}
