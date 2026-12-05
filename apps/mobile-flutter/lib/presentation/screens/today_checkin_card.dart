// Today check-in shown inline on the Hôm nay tab: mood, energy, sleep hours and
// stress, the same four answers the web app asks for.

import 'package:flutter/material.dart';

import '../../domain/models/clinical_models.dart';

class TodayCheckInAnswers {
  final int moodPolarity; // -5..+5
  final int energyLevel; // -5..+5
  final double sleepHours;
  final int distressIntensity; // 0..10
  /// What the person chose; null when they did not answer.
  final FeltNeedForSleep? feltNeedForSleep;

  const TodayCheckInAnswers({
    required this.moodPolarity,
    required this.energyLevel,
    required this.sleepHours,
    required this.distressIntensity,
    this.feltNeedForSleep,
  });
}

/// Answers given so far; a null field has not been answered.
class TodayCheckInDraft {
  /// The calendar day these answers were given for.
  final DateTime day;

  TodayCheckInDraft({DateTime? now}) : day = _dayOf(now ?? DateTime.now());

  static DateTime _dayOf(DateTime t) => DateTime(t.year, t.month, t.day);

  bool isFor(DateTime now) => day == _dayOf(now);

  int? mood;
  int? energy;
  double? sleepHours;
  int? distress;
  FeltNeedForSleep? feltNeedForSleep;
  bool saved = false;
  bool skipped = false;
}

const Map<FeltNeedForSleep, String> _kSleepFeelingOptions = {
  FeltNeedForSleep.exhausted: 'Mệt, thiếu ngủ',
  FeltNeedForSleep.normal: 'Bình thường',
  FeltNeedForSleep.reducedNeed: 'Ngủ ít nhưng vẫn khỏe',
  FeltNeedForSleep.noNeedAtAll: 'Không thấy cần ngủ',
};

class TodayCheckInCard extends StatefulWidget {
  final ValueChanged<TodayCheckInAnswers> onSave;

  /// Held by the caller so answers survive leaving and reopening the tab.
  final TodayCheckInDraft? draft;

  const TodayCheckInCard({super.key, required this.onSave, this.draft});

  @override
  State<TodayCheckInCard> createState() => _TodayCheckInCardState();
}

class _TodayCheckInCardState extends State<TodayCheckInCard> {
  // Null until the person moves the slider: a resting thumb is not an answer.
  late final TodayCheckInDraft _d = widget.draft ?? TodayCheckInDraft();
  bool _showMissing = false;

  /// Short sleep means something different when the person feels rested, so
  /// the question must be answered rather than guessed.
  bool get _sleepFeelingRequired => (_d.sleepHours ?? 24) < 6.0;

  List<String> get _missing => [
        if (_d.mood == null) 'tâm trạng',
        if (_d.energy == null) 'năng lượng',
        if (_d.sleepHours == null) 'giờ ngủ',
        if (_d.distress == null) 'căng thẳng',
        if (_sleepFeelingRequired && _d.feltNeedForSleep == null)
          'cảm giác sau khi ngủ ít',
      ];

  void _handleSave() {
    if (_missing.isNotEmpty) {
      setState(() => _showMissing = true);
      return;
    }
    widget.onSave(
      TodayCheckInAnswers(
        moodPolarity: _d.mood!,
        energyLevel: _d.energy!,
        sleepHours: _d.sleepHours!,
        distressIntensity: _d.distress!,
        feltNeedForSleep: _d.feltNeedForSleep,
      ),
    );
    setState(() {
      _d.saved = true;
      _showMissing = false;
    });
  }

  String _signed(int v) => v > 0 ? '+$v' : '$v';

  String _moodLabel(int v) => v == 0
      ? 'Bình ổn (0)'
      : v > 0
          ? 'Vui vẻ / Hưng phấn (${_signed(v)})'
          : 'Trầm lắng ($v)';

  String _energyLabel(int v) => v == 0
      ? 'Vừa phải (0)'
      : v > 0
          ? 'Dồi dào (${_signed(v)})'
          : 'Mệt mỏi ($v)';

  String _hours(double v) =>
      v == v.roundToDouble() ? '${v.round()} giờ' : '$v giờ';

  @override
  Widget build(BuildContext context) {
    final scheme = Theme.of(context).colorScheme;
    final muted = scheme.onSurface.withValues(alpha: 0.66);

    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: scheme.surface.withValues(alpha: 0.96),
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: scheme.outlineVariant),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Expanded(
                child: Text(
                  'Hôm nay bạn thế nào?',
                  style: TextStyle(
                    fontSize: 17,
                    fontWeight: FontWeight.w700,
                    color: scheme.onSurface,
                  ),
                ),
              ),
              if (!_d.saved && !_d.skipped)
                TextButton(
                  key: const Key('checkin-skip'),
                  onPressed: () => setState(() => _d.skipped = true),
                  child: const Text('Bỏ qua'),
                ),
            ],
          ),
          if (_d.saved || _d.skipped)
            Row(
              children: [
                Expanded(
                  child: Text(
                    _d.saved
                        ? '✓ Đã ghi nhận check-in hôm nay.'
                        : 'Bạn đã bỏ qua check-in hôm nay.',
                    style: TextStyle(fontSize: 13.5, color: muted),
                  ),
                ),
                TextButton(
                  key: const Key('checkin-reopen'),
                  onPressed: () => setState(() {
                    _d.saved = false;
                    _d.skipped = false;
                  }),
                  child: Text(_d.saved ? 'Ghi lại' : 'Mở lại'),
                ),
              ],
            )
          else ...[
            Text(
              'Không bắt buộc. Kéo từng thanh cho đúng với hôm nay.',
              style: TextStyle(fontSize: 13, height: 1.4, color: muted),
            ),
            const SizedBox(height: 10),
            _field(
              key: 'mood',
              undo: () {
                final before = _d.mood;
                return () => _d.mood = before;
              },
              title: 'Tâm trạng',
              value: _d.mood == null ? null : _moodLabel(_d.mood!),
              slider: Slider(
                value: (_d.mood ?? 0).toDouble(),
                min: -5,
                max: 5,
                divisions: 10,
                onChangeEnd: (v) => setState(() => _d.mood = v.round()),
                onChanged: (v) => setState(() => _d.mood = v.round()),
              ),
              answered: _d.mood != null,
            ),
            _field(
              key: 'energy',
              undo: () {
                final before = _d.energy;
                return () => _d.energy = before;
              },
              title: 'Năng lượng',
              value: _d.energy == null ? null : _energyLabel(_d.energy!),
              slider: Slider(
                value: (_d.energy ?? 0).toDouble(),
                min: -5,
                max: 5,
                divisions: 10,
                onChangeEnd: (v) => setState(() => _d.energy = v.round()),
                onChanged: (v) => setState(() => _d.energy = v.round()),
              ),
              answered: _d.energy != null,
            ),
            _field(
              key: 'sleep',
              undo: () {
                final before = _d.sleepHours;
                return () => _d.sleepHours = before;
              },
              title: 'Giờ ngủ đêm qua',
              value: _d.sleepHours == null ? null : _hours(_d.sleepHours!),
              slider: Slider(
                value: _d.sleepHours ?? 7,
                min: 0,
                max: 14,
                divisions: 28,
                onChangeEnd: (v) => setState(() => _d.sleepHours = v),
                onChanged: (v) => setState(() => _d.sleepHours = v),
              ),
              answered: _d.sleepHours != null,
            ),
            if (_d.sleepHours != null) ...[
              Text(
                _sleepFeelingRequired
                    ? 'Ngủ ít như vậy, sáng nay bạn thấy thế nào? (chọn một)'
                    : 'Sáng nay bạn thấy thế nào? (không bắt buộc)',
                style: TextStyle(
                  fontSize: 13,
                  fontWeight: FontWeight.w600,
                  color: scheme.onSurface,
                ),
              ),
              const SizedBox(height: 6),
              Wrap(
                spacing: 8,
                runSpacing: 4,
                children: [
                  for (final entry in _kSleepFeelingOptions.entries)
                    ChoiceChip(
                      key: Key('checkin-sleep-feeling-${entry.key.code}'),
                      label: Text(
                        entry.value,
                        style: const TextStyle(fontSize: 12.5),
                      ),
                      visualDensity: VisualDensity.compact,
                      selected: _d.feltNeedForSleep == entry.key,
                      onSelected: (sel) => setState(
                        () => _d.feltNeedForSleep = sel ? entry.key : null,
                      ),
                    ),
                ],
              ),
              const SizedBox(height: 10),
            ],
            _field(
              key: 'stress',
              undo: () {
                final before = _d.distress;
                return () => _d.distress = before;
              },
              title: 'Căng thẳng',
              value: _d.distress == null ? null : '${_d.distress}/10',
              slider: Slider(
                value: (_d.distress ?? 0).toDouble(),
                min: 0,
                max: 10,
                divisions: 10,
                onChangeEnd: (v) => setState(() => _d.distress = v.round()),
                onChanged: (v) => setState(() => _d.distress = v.round()),
              ),
              answered: _d.distress != null,
            ),
            if (_showMissing && _missing.isNotEmpty)
              Padding(
                padding: const EdgeInsets.only(bottom: 8),
                child: Text(
                  'Còn thiếu: ${_missing.join(', ')}. Mục nào chưa kéo thì chưa được ghi.',
                  key: const Key('checkin-missing'),
                  style: TextStyle(
                    fontSize: 13,
                    height: 1.4,
                    color: scheme.onSurface,
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ),
            SizedBox(
              width: double.infinity,
              child: FilledButton(
                key: const Key('checkin-save'),
                style: FilledButton.styleFrom(
                  minimumSize: const Size.fromHeight(44),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(14),
                  ),
                ),
                onPressed: _handleSave,
                child: const Text(
                  'Ghi nhận check-in',
                  style: TextStyle(fontSize: 14, fontWeight: FontWeight.w700),
                ),
              ),
            ),
          ],
        ],
      ),
    );
  }

  Widget _field({
    required String key,
    required String title,
    required String? value,
    required Slider slider,
    required bool answered,
    required VoidCallback Function() undo,
  }) {
    final scheme = Theme.of(context).colorScheme;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          children: [
            Text(
              title,
              style: TextStyle(
                fontSize: 13.5,
                fontWeight: FontWeight.w600,
                color: scheme.onSurface,
              ),
            ),
            const Spacer(),
            Text(
              value ?? 'Chưa chọn',
              style: TextStyle(
                fontSize: 13,
                fontWeight: answered ? FontWeight.w700 : FontWeight.w400,
                color: answered
                    ? scheme.primary
                    : scheme.onSurface.withValues(alpha: 0.55),
              ),
            ),
          ],
        ),
        SliderTheme(
          data: SliderTheme.of(context).copyWith(
            trackHeight: 8,
            thumbShape: const RoundSliderThumbShape(enabledThumbRadius: 11),
            overlayShape: const RoundSliderOverlayShape(overlayRadius: 20),
            tickMarkShape: SliderTickMarkShape.noTickMark,
            // Until it is moved the thumb is grey and nothing is filled in.
            activeTrackColor: answered ? scheme.primary : scheme.outlineVariant,
            inactiveTrackColor: scheme.outlineVariant,
            thumbColor: answered ? scheme.primary : scheme.outline,
          ),
          child: Semantics(
            label: title,
            child: _ScrollGuard(
              snapshot: undo,
              onRestored: () => setState(() {}),
              child: KeyedSubtree(key: Key('checkin-$key'), child: slider),
            ),
          ),
        ),
      ],
    );
  }
}

/// A page scroll that begins on a slider must not count as an answer: when the
/// page took the drag (even one clamped at the edge), the value from before it is put back.
class _ScrollGuard extends StatefulWidget {
  final VoidCallback Function() snapshot;
  final VoidCallback onRestored;
  final Widget child;

  const _ScrollGuard({
    required this.snapshot,
    required this.onRestored,
    required this.child,
  });

  @override
  State<_ScrollGuard> createState() => _ScrollGuardState();
}

class _ScrollGuardState extends State<_ScrollGuard> {
  VoidCallback? _restore;
  ValueNotifier<bool>? _scrolling;
  bool _pageTookDrag = false;

  void _onScrolling() {
    if (_scrolling?.value ?? false) _pageTookDrag = true;
  }

  void _unlisten() {
    _scrolling?.removeListener(_onScrolling);
    _scrolling = null;
  }

  @override
  void dispose() {
    _unlisten();
    super.dispose();
  }

  void _finish() {
    final restore = _restore;
    _restore = null;
    _unlisten();
    if (restore == null || !_pageTookDrag) return;
    // After the slider's own callbacks for this touch have run.
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (!mounted) return;
      restore();
      widget.onRestored();
    });
    WidgetsBinding.instance.scheduleFrame();
  }

  @override
  Widget build(BuildContext context) {
    return Listener(
      onPointerDown: (_) {
        _restore = widget.snapshot();
        _unlisten();
        _pageTookDrag = false;
        _scrolling = Scrollable.maybeOf(context)?.position.isScrollingNotifier
          ?..addListener(_onScrolling);
      },
      onPointerUp: (_) => _finish(),
      onPointerCancel: (_) => _finish(),
      child: widget.child,
    );
  }
}
