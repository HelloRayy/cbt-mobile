import 'dart:async';
import 'package:flutter/services.dart';

/// Violation types emitted by the native Android anti-cheat layer.
enum AntiCheatViolationType {
  windowFocusLost,
  appBackgrounded,
  unknown,
}

/// Structured violation event with timestamp for the supervisor log.
class AntiCheatViolation {
  final AntiCheatViolationType type;
  final DateTime timestamp;
  final String rawCode;

  AntiCheatViolation({
    required this.type,
    required this.timestamp,
    required this.rawCode,
  });

  factory AntiCheatViolation.fromRaw(String raw) {
    final type = switch (raw) {
      'WINDOW_FOCUS_LOST' => AntiCheatViolationType.windowFocusLost,
      'APP_BACKGROUNDED' => AntiCheatViolationType.appBackgrounded,
      _ => AntiCheatViolationType.unknown,
    };
    return AntiCheatViolation(
      type: type,
      timestamp: DateTime.now(),
      rawCode: raw,
    );
  }

  String get humanReadableReason => switch (type) {
        AntiCheatViolationType.windowFocusLost =>
          'Kehilangan fokus layar (floating app / notifikasi / unpin)',
        AntiCheatViolationType.appBackgrounded =>
          'Aplikasi dipindahkan ke background atau layar dimatikan',
        AntiCheatViolationType.unknown => 'Aktivitas mencurigakan ($rawCode)',
      };
}

/// Bridge to native Android anti-cheat controls (FLAG_SECURE, Screen Pinning,
/// and focus/lifecycle monitoring).
class AntiCheatService {
  static const MethodChannel _methodChannel =
      MethodChannel('com.cbt_mobile/anticheat');
  static const EventChannel _eventChannel =
      EventChannel('com.cbt_mobile/anticheat_events');

  Stream<AntiCheatViolation>? _violationStream;

  /// Activates FLAG_SECURE and Screen Pinning (startLockTask).
  Future<bool> enableExamMode() async {
    final result = await _methodChannel.invokeMethod<bool>('enableExamMode');
    return result ?? false;
  }

  /// Deactivates FLAG_SECURE and Screen Pinning (stopLockTask).
  Future<bool> disableExamMode() async {
    final result = await _methodChannel.invokeMethod<bool>('disableExamMode');
    return result ?? false;
  }

  /// Returns true if Android Lock Task (Screen Pinning) is currently active.
  Future<bool> isLockTaskActive() async {
    final result = await _methodChannel.invokeMethod<bool>('isLockTaskActive');
    return result ?? false;
  }

  /// Stream of real-time anti-cheat violation events from MainActivity.
  Stream<AntiCheatViolation> get violations {
    _violationStream ??= _eventChannel
        .receiveBroadcastStream()
        .map((event) => AntiCheatViolation.fromRaw(event.toString()));
    return _violationStream!;
  }
}
