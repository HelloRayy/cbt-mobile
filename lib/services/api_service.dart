import 'dart:convert';
import 'dart:io';

/// State sesi siswa aktif setelah login.
class SessionState {
  static String nis = '202401001';
  static String studentName = 'Rayhan Pratama';
  static String resetToken = 'RESET123';
}

/// Service penghubung Flutter app ke backend API (Vite dev server).
class ApiService {
  ApiService._();

  // 127.0.0.1:5173 bekerja di HP fisik via `adb reverse tcp:5173 tcp:5173`.
  static const String baseUrl = 'http://127.0.0.1:5173/api';

  static Future<Map<String, dynamic>> _post(
    String path,
    Map<String, dynamic> body,
  ) async {
    final client = HttpClient()..connectionTimeout = const Duration(seconds: 4);
    try {
      final req = await client.postUrl(Uri.parse('$baseUrl$path'));
      req.headers.contentType = ContentType.json;
      req.write(jsonEncode(body));
      final res = await req.close().timeout(const Duration(seconds: 4));
      final raw = await res.transform(utf8.decoder).join();
      return jsonDecode(raw) as Map<String, dynamic>;
    } finally {
      client.close();
    }
  }

  static Future<({bool ok, String? message})> login(
    String nis,
    String token,
  ) async {
    try {
      final data = await _post('/students/login', {'nis': nis, 'token': token});
      if (data['ok'] == true) {
        final student = data['student'] as Map<String, dynamic>?;
        SessionState.nis = nis;
        SessionState.studentName = student?['name']?.toString() ?? 'Siswa $nis';
        SessionState.resetToken = data['resetToken']?.toString() ?? 'RESET123';
        return (ok: true, message: null);
      }
      return (ok: false, message: data['message']?.toString() ?? 'Login gagal');
    } catch (_) {
      return (ok: false, message: 'Tidak dapat terhubung ke server.');
    }
  }

  static Future<void> updateProgress(String progress) async {
    try {
      await _post('/students/progress', {
        'nis': SessionState.nis,
        'progress': progress,
      });
    } catch (_) {}
  }

  static Future<void> reportViolation(String reason) async {
    try {
      await _post('/students/violation', {
        'nis': SessionState.nis,
        'reason': reason,
      });
    } catch (_) {}
  }

  static Future<void> submitExam() async {
    try {
      await _post('/students/submit', {'nis': SessionState.nis});
    } catch (_) {}
  }
}
