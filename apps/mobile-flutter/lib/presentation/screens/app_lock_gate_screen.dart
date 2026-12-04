// lib/presentation/screens/app_lock_gate_screen.dart
// Holds the main shell back until the person unlocks the app, when they turned
// the lock on. The SOS portal stays reachable from the lock screen.

import 'package:flutter/material.dart';

import 'sos_portal_screen.dart';

enum AppLockStatus { checking, locked, unavailable, unlocked }

class AppLockGate extends StatefulWidget {
  final bool lockEnabled;
  final Future<bool> Function() authenticate;
  final Future<bool> Function() isDeviceLockAvailable;
  final Widget child;

  const AppLockGate({
    super.key,
    required this.lockEnabled,
    required this.authenticate,
    required this.isDeviceLockAvailable,
    required this.child,
  });

  @override
  State<AppLockGate> createState() => _AppLockGateState();
}

class _AppLockGateState extends State<AppLockGate> {
  late AppLockStatus _status;
  bool _authInFlight = false;

  @override
  void initState() {
    super.initState();
    _status =
        widget.lockEnabled ? AppLockStatus.checking : AppLockStatus.unlocked;
    if (widget.lockEnabled) {
      _tryUnlock();
    }
  }

  Future<void> _tryUnlock() async {
    if (_authInFlight) return;
    _authInFlight = true;
    try {
      final available = await widget.isDeviceLockAvailable();
      if (!mounted) return;
      if (!available) {
        setState(() => _status = AppLockStatus.unavailable);
        return;
      }
      final ok = await widget.authenticate();
      if (!mounted) return;
      if (ok) {
        setState(() => _status = AppLockStatus.unlocked);
        return;
      }
      // The attempt itself can reveal that nothing is enrolled on the device.
      final stillAvailable = await widget.isDeviceLockAvailable();
      if (!mounted) return;
      setState(
        () => _status = stillAvailable
            ? AppLockStatus.locked
            : AppLockStatus.unavailable,
      );
    } finally {
      _authInFlight = false;
    }
  }

  void _openSos() {
    Navigator.of(context).push(
      MaterialPageRoute<void>(builder: (_) => const SosPortalScreen()),
    );
  }

  @override
  Widget build(BuildContext context) {
    if (_status == AppLockStatus.unlocked) return widget.child;

    final unavailable = _status == AppLockStatus.unavailable;
    return Scaffold(
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              const Icon(Icons.lock_outline, size: 44),
              const SizedBox(height: 16),
              Text(
                unavailable ? 'Máy này không khóa được Haven' : 'Haven đang khóa',
                key: const Key('app-lock-title'),
                textAlign: TextAlign.center,
                style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w600),
              ),
              const SizedBox(height: 10),
              Text(
                unavailable
                    ? 'Bạn đã bật khóa bằng Face ID / vân tay, nhưng máy này chưa cài Face ID, vân tay hay mã khóa màn hình. Nhật ký hiện không được khóa bảo vệ.'
                    : 'Xác thực bằng Face ID, vân tay hoặc mã khóa màn hình để mở nhật ký.',
                textAlign: TextAlign.center,
                style: const TextStyle(fontSize: 14, height: 1.45),
              ),
              const SizedBox(height: 24),
              if (_status == AppLockStatus.checking)
                const Center(child: CircularProgressIndicator())
              else if (unavailable)
                FilledButton(
                  key: const Key('app-lock-continue-unprotected'),
                  onPressed: () =>
                      setState(() => _status = AppLockStatus.unlocked),
                  child: const Text('Mình hiểu, vẫn mở'),
                )
              else
                FilledButton(
                  key: const Key('app-lock-unlock'),
                  onPressed: _tryUnlock,
                  child: const Text('Mở khóa'),
                ),
              const SizedBox(height: 12),
              OutlinedButton(
                key: const Key('app-lock-sos'),
                onPressed: _openSos,
                child: const Text('Bình tĩnh ngay (không cần mở khóa)'),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
