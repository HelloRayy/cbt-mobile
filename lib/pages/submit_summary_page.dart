import 'package:flutter/material.dart';
import 'package:moon_design/moon_design.dart';
import '../routes/app_routes.dart';
import '../services/anti_cheat_service.dart';
import '../services/api_service.dart';
import '../theme/app_theme.dart';

class SubmitSummaryPage extends StatefulWidget {
  const SubmitSummaryPage({super.key});

  @override
  State<SubmitSummaryPage> createState() => _SubmitSummaryPageState();
}

class _SubmitSummaryPageState extends State<SubmitSummaryPage> {
  bool _isSubmitted = false;

  @override
  Widget build(BuildContext context) {
    if (_isSubmitted) {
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
                        color: AppColors.successSoft,
                        borderRadius: BorderRadius.circular(16),
                      ),
                      child: const Icon(
                        Icons.check_circle_rounded,
                        color: AppColors.success,
                        size: 36,
                      ),
                    ),
                    const SizedBox(height: 20),
                    const Text(
                      'Ujian Selesai',
                      style: TextStyle(
                        fontSize: 24,
                        fontWeight: FontWeight.w700,
                        color: AppColors.textPrimary,
                      ),
                    ),
                    const SizedBox(height: 8),
                    const Text(
                      'Jawaban Anda telah berhasil dikirim ke server. Mode kunci telah dinonaktifkan.',
                      textAlign: TextAlign.center,
                      style: TextStyle(
                        fontSize: 14,
                        height: 1.5,
                        color: AppColors.textSecondary,
                      ),
                    ),
                    const SizedBox(height: 32),
                    MoonFilledButton(
                      isFullWidth: true,
                      buttonSize: MoonButtonSize.lg,
                      onTap: () => Navigator.pushNamedAndRemoveUntil(
                        context,
                        AppRoutes.dashboard,
                        (_) => false,
                      ),
                      label: const Text('Kembali ke Dashboard'),
                    ),
                  ],
                ),
              ),
            ),
          ),
        ),
      );
    }

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: AppColors.surface,
        elevation: 0,
        scrolledUnderElevation: 0,
        title: const Text(
          'Konfirmasi Submit',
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
      body: Padding(
        padding: const EdgeInsets.all(AppSpacing.pagePadding),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Container(
              padding: const EdgeInsets.all(20),
              decoration: BoxDecoration(
                color: AppColors.surface,
                borderRadius: BorderRadius.circular(AppSpacing.radiusCard),
                border: Border.all(color: AppColors.border),
              ),
              child: const Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Ringkasan Pengerjaan',
                    style: TextStyle(
                      fontSize: 17,
                      fontWeight: FontWeight.w700,
                      color: AppColors.textPrimary,
                    ),
                  ),
                  SizedBox(height: 16),
                  _SummaryRow(label: 'Soal Terjawab', value: '38', color: AppColors.success),
                  SizedBox(height: 10),
                  _SummaryRow(label: 'Ditandai Ragu-ragu', value: '1', color: AppColors.warning),
                  SizedBox(height: 10),
                  _SummaryRow(label: 'Belum Dijawab', value: '1', color: AppColors.danger),
                ],
              ),
            ),
            const SizedBox(height: AppSpacing.gapLg),
            MoonAlert(
              backgroundColor: AppColors.warningSoft,
              borderColor: AppColors.warning,
              leading: const Icon(Icons.info_outline_rounded, color: AppColors.warning, size: 20),
              label: const Text(
                'Setelah dikirim, jawaban tidak dapat diubah kembali.',
                style: TextStyle(color: AppColors.warning, fontSize: 13, fontWeight: FontWeight.w500),
              ),
            ),
            const Spacer(),
            MoonOutlinedButton(
              isFullWidth: true,
              buttonSize: MoonButtonSize.lg,
              onTap: () => Navigator.pop(context),
              label: const Text('Kembali ke Soal'),
            ),
            const SizedBox(height: AppSpacing.gapMd),
            MoonFilledButton(
              isFullWidth: true,
              buttonSize: MoonButtonSize.lg,
              onTap: () async {
                await ApiService.submitExam();
                await AntiCheatService().disableExamMode();
                if (!mounted) return;
                setState(() => _isSubmitted = true);
              },
              label: const Text('Kirim Jawaban Sekarang'),
            ),
          ],
        ),
      ),
    );
  }
}

class _SummaryRow extends StatelessWidget {
  final String label;
  final String value;
  final Color color;

  const _SummaryRow({
    required this.label,
    required this.value,
    required this.color,
  });

  @override
  Widget build(BuildContext context) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        Text(label, style: const TextStyle(fontSize: 14, color: AppColors.textSecondary)),
        Text(
          value,
          style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700, color: color),
        ),
      ],
    );
  }
}
