# Arsitektur & Strategi Anti-Cheat CBT Mobile (MVP)

Dokumen ini merangkum hasil diskusi strategi pencegahan kecurangan untuk aplikasi CBT berbasis **Flutter + Native Kotlin (Android)**, mencakup kontrol fisik di kelas dan lapisan pengamanan sistem.

## 1. Pencegahan Offline (SOP Ruang Ujian)

Kontrol fisik di kelas menutup celah yang tidak bisa dideteksi oleh software (seperti HP kedua atau smartwatch) sekaligus menekan *false positive* di aplikasi:

- **Sterilisasi Meja:** Tas, jaket, smartwatch, dan HP kedua wajib dikumpulkan di depan/luar kelas. Di meja hanya ada 1 HP ujian dan kertas buram dari pengawas.
- **Mode Jangan Ganggu (DND):** Siswa wajib mengaktifkan DND sebelum membuka aplikasi agar telepon masuk atau notifikasi tidak memicu `WINDOW_FOCUS_LOST`.
- **Visibilitas Layar:** Dilarang menggunakan *anti-spy tempered glass*; kecerahan layar minimal 60–70%. Pengawas memantau dari belakang/keliling kelas.
- **Alur Token & Penanganan:** Token mulai ujian dirilis serentak setelah semua siswa lolos *Pre-Flight Check* dan masuk mode *Screen Pinning*. Jika layar terkunci karena pelanggaran, siswa wajib angkat tangan dan pengawas mengecek log sebelum memasukkan **Token Reset**.

## 2. Arsitektur Sistem Anti-Cheat (MVP)

Pengamanan sistem dibagi menjadi tiga fase utama:

### Fase 1: Pre-Flight Check (Gerbang Sebelum Masuk Soal)
Dilakukan di `MainActivity.kt` sebelum siswa diizinkan mengunduh atau membuka paket soal:
- **ADB & Wireless Debugging:** Cek `Settings.Global.ADB_ENABLED` dan `adb_wifi_enabled` untuk memblokir `scrcpy` (kabel maupun nirkabel) serta Shizuku.
- **Dual Apps / Cloner & VM:** Cek `context.filesDir.path` (harus user ID `0`) serta properti `Build.HARDWARE` / `Build.MODEL` untuk menolak VMOS / F1 VM / Parallel Space.
- **Accessibility Service:** Cek `AccessibilityManager.getEnabledAccessibilityServiceList()` untuk memblokir aplikasi pembaca layar pihak ketiga (*auto-solver*).
- **Display & Network:** Cek `DisplayManager` (blokir *screen mirroring/cast*) dan `ConnectivityManager` (`TRANSPORT_VPN`).

### Fase 2: Active Guard (Selama Ujian Berjalan)
- **Screen & Input Lock:** Aktifkan `FLAG_SECURE` (blokir screenshot, screen record, recent apps preview), `startLockTask()` (Screen Pinning untuk mengunci Home/Back/Recent & Circle to Search), dan `android:resizeableActivity="false"` di `AndroidManifest.xml`.
- **Focus & Lifecycle Monitor:** Pantau `onWindowFocusChanged(hasFocus)` dan `onStop()` di `MainActivity.kt`, lalu kirim event real-time ke Flutter melalui `EventChannel`.
- **UI & Forensic Protection:** Bungkus teks soal dengan `ExcludeSemantics` (mencegah pembacaan *accessibility tree*) dan pasang overlay **Dynamic Forensic Watermark** (Nama, NISN, timestamp bergerak, opasitas 3–5%).

### Fase 3: Violation & Reset Flow
- Saat pelanggaran terdeteksi, soal langsung disembunyikan/dikunci (jawaban lokal tetap aman).
- Aplikasi mencatat jenis pelanggaran dan waktu kejadian ke **Log Pelanggaran** yang tampil di layar kunci.
- Sesi hanya bisa dibuka kembali oleh pengawas menggunakan **Token Reset Pengawas**.
