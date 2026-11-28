import 'dart:async';
import 'dart:math';
import 'package:flutter/material.dart';

/// Transparent moving watermark overlay to deter second-device photography.
class ForensicWatermark extends StatefulWidget {
  final String studentName;
  final String nisn;

  const ForensicWatermark({
    super.key,
    required this.studentName,
    required this.nisn,
  });

  @override
  State<ForensicWatermark> createState() => _ForensicWatermarkState();
}

class _ForensicWatermarkState extends State<ForensicWatermark> {
  final Random _random = Random();
  Timer? _timer;
  Alignment _alignment = Alignment.center;
  DateTime _now = DateTime.now();

  @override
  void initState() {
    super.initState();
    _timer = Timer.periodic(const Duration(seconds: 4), (_) {
      if (!mounted) return;
      setState(() {
        _now = DateTime.now();
        _alignment = Alignment(
          (_random.nextDouble() * 1.6) - 0.8,
          (_random.nextDouble() * 1.6) - 0.8,
        );
      });
    });
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  String _formatTime(DateTime dt) {
    final h = dt.hour.toString().padLeft(2, '0');
    final m = dt.minute.toString().padLeft(2, '0');
    final s = dt.second.toString().padLeft(2, '0');
    return '$h:$m:$s';
  }

  @override
  Widget build(BuildContext context) {
    return IgnorePointer(
      child: AnimatedAlign(
        duration: const Duration(milliseconds: 800),
        curve: Curves.easeInOut,
        alignment: _alignment,
        child: Transform.rotate(
          angle: -0.25,
          child: Text(
            '${widget.studentName} | ${widget.nisn} | ${_formatTime(_now)}',
            style: TextStyle(
              fontSize: 14,
              fontWeight: FontWeight.w600,
              color: Colors.black.withValues(alpha: 0.05),
              letterSpacing: 1.2,
            ),
          ),
        ),
      ),
    );
  }
}
