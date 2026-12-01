import { supabase } from './supabase';

export const adminApi = {
  async getState() {
    const [settingsRes, studentsRes, violationsRes] = await Promise.all([
      supabase.from('exam_settings').select('*').eq('id', 1).single(),
      supabase.from('students').select('*').order('updated_at', { ascending: false }),
      supabase.from('violations').select('*').order('created_at', { ascending: false }).limit(50),
    ]);

    if (settingsRes.error) {
      return { ok: false, message: settingsRes.error.message };
    }

    const settings = settingsRes.data;
    const violations = (violationsRes.data || []).map((v) => ({
      id: v.id,
      nis: v.nis,
      name: v.name,
      reason: v.reason,
      time: new Date(v.created_at).toLocaleTimeString('id-ID', { hour12: false }),
    }));

    return {
      ok: true,
      data: {
        isExamActive: settings.is_exam_active,
        startToken: settings.start_token,
        resetToken: settings.reset_token,
        students: studentsRes.data || [],
        violations,
      },
    };
  },

  async generateToken(token = '') {
    let nextToken = String(token || '').trim().toUpperCase();
    if (!nextToken) {
      const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      for (let i = 0; i < 6; i++) {
        nextToken += chars[Math.floor(Math.random() * chars.length)];
      }
    }

    const { error } = await supabase
      .from('exam_settings')
      .update({ start_token: nextToken, updated_at: new Date().toISOString() })
      .eq('id', 1);

    if (error) return { ok: false, message: error.message };
    return { ok: true, startToken: nextToken };
  },

  async toggleExam() {
    const { data: current } = await supabase
      .from('exam_settings')
      .select('is_exam_active')
      .eq('id', 1)
      .single();

    const nextActive = !(current?.is_exam_active ?? true);
    const { error } = await supabase
      .from('exam_settings')
      .update({ is_exam_active: nextActive, updated_at: new Date().toISOString() })
      .eq('id', 1);

    if (error) return { ok: false, message: error.message };
    return { ok: true, isExamActive: nextActive };
  },

  async unlockStudent(nis) {
    const { data, error } = await supabase
      .from('students')
      .update({ status: 'active', updated_at: new Date().toISOString() })
      .eq('id', nis)
      .select()
      .single();

    if (error) return { ok: false, message: 'Siswa tidak ditemukan' };
    return { ok: true, student: data };
  },
};
