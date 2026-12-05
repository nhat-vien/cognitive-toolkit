import 'package:equilibria_mobile_flutter/domain/models/clinical_models.dart';
import 'package:equilibria_mobile_flutter/presentation/screens/practice_tab.dart';
import 'package:equilibria_mobile_flutter/presentation/screens/today_checkin_card.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

Widget _host(Widget child) => MaterialApp(
      home: Scaffold(body: SingleChildScrollView(child: child)),
    );

void main() {
  testWidgets('untouched sliders are not saved as answers', (tester) async {
    TodayCheckInAnswers? saved;
    await tester.pumpWidget(_host(TodayCheckInCard(onSave: (a) => saved = a)));

    await tester.tap(find.byKey(const Key('checkin-save')));
    await tester.pump();

    expect(saved, isNull);
    expect(find.byKey(const Key('checkin-missing')), findsOneWidget);
    expect(find.text('Chưa chọn'), findsNWidgets(4));
  });

  testWidgets('saves only after all four sliders were moved', (tester) async {
    TodayCheckInAnswers? saved;
    await tester.pumpWidget(_host(TodayCheckInCard(onSave: (a) => saved = a)));

    for (final k in ['mood', 'energy', 'sleep']) {
      await tester.tap(find.byKey(Key('checkin-$k')));
      await tester.pump();
    }
    await tester.tap(find.byKey(const Key('checkin-save')));
    await tester.pump();
    expect(saved, isNull, reason: 'stress not answered yet');

    await tester.ensureVisible(find.byKey(const Key('checkin-stress')));
    await tester.tap(find.byKey(const Key('checkin-stress')));
    await tester.pump();
    await tester.ensureVisible(find.byKey(const Key('checkin-save')));
    await tester.tap(find.byKey(const Key('checkin-save')));
    await tester.pump();

    expect(saved, isNotNull);
    expect(saved!.moodPolarity, 0);
    expect(saved!.sleepHours, 7);
    expect(saved!.distressIntensity, 5);
    expect(saved!.feltNeedForSleep, isNull);
  });

  testWidgets('a scroll that starts on a slider records nothing',
      (tester) async {
    await tester.pumpWidget(
      _host(
        Column(
          children: [
            TodayCheckInCard(onSave: (_) {}),
            const SizedBox(height: 1200),
          ],
        ),
      ),
    );
    final g = await tester.startGesture(
      tester.getCenter(find.byKey(const Key('checkin-mood'))),
    );
    await tester.pump(const Duration(milliseconds: 300));
    for (var i = 0; i < 10; i++) {
      await g.moveBy(const Offset(0, -12));
      await tester.pump(const Duration(milliseconds: 16));
    }
    await g.up();
    await tester.pumpAndSettle();
    expect(find.text('Chưa chọn'), findsNWidgets(4));
  });

  testWidgets('a downward drag at the top of the page records nothing',
      (tester) async {
    await tester.pumpWidget(
      MaterialApp(
        home: Scaffold(
          body: SingleChildScrollView(
            physics: const ClampingScrollPhysics(),
            child: Column(
              children: [
                TodayCheckInCard(onSave: (_) {}),
                const SizedBox(height: 1200),
              ],
            ),
          ),
        ),
      ),
    );
    final g = await tester.startGesture(
      tester.getCenter(find.byKey(const Key('checkin-mood'))),
    );
    await tester.pump(const Duration(milliseconds: 250));
    for (var i = 0; i < 10; i++) {
      await g.moveBy(const Offset(0, 14));
      await tester.pump(const Duration(milliseconds: 16));
    }
    await g.up();
    await tester.pumpAndSettle();
    expect(find.text('Chưa chọn'), findsNWidgets(4));
  });

  testWidgets('a sideways drag that drifts down still counts as an answer',
      (tester) async {
    await tester.pumpWidget(
      _host(
        Column(
          children: [
            TodayCheckInCard(onSave: (_) {}),
            const SizedBox(height: 1200),
          ],
        ),
      ),
    );
    final g = await tester.startGesture(
      tester.getCenter(find.byKey(const Key('checkin-mood'))),
    );
    for (var i = 0; i < 6; i++) {
      await g.moveBy(const Offset(12, 0));
      await tester.pump(const Duration(milliseconds: 16));
    }
    for (var i = 0; i < 10; i++) {
      await g.moveBy(const Offset(0, 14));
      await tester.pump(const Duration(milliseconds: 16));
    }
    await g.up();
    await tester.pumpAndSettle();
    expect(find.text('Chưa chọn'), findsNWidgets(3));
  });

  testWidgets('answers survive the card being rebuilt from scratch',
      (tester) async {
    final draft = TodayCheckInDraft();
    await tester
        .pumpWidget(_host(TodayCheckInCard(onSave: (_) {}, draft: draft)));
    await tester.tap(find.byKey(const Key('checkin-mood')));
    await tester.pumpWidget(const SizedBox());
    await tester
        .pumpWidget(_host(TodayCheckInCard(onSave: (_) {}, draft: draft)));
    expect(find.text('Chưa chọn'), findsNWidgets(3));
  });

  test('a draft belongs to one calendar day', () {
    final draft = TodayCheckInDraft(now: DateTime(2026, 12, 5, 23, 50));
    expect(draft.isFor(DateTime(2026, 12, 5, 0, 1)), isTrue);
    expect(draft.isFor(DateTime(2026, 12, 6, 0, 1)), isFalse);
  });

  test('distress survives a JSON round trip; old logs stay null', () {
    final log = DailyMoodAndRhythmLog.createValidated(
      id: 'a',
      userId: 'u',
      loggedAt: DateTime(2026, 12, 5),
      moodPolarity: 1,
      energyLevel: 0,
      sleepDurationHours: 7,
      distressIntensity: 6,
      ipsrtAnchors: const IpsrtAnchors(),
    );
    final json = log.toJson();
    expect(DailyMoodAndRhythmLog.fromJson(json).distressIntensity, 6);
    json.remove('distressIntensity');
    expect(DailyMoodAndRhythmLog.fromJson(json).distressIntensity, isNull);
  });

  testWidgets('library search ignores Vietnamese accents and filters',
      (tester) async {
    PracticeItem item(PracticeCategory c, String t) => PracticeItem(
          category: c,
          icon: Icons.spa_outlined,
          title: t,
          subtitle: '',
          onOpen: () {},
        );
    await tester.pumpWidget(
      MaterialApp(
        home: Scaffold(
          body: PracticeTab(
            focus: DisorderFocus.anxiety,
            items: [
              item(PracticeCategory.breathing, 'Thở cân bằng'),
              item(PracticeCategory.meditation, 'Thiền quét cơ thể'),
            ],
          ),
        ),
      ),
    );
    await tester.tap(find.byKey(const Key('practice-subtab-1')));
    await tester.pump();
    await tester.enterText(find.byKey(const Key('practice-search')), 'thien');
    await tester.pump();
    expect(find.text('Thiền quét cơ thể'), findsOneWidget);
    expect(find.text('Thở cân bằng'), findsNothing);

    await tester.tap(find.byKey(const Key('practice-filter-breathing')));
    await tester.pump();
    expect(find.byKey(const Key('practice-empty')), findsOneWidget);

    // The typed text and the filter it applies stay together across sub-tabs.
    await tester.tap(find.byKey(const Key('practice-subtab-0')));
    await tester.pump();
    await tester.tap(find.byKey(const Key('practice-subtab-1')));
    await tester.pump();
    expect(find.text('thien'), findsOneWidget);
  });
}
