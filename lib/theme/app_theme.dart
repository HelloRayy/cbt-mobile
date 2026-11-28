import 'package:flutter/material.dart';
import 'package:moon_design/moon_design.dart';

/// Color tokens resmi cbt-mobile (Light Mode Only, Indigo Akademik).
class AppColors {
  AppColors._();

  // Brand & Accent
  static const Color primary = Color(0xFF4F46E5); // Indigo 600
  static const Color primaryPressed = Color(0xFF4338CA); // Indigo 700
  static const Color primarySoft = Color(0xFFEEF2FF); // Indigo 50

  // Neutral & Surface
  static const Color background = Color(0xFFF8FAFC); // Slate 50
  static const Color surface = Color(0xFFFFFFFF); // White
  static const Color border = Color(0xFFE2E8F0); // Slate 200

  // Text
  static const Color textPrimary = Color(0xFF0F172A); // Slate 900
  static const Color textSecondary = Color(0xFF475569); // Slate 600
  static const Color textMuted = Color(0xFF94A3B8); // Slate 400

  // Semantic
  static const Color success = Color(0xFF16A34A); // Green 600
  static const Color successSoft = Color(0xFFDCFCE7);
  static const Color warning = Color(0xFFD97706); // Amber 600
  static const Color warningSoft = Color(0xFFFEF3C7);
  static const Color danger = Color(0xFFDC2626); // Red 600
  static const Color dangerSoft = Color(0xFFFEE2E2);
  static const Color info = Color(0xFF0284C7); // Sky 600
  static const Color infoSoft = Color(0xFFE0F2FE);
}

/// Spacing & radius tokens (Spacious / Nyaman dibaca).
class AppSpacing {
  AppSpacing._();

  static const double pagePadding = 20.0;
  static const double cardPadding = 16.0;
  static const double gapSm = 8.0;
  static const double gapMd = 12.0;
  static const double gapLg = 16.0;
  static const double minTouchTarget = 48.0;
  static const double radiusCard = 12.0;
  static const double radiusButton = 8.0;
}

/// Konfigurasi ThemeData & MoonTheme untuk cbt-mobile.
class AppTheme {
  AppTheme._();

  static ThemeData get light {
    final moonTokens = MoonTokens.light.copyWith(
      colors: MoonColors.light.copyWith(
        piccolo: AppColors.primary,
        hit: AppColors.primaryPressed,
        goku: AppColors.background,
        gohan: AppColors.surface,
        bulma: AppColors.textPrimary,
        trunks: AppColors.textSecondary,
        beerus: AppColors.border,
        roshi: AppColors.success,
        krillin: AppColors.warning,
        chichi: AppColors.danger,
        whis: AppColors.info,
      ),
    );

    return ThemeData.light().copyWith(
      scaffoldBackgroundColor: AppColors.background,
      colorScheme: ColorScheme.fromSeed(
        seedColor: AppColors.primary,
        surface: AppColors.surface,
      ),
      extensions: <ThemeExtension<dynamic>>[
        MoonTheme(tokens: moonTokens),
      ],
    );
  }
}
