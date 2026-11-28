import 'package:flutter/material.dart';
import 'package:moon_design/moon_design.dart';
import '../routes/app_routes.dart';
import '../theme/app_theme.dart';

enum _ExamStatus { active, upcoming, finished }

class _ExamItem {
  final String title;
  final String schedule;
  final String duration;
  final int questionCount;
  final _ExamStatus status;

  const _ExamItem({
    required this.title,
    required this.schedule,
    required this.duration,
    required this.questionCount,
    required this.status,
  });
}

const List<_ExamItem> _dummyExams = [
  _ExamItem(
    title: 'Matematika Wajib',
    schedule: '07:00 - 09:00 WIB',
    duration: '120 Menit',
    questionCount: 40,
    status: _ExamStatus.active,
  ),
  _ExamItem(
    title: 'Bahasa Indonesia',
    schedule: '10:00 - 12:00 WIB',
    duration: '120 Menit',
    questionCount: 50,
    status: _ExamStatus.upcoming,
  ),
  _ExamItem(
    title: 'Bahasa Inggris',
    schedule: 'Kemarin, 07:00 - 09:00 WIB',
    duration: '90 Menit',
    questionCount: 40,
    status: _ExamStatus.finished,
  ),
];

class DashboardPage extends StatelessWidget {
  const DashboardPage({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: AppColors.surface,
        elevation: 0,
        scrolledUnderElevation: 0,
        automaticallyImplyLeading: false,
        title: const Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'Rayhan Pratama',
              style: TextStyle(
                fontSize: 16,
                fontWeight: FontWeight.w700,
                color: AppColors.textPrimary,
              ),
            ),
            Text(
              'NIS: 202401001',
              style: TextStyle(
                fontSize: 12,
                color: AppColors.textSecondary,
              ),
            ),
          ],
        ),
        actions: [
          Padding(
            padding: const EdgeInsets.only(right: 12),
            child: MoonOutlinedButton(
              buttonSize: MoonButtonSize.sm,
              onTap: () => Navigator.pushReplacementNamed(
                context,
                AppRoutes.login,
              ),
              label: const Text('Keluar'),
            ),
          ),
        ],
        bottom: PreferredSize(
          preferredSize: const Size.fromHeight(1),
          child: Container(height: 1, color: AppColors.border),
        ),
      ),
      body: RefreshIndicator(
        color: AppColors.primary,
        onRefresh: () async {
          await Future<void>.delayed(const Duration(milliseconds: 500));
        },
        child: ListView(
          padding: const EdgeInsets.all(AppSpacing.pagePadding),
          children: [
            const Text(
              'Daftar Ujian Hari Ini',
              style: TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.w700,
                color: AppColors.textPrimary,
              ),
            ),
            const SizedBox(height: 4),
            const Text(
              'Pilih ujian yang berstatus aktif untuk memulai.',
              style: TextStyle(
                fontSize: 13,
                color: AppColors.textSecondary,
              ),
            ),
            const SizedBox(height: AppSpacing.gapLg),
            ..._dummyExams.map(
              (exam) => Padding(
                padding: const EdgeInsets.only(bottom: AppSpacing.gapMd),
                child: _ExamCard(exam: exam),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _ExamCard extends StatelessWidget {
  final _ExamItem exam;

  const _ExamCard({required this.exam});

  @override
  Widget build(BuildContext context) {
    final isActive = exam.status == _ExamStatus.active;
    final isUpcoming = exam.status == _ExamStatus.upcoming;

    final Color badgeBg = isActive
        ? AppColors.successSoft
        : isUpcoming
            ? AppColors.warningSoft
            : AppColors.primarySoft;

    final Color badgeText = isActive
        ? AppColors.success
        : isUpcoming
            ? AppColors.warning
            : AppColors.primary;

    final String badgeLabel = isActive
        ? 'Aktif'
        : isUpcoming
            ? 'Belum Mulai'
            : 'Selesai';

    return Container(
      padding: const EdgeInsets.all(AppSpacing.cardPadding),
      decoration: BoxDecoration(
        color: AppColors.surface,
        borderRadius: BorderRadius.circular(AppSpacing.radiusCard),
        border: Border.all(
          color: isActive ? AppColors.primary.withValues(alpha: 0.4) : AppColors.border,
        ),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Expanded(
                child: Text(
                  exam.title,
                  style: const TextStyle(
                    fontSize: 17,
                    fontWeight: FontWeight.w700,
                    color: AppColors.textPrimary,
                  ),
                ),
              ),
              const SizedBox(width: AppSpacing.gapSm),
              MoonTag(
                tagSize: MoonTagSize.xs,
                backgroundColor: badgeBg,
                label: Text(
                  badgeLabel,
                  style: TextStyle(
                    color: badgeText,
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: AppSpacing.gapSm),
          Text(
            '${exam.schedule}  •  ${exam.duration}  •  ${exam.questionCount} Soal',
            style: const TextStyle(
              fontSize: 13,
              color: AppColors.textSecondary,
            ),
          ),
          if (isActive) ...[
            const SizedBox(height: AppSpacing.gapLg),
            MoonFilledButton(
              isFullWidth: true,
              buttonSize: MoonButtonSize.md,
              borderRadius: BorderRadius.circular(AppSpacing.radiusButton),
              onTap: () => Navigator.pushNamed(context, AppRoutes.briefing),
              label: const Text(
                'Mulai Ujian',
                style: TextStyle(fontWeight: FontWeight.w600),
              ),
            ),
          ],
        ],
      ),
    );
  }
}
