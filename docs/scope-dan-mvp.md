# Scope Awal & MVP Aplikasi CBT Mobile (Android)

Dokumen ini merangkum kesepakatan scope awal dan fitur Minimum Viable Product (MVP) dari hasil diskusi arsitektur CBT Mobile.

## 1. Scope Awal (Batasan Proyek)

- **Platform:** Android Native menggunakan Flutter + Native Kotlin (`MainActivity.kt`).
- **Pendekatan Keamanan:** Fokus pada pencegahan kecurangan umum dan teknis tanpa melanggar privasi (tanpa kamera/proctoring wajah) serta tidak menyulitkan siswa normal.
- **Sinergi Offline (SOP Kelas):** Aplikasi berjalan beriringan dengan aturan ruang ujian (sterilisasi meja, HP kedua/smartwatch dikumpulkan, mode DND aktif, kecerahan layar cukup, dan aturan angkat tangan saat layar terkunci).
- **Arsitektur Client-Server Ringan:** Paket soal diunduh terenkripsi sebelum ujian, jawaban disimpan lokal dan dikirim bertahap (*staggered sync*), dan penilaian dilakukan murni di server (kunci jawaban tidak pernah dikirim ke HP siswa).

## 2. Fitur MVP (Yang Dibangun Pertama)

### A. Lapisan Anti-Cheat (Native Kotlin + Flutter)
1. **Kunci Layar & Blokir Tangkapan Layar:**
   - `FLAG_SECURE` untuk memblokir screenshot, screen record, dan preview di Recent Apps.
   - `startLockTask()` (Screen Pinning) untuk mengunci tombol Home, Back, Recent Apps, serta memblokir Google Assistant / Circle to Search.
   - `android:resizeableActivity="false"` di `AndroidManifest.xml` untuk mematikan split-screen dan pop-up view.
2. **Deteksi Fokus & Keluar Aplikasi:**
   - Memantau `onWindowFocusChanged(hasFocus)` dan `onStop()` di Kotlin, lalu mengirim sinyal real-time ke Flutter lewat `EventChannel`.
   - Jika fokus hilang (floating app terbuka atau user keluar/unpin), layar soal langsung terkunci dan mencatat **Log Pelanggaran**.
3. **Proteksi Tampilan Soal:**
   - Acak urutan soal dan pilihan ganda (A/B/C/D) di tiap perangkat.
   - **Dynamic Forensic Watermark** (Nama, NISN, timestamp bergerak, opasitas 3–5%) di atas soal untuk melacak pelaku foto HP kedua.

### B. Alur Ujian & Kontrol Pengawas
1. **Token Mulai:** Soal terenkripsi hanya bisa dibuka setelah pengawas merilis token mulai ujian.
2. **Penyimpanan Lokal Aman:** Jawaban langsung tersimpan di perangkat agar tidak hilang saat koneksi putus atau layar terkunci.
3. **Token Reset Pengawas:** Layar yang terkunci akibat pelanggaran (atau *false positive*) hanya bisa dibuka kembali oleh pengawas menggunakan Token Reset.
4. **Submit & Sinkronisasi:** Pengiriman jawaban ke server secara bertahap/terenkripsi dengan penilaian penuh di sisi server.

## 3. Di Luar MVP (Tahap Pengembangan Berikutnya)
- Pengecekan lanjutan seperti Play Integrity API (anti-root/emulator), deteksi Wireless ADB (`scrcpy`), deteksi Accessibility Service pihak ketiga, dan SSL Certificate Pinning dapat ditambahkan bertahap setelah MVP stabil.
