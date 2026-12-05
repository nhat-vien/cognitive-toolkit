// lib/presentation/theme/adaptive_clinical_theme.dart
// Dynamic Clinical Theme Engine (Synchronized with Haven Serene Sanctuary Palette):
// 1. Standard Haven Sanctuary Mode: Warm Alabaster Paper (#FAF9F6), Lavender-Slate (#797298),
//    Healing Sage (#6AA882), Soft Charcoal (#2F2F2B).
// 2. Low-Energy Depression Mode (Polarity <= -3):
//    Soft Warm Oatmeal (#F4F1EA), extra-gentle rounded surfaces, collapses dashboard clutter
//    into "One Small Step", strictly hides broken streaks.
// 3. Low-Stimulus Mania Dark Rest Mode (Polarity >= +2 or ASRM >= 6):
//    Deep Warm Obsidian-Amber (#14110F), Muted Amber (#D97706), zero blue light,
//    NoSplash.splashFactory and zero page transition animations.

import 'package:flutter/material.dart';

enum ClinicalThemeMode {
  standard(
    'standard',
    'Haven — Không gian Bình yên',
    'Lắng nghe & chăm sóc tâm trí mỗi ngày',
  ),
  dimEvening(
    'dim_evening',
    'Không gian dịu cho buổi tối',
    'Tông màu ấm, ít sáng để mắt được nghỉ trước giờ ngủ',
  ),
  lowEnergyDepression(
    'low_energy_depression',
    'Không gian Dịu dàng',
    'Hôm nay một bước nhỏ thôi là đủ • Không đếm chuỗi ngày đứt',
  ),
  lowStimulusManiaDarkRest(
    'low_stimulus_mania',
    'Không gian Trầm ấm Hạ nhiệt',
    'Nền tối dịu mắt • Tắt hiệu ứng động • Bảo vệ giấc ngủ',
  );

  final String code;
  final String titleVi;
  final String subtitleVi;
  const ClinicalThemeMode(this.code, this.titleVi, this.subtitleVi);
}

class AdaptiveClinicalTheme {
  const AdaptiveClinicalTheme._();

  /// Modes a person may pick by hand; the low-energy mode only follows a check-in.
  static const List<ClinicalThemeMode> selectableModes = [
    ClinicalThemeMode.standard,
    ClinicalThemeMode.dimEvening,
    ClinicalThemeMode.lowStimulusManiaDarkRest,
  ];

  /// Resolves the appropriate clinical UI theme from current mood polarity and ASRM score.
  static ClinicalThemeMode resolveThemeMode({
    required int moodPolarity,
    int latestAsrmScore = 0,
    int lowStimulusThreshold = 2,
    ClinicalThemeMode? manualOverride,
    DateTime? now,
  }) {
    if (manualOverride != null) return manualOverride;
    if (moodPolarity >= lowStimulusThreshold || latestAsrmScore >= 6) {
      return ClinicalThemeMode.lowStimulusManiaDarkRest;
    }
    if (moodPolarity <= -3) {
      return ClinicalThemeMode.lowEnergyDepression;
    }
    // Appearance only: evenings use the dim palette unless a check-in asked for another mode.
    final hour = now?.hour;
    if (hour != null && hour >= 18 && hour < 22) {
      return ClinicalThemeMode.dimEvening;
    }
    return ClinicalThemeMode.standard;
  }

  static ThemeData buildThemeData(ClinicalThemeMode mode) {
    switch (mode) {
      case ClinicalThemeMode.standard:
        return _buildStandardTheme();
      case ClinicalThemeMode.dimEvening:
        return _buildDimEveningTheme();
      case ClinicalThemeMode.lowEnergyDepression:
        return _buildLowEnergyDepressionTheme();
      case ClinicalThemeMode.lowStimulusManiaDarkRest:
        return _buildLowStimulusManiaTheme();
    }
  }

  static ThemeData _buildStandardTheme() {
    // V2 Official Design Tokens (UI_UX_V2_DESIGN_SPEC.md)
    const v2Primary = Color(0xFF396476);
    const v2PrimaryContainer = Color(0xFFE3EEF2);
    const v2Emergency = Color(0xFFA34C48);
    const v2Background = Color(0xFFF6F9FA);
    const v2Text = Color(0xFF263F4B);

    final scheme = ColorScheme.fromSeed(
      seedColor: v2Primary,
      brightness: Brightness.light,
      primary: v2Primary,
      onPrimary: Colors.white,
      primaryContainer: v2PrimaryContainer,
      secondary: v2Primary,
      tertiary: v2Emergency,
      surface: v2Background,
      onSurface: v2Text,
    );

    return ThemeData(
      useMaterial3: true,
      fontFamily: 'BeVietnamPro',
      colorScheme: scheme,
      scaffoldBackgroundColor: v2Background,
      cardTheme: CardThemeData(
        elevation: 0,
        color: Colors.white,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(16),
          side: const BorderSide(color: Color(0xFFDCE7EB)),
        ),
      ),
      appBarTheme: const AppBarTheme(
        backgroundColor: v2Background,
        foregroundColor: v2Text,
        elevation: 0,
        scrolledUnderElevation: 0,
        centerTitle: false,
      ),
      navigationBarTheme: NavigationBarThemeData(
        backgroundColor: Colors.white,
        indicatorColor: v2PrimaryContainer,
        labelTextStyle: WidgetStateProperty.resolveWith(
          (states) => TextStyle(
            fontSize: 12,
            fontWeight: states.contains(WidgetState.selected)
                ? FontWeight.w700
                : FontWeight.w500,
            color: states.contains(WidgetState.selected)
                ? v2Primary
                : const Color(0xFF455E66),
          ),
        ),
      ),
    );
  }

  static ThemeData _buildDimEveningTheme() {
    const dimPrimary = Color(0xFF3F5F6B);
    const dimBackground = Color(0xFFEDE8E0);
    const dimSurface = Color(0xFFF7F3EC);
    const dimText = Color(0xFF2A2320);
    const dimBorder = Color(0xFFDDD5C8);

    final scheme = ColorScheme.fromSeed(
      seedColor: dimPrimary,
      brightness: Brightness.light,
      primary: dimPrimary,
      onPrimary: Colors.white,
      primaryContainer: const Color(0xFFE3DDD2),
      secondary: dimPrimary,
      tertiary: const Color(0xFFA34C48),
      surface: dimSurface,
      onSurface: dimText,
    );

    return ThemeData(
      useMaterial3: true,
      fontFamily: 'BeVietnamPro',
      colorScheme: scheme,
      scaffoldBackgroundColor: dimBackground,
      cardTheme: CardThemeData(
        elevation: 0,
        color: dimSurface,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(16),
          side: const BorderSide(color: dimBorder),
        ),
      ),
      appBarTheme: const AppBarTheme(
        backgroundColor: dimBackground,
        foregroundColor: dimText,
        elevation: 0,
        scrolledUnderElevation: 0,
        centerTitle: false,
      ),
    );
  }

  static ThemeData _buildLowEnergyDepressionTheme() {
    const primaryLavender = Color(0xFF797298);
    const healingSage = Color(0xFF6AA882);
    const warmOatmealBg = Color(0xFFF4F1EA);
    const warmCreamSurface = Color(0xFFFAF8F5);
    const softCharcoal = Color(0xFF2F2F2B);

    final scheme = ColorScheme.fromSeed(
      seedColor: primaryLavender,
      brightness: Brightness.light,
      primary: primaryLavender,
      onPrimary: Colors.white,
      secondary: healingSage,
      tertiary: const Color(0xFFC56548),
      surface: warmCreamSurface,
      onSurface: softCharcoal,
    );

    return ThemeData(
      useMaterial3: true,
      fontFamily: 'BeVietnamPro',
      colorScheme: scheme,
      scaffoldBackgroundColor: warmOatmealBg,
      cardTheme: CardThemeData(
        elevation: 0,
        color: warmCreamSurface,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(20),
          side: const BorderSide(color: Color(0xFFE4E0D5), width: 1.2),
        ),
      ),
      appBarTheme: const AppBarTheme(
        backgroundColor: warmOatmealBg,
        foregroundColor: softCharcoal,
        elevation: 0,
        scrolledUnderElevation: 0,
      ),
    );
  }

  static ThemeData _buildLowStimulusManiaTheme() {
    const nightLakeBg = Color(0xFF18242B);
    const nightLakeCard = Color(0xFF22333C);
    const mistBlue = Color(0xFFA5C4CD);
    const paleMist = Color(0xFFB8D1D9);
    const mistWhite = Color(0xFFEEF4F5);

    final scheme = ColorScheme.fromSeed(
      seedColor: mistBlue,
      brightness: Brightness.dark,
      primary: mistBlue,
      onPrimary: const Color(0xFF142C35),
      secondary: paleMist,
      tertiary: const Color(0xFFC56548),
      surface: nightLakeCard,
      onSurface: mistWhite,
    );

    return ThemeData(
      useMaterial3: true,
      fontFamily: 'BeVietnamPro',
      colorScheme: scheme,
      scaffoldBackgroundColor: nightLakeBg,
      splashFactory: NoSplash.splashFactory,
      highlightColor: Colors.transparent,
      hoverColor: Colors.transparent,
      pageTransitionsTheme: const PageTransitionsTheme(
        builders: {
          TargetPlatform.android: _ZeroAnimationPageTransitionsBuilder(),
          TargetPlatform.iOS: _ZeroAnimationPageTransitionsBuilder(),
          TargetPlatform.windows: _ZeroAnimationPageTransitionsBuilder(),
          TargetPlatform.macOS: _ZeroAnimationPageTransitionsBuilder(),
          TargetPlatform.linux: _ZeroAnimationPageTransitionsBuilder(),
        },
      ),
      cardTheme: CardThemeData(
        elevation: 0,
        color: nightLakeCard,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(14),
          side: const BorderSide(color: Color(0xFF526A74)),
        ),
      ),
      appBarTheme: const AppBarTheme(
        backgroundColor: nightLakeBg,
        foregroundColor: mistWhite,
        elevation: 0,
        scrolledUnderElevation: 0,
      ),
    );
  }
}

class _ZeroAnimationPageTransitionsBuilder extends PageTransitionsBuilder {
  const _ZeroAnimationPageTransitionsBuilder();

  @override
  Widget buildTransitions<T>(
    PageRoute<T> route,
    BuildContext context,
    Animation<double> animation,
    Animation<double> secondaryAnimation,
    Widget child,
  ) {
    return child;
  }
}
