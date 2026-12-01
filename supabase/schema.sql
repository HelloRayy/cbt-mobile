-- Skema Database CBT Mobile & Web Admin (Supabase PostgreSQL)
-- Jalankan script ini di Supabase Dashboard -> SQL Editor

-- 1. Pengaturan Ujian Global
CREATE TABLE IF NOT EXISTS exam_settings (
  id INT PRIMARY KEY DEFAULT 1,
  is_exam_active BOOLEAN NOT NULL DEFAULT true,
  start_token TEXT NOT NULL DEFAULT 'CBT2026',
  reset_token TEXT NOT NULL DEFAULT 'RESET123',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO exam_settings (id, is_exam_active, start_token, reset_token)
VALUES (1, true, 'CBT2026', 'RESET123')
ON CONFLICT (id) DO NOTHING;

-- 2. Data Siswa & Status Ujian
CREATE TABLE IF NOT EXISTS students (
  id TEXT PRIMARY KEY, -- NIS siswa
  name TEXT NOT NULL,
  exam TEXT NOT NULL DEFAULT 'Matematika Wajib',
  progress TEXT NOT NULL DEFAULT '0/4',
  status TEXT NOT NULL DEFAULT 'active', -- active | locked | finished
  violations INT NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. Bank Soal
CREATE TABLE IF NOT EXISTS questions (
  id SERIAL PRIMARY KEY,
  exam_title TEXT NOT NULL DEFAULT 'Matematika Wajib',
  question_text TEXT NOT NULL,
  options JSONB NOT NULL, -- ["Opsi A", "Opsi B", "Opsi C", "Opsi D"]
  correct_option INT NOT NULL DEFAULT 0, -- Index 0..3
  order_index INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Seed 4 soal contoh jika masih kosong
INSERT INTO questions (exam_title, question_text, options, correct_option, order_index)
SELECT * FROM (VALUES
  ('Matematika Wajib', 'Jika f(x) = 2x + 3, maka nilai dari f(4) adalah...', '["9", "10", "11", "12"]'::jsonb, 2, 1),
  ('Matematika Wajib', 'Hasil dari 15% x 200 adalah...', '["20", "25", "30", "35"]'::jsonb, 2, 2),
  ('Matematika Wajib', 'Nilai x yang memenuhi persamaan 3x - 7 = 14 adalah...', '["5", "6", "7", "8"]'::jsonb, 2, 3),
  ('Matematika Wajib', 'Luas segitiga dengan alas 12 cm dan tinggi 8 cm adalah...', '["48 cm2", "56 cm2", "64 cm2", "96 cm2"]'::jsonb, 0, 4)
) AS v(exam_title, question_text, options, correct_option, order_index)
WHERE NOT EXISTS (SELECT 1 FROM questions LIMIT 1);

-- 4. Jawaban Siswa
CREATE TABLE IF NOT EXISTS student_answers (
  id SERIAL PRIMARY KEY,
  nis TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  question_id INT NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  selected_option INT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (nis, question_id)
);

-- 5. Log Pelanggaran Anti-Cheat
CREATE TABLE IF NOT EXISTS violations (
  id BIGSERIAL PRIMARY KEY,
  nis TEXT NOT NULL,
  name TEXT NOT NULL,
  reason TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Aktifkan Realtime untuk tabel yang dipantau live
ALTER PUBLICATION supabase_realtime ADD TABLE exam_settings;
ALTER PUBLICATION supabase_realtime ADD TABLE students;
ALTER PUBLICATION supabase_realtime ADD TABLE violations;

-- Sementara izinkan akses anon/public untuk fase integrasi prototype
-- (Nanti bisa diperketat dengan RLS & Supabase Auth sebelum production)
ALTER TABLE exam_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE violations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all on exam_settings" ON exam_settings FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on students" ON students FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on questions" ON questions FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on student_answers" ON student_answers FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on violations" ON violations FOR ALL USING (true) WITH CHECK (true);
