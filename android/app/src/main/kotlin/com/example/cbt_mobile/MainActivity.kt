package com.example.cbt_mobile

import android.app.ActivityManager
import android.content.Context
import android.os.Build
import android.view.WindowManager
import io.flutter.embedding.android.FlutterActivity
import io.flutter.embedding.engine.FlutterEngine
import io.flutter.plugin.common.EventChannel
import io.flutter.plugin.common.MethodChannel

/**
 * Native Android anti-cheat bridge for CBT Mobile.
 *
 * Exposes screen-pinning, FLAG_SECURE, and focus/lifecycle monitoring
 * to Flutter via MethodChannel and EventChannel.
 */
class MainActivity : FlutterActivity() {
    private val methodChannelName = "com.cbt_mobile/anticheat"
    private val eventChannelName = "com.cbt_mobile/anticheat_events"

    private var eventSink: EventChannel.EventSink? = null
    private var isExamActive = false

    override fun configureFlutterEngine(flutterEngine: FlutterEngine) {
        super.configureFlutterEngine(flutterEngine)

        MethodChannel(flutterEngine.dartExecutor.binaryMessenger, methodChannelName)
            .setMethodCallHandler { call, result ->
                when (call.method) {
                    "enableExamMode" -> {
                        enableExamMode()
                        result.success(true)
                    }
                    "disableExamMode" -> {
                        disableExamMode()
                        result.success(true)
                    }
                    "isLockTaskActive" -> {
                        result.success(isLockTaskActive())
                    }
                    else -> result.notImplemented()
                }
            }

        EventChannel(flutterEngine.dartExecutor.binaryMessenger, eventChannelName)
            .setStreamHandler(object : EventChannel.StreamHandler {
                override fun onListen(arguments: Any?, events: EventChannel.EventSink?) {
                    eventSink = events
                }

                override fun onCancel(arguments: Any?) {
                    eventSink = null
                }
            })
    }

    private fun enableExamMode() {
        isExamActive = true
        window.addFlags(WindowManager.LayoutParams.FLAG_SECURE)
        try {
            if (!isLockTaskActive()) {
                startLockTask()
            }
        } catch (_: Exception) {
            // Some OEMs throw if called before window is fully attached;
            // Flutter can re-check via isLockTaskActive().
        }
    }

    private fun disableExamMode() {
        isExamActive = false
        window.clearFlags(WindowManager.LayoutParams.FLAG_SECURE)
        try {
            if (isLockTaskActive()) {
                stopLockTask()
            }
        } catch (_: Exception) {
            // Ignore if already unpinned by user or system.
        }
    }

    private fun isLockTaskActive(): Boolean {
        val activityManager = getSystemService(Context.ACTIVITY_SERVICE) as ActivityManager
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            activityManager.lockTaskModeState != ActivityManager.LOCK_TASK_MODE_NONE
        } else {
            @Suppress("DEPRECATION")
            activityManager.isInLockTaskMode
        }
    }

    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        if (isExamActive && !hasFocus) {
            emitViolation("WINDOW_FOCUS_LOST")
        }
    }

    override fun onStop() {
        super.onStop()
        if (isExamActive) {
            emitViolation("APP_BACKGROUNDED")
        }
    }

    private fun emitViolation(type: String) {
        eventSink?.success(type)
    }
}
