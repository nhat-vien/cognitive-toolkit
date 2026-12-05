// lib/presentation/screens/bipolar_hub_screen.dart
// Dedicated Bipolar Disorder (Bipolar I, II, Cyclothymia) & IPSRT Clinical Hub:
// 1. Dual-Pole (-5..+5) Mood & Energy Multi-Axis Chart (`fl_chart`) with Sleep correlation
// 2. 5 IPSRT Circadian & Social Rhythm Anchors + Stability Score Calculator
// 3. 48-Hour Impulse Vault (DBT Crisis Pros & Cons 4-box grid + David Burns Devil's Advocate
//    + Two-Person Reality Check lock)
// 4. Ulysses Contract (Relapse Prevention Plan created while euthymic at 0)
// 5. Medication Adherence CBT (Mood stabilizer tracker + Cost-Benefit Analysis against stopping meds).

import 'package:fl_chart/fl_chart.dart';
import 'package:flutter/material.dart';

import '../../domain/engine/bipolar_ipsrt_engine.dart';
import '../../domain/engine/distortion_detector.dart';
import '../../domain/models/clinical_models.dart';

/// IA V2: mood chart belongs to Tiến trình, rhythm/48h vault/Ulysses to Kế hoạch.
enum BipolarHubView { moodChart, planTools }

class BipolarHubScreen extends StatefulWidget {
  final BipolarHubView view;
  final bool showBipolarAlerts;

  /// True when placed inside another scrolling list.
  final bool embedded;
  final List<DailyMoodAndRhythmLog> moodLogs;
  final List<ImpulseVaultItem> impulseVaultItems;
  final UlyssesContract ulyssesContract;
  final int latestAsrmScore;
  final ValueChanged<DailyMoodAndRhythmLog> onAddMoodLog;
  final ValueChanged<ImpulseVaultItem> onAddImpulseVaultItem;
  final ValueChanged<UlyssesContract> onUpdateUlyssesContract;

  const BipolarHubScreen({
    super.key,
    this.view = BipolarHubView.planTools,
    this.showBipolarAlerts = true,
    this.embedded = false,
    required this.moodLogs,
    required this.impulseVaultItems,
    required this.ulyssesContract,
    required this.latestAsrmScore,
    required this.onAddMoodLog,
    required this.onAddImpulseVaultItem,
    required this.onUpdateUlyssesContract,
  });

  @override
  State<BipolarHubScreen> createState() => _BipolarHubScreenState();
}

class _BipolarHubScreenState extends State<BipolarHubScreen> {
  final BipolarIpsrtEngine _bipolarEngine = const BipolarIpsrtEngine();
  final DistortionDetector _detector = const DistortionDetector();

  // 48-Hour Impulse Vault form controllers
  final TextEditingController _impulseTitleCtrl = TextEditingController();
  final TextEditingController _prosActCtrl = TextEditingController();
  final TextEditingController _consActCtrl = TextEditingController();
  final TextEditingController _prosWaitCtrl = TextEditingController();
  final TextEditingController _consWaitCtrl = TextEditingController();
  final TextEditingController _devilsAdvocateCtrl = TextEditingController();
  bool _requestTwoPersonCheck = true;

  // IPSRT 5 anchors quick edit state
  String _outOfBed = '07:00';
  String _firstContact = '08:15';
  String _workStart = '09:00';
  String _dinner = '19:00';
  String _bedTime = '23:00';

  @override
  void dispose() {
    _impulseTitleCtrl.dispose();
    _prosActCtrl.dispose();
    _consActCtrl.dispose();
    _prosWaitCtrl.dispose();
    _consWaitCtrl.dispose();
    _devilsAdvocateCtrl.dispose();
    super.dispose();
  }

  void _lockImpulseIn48hVault() {
    final title = _impulseTitleCtrl.text.trim();
    if (title.isEmpty) return;

    final analysis = _detector.analyzeText(
      text: '$title ${_prosActCtrl.text}',
      moodPolarity:
          widget.moodLogs.isNotEmpty ? widget.moodLogs.first.moodPolarity : 2,
    );
    final now = DateTime.now();
    final item = ImpulseVaultItem(
      id: 'vault-${now.millisecondsSinceEpoch}',
      impulseTitle: title,
      category: 'financial_or_major_decision',
      moodPolarityWhenLogged:
          widget.moodLogs.isNotEmpty ? widget.moodLogs.first.moodPolarity : 2,
      createdAt: now,
      unlocksAt: now.add(const Duration(hours: 48)),
      prosOfActingNow: _prosActCtrl.text.trim(),
      consOfActingNow: _consActCtrl.text.trim(),
      prosOfWaiting48h: _prosWaitCtrl.text.trim(),
      consOfWaiting48h: _consWaitCtrl.text.trim(),
      devilsAdvocateCounterArgument: _devilsAdvocateCtrl.text.trim(),
      twoPersonRealityCheckRequested: _requestTwoPersonCheck,
      positiveDistortionsDetected:
          analysis.positiveDistortions.map((d) => d.nameVi).toList(),
    );

    widget.onAddImpulseVaultItem(item);
    _impulseTitleCtrl.clear();
    _prosActCtrl.clear();
    _consActCtrl.clear();
    _prosWaitCtrl.clear();
    _consWaitCtrl.clear();
    _devilsAdvocateCtrl.clear();
  }

  @override
  Widget build(BuildContext context) {
    final eval = _bipolarEngine.evaluateLogs(
      recentLogs: widget.moodLogs,
      latestAsrmScore: widget.latestAsrmScore,
      contract: widget.ulyssesContract,
    );

    return ListView(
      padding: widget.embedded ? EdgeInsets.zero : const EdgeInsets.all(16),
      shrinkWrap: widget.embedded,
      physics: widget.embedded ? const NeverScrollableScrollPhysics() : null,
      children: [
        if (widget.showBipolarAlerts) ...[
          _buildProdromeAndMixedStateAlertCard(eval),
          const SizedBox(height: 12),
        ],
        if (widget.view == BipolarHubView.moodChart)
          _buildDualPoleMoodAndEnergyChartCard()
        else ...[
          _buildIpsrtFiveAnchorsCard(eval.ipsrtStabilityScore),
          const SizedBox(height: 12),
          _build48HourImpulseVaultCard(),
          const SizedBox(height: 12),
          _buildMedicationAdherenceCbtCard(),
          const SizedBox(height: 12),
          _buildUlyssesContractCard(),
        ],
      ],
    );
  }

  Widget _buildProdromeAndMixedStateAlertCard(BipolarClinicalEvaluation eval) {
    final hasAlert =
        eval.mixedStateDetected || eval.maniaProdromeDetected || eval.severeDepressionDetected;
    return Card(
      color: eval.mixedStateDetected
          ? const Color(0xFF691919)
          : eval.maniaProdromeDetected
              ? const Color(0xFF4A3212)
              : null,
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Icon(
                  hasAlert ? Icons.warning_amber_rounded : Icons.verified_user,
                  color: hasAlert ? Colors.amberAccent : Colors.teal,
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: Text(
                    eval.mixedStateDetected
                        ? 'CẢNH BÁO ĐỎ: PHA HỖN HỢP (MIXED STATE) — ƯU TIÊN DBT TIPP'
                        : eval.maniaProdromeDetected
                            ? 'LÁ CHẮN HƯNG CẢM NHẸ (HYPOMANIA GUARD ĐANG BẬT)'
                            : 'Trạng thái Lưỡng cực & Nhịp Sinh học IPSRT',
                    style: TextStyle(
                      fontWeight: FontWeight.bold,
                      fontSize: 16,
                      color: hasAlert ? Colors.white : null,
                    ),
                  ),
                ),
              ],
            ),
            if (eval.clinicalWarningsVi.isNotEmpty) ...[
              const SizedBox(height: 8),
              for (final w in eval.clinicalWarningsVi)
                Padding(
                  padding: const EdgeInsets.only(bottom: 4),
                  child: Text(
                    '• $w',
                    style: TextStyle(
                      color: hasAlert ? Colors.amberAccent : null,
                    ),
                  ),
                ),
            ],
            if (eval.recommendedActionsVi.isNotEmpty) ...[
              const SizedBox(height: 6),
              for (final a in eval.recommendedActionsVi)
                Text(
                  '→ $a',
                  style: TextStyle(color: hasAlert ? Colors.white70 : null),
                ),
            ],
          ],
        ),
      ),
    );
  }

  static const Color _moodColor = Color(0xFF2C6E63);
  static const Color _energyColor = Color(0xFF797298);
  static const Color _sleepColor = Color(0xFF8CBFA0);
  static const Color _shortSleepColor = Color(0xFFD98C3C);

  List<DailyMoodAndRhythmLog> _lastSevenDaysLogs() {
    final cutoff = DateTime.now().subtract(const Duration(days: 7));
    return widget.moodLogs.where((l) => l.loggedAt.isAfter(cutoff)).toList()
      ..sort((a, b) => a.loggedAt.compareTo(b.loggedAt));
  }

  Widget _chartLegendItem(Color color, String label, {bool dashed = false, bool bar = false}) {
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        Container(
          width: bar ? 12 : 16,
          height: bar ? 10 : 3,
          decoration: BoxDecoration(
            color: dashed ? null : color,
            border: dashed ? Border(top: BorderSide(color: color, width: 2.5)) : null,
            borderRadius: BorderRadius.circular(bar ? 3 : 2),
          ),
        ),
        const SizedBox(width: 5),
        Text(label, style: const TextStyle(fontSize: 12)),
      ],
    );
  }

  Widget _buildDualPoleMoodAndEnergyChartCard() {
    final logs = _lastSevenDaysLogs();
    final dayLabels = [
      for (final l in logs)
        '${l.loggedAt.day.toString().padLeft(2, '0')}/${l.loggedAt.month.toString().padLeft(2, '0')}',
    ];
    final maxX = (logs.length - 1).toDouble();

    Widget dayTitle(double value, TitleMeta meta) {
      final i = value.round();
      if (value != i.toDouble() || i < 0 || i >= dayLabels.length) return const SizedBox.shrink();
      return Padding(
        padding: const EdgeInsets.only(top: 6),
        child: Text(dayLabels[i], style: const TextStyle(fontSize: 10.5)),
      );
    }

    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Biểu đồ 7 ngày: Tâm trạng • Năng lượng • Giấc ngủ',
              style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 8),
            Wrap(
              spacing: 14,
              runSpacing: 6,
              children: [
                _chartLegendItem(_moodColor, 'Tâm trạng'),
                _chartLegendItem(_energyColor, 'Năng lượng', dashed: true),
                _chartLegendItem(_sleepColor, 'Số giờ ngủ', bar: true),
                _chartLegendItem(_shortSleepColor, 'Ngủ < 6h', bar: true),
              ],
            ),
            const SizedBox(height: 14),
            if (logs.isEmpty)
              const SizedBox(
                height: 160,
                child: Center(child: Text('Chưa có lần ghi nhận nào trong 7 ngày qua')),
              )
            else ...[
              SizedBox(
                height: 190,
                child: LineChart(
                  LineChartData(
                    minX: logs.length == 1 ? -0.5 : 0,
                    maxX: logs.length == 1 ? 0.5 : maxX,
                    minY: -5,
                    maxY: 5,
                    clipData: const FlClipData.all(),
                    rangeAnnotations: RangeAnnotations(
                      horizontalRangeAnnotations: [
                        HorizontalRangeAnnotation(y1: 2, y2: 5, color: const Color(0x14F59E0B)),
                        HorizontalRangeAnnotation(y1: -5, y2: -2, color: const Color(0x1438BDF8)),
                      ],
                    ),
                    gridData: FlGridData(
                      show: true,
                      drawVerticalLine: false,
                      horizontalInterval: 1,
                      checkToShowHorizontalLine: (v) => v == 0 || v.abs() == 2,
                      getDrawingHorizontalLine: (v) => FlLine(
                        color: v == 0 ? Colors.blueGrey.shade300 : Colors.blueGrey.shade100,
                        strokeWidth: v == 0 ? 1.5 : 1,
                        dashArray: v == 0 ? null : [3, 4],
                      ),
                    ),
                    borderData: FlBorderData(show: false),
                    titlesData: FlTitlesData(
                      topTitles: const AxisTitles(sideTitles: SideTitles(showTitles: false)),
                      rightTitles: const AxisTitles(sideTitles: SideTitles(showTitles: false)),
                      bottomTitles: const AxisTitles(sideTitles: SideTitles(showTitles: false)),
                      leftTitles: AxisTitles(
                        sideTitles: SideTitles(
                          showTitles: true,
                          reservedSize: 28,
                          interval: 1,
                          getTitlesWidget: (value, meta) {
                            const shown = {5, 2, 0, -2, -5};
                            final v = value.round();
                            if (!shown.contains(v) || value != v.toDouble()) return const SizedBox.shrink();
                            return Text(v > 0 ? '+$v' : '$v', style: const TextStyle(fontSize: 10.5));
                          },
                        ),
                      ),
                    ),
                    lineBarsData: [
                      LineChartBarData(
                        spots: [
                          for (int i = 0; i < logs.length; i++)
                            FlSpot(i.toDouble(), logs[i].energyLevel.toDouble()),
                        ],
                        color: _energyColor,
                        barWidth: 2.5,
                        dashArray: [6, 4],
                        dotData: const FlDotData(show: true),
                      ),
                      LineChartBarData(
                        spots: [
                          for (int i = 0; i < logs.length; i++)
                            FlSpot(i.toDouble(), logs[i].moodPolarity.toDouble()),
                        ],
                        color: _moodColor,
                        barWidth: 3,
                        isStrokeCapRound: true,
                        dotData: FlDotData(
                          show: true,
                          getDotPainter: (spot, _, __, index) {
                            final log = logs[index];
                            final mixed = log.moodPolarity <= -2 && log.energyLevel >= 2;
                            return FlDotCirclePainter(
                              radius: mixed ? 5.5 : 4,
                              color: mixed ? const Color(0xFFC56548) : _moodColor,
                              strokeWidth: 2,
                              strokeColor: Colors.white,
                            );
                          },
                        ),
                      ),
                    ],
                  ),
                ),
              ),
              const SizedBox(height: 14),
              const Text('Số giờ ngủ', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600)),
              const SizedBox(height: 6),
              SizedBox(
                height: 120,
                child: BarChart(
                  BarChartData(
                    minY: 0,
                    maxY: 10,
                    alignment: BarChartAlignment.spaceAround,
                    gridData: const FlGridData(show: false),
                    borderData: FlBorderData(show: false),
                    barTouchData: BarTouchData(
                      enabled: false,
                      touchTooltipData: BarTouchTooltipData(
                        getTooltipColor: (_) => Colors.transparent,
                        tooltipPadding: EdgeInsets.zero,
                        tooltipMargin: 2,
                        getTooltipItem: (group, _, rod, __) => BarTooltipItem(
                          '${logs[group.x].sleepDurationHours.toStringAsFixed(1)}h',
                          const TextStyle(fontSize: 10.5, fontWeight: FontWeight.w600, color: Colors.black87),
                        ),
                      ),
                    ),
                    extraLinesData: ExtraLinesData(
                      horizontalLines: [
                        HorizontalLine(
                          y: 7,
                          color: _sleepColor,
                          strokeWidth: 1,
                          dashArray: [3, 4],
                          label: HorizontalLineLabel(
                            show: true,
                            alignment: Alignment.topLeft,
                            style: const TextStyle(fontSize: 10),
                            labelResolver: (_) => '7h',
                          ),
                        ),
                      ],
                    ),
                    titlesData: FlTitlesData(
                      topTitles: const AxisTitles(sideTitles: SideTitles(showTitles: false)),
                      rightTitles: const AxisTitles(sideTitles: SideTitles(showTitles: false)),
                      leftTitles: const AxisTitles(sideTitles: SideTitles(showTitles: false, reservedSize: 28)),
                      bottomTitles: AxisTitles(
                        sideTitles: SideTitles(showTitles: true, reservedSize: 24, getTitlesWidget: dayTitle),
                      ),
                    ),
                    barGroups: [
                      for (int i = 0; i < logs.length; i++)
                        BarChartGroupData(
                          x: i,
                          showingTooltipIndicators: const [0],
                          barRods: [
                            BarChartRodData(
                              toY: logs[i].sleepDurationHours.clamp(0, 10).toDouble(),
                              width: 22,
                              color: logs[i].sleepDurationHours < 6 ? _shortSleepColor : _sleepColor,
                              borderRadius: const BorderRadius.vertical(top: Radius.circular(6)),
                            ),
                          ],
                        ),
                    ],
                  ),
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }

  Widget _buildIpsrtFiveAnchorsCard(double? stabilityScore) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Wrap(
              alignment: WrapAlignment.spaceBetween,
              crossAxisAlignment: WrapCrossAlignment.center,
              spacing: 8,
              runSpacing: 6,
              children: [
                const Text(
                  '5 Điểm Neo Nhịp Sinh Học (IPSRT)',
                  style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
                ),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 4),
                  decoration: BoxDecoration(
                    color: Colors.teal.shade50,
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(color: Colors.teal.shade300),
                  ),
                  child: Text(
                    stabilityScore == null
                        ? 'Chưa đủ dữ liệu (cần 2 ngày ghi giờ)'
                        : 'Ổn định: ${stabilityScore.toStringAsFixed(0)}/100',
                    key: const Key('ipsrt-stability-label'),
                    style: TextStyle(
                      fontSize: 12,
                      fontWeight: FontWeight.bold,
                      color: Colors.teal.shade900,
                    ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 8),
            Wrap(
              spacing: 10,
              runSpacing: 8,
              children: [
                _buildAnchorChip('1. Ra khỏi giường', _outOfBed, (v) => setState(() => _outOfBed = v)),
                _buildAnchorChip('2. Tiếp xúc đầu tiên', _firstContact, (v) => setState(() => _firstContact = v)),
                _buildAnchorChip('3. Bắt đầu làm/học', _workStart, (v) => setState(() => _workStart = v)),
                _buildAnchorChip('4. Ăn tối', _dinner, (v) => setState(() => _dinner = v)),
                _buildAnchorChip('5. Đi ngủ', _bedTime, (v) => setState(() => _bedTime = v)),
              ],
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildAnchorChip(
    String label,
    String timeValue,
    ValueChanged<String> onSelected,
  ) {
    return ActionChip(
      avatar: const Icon(Icons.schedule, size: 16),
      label: Text('$label: $timeValue'),
      onPressed: () async {
        final parts = timeValue.split(':');
        final picked = await showTimePicker(
          context: context,
          initialTime: TimeOfDay(
            hour: int.tryParse(parts[0]) ?? 7,
            minute: int.tryParse(parts[1]) ?? 0,
          ),
        );
        if (picked != null) {
          final formatted =
              '${picked.hour.toString().padLeft(2, '0')}:${picked.minute.toString().padLeft(2, '0')}';
          onSelected(formatted);
        }
      },
    );
  }

  Widget _build48HourImpulseVaultCard() {
    final now = DateTime.now();
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Row(
              children: [
                Icon(Icons.lock_clock, color: Colors.amber),
                SizedBox(width: 8),
                Expanded(
                  child: Text(
                    'Chờ 48 giờ rồi quyết',
                    style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 6),
            const Text(
              'Kết hợp DBT Crisis Pros & Cons (4 ô) + Kỹ thuật Devil\'s Advocate của David Burns + Tham khảo 2 Người Tin cậy.',
              style: TextStyle(fontSize: 13),
            ),
            const SizedBox(height: 12),
            TextField(
              controller: _impulseTitleCtrl,
              decoration: const InputDecoration(
                labelText: 'Quyết định / Khoản chi tiêu / Dự án đang muốn làm ngay',
                border: OutlineInputBorder(),
              ),
            ),
            const SizedBox(height: 10),
            Row(
              children: [
                Expanded(
                  child: TextField(
                    controller: _prosActCtrl,
                    decoration: const InputDecoration(
                      labelText: '1. Lợi ích nếu làm ngay',
                      border: OutlineInputBorder(),
                    ),
                  ),
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: TextField(
                    controller: _consActCtrl,
                    decoration: const InputDecoration(
                      labelText: '2. Rủi ro nếu làm ngay',
                      border: OutlineInputBorder(),
                    ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 8),
            Row(
              children: [
                Expanded(
                  child: TextField(
                    controller: _prosWaitCtrl,
                    decoration: const InputDecoration(
                      labelText: '3. Lợi ích nếu chờ 48h',
                      border: OutlineInputBorder(),
                    ),
                  ),
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: TextField(
                    controller: _consWaitCtrl,
                    decoration: const InputDecoration(
                      labelText: '4. Bất lợi nếu chờ 48h',
                      border: OutlineInputBorder(),
                    ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 8),
            TextField(
              controller: _devilsAdvocateCtrl,
              decoration: const InputDecoration(
                labelText:
                    'Devil\'s Advocate: "Nếu có 20% khả năng đây là xung động hưng cảm nhẹ, dấu hiệu đó là gì?"',
                border: OutlineInputBorder(),
              ),
            ),
            CheckboxListTile(
              contentPadding: EdgeInsets.zero,
              value: _requestTwoPersonCheck,
              onChanged: (v) =>
                  setState(() => _requestTwoPersonCheck = v ?? true),
              title: const Text(
                'Bật quy tắc "Two-Person Reality Check" (Hỏi ý kiến 2 người tin cậy trước khi mở khóa)',
                style: TextStyle(fontSize: 13),
              ),
            ),
            SizedBox(
              width: double.infinity,
              child: FilledButton.icon(
                onPressed: _lockImpulseIn48hVault,
                icon: const Icon(Icons.lock),
                label: const Text('Khóa Quyết Định Vào Chờ 48 giờ rồi quyết'),
              ),
            ),
            if (widget.impulseVaultItems.isNotEmpty) ...[
              const Divider(height: 24),
              const Text(
                'Các Quyết định Đang Khóa Bảo Vệ:',
                style: TextStyle(fontWeight: FontWeight.bold),
              ),
              const SizedBox(height: 8),
              for (final item in widget.impulseVaultItems)
                ListTile(
                  contentPadding: EdgeInsets.zero,
                  leading: const Icon(Icons.hourglass_top, color: Colors.amber),
                  title: Text(item.impulseTitle),
                  subtitle: Text(
                    'Còn lại: ${item.remainingLockDuration(now).inHours}h • '
                    'Two-Person Check: ${item.twoPersonRealityCheckRequested ? "Có" : "Không"}'
                    '${item.positiveDistortionsDetected.isNotEmpty ? "\nBiến dạng Dương tính: ${item.positiveDistortionsDetected.join(", ")}" : ""}',
                  ),
                ),
            ],
          ],
        ),
      ),
    );
  }

  Widget _buildMedicationAdherenceCbtCard() {
    return const Card(
      child: Padding(
        padding: EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Icon(Icons.medication, color: Colors.teal),
                SizedBox(width: 8),
                Expanded(
                  child: Text(
                    'Tuân thủ Thuốc Ổn định Khí sắc & CBT Chống Bỏ Thuốc',
                    style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
                  ),
                ),
              ],
            ),
            SizedBox(height: 8),
            Text(
              'Phản biện Niềm tin Tự ý Ngưng thuốc (Cost-Benefit Analysis):\n'
              '• Suy nghĩ: "Mình đã khỏe hoàn toàn rồi, không cần uống thuốc nữa" hoặc "Thuốc làm mình mất sự sáng tạo".\n'
              '• Thực tế Lâm sàng: Cảm giác bình ổn hiện tại chính là bằng chứng thuốc đang bảo vệ não bộ khỏi chu kỳ sụp đổ trầm cảm sau cơn hưng cảm. Tuyệt đối không tự ý thay đổi liều khi chưa trao đổi với bác sĩ tâm thần.',
              style: TextStyle(fontSize: 13, height: 1.45),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildUlyssesContractCard() {
    final c = widget.ulyssesContract;
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Row(
              children: [
                Icon(Icons.shield_outlined, color: Colors.indigo),
                SizedBox(width: 8),
                Expanded(
                  child: Text(
                    'Lời hẹn với chính mình (Lập khi Khí sắc = 0)',
                    style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 8),
            Text(
              '• Dấu hiệu Tiền triệu Hưng cảm của riêng tôi: ${c.personalManiaProdromes.join("; ")}\n'
              '• Dấu hiệu Tiền triệu Trầm cảm của riêng tôi: ${c.personalDepressionProdromes.join("; ")}\n'
              '• Tự động bật Low-Stimulus Dark Rest UI khi Cực khí sắc >= +${c.autoActivateLowStimulusUiAtPole}\n'
              '• Các bước Hạ nhiệt đã cam kết:\n  - ${c.agreedDeescalationSteps.join("\n  - ")}',
              style: const TextStyle(fontSize: 13, height: 1.5),
            ),
          ],
        ),
      ),
    );
  }
}
