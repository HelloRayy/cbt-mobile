import 'package:supabase_flutter/supabase_flutter.dart';

/// State sesi siswa aktif setelah login.
class SessionState {
  static String nis = '202401001';
  static String studentName = 'Rayhan Pratama';
  static String resetToken = 'RESET123';
}

/// Service penghubung Flutter app ke Supabase BaaS.
class ApiService {
  ApiService._();

  static SupabaseClient get _db => Supabase.instance.client;

  static Future<({bool ok, String? message})> login(
    String nis,
    String token,
  ) async {
    final cleanNis = nis.trim();
    final cleanToken = token.trim().toUpperCase();

    if (cleanNis.isEmpty || cleanToken.isEmpty) {
      return (ok: false, message: 'NIS dan Token wajib diisi');
    }

    try {
      final settings = await _db
          .from('exam_settings')
          .select()
          .eq('id', 1)
          .single();

      if (settings['is_exam_active'] != true) {
        return (ok: false, message: 'Ujian sedang dinonaktifkan oleh pengawas');
      }
      if (cleanToken != settings['start_token']?.toString().toUpperCase()) {
        return (ok: false, message: 'Token ujian tidak valid');
      }

      final existing = await _db
          .from('students')
          .select()
          .eq('id', cleanNis)
          .maybeSingle();

      Map<String, dynamic> student;
      if (existing == null) {
        student = await _db
            .from('students')
            .insert({
              'id': cleanNis,
              'name': 'Siswa $cleanNis',
              'exam': 'Matematika Wajib',
              'progress': '0/4',
              'status': 'active',
              'violations': 0,
            })
            .select()
            .single();
      } else {
        student = existing;
      }

      SessionState.nis = cleanNis;
      SessionState.studentName =
          student['name']?.toString() ?? 'Siswa $cleanNis';
      SessionState.resetToken =
          settings['reset_token']?.toString() ?? 'RESET123';

      return (ok: true, message: null);
    } catch (_) {
      return (ok: false, message: 'Tidak dapat terhubung ke server.');
    }
  }

  static Future<void> updateProgress(String progress) async {
    try {
      await _db
          .from('students')
          .update({
            'progress': progress,
            'updated_at': DateTime.now().toIso8601String(),
          })
          .eq('id', SessionState.nis);
    } catch (_) {}
  }

  static Future<void> reportViolation(String reason) async {
    try {
      final student = await _db
          .from('students')
          .select('name, violations')
          .eq('id', SessionState.nis)
          .maybeSingle();

      final currentViolations = (student?['violations'] as int?) ?? 0;
      final studentName =
          student?['name']?.toString() ?? SessionState.studentName;

      await _db
          .from('students')
          .update({
            'status': 'locked',
            'violations': currentViolations + 1,
            'updated_at': DateTime.now().toIso8601String(),
          })
          .eq('id', SessionState.nis);

      await _db.from('violations').insert({
        'nis': SessionState.nis,
        'name': studentName,
        'reason': reason,
      });
    } catch (_) {}
  }

  static Future<List<Map<String, dynamic>>> fetchQuestions() async {
    try {
      final rows = await _db
          .from('questions')
          .select('id, question_text, options, order_index')
          .order('order_index', ascending: true)
          .order('id', ascending: true);
      return List<Map<String, dynamic>>.from(rows);
    } catch (_) {
      return [];
    }
  }

  static Future<void> saveAnswer(int questionId, int selectedOption) async {
    try {
      await _db.from('student_answers').upsert({
        'nis': SessionState.nis,
        'question_id': questionId,
        'selected_option': selectedOption,
        'updated_at': DateTime.now().toIso8601String(),
      }, onConflict: 'nis,question_id');
    } catch (_) {}
  }

  static Future<void> submitExam() async {
    try {
      await _db
          .from('students')
          .update({
            'status': 'finished',
            'updated_at': DateTime.now().toIso8601String(),
          })
          .eq('id', SessionState.nis);
    } catch (_) {}
  }
}
