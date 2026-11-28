import 'package:flutter/material.dart';
import 'package:moon_design/moon_design.dart';
import '../services/anti_cheat_service.dart';

/// Full-screen lock overlay shown when an anti-cheat violation occurs.
/// Uses Moon Design System components and requires a supervisor reset token.
class ExamLockScreen extends StatefulWidget {
  final List<AntiCheatViolation> violations;
  final Future<bool?> Function(String token) onVerifyResetToken;

  const ExamLockScreen({
    super.key,
    required this.violations,
    required this.onVerifyResetToken,
  });

  @override
  State<ExamLockScreen> createState() => _ExamLockScreenState();
}

class _ExamLockScreenState extends State<ExamLockScreen> {
  final TextEditingController _tokenController = TextEditingController();
  String? _errorText;

  @override
  void dispose() {
    _tokenController.dispose();
    super.dispose();
  }

  Future<void> _submitToken() async {
    final token = _tokenController.text.trim();
    if (token.isEmpty) {
      setState(() => _errorText = 'Masukkan token reset dari pengawas.');
      return;
    }

    final result = await widget.onVerifyResetToken(token);
    if (!mounted) return;
    if (result == false) {
      setState(() => _errorText = 'Token reset tidak valid.');
    } else {
      setState(() => _errorText = null);
    }
  }

  String _formatTime(DateTime dt) {
    final h = dt.hour.toString().padLeft(2, '0');
    final m = dt.minute.toString().padLeft(2, '0');
    final s = dt.second.toString().padLeft(2, '0');
    return '$h:$m:$s';
  }

  @override
  Widget build(BuildContext context) {
    final latest = widget.violations.isNotEmpty ? widget.violations.last : null;
    final colors = context.moonColors ?? MoonTokens.light.colors;

    return Scaffold(
      backgroundColor: colors.goku,
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Text(
                'Ujian Terkunci',
                style: MoonTokens.light.typography.heading.text24.copyWith(
                  color: colors.bulma,
                ),
              ),
              const SizedBox(height: 8),
              Text(
                'Sistem mendeteksi aktivitas di luar layar ujian. Angkat tangan dan minta pengawas memasukkan Token Reset.',
                style: MoonTokens.light.typography.body.text14.copyWith(
                  color: colors.trunks,
                ),
              ),
              const SizedBox(height: 20),
              if (latest != null)
                MoonAlert(
                  borderColor: colors.chichi,
                  backgroundColor: colors.chichi10,
                  leading: Icon(
                    MoonIcons.generic_info_24_regular,
                    color: colors.chichi,
                  ),
                  label: Text(
                    '[${_formatTime(latest.timestamp)}] ${latest.humanReadableReason}',
                    style: MoonTokens.light.typography.body.text12.copyWith(
                      color: colors.bulma,
                    ),
                  ),
                ),
              const SizedBox(height: 24),
              MoonTextInput(
                controller: _tokenController,
                hintText: 'Token Reset Pengawas (contoh: RESET123)',
                errorText: _errorText,
                onSubmitted: (_) => _submitToken(),
              ),
              const SizedBox(height: 16),
              MoonFilledButton(
                isFullWidth: true,
                onTap: _submitToken,
                label: const Text('Buka Kembali Ujian'),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
