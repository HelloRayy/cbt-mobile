import 'dart:async';
import 'package:flutter/material.dart';
import 'package:moon_design/moon_design.dart';
import '../routes/app_routes.dart';
import '../services/anti_cheat_service.dart';
import '../services/api_service.dart';
import '../theme/app_theme.dart';
import '../widgets/exam_lock_screen.dart';
import '../widgets/forensic_watermark.dart';

class _ExamQuestion {
  final int id;
  final String text;
  final List<String> options;

  const _ExamQuestion({
    required this.id,
    required this.text,
    required this.options,
  });
}

const List<_ExamQuestion> _fallbackQuestions = [
  _ExamQuestion(
    id: 1,
    text: 'Jika 2x + 5 = 15, maka nilai x adalah...',
    options: ['3', '4', '5', '6'],
  ),
];

class ExamPage extends StatefulWidget {
  const ExamPage({super.key});

  @override
  State<ExamPage> createState() => _ExamPageState();
}

class _ExamPageState extends State<ExamPage> {
  List<_ExamQuestion> _questions = _fallbackQuestions;
  int _currentIndex = 0;
  final Map<int, int> _answers = {};
  final Set<int> _doubtful = {};
  final AntiCheatService _antiCheat = AntiCheatService();
  StreamSubscription<AntiCheatViolation>? _violationSub;
  bool _isLocked = false;
  final List<AntiCheatViolation> _violations = [];

  @override
  void initState() {
    super.initState();
    _loadQuestions();
    _violationSub = _antiCheat.violations.listen((violation) {
      if (!mounted) return;
      setState(() {
        _violations.add(violation);
        _isLocked = true;
      });
      ApiService.reportViolation(violation.rawCode);
    });
  }

  Future<void> _loadQuestions() async {
    final rows = await ApiService.fetchQuestions();
    if (!mounted || rows.isEmpty) return;
    setState(() {
      _questions = rows.map((r) {
        final rawOpts = (r['options'] as List<dynamic>?) ?? [];
        return _ExamQuestion(
          id: (r['id'] as num).toInt(),
          text: r['question_text']?.toString() ?? '',
          options: rawOpts.map((e) => e.toString()).toList(),
        );
      }).toList();
      _currentIndex = 0;
    });
  }

  @override
  void dispose() {
    _violationSub?.cancel();
    super.dispose();
  }

  void _openQuestionGrid() {
    showModalBottomSheet<void>(
      context: context,
      backgroundColor: AppColors.surface,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(16)),
      ),
      builder: (context) {
        return Padding(
          padding: const EdgeInsets.all(20),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text(
                'Navigasi Nomor Soal',
                style: TextStyle(
                  fontSize: 17,
                  fontWeight: FontWeight.w700,
                  color: AppColors.textPrimary,
                ),
              ),
              const SizedBox(height: 16),
              Wrap(
                spacing: 10,
                runSpacing: 10,
                children: List.generate(_questions.length, (index) {
                  final isCurrent = index == _currentIndex;
                  final isAnswered = _answers.containsKey(index);
                  final isDoubt = _doubtful.contains(index);

                  Color bg = AppColors.background;
                  Color fg = AppColors.textPrimary;
                  Color border = AppColors.border;

                  if (isDoubt) {
                    bg = AppColors.warningSoft;
                    fg = AppColors.warning;
                    border = AppColors.warning;
                  } else if (isAnswered) {
                    bg = AppColors.successSoft;
                    fg = AppColors.success;
                    border = AppColors.success;
                  }
                  if (isCurrent) {
                    border = AppColors.primary;
                  }

                  return GestureDetector(
                    onTap: () {
                      setState(() => _currentIndex = index);
                      Navigator.pop(context);
                    },
                    child: Container(
                      width: 48,
                      height: 48,
                      alignment: Alignment.center,
                      decoration: BoxDecoration(
                        color: bg,
                        borderRadius: BorderRadius.circular(10),
                        border: Border.all(color: border, width: isCurrent ? 2 : 1),
                      ),
                      child: Text(
                        '${index + 1}',
                        style: TextStyle(fontWeight: FontWeight.w700, color: fg),
                      ),
                    ),
                  );
                }),
              ),
              const SizedBox(height: 16),
            ],
          ),
        );
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    final question = _questions[_currentIndex];
    final selected = _answers[_currentIndex];
    final isDoubt = _doubtful.contains(_currentIndex);
    final isLast = _currentIndex == _questions.length - 1;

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

    return Stack(
      children: [
        Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: AppColors.surface,
        elevation: 0,
        scrolledUnderElevation: 0,
        automaticallyImplyLeading: false,
        title: Row(
          children: [
            Text(
              'Soal ${_currentIndex + 1}/${_questions.length}',
              style: const TextStyle(
                fontSize: 16,
                fontWeight: FontWeight.w700,
                color: AppColors.textPrimary,
              ),
            ),
            const SizedBox(width: 10),
            MoonTag(
              tagSize: MoonTagSize.xs,
              backgroundColor: AppColors.successSoft,
              label: const Text(
                'Tersimpan',
                style: TextStyle(color: AppColors.success, fontWeight: FontWeight.w600),
              ),
            ),
          ],
        ),
        actions: [
          Padding(
            padding: const EdgeInsets.only(right: 8),
            child: Center(
              child: Container(
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                decoration: BoxDecoration(
                  color: AppColors.primarySoft,
                  borderRadius: BorderRadius.circular(8),
                ),
                child: const Text(
                  '01:59:40',
                  style: TextStyle(
                    fontSize: 13,
                    fontWeight: FontWeight.w700,
                    color: AppColors.primary,
                  ),
                ),
              ),
            ),
          ),
          IconButton(
            onPressed: _openQuestionGrid,
            icon: const Icon(Icons.grid_view_rounded, color: AppColors.textPrimary),
          ),
        ],
        bottom: PreferredSize(
          preferredSize: const Size.fromHeight(1),
          child: Container(height: 1, color: AppColors.border),
        ),
      ),
      body: ListView(
        padding: const EdgeInsets.all(AppSpacing.pagePadding),
        children: [
          Container(
            padding: const EdgeInsets.all(20),
            decoration: BoxDecoration(
              color: AppColors.surface,
              borderRadius: BorderRadius.circular(AppSpacing.radiusCard),
              border: Border.all(color: AppColors.border),
            ),
            child: Text(
              question.text,
              style: const TextStyle(
                fontSize: 16,
                height: 1.55,
                color: AppColors.textPrimary,
              ),
            ),
          ),
          const SizedBox(height: AppSpacing.gapLg),
          ...List.generate(question.options.length, (optIndex) {
            final isSelected = selected == optIndex;
            final letter = String.fromCharCode(65 + optIndex);

            return Padding(
              padding: const EdgeInsets.only(bottom: AppSpacing.gapMd),
              child: InkWell(
                onTap: () {
                  setState(() => _answers[_currentIndex] = optIndex);
                  ApiService.saveAnswer(question.id, optIndex);
                  ApiService.updateProgress('${_answers.length}/${_questions.length}');
                },
                borderRadius: BorderRadius.circular(AppSpacing.radiusCard),
                child: Container(
                  constraints: const BoxConstraints(minHeight: AppSpacing.minTouchTarget),
                  padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
                  decoration: BoxDecoration(
                    color: isSelected ? AppColors.primarySoft : AppColors.surface,
                    borderRadius: BorderRadius.circular(AppSpacing.radiusCard),
                    border: Border.all(
                      color: isSelected ? AppColors.primary : AppColors.border,
                      width: isSelected ? 1.5 : 1,
                    ),
                  ),
                  child: Row(
                    children: [
                      Container(
                        width: 28,
                        height: 28,
                        alignment: Alignment.center,
                        decoration: BoxDecoration(
                          color: isSelected ? AppColors.primary : AppColors.background,
                          borderRadius: BorderRadius.circular(6),
                        ),
                        child: Text(
                          letter,
                          style: TextStyle(
                            fontSize: 13,
                            fontWeight: FontWeight.w700,
                            color: isSelected ? Colors.white : AppColors.textSecondary,
                          ),
                        ),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Text(
                          question.options[optIndex],
                          style: const TextStyle(
                            fontSize: 15,
                            height: 1.4,
                            color: AppColors.textPrimary,
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            );
          }),
        ],
      ),
      bottomNavigationBar: Container(
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
        decoration: const BoxDecoration(
          color: AppColors.surface,
          border: Border(top: BorderSide(color: AppColors.border)),
        ),
        child: SafeArea(
          child: Row(
            children: [
              Expanded(
                child: MoonOutlinedButton(
                  isFullWidth: true,
                  buttonSize: MoonButtonSize.sm,
                  onTap: _currentIndex > 0 ? () => setState(() => _currentIndex--) : null,
                  label: const FittedBox(
                    fit: BoxFit.scaleDown,
                    child: Text('Sebelumnya'),
                  ),
                ),
              ),
              const SizedBox(width: 6),
              Expanded(
                child: MoonOutlinedButton(
                  isFullWidth: true,
                  buttonSize: MoonButtonSize.sm,
                  borderColor: isDoubt ? AppColors.warning : AppColors.border,
                  onTap: () {
                    setState(() {
                      if (isDoubt) {
                        _doubtful.remove(_currentIndex);
                      } else {
                        _doubtful.add(_currentIndex);
                      }
                    });
                  },
                  label: FittedBox(
                    fit: BoxFit.scaleDown,
                    child: Text(
                      isDoubt ? 'Ragu' : 'Ragu-ragu',
                      style: TextStyle(
                        color: isDoubt ? AppColors.warning : AppColors.textSecondary,
                      ),
                    ),
                  ),
                ),
              ),
              const SizedBox(width: 6),
              Expanded(
                child: MoonFilledButton(
                  isFullWidth: true,
                  buttonSize: MoonButtonSize.sm,
                  onTap: () {
                    if (isLast) {
                      Navigator.pushNamed(context, AppRoutes.submitSummary);
                    } else {
                      setState(() => _currentIndex++);
                    }
                  },
                  label: FittedBox(
                    fit: BoxFit.scaleDown,
                    child: Text(isLast ? 'Selesai' : 'Berikutnya'),
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    ),
        IgnorePointer(
          child: ForensicWatermark(
            studentName: SessionState.studentName,
            nisn: SessionState.nis,
          ),
        ),
      ],
    );
  }
}
