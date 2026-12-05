// lib/presentation/screens/welcome_gate_screen.dart
// Haven — Serene Onboarding & Sanctuary Entry Screen:
// - Displays 1-Tap SOS Emergency Banner ALWAYS accessible without login (< 300ms)
// - Lets patients choose 1 of 4 personal emotional need spaces (`kHavenSanctuaryPresets`)
//   or create a local hardware-encrypted profile with emergency contact & biometric lock.

import 'dart:async';

import 'package:flutter/material.dart';

import '../../domain/models/haven_account_model.dart';
import 'sos_portal_screen.dart';

/// Plain-language needs shown instead of diagnosis names; each maps to an existing space.
const List<({String labelVi, String presetId})> _kSupportNeeds = [
  (labelVi: '🌊  Lo lắng, căng thẳng', presetId: 'anxiety-calm'),
  (labelVi: '🌱  Buồn, kiệt sức, mất hứng thú', presetId: 'depression-gentle'),
  (labelVi: '🌙  Tâm trạng lên xuống, giấc ngủ thất thường', presetId: 'bipolar-balance'),
  (labelVi: '🤍  Mình chưa rõ', presetId: 'guest-local-only'),
];

class WelcomeGateScreen extends StatefulWidget {
  final ValueChanged<({HavenAccountProfile profile, int initialMood, int initialEnergy})>
      onEnterSanctuary;

  const WelcomeGateScreen({
    super.key,
    required this.onEnterSanctuary,
  });

  @override
  State<WelcomeGateScreen> createState() => _WelcomeGateScreenState();
}

class _WelcomeGateScreenState extends State<WelcomeGateScreen> {
  final TextEditingController _nameCtrl = TextEditingController();
  bool _biometricLock = false;
  bool _askingNeed = false;

  @override
  void dispose() {
    _nameCtrl.dispose();
    super.dispose();
  }

  void _enterWithPreset(HavenSanctuaryPreset preset) {
    final customName = _nameCtrl.text.trim();
    final nowIso = DateTime.now().toUtc().toIso8601String();
    final profile = HavenAccountProfile(
      userId: 'haven_${preset.id}_${DateTime.now().millisecondsSinceEpoch}',
      displayName: customName.isNotEmpty ? customName : 'Bạn',
      email: '${preset.id}@haven.local',
      disorderFocus: preset.disorderFocus,
      authMode: preset.authMode,
      emergencyContactName: '',
      emergencyContactPhone: '',
      biometricLockEnabled: _biometricLock,
      createdAtIso: nowIso,
    );

    widget.onEnterSanctuary((
      profile: profile,
      initialMood: preset.defaultMoodPolarity,
      initialEnergy: preset.defaultEnergyLevel,
    ));
  }

  @override
  Widget build(BuildContext context) {

    return Scaffold(
      backgroundColor: const Color(0xFFFAF9F6),
      body: SafeArea(
        child: ListView(
          padding: const EdgeInsets.fromLTRB(18, 16, 18, 32),
          children: [
            // Persistent Always-Accessible 1-Tap SOS Portal
            Container(
              padding: const EdgeInsets.all(14),
              decoration: BoxDecoration(
                color: const Color(0xFFFDF3F0),
                borderRadius: BorderRadius.circular(16),
                border: Border.all(color: const Color(0xFFE8C4B8)),
              ),
              child: Row(
                children: [
                  const Icon(
                    Icons.shield_moon_outlined,
                    color: Color(0xFFC56548),
                    size: 26,
                  ),
                  const SizedBox(width: 10),
                  const Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          'Đang hoảng loạn hoặc quá tải?',
                          style: TextStyle(
                            fontWeight: FontWeight.w700,
                            fontSize: 13,
                            color: Color(0xFF2F2F2B),
                          ),
                        ),
                        Text(
                          'Mở ngay Cổng Bình tĩnh SOS — không cần đăng nhập.',
                          style: TextStyle(
                            fontSize: 12,
                            color: Color(0xFF6B6B63),
                          ),
                        ),
                      ],
                    ),
                  ),
                  FilledButton(
                    style: FilledButton.styleFrom(
                      backgroundColor: const Color(0xFFC56548),
                      foregroundColor: Colors.white,
                      padding: const EdgeInsets.symmetric(
                        horizontal: 14,
                        vertical: 10,
                      ),
                    ),
                    onPressed: () {
                      unawaited(
                        Navigator.of(context).push(
                          MaterialPageRoute<void>(
                            builder: (_) =>
                                const SosPortalScreen(initialIntensity: 9),
                          ),
                        ),
                      );
                    },
                    child: const Text(
                      'Bình tĩnh ngay',
                      style: TextStyle(fontWeight: FontWeight.bold, fontSize: 12),
                    ),
                  ),
                ],
              ),
            ),

            const SizedBox(height: 20),

            // Brand Identity Header
            Center(
              child: Column(
                children: [
                  Image.asset(
                    Theme.of(context).brightness == Brightness.dark
                        ? 'assets/brand/haven-mark-light.png'
                        : 'assets/brand/haven-mark.png',
                    width: 104,
                    height: 104,
                    excludeFromSemantics: true,
                  ),
                  const SizedBox(height: 6),
                  Text(
                    'HAVEN',
                    style: TextStyle(
                      fontFamily: 'Lora',
                      fontSize: 28,
                      letterSpacing: 4.5,
                      color: Theme.of(context).colorScheme.onSurface,
                    ),
                  ),
                  const SizedBox(height: 2),
                  Text(
                    'Nơi bình tâm',
                    style: TextStyle(
                      fontSize: 14,
                      letterSpacing: 0.6,
                      color: Theme.of(context)
                          .colorScheme
                          .onSurface
                          .withValues(alpha: 0.72),
                    ),
                  ),
                  const SizedBox(height: 6),
                  const Text(
                    'Một nơi yên tĩnh để lắng lại, mỗi ngày vài phút.',
                    textAlign: TextAlign.center,
                    style: TextStyle(
                      fontSize: 13.5,
                      height: 1.45,
                      color: Color(0xFF6B6B63),
                    ),
                  ),
                ],
              ),
            ),

            const SizedBox(height: 20),

            if (!_askingNeed) ...[
              SizedBox(
                width: double.infinity,
                child: FilledButton(
                  style: FilledButton.styleFrom(
                    minimumSize: const Size.fromHeight(60),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(16),
                    ),
                  ),
                  onPressed: () => setState(() => _askingNeed = true),
                  child: const Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Text(
                        'Bắt đầu ngay',
                        style: TextStyle(fontSize: 17, fontWeight: FontWeight.w700),
                      ),
                      Text(
                        'Không cần tài khoản',
                        style: TextStyle(fontSize: 12.5, fontWeight: FontWeight.w400),
                      ),
                    ],
                  ),
                ),
              ),
              const SizedBox(height: 12),
              const Text(
                'Dữ liệu chỉ lưu trên máy này.',
                textAlign: TextAlign.center,
                style: TextStyle(fontSize: 12.5, color: Color(0xFF6B6B63)),
              ),
              const SizedBox(height: 12),
              Card(
                child: ExpansionTile(
                  leading: const Icon(Icons.tune),
                  title: const Text(
                    'Tùy chọn',
                    style: TextStyle(fontWeight: FontWeight.w600, fontSize: 14),
                  ),
                  childrenPadding: const EdgeInsets.fromLTRB(16, 4, 16, 16),
                  children: [
                    TextField(
                      controller: _nameCtrl,
                      decoration: const InputDecoration(
                        labelText: 'Tên gọi (không bắt buộc)',
                        border: OutlineInputBorder(),
                      ),
                    ),
                    SwitchListTile(
                      contentPadding: EdgeInsets.zero,
                      value: _biometricLock,
                      onChanged: (v) => setState(() => _biometricLock = v),
                      title: const Text(
                        'Khóa nhật ký bằng Face ID / Vân tay',
                        style: TextStyle(fontSize: 13),
                      ),
                      subtitle: const Text(
                        'Haven sẽ hỏi mỗi lần mở app. Chỉ khóa được khi máy đã cài Face ID, vân tay hoặc mã khóa màn hình.',
                        style: TextStyle(fontSize: 11.5),
                      ),
                    ),
                  ],
                ),
              ),
            ] else ...[
              const Text(
                'Hôm nay bạn cần hỗ trợ điều gì?',
                style: TextStyle(
                  fontSize: 18,
                  fontWeight: FontWeight.w700,
                  color: Color(0xFF2F2F2B),
                ),
              ),
              const SizedBox(height: 4),
              const Text(
                'Chọn một ý gần nhất. Bạn đổi lại được sau.',
                style: TextStyle(fontSize: 13, color: Color(0xFF6B6B63)),
              ),
              const SizedBox(height: 12),
              for (final need in _kSupportNeeds)
                Padding(
                  padding: const EdgeInsets.only(bottom: 10),
                  child: OutlinedButton(
                    style: OutlinedButton.styleFrom(
                      minimumSize: const Size.fromHeight(56),
                      alignment: Alignment.centerLeft,
                      backgroundColor: Colors.white,
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(14),
                      ),
                    ),
                    onPressed: () => _enterWithPreset(
                      kHavenSanctuaryPresets.firstWhere((p) => p.id == need.presetId),
                    ),
                    child: Text(
                      need.labelVi,
                      style: const TextStyle(
                        fontSize: 15,
                        fontWeight: FontWeight.w600,
                        color: Color(0xFF2F2F2B),
                      ),
                    ),
                  ),
                ),
              Center(
                child: TextButton(
                  onPressed: () => setState(() => _askingNeed = false),
                  child: const Text('← Quay lại'),
                ),
              ),
            ],

            const SizedBox(height: 14),

            const Text(
              'Lưu ý Y khoa: Haven là công cụ thực hành tự lực & theo dõi giữa các buổi trị liệu, không thay thế chẩn đoán hay đơn thuốc của bác sĩ chuyên khoa.',
              textAlign: TextAlign.center,
              style: TextStyle(
                fontSize: 11.5,
                height: 1.4,
                color: Color(0xFF6B6B63),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
