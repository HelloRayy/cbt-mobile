import 'dart:async';
import 'dart:convert';
import 'dart:io';
import 'package:flutter/material.dart';
import 'package:moon_design/moon_design.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import 'routes/app_routes.dart';
import 'services/anti_cheat_service.dart';
import 'theme/app_theme.dart';
import 'widgets/exam_lock_screen.dart';
import 'widgets/forensic_watermark.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Supabase.initialize(
    url: 'https://rhacvtfakybpoennpgco.supabase.co',
    anonKey: 'sb_publishable_O4Suzl01HtCE-hcqDZd4pw_bb-BoDkO',
  );
  runApp(const CbtMobileApp());
}

class CbtMobileApp extends StatelessWidget {
  const CbtMobileApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'CBT Mobile',
      debugShowCheckedModeBanner: false,
      theme: AppTheme.light,
      initialRoute: AppRoutes.login,
      routes: AppRoutes.routes,
    );
  }
}

class _Question {
  final String text;
  final List<String> options;

  const _Question({required this.text, required this.options});
}

const List<_Question> _sampleQuestions = [
  _Question(
    text: '1. Protokol yang digunakan untuk mengamankan komunikasi web dengan enkripsi adalah...',
    options: ['HTTP', 'HTTPS', 'FTP', 'Telnet'],
  ),
  _Question(
    text: '2. Manakah yang termasuk sistem operasi mobile berbasis open-source?',
    options: ['iOS', 'Android', 'Windows Phone', 'BlackBerry OS'],
  ),
  _Question(
    text: '3. Fungsi utama dari FLAG_SECURE pada aplikasi Android adalah...',
    options: [
      'Mempercepat koneksi internet',
      'Mencegah screenshot dan screen recording',
      'Menghemat baterai perangkat',
      'Mengaktifkan mode gelap otomatis',
    ],
  ),
  _Question(
    text: '4. Dalam arsitektur client-server, di mana seharusnya kunci jawaban ujian disimpan?',
    options: [
      'Di penyimpanan lokal HP siswa',
      'Di dalam kode aplikasi Flutter',
      'Hanya di server',
      'Di cache browser',
    ],
  ),
  _Question(
    text: '5. Apa tujuan utama dari Dynamic Forensic Watermark pada layar soal?',
    options: [
      'Mempercantik tampilan soal',
      'Melacak pelaku jika soal difoto dengan perangkat kedua',
      'Mempercepat rendering teks',
      'Menghilangkan tombol navigasi',
    ],
  ),
];

class ExamShellPage extends StatefulWidget {
  const ExamShellPage({super.key});

  @override
  State<ExamShellPage> createState() => _ExamShellPageState();
}

class _ExamShellPageState extends State<ExamShellPage> {
  final AntiCheatService _antiCheat = AntiCheatService();
  final TextEditingController _nisController = TextEditingController();
  final TextEditingController _tokenController = TextEditingController();
  StreamSubscription<AntiCheatViolation>? _violationSub;

  static const String _serverUrl = 'http://127.0.0.1:5173';

  bool _isExamStarted = false;
  bool _isLocked = false;
  bool _isLoading = false;
  int _currentIndex = 0;
  String _studentNis = '';
  String? _authError;
  final Map<int, int> _selectedAnswers = {};
  final List<AntiCheatViolation> _violations = [];

  String _resetToken = 'RESET123';

  @override
  void initState() {
    super.initState();
    _violationSub = _antiCheat.violations.listen((violation) {
      if (!_isExamStarted || !mounted) return;
      setState(() {
        _violations.add(violation);
        _isLocked = true;
      });
      _reportViolationToServer(violation);
    });
  }

  Future<void> _reportViolationToServer(AntiCheatViolation violation) async {
    try {
      final client = HttpClient()..connectionTimeout = const Duration(seconds: 3);
      final req = await client.postUrl(Uri.parse('$_serverUrl/api/students/violation'));
      req.headers.contentType = ContentType.json;
      req.write(jsonEncode({
        'nisn': _studentNis,
        'reason': violation.humanReadableReason,
      }));
      await req.close();
      client.close();
    } catch (_) {
      // Ignore network errors; local lock screen remains active.
    }
  }

  @override
  void dispose() {
    _violationSub?.cancel();
    _nisController.dispose();
    _tokenController.dispose();
    super.dispose();
  }

  Future<void> _startExam() async {
    final nis = _nisController.text.trim();
    final token = _tokenController.text.trim().toUpperCase();
    if (nis.isEmpty || token.isEmpty) {
      setState(() => _authError = 'NIS dan Token Mulai wajib diisi.');
      return;
    }

    // TODO(auth): Ganti validasi hardcoded ini ke API server sebelum produksi.
    if (token != 'CBT') {
      setState(() => _authError = 'Token Mulai tidak sesuai.');
      return;
    }

    setState(() {
      _isLoading = true;
      _authError = null;
    });

    await _antiCheat.enableExamMode();
    await Future.delayed(const Duration(milliseconds: 600));
    final isPinned = await _antiCheat.isLockTaskActive();
    if (!mounted) return;

    if (!isPinned) {
      setState(() => _isLoading = false);
      return;
    }

    setState(() {
      _isLoading = false;
      _authError = null;
      _studentNis = nis;
      _isExamStarted = true;
      _isLocked = false;
      _currentIndex = 0;
    });
  }

  Future<void> _finishExam() async {
    await _antiCheat.disableExamMode();
    if (!mounted) return;
    setState(() {
      _isExamStarted = false;
      _isLocked = false;
    });
  }

  Future<bool?> _handleResetToken(String token) async {
    if (token != _resetToken) return false;
    await _antiCheat.enableExamMode();
    await Future.delayed(const Duration(milliseconds: 600));
    final isPinned = await _antiCheat.isLockTaskActive();
    if (!isPinned || !mounted) return null;
    setState(() => _isLocked = false);
    return true;
  }

  @override
  Widget build(BuildContext context) {
    if (_isExamStarted && _isLocked) {
      return ExamLockScreen(
        violations: _violations,
        onVerifyResetToken: _handleResetToken,
      );
    }

    final colors = context.moonColors ?? MoonTokens.light.colors;

    return Scaffold(
      backgroundColor: colors.goku,
      appBar: AppBar(
        backgroundColor: colors.gohan,
        title: Text(
          _isExamStarted
              ? 'Soal ${_currentIndex + 1} dari ${_sampleQuestions.length}'
              : 'CBT Mobile',
          style: MoonTokens.light.typography.heading.text18.copyWith(
            color: colors.bulma,
          ),
        ),
      ),
      body: Stack(
        children: [
          Padding(
            padding: const EdgeInsets.all(20),
            child: _isExamStarted ? _buildExamBody() : _buildPreExamBody(),
          ),
          if (_isExamStarted)
            Positioned.fill(
              child: ForensicWatermark(
                studentName: 'Siswa',
                nisn: _studentNis,
              ),
            ),
        ],
      ),
    );
  }

  Widget _buildPreExamBody() {
    final colors = context.moonColors ?? MoonTokens.light.colors;
    return Center(
      child: SingleChildScrollView(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Text(
              'Masuk Ruang Ujian',
              textAlign: TextAlign.center,
              style: MoonTokens.light.typography.heading.text20.copyWith(
                color: colors.bulma,
              ),
            ),
            const SizedBox(height: 8),
            Text(
              'Masukkan NIS dan Token Mulai dari pengawas. Pastikan mode Jangan Ganggu (DND) aktif.',
              textAlign: TextAlign.center,
              style: MoonTokens.light.typography.body.text14.copyWith(
                color: colors.trunks,
              ),
            ),
            const SizedBox(height: 24),
            MoonTextInput(
              controller: _nisController,
              hintText: 'NIS / NISN (contoh: 0012345678)',
              keyboardType: TextInputType.number,
            ),
            const SizedBox(height: 12),
            MoonTextInput(
              controller: _tokenController,
              hintText: 'Token Mulai (contoh: CBT2026)',
            ),
            if (_authError != null) ...[
              const SizedBox(height: 12),
              MoonAlert(
                borderColor: colors.chichi,
                backgroundColor: colors.chichi10,
                leading: Icon(
                  MoonIcons.generic_info_24_regular,
                  color: colors.chichi,
                ),
                label: Text(
                  _authError!,
                  style: MoonTokens.light.typography.body.text12.copyWith(
                    color: colors.bulma,
                  ),
                ),
              ),
            ],
            const SizedBox(height: 20),
            MoonFilledButton(
              isFullWidth: true,
              onTap: _isLoading ? null : _startExam,
              label: Text(_isLoading ? 'Memverifikasi...' : 'Mulai Ujian'),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildExamBody() {
    final question = _sampleQuestions[_currentIndex];
    final selected = _selectedAnswers[_currentIndex];
    final isFirst = _currentIndex == 0;
    final isLast = _currentIndex == _sampleQuestions.length - 1;

    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        ExcludeSemantics(
          child: Text(
            question.text,
            style: MoonTokens.light.typography.body.text16.copyWith(
              fontWeight: FontWeight.w600,
            ),
          ),
        ),
        const SizedBox(height: 20),
        ...List.generate(question.options.length, (optIndex) {
          return Padding(
            padding: const EdgeInsets.only(bottom: 10),
            child: MoonMenuItem(
              onTap: () {
                setState(() => _selectedAnswers[_currentIndex] = optIndex);
              },
              leading: MoonRadio<int>(
                value: optIndex,
                groupValue: selected,
                onChanged: (val) {
                  if (val != null) {
                    setState(() => _selectedAnswers[_currentIndex] = val);
                  }
                },
              ),
              label: ExcludeSemantics(
                child: Text(question.options[optIndex]),
              ),
            ),
          );
        }),
        const Spacer(),
        Row(
          children: [
            Expanded(
              child: MoonOutlinedButton(
                onTap: isFirst
                    ? null
                    : () => setState(() => _currentIndex--),
                label: const Text('Back'),
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: MoonFilledButton(
                onTap: isLast
                    ? _finishExam
                    : () => setState(() => _currentIndex++),
                label: Text(isLast ? 'Selesai' : 'Next'),
              ),
            ),
          ],
        ),
      ],
    );
  }
}
