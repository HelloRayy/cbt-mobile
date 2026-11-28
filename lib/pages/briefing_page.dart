import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:moon_design/moon_design.dart';
import '../routes/app_routes.dart';
import '../services/anti_cheat_service.dart';
import '../theme/app_theme.dart';

class BriefingPage extends StatefulWidget {
  const BriefingPage({super.key});

  @override
  State<BriefingPage> createState() => _BriefingPageState();
}

class _BriefingPageState extends State<BriefingPage> {
  final TextEditingController _tokenController = TextEditingController();
  bool _checkRules = false;
  bool _checkDevice = false;
  bool _checkLock = false;
  bool _isWaitingPin = false;
  String? _errorMessage;

  @override
  void dispose() {
    _tokenController.dispose();
    super.dispose();
  }

  bool get _allChecked => _checkRules && _checkDevice && _checkLock;

  Future<void> _handleContinue() async {
    if (_isWaitingPin) return;
    if (!_allChecked) {
      setState(() => _errorMessage = 'Centang semua pernyataan kesiapan terlebih dahulu.');
      return;
    }
    if (_tokenController.text.trim().isEmpty) {
      setState(() => _errorMessage = 'Masukkan token ujian untuk melanjutkan.');
      return;
    }

    setState(() {
      _errorMessage = null;
      _isWaitingPin = true;
    });

    final antiCheat = AntiCheatService();
    await antiCheat.enableExamMode();

    bool isPinned = false;
    for (int i = 0; i < 16; i++) {
      await Future<void>.delayed(const Duration(milliseconds: 300));
      if (!mounted) return;
      isPinned = await antiCheat.isLockTaskActive();
      if (isPinned) break;
    }

    if (!mounted) return;
    if (isPinned) {
      Navigator.pushReplacementNamed(context, AppRoutes.waitingRoom);
      return;
    }

    setState(() {
      _isWaitingPin = false;
      _errorMessage = 'Wajib pilih "Oke / Sematkan" pada dialog sistem untuk melanjutkan ujian.';
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: AppColors.surface,
        elevation: 0,
        scrolledUnderElevation: 0,
        title: const Text(
          'Briefing Ujian',
          style: TextStyle(
            fontSize: 18,
            fontWeight: FontWeight.w700,
            color: AppColors.textPrimary,
          ),
        ),
        bottom: PreferredSize(
          preferredSize: const Size.fromHeight(1),
          child: Container(height: 1, color: AppColors.border),
        ),
      ),
      body: ListView(
        padding: const EdgeInsets.all(AppSpacing.pagePadding),
        children: [
          Container(
            padding: const EdgeInsets.all(AppSpacing.cardPadding),
            decoration: BoxDecoration(
              color: AppColors.surface,
              borderRadius: BorderRadius.circular(AppSpacing.radiusCard),
              border: Border.all(color: AppColors.border),
            ),
            child: const Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'Matematika Wajib',
                  style: TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.w700,
                    color: AppColors.textPrimary,
                  ),
                ),
                SizedBox(height: 6),
                Text(
                  'Durasi: 120 Menit  •  Jumlah Soal: 40 Pilihan Ganda',
                  style: TextStyle(fontSize: 13, color: AppColors.textSecondary),
                ),
              ],
            ),
          ),
          const SizedBox(height: AppSpacing.gapLg),
          Container(
            padding: const EdgeInsets.all(AppSpacing.cardPadding),
            decoration: BoxDecoration(
              color: AppColors.surface,
              borderRadius: BorderRadius.circular(AppSpacing.radiusCard),
              border: Border.all(color: AppColors.border),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text(
                  'Checklist Kesiapan',
                  style: TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.w700,
                    color: AppColors.textPrimary,
                  ),
                ),
                const SizedBox(height: AppSpacing.gapMd),
                _CheckRow(
                  value: _checkRules,
                  label: 'Saya siap mematuhi tata tertib dan tidak membuka aplikasi lain.',
                  onChanged: (v) => setState(() => _checkRules = v ?? false),
                ),
                const SizedBox(height: AppSpacing.gapSm),
                _CheckRow(
                  value: _checkDevice,
                  label: 'Baterai dan koneksi internet perangkat dalam kondisi aman.',
                  onChanged: (v) => setState(() => _checkDevice = v ?? false),
                ),
                const SizedBox(height: AppSpacing.gapSm),
                _CheckRow(
                  value: _checkLock,
                  label: 'Saya memahami mode kunci layar akan aktif selama ujian.',
                  onChanged: (v) => setState(() => _checkLock = v ?? false),
                ),
              ],
            ),
          ),
          const SizedBox(height: AppSpacing.gapLg),
          if (_errorMessage != null) ...[
            MoonAlert(
              backgroundColor: AppColors.dangerSoft,
              borderColor: AppColors.danger,
              leading: const Icon(Icons.error_outline_rounded, color: AppColors.danger, size: 20),
              label: Text(
                _errorMessage!,
                style: const TextStyle(color: AppColors.danger, fontSize: 13, fontWeight: FontWeight.w500),
              ),
            ),
            const SizedBox(height: AppSpacing.gapLg),
          ],
          const Text(
            'Token Ujian',
            style: TextStyle(
              fontSize: 14,
              fontWeight: FontWeight.w600,
              color: AppColors.textPrimary,
            ),
          ),
          const SizedBox(height: AppSpacing.gapSm),
          MoonTextInput(
            controller: _tokenController,
            height: 52,
            hintText: 'Masukkan token dari pengawas',
            backgroundColor: AppColors.surface,
            activeBorderColor: AppColors.primary,
            inactiveBorderColor: AppColors.border,
            borderRadius: BorderRadius.circular(10),
            textCapitalization: TextCapitalization.characters,
            inputFormatters: [_UpperCaseFormatter()],
          ),
          const SizedBox(height: 24),
          MoonFilledButton(
            isFullWidth: true,
            buttonSize: MoonButtonSize.lg,
            borderRadius: BorderRadius.circular(10),
            onTap: _isWaitingPin ? null : _handleContinue,
            label: Text(
              _isWaitingPin ? 'Menunggu konfirmasi sematkan...' : 'Konfirmasi & Masuk Antrian',
              style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w600),
            ),
          ),
        ],
      ),
    );
  }
}

class _CheckRow extends StatelessWidget {
  final bool value;
  final String label;
  final ValueChanged<bool?> onChanged;

  const _CheckRow({
    required this.value,
    required this.label,
    required this.onChanged,
  });

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: () => onChanged(!value),
      borderRadius: BorderRadius.circular(8),
      child: Padding(
        padding: const EdgeInsets.symmetric(vertical: 6),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            MoonCheckbox(value: value, onChanged: onChanged),
            const SizedBox(width: 8),
            Expanded(
              child: Text(
                label,
                style: const TextStyle(fontSize: 14, height: 1.4, color: AppColors.textPrimary),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _UpperCaseFormatter extends TextInputFormatter {
  @override
  TextEditingValue formatEditUpdate(TextEditingValue oldValue, TextEditingValue newValue) {
    return newValue.copyWith(text: newValue.text.toUpperCase());
  }
}
