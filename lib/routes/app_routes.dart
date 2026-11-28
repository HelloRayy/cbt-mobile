import 'package:flutter/material.dart';
import '../pages/briefing_page.dart';
import '../pages/dashboard_page.dart';
import '../pages/exam_page.dart';
import '../pages/login_page.dart';
import '../pages/submit_summary_page.dart';
import '../pages/waiting_room_page.dart';

/// Daftar route resmi cbt-mobile sesuai User Flow (6 halaman inti).
class AppRoutes {
  AppRoutes._();

  static const String login = '/login';
  static const String dashboard = '/dashboard';
  static const String briefing = '/briefing';
  static const String waitingRoom = '/waiting-room';
  static const String exam = '/exam';
  static const String submitSummary = '/submit-summary';

  static Map<String, WidgetBuilder> get routes => {
        login: (_) => const LoginPage(),
        dashboard: (_) => const DashboardPage(),
        briefing: (_) => const BriefingPage(),
        waitingRoom: (_) => const WaitingRoomPage(),
        exam: (_) => const ExamPage(),
        submitSummary: (_) => const SubmitSummaryPage(),
      };
}
