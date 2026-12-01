import { useEffect, useState, useCallback } from 'react';
import { Plus, Trash2, CheckCircle2, Save, FileText } from 'lucide-react';
import { adminApi } from '../services/api';

const OPTION_LABELS = ['A', 'B', 'C', 'D'];

export default function QuestionsPage() {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const [newQuestion, setNewQuestion] = useState({
    question_text: '',
    options: ['', '', '', ''],
    correct_option: 0,
  });
  const [showNewForm, setShowNewForm] = useState(false);

  const loadQuestions = useCallback(async () => {
    setLoading(true);
    const res = await adminApi.getQuestions();
    if (res.ok) setQuestions(res.data);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadQuestions();
  }, [loadQuestions]);

  const handleLocalChange = (id, field, value) => {
    setQuestions((prev) =>
      prev.map((q) => (q.id === id ? { ...q, [field]: value } : q))
    );
  };

  const handleOptionChange = (id, optIdx, value) => {
    setQuestions((prev) =>
      prev.map((q) => {
        if (q.id !== id) return q;
        const nextOpts = [...(q.options || ['', '', '', ''])];
        nextOpts[optIdx] = value;
        return { ...q, options: nextOpts };
      })
    );
  };

  const handleSaveExisting = async (q) => {
    setSavingId(q.id);
    await adminApi.updateQuestion(q.id, {
      question_text: q.question_text,
      options: q.options,
      correct_option: q.correct_option,
      order_index: q.order_index,
    });
    setSavingId(null);
  };

  const handleDelete = async (id) => {
    const res = await adminApi.deleteQuestion(id);
    if (res.ok) {
      setQuestions((prev) => prev.filter((q) => q.id !== id));
    }
  };

  const handleCreateNew = async (e) => {
    e.preventDefault();
    if (!newQuestion.question_text.trim()) return;
    setSavingId('new');
    const res = await adminApi.createQuestion({
      ...newQuestion,
      order_index: questions.length + 1,
    });
    setSavingId(null);
    if (res.ok && res.data) {
      setQuestions((prev) => [...prev, res.data]);
      setNewQuestion({
        question_text: '',
        options: ['', '', '', ''],
        correct_option: 0,
      });
      setShowNewForm(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* Header ala Google Form */}
      <div className="bg-white rounded-xl border border-slate-200 border-t-4 border-t-indigo-600 p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-indigo-600 text-xs font-semibold uppercase tracking-wider mb-1">
            <FileText className="w-4 h-4" />
            Bank Soal Ujian
          </div>
          <h2 className="text-xl font-bold text-slate-900">Matematika Wajib</h2>
          <p className="text-sm text-slate-500 mt-0.5">
            {questions.length} soal tersimpan di database. Perubahan langsung sinkron ke aplikasi siswa.
          </p>
        </div>
        <button
          onClick={() => setShowNewForm(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-colors shrink-0"
        >
          <Plus className="w-4 h-4" />
          Tambah Soal
        </button>
      </div>

      {/* Form Tambah Soal Baru */}
      {showNewForm && (
        <form
          onSubmit={handleCreateNew}
          className="bg-white rounded-xl border-2 border-indigo-500 p-6 space-y-4 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
              Soal Baru #{questions.length + 1}
            </span>
            <button
              type="button"
              onClick={() => setShowNewForm(false)}
              className="text-xs text-slate-500 hover:text-slate-800"
            >
              Batal
            </button>
          </div>

          <textarea
            rows={2}
            required
            placeholder="Tulis pertanyaan di sini..."
            value={newQuestion.question_text}
            onChange={(e) =>
              setNewQuestion((prev) => ({ ...prev, question_text: e.target.value }))
            }
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:border-indigo-500 focus:outline-none text-sm text-slate-900"
          />

          <div className="space-y-2.5">
            <div className="text-xs font-medium text-slate-500">
              Pilihan Jawaban (klik lingkaran di kiri untuk pilih kunci jawaban)
            </div>
            {OPTION_LABELS.map((label, idx) => {
              const isCorrect = newQuestion.correct_option === idx;
              return (
                <div key={label} className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      setNewQuestion((prev) => ({ ...prev, correct_option: idx }))
                    }
                    title="Jadikan kunci jawaban"
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border transition-colors shrink-0 ${
                      isCorrect
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'bg-white border-slate-300 text-slate-500 hover:border-indigo-400'
                    }`}
                  >
                    {label}
                  </button>
                  <input
                    type="text"
                    required
                    placeholder={`Opsi ${label}`}
                    value={newQuestion.options[idx]}
                    onChange={(e) => {
                      const next = [...newQuestion.options];
                      next[idx] = e.target.value;
                      setNewQuestion((prev) => ({ ...prev, options: next }));
                    }}
                    className="flex-1 px-3 py-2 rounded-lg border border-slate-200 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              );
            })}
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={savingId === 'new'}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              {savingId === 'new' ? 'Menyimpan...' : 'Simpan Soal'}
            </button>
          </div>
        </form>
      )}

      {/* Daftar Soal */}
      {loading ? (
        <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-sm text-slate-500">
          Memuat bank soal...
        </div>
      ) : questions.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-sm text-slate-500">
          Belum ada soal. Klik "Tambah Soal" untuk mulai membuat soal.
        </div>
      ) : (
        questions.map((q, index) => (
          <div
            key={q.id}
            className="bg-white rounded-xl border border-slate-200 p-6 space-y-4 hover:border-slate-300 transition-colors"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Soal #{index + 1}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Kunci: {OPTION_LABELS[q.correct_option ?? 0]}
              </span>
            </div>

            <textarea
              rows={2}
              value={q.question_text}
              onChange={(e) =>
                handleLocalChange(q.id, 'question_text', e.target.value)
              }
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:border-indigo-500 focus:outline-none text-sm font-medium text-slate-900"
            />

            <div className="space-y-2">
              {(q.options || ['', '', '', '']).map((opt, optIdx) => {
                const isCorrect = q.correct_option === optIdx;
                return (
                  <div key={optIdx} className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        handleLocalChange(q.id, 'correct_option', optIdx)
                      }
                      title="Jadikan kunci jawaban"
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border transition-colors shrink-0 ${
                        isCorrect
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'bg-white border-slate-300 text-slate-500 hover:border-indigo-400'
                      }`}
                    >
                      {OPTION_LABELS[optIdx]}
                    </button>
                    <input
                      type="text"
                      value={opt}
                      onChange={(e) =>
                        handleOptionChange(q.id, optIdx, e.target.value)
                      }
                      className={`flex-1 px-3 py-2 rounded-lg border text-sm focus:border-indigo-500 focus:outline-none ${
                        isCorrect
                          ? 'border-emerald-200 bg-emerald-50/40'
                          : 'border-slate-200'
                      }`}
                    />
                  </div>
                );
              })}
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <button
                type="button"
                onClick={() => handleDelete(q.id)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-rose-600 hover:bg-rose-50 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Hapus
              </button>
              <button
                type="button"
                onClick={() => handleSaveExisting(q)}
                disabled={savingId === q.id}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 disabled:opacity-50 transition-colors"
              >
                <Save className="w-3.5 h-3.5" />
                {savingId === q.id ? 'Menyimpan...' : 'Simpan Perubahan'}
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
