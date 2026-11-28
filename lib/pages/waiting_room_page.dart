import 'dart:async';
import 'package:flutter/material.dart';
import 'package:moon_design/moon_design.dart';
import '../routes/app_routes.dart';
import '../services/anti_cheat_service.dart';
import '../services/api_service.dart';
import '../theme/app_theme.dart';
import '../widgets/exam_lock_screen.dart';

class WaitingRoomPage extends StatefulWidget {
  const WaitingRoomPage({super.key});

  @override
  State<WaitingRoomPage> createState() => _WaitingRoomPageState();
}

class _WaitingRoomPageState extends State<WaitingRoomPage> {
  int _secondsLeft = 5;
  Timer? _timer;
  StreamSubscription<AntiCheatViolation>? _violationSub;
  bool _isLocked = false;
  final List<AntiCheatViolation> _violations = [];

  @override
  void initState() {
    super.initState();
    _violationSub = AntiCheatService().violations.listen((violation) {
      if (!mounted) return;
      setState(() {
        _violations.add(violation);
        _isLocked = true;
      });
      ApiService.reportViolation(violation.rawCode);
    });

    _timer = Timer.periodic(const Duration(seconds: 1), (timer) {
      if (!mounted || _isLocked) return;
      if (_secondsLeft <= 1) {
        timer.cancel();
        Navigator.pushReplacementNamed(context, AppRoutes.exam);
      } else {
        setState(() => _secondsLeft--);
      }
    });
  }

  @override
  void dispose() {
    _timer?.cancel();
    _violationSub?.cancel();
    super.dispose();
  }

  String _formatCountdown(int seconds) {
    final m = (seconds ~/ 60).toString().padLeft(2, '0');
    final s = (seconds % 60).toString().padLeft(2, '0');
    return '00:$m:$s';
  }

  @override
  Widget build(BuildContext context) {
    if (_isLocked) {
      return ExamLockScreen(
        violations: _violations,
        onVerifyResetToken: (token) async {
          if (token.trim().toUpperCase() == SessionState.resetToken) {
            setState(() => _isLocked = false);
            return true;
          }
          return false;
        },
      );
    }

    return Scaffold(
      backgroundColor: AppColors.surface,
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Center(
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 400),
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Container(
                    width: 64,
                    height: 64,
                    decoration: BoxDecoration(
                      color: AppColors.primarySoft,
                      borderRadius: BorderRadius.circular(16),
                    ),
                    child: const Icon(
                      Icons.hourglass_top_rounded,
                      color: AppColors.primary,
                      size: 32,
                    ),
                  ),
                  const SizedBox(height: 24),
                  const Text(
                    'Menunggu Ujian Dimulai',
                    textAlign: TextAlign.center,
                    style: TextStyle(
                      fontSize: 22,
                      fontWeight: FontWeight.w700,
                      color: AppColors.textPrimary,
                    ),
                  ),
                  const SizedBox(height: 8),
                  const Text(
                    'Mode kunci sudah aktif. Jangan keluar dari aplikasi, soal akan terbuka otomatis.',
                    textAlign: TextAlign.center,
                    style: TextStyle(
                      fontSize: 14,
                      height: 1.5,
                      color: AppColors.textSecondary,
                    ),
                  ),
                  const SizedBox(height: 32),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 28, vertical: 18),
                    decoration: BoxDecoration(
                      color: AppColors.background,
                      borderRadius: BorderRadius.circular(AppSpacing.radiusCard),
                      border: Border.all(color: AppColors.border),
                    ),
                    child: Text(
                      _formatCountdown(_secondsLeft),
                      style: const TextStyle(
                        fontSize: 36,
                        fontWeight: FontWeight.w700,
                        letterSpacing: 2,
                        color: AppColors.primary,
                      ),
                    ),
                  ),
                  const SizedBox(height: 32),
                  MoonOutlinedButton(
                    onTap: () {
                      _timer?.cancel();
                      Navigator.pushReplacementNamed(context, AppRoutes.exam);
                    },
                    label: const Text('Masuk Sekarang (Simulasi)'),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}
