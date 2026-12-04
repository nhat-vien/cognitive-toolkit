// lib/presentation/screens/app_lock_gate_screen.dart
// Holds the main shell back until the person unlocks the app, when they turned
// the lock on, and locks again after the app has been in the background.
// The SOS portal stays reachable from the lock screen.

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

class _AppLockGateState extends State<AppLockGate> with WidgetsBindingObserver {
  late bool _unlocked;
  bool _relockRouteShown = false;

  @override
  void initState() {
    super.initState();
    _unlocked = !widget.lockEnabled;
    WidgetsBinding.instance.addObserver(this);
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    super.dispose();
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    // `paused` only: a notification shade or the Face ID sheet (`inactive`)
    // must not lock the app.
    if (state != AppLifecycleState.paused) return;
    if (!widget.lockEnabled || !_unlocked || _relockRouteShown) return;
    _relockRouteShown = true;
    // A route on the root navigator also covers any screen or dialog that was
    // open above the main shell, and keeps their state for after the unlock.
    Navigator.of(context, rootNavigator: true)
        .push(
          PageRouteBuilder<void>(
            transitionDuration: Duration.zero,
            reverseTransitionDuration: Duration.zero,
            pageBuilder: (routeContext, _, __) => PopScope(
              canPop: false,
              child: AppLockView(
                promptOnStart: false,
                authenticate: widget.authenticate,
                isDeviceLockAvailable: widget.isDeviceLockAvailable,
                onUnlocked: () => Navigator.of(routeContext).pop(),
              ),
            ),
          ),
        )
        .whenComplete(() => _relockRouteShown = false);
  }

  @override
  Widget build(BuildContext context) {
    if (_unlocked) return widget.child;
    return AppLockView(
      promptOnStart: true,
      authenticate: widget.authenticate,
      isDeviceLockAvailable: widget.isDeviceLockAvailable,
      onUnlocked: () => setState(() => _unlocked = true),
    );
  }
}

class AppLockView extends StatefulWidget {
  /// True at app launch. False when shown while the app goes to the
  /// background: the prompt then waits until the app is in front again.
  final bool promptOnStart;
  final Future<bool> Function() authenticate;
  final Future<bool> Function() isDeviceLockAvailable;
  final VoidCallback onUnlocked;

  const AppLockView({
    super.key,
    required this.promptOnStart,
    required this.authenticate,
    required this.isDeviceLockAvailable,
    required this.onUnlocked,
  });

  @override
  State<AppLockView> createState() => _AppLockViewState();
}

class _AppLockViewState extends State<AppLockView> with WidgetsBindingObserver {
  late AppLockStatus _status;
  bool _authInFlight = false;
  bool _promptedOnResume = false;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    if (widget.promptOnStart) {
      _status = AppLockStatus.checking;
      _tryUnlock();
    } else {
      _status = AppLockStatus.locked;
      // Flutter stops drawing frames while paused, so this view is usually
      // first built after the app is already back in front and the `resumed`
      // event has passed.
      if (WidgetsBinding.instance.lifecycleState == AppLifecycleState.resumed) {
        _promptOnceAfterResume();
      }
    }
  }

  void _promptOnceAfterResume() {
    if (_promptedOnResume) return;
    _promptedOnResume = true;
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted && _status == AppLockStatus.locked) _tryUnlock();
    });
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    super.dispose();
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    // Prompt once when the app comes back. Later resumes (for example after
    // cancelling the system passcode screen) wait for the "Mở khóa" button.
    if (state != AppLifecycleState.resumed) return;
    if (widget.promptOnStart) return;
    _promptOnceAfterResume();
    WidgetsBinding.instance.ensureVisualUpdate();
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
        widget.onUnlocked();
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
                  onPressed: widget.onUnlocked,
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
