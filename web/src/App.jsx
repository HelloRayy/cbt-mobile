import { useEffect, useState, useCallback } from 'react';
import {
  LayoutDashboard,
  Users,
  KeyRound,
  ShieldAlert,
  Copy,
  RefreshCw,
  Unlock,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Power,
  Menu,
  X,
} from 'lucide-react';
import { adminApi } from './services/api';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'students', label: 'Monitoring Siswa', icon: Users },
  { id: 'tokens', label: 'Token & Ujian', icon: KeyRound },
  { id: 'violations', label: 'Log Pelanggaran', icon: ShieldAlert },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [state, setState] = useState({
    isExamActive: true,
    startToken: 'CBT2026',
    resetToken: 'RESET123',
    students: [],
    violations: [],
  });
  const [copied, setCopied] = useState(false);

  const fetchState = useCallback(async () => {
    try {
      const res = await adminApi.getState();
      if (res.ok && res.data) {
        setState(res.data);
      }
    } catch {
      // Abaikan jika server sedang restart
    }
  }, []);

  useEffect(() => {
    fetchState();
    const interval = setInterval(fetchState, 3000);
    return () => clearInterval(interval);
  }, [fetchState]);

  const handleGenerateToken = async () => {
    const res = await adminApi.generateToken();
    if (res.ok) fetchState();
  };

  const handleToggleExam = async () => {
    const res = await adminApi.toggleExam();
    if (res.ok) fetchState();
  };

  const handleUnlock = async (nis) => {
    const res = await adminApi.unlockStudent(nis);
    if (res.ok) fetchState();
  };

  const copyToken = () => {
    navigator.clipboard?.writeText(state.startToken);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const activeCount = state.students.filter((s) => s.status === 'active').length;
  const finishedCount = state.students.filter((s) => s.status === 'finished').length;
  const lockedCount = state.students.filter((s) => s.status === 'locked').length;

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-slate-900/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-30 w-64 bg-white border-r border-slate-200 flex flex-col transform transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-6 flex items-center justify-between border-b border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold text-sm">
              CBT
            </div>
            <div>
              <div className="font-bold text-sm text-slate-900">CBT Admin</div>
              <div className="text-xs text-slate-500">Panel Pengawas</div>
            </div>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 lg:hidden"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-600'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 text-xs text-slate-500">
          Reset Token: <span className="font-mono font-semibold text-slate-800">{state.resetToken}</span>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-base sm:text-lg font-bold text-slate-900 truncate">
              {NAV_ITEMS.find((n) => n.id === activeTab)?.label}
            </h1>
          </div>
          <button
            onClick={handleToggleExam}
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
              state.isExamActive
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
            }`}
          >
            <Power className="w-3.5 h-3.5" />
            {state.isExamActive ? 'Ujian Aktif' : 'Ujian Nonaktif'}
          </button>
        </header>

        <div className="p-4 sm:p-8 space-y-6 max-w-6xl w-full">
          {(activeTab === 'overview' || activeTab === 'tokens') && (
            <>
              {activeTab === 'overview' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <StatCard title="Total Peserta" value={state.students.length} icon={Users} tone="indigo" />
                  <StatCard title="Sedang Mengerjakan" value={activeCount} icon={Clock} tone="sky" />
                  <StatCard title="Selesai" value={finishedCount} icon={CheckCircle2} tone="emerald" />
                  <StatCard title="Terkunci" value={lockedCount} icon={AlertTriangle} tone="rose" />
                </div>
              )}

              <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                    Token Masuk Ujian Aktif
                  </div>
                  <div className="mt-1 text-2xl font-mono font-bold tracking-widest text-indigo-600">
                    {state.startToken}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={copyToken}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <Copy className="w-4 h-4" />
                    {copied ? 'Tersalin' : 'Salin'}
                  </button>
                  <button
                    onClick={handleGenerateToken}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700"
                  >
                    <RefreshCw className="w-4 h-4" />
                    Generate Baru
                  </button>
                </div>
              </div>
            </>
          )}

          {(activeTab === 'overview' || activeTab === 'students') && (
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
                <h2 className="font-semibold text-slate-900">Monitoring Peserta Real-Time</h2>
                <span className="text-xs text-slate-500">Auto-refresh 3 detik</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                    <tr>
                      <th className="px-5 py-3 font-medium">NIS</th>
                      <th className="px-5 py-3 font-medium">Nama Siswa</th>
                      <th className="px-5 py-3 font-medium">Progres</th>
                      <th className="px-5 py-3 font-medium">Status</th>
                      <th className="px-5 py-3 font-medium text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {state.students.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-5 py-8 text-center text-sm text-slate-500">
                          Belum ada peserta yang login.
                        </td>
                      </tr>
                    ) : (
                      state.students.map((s) => (
                        <tr key={s.id} className="hover:bg-slate-50/60">
                          <td className="px-5 py-3.5 font-mono text-slate-600">{s.id}</td>
                          <td className="px-5 py-3.5 font-medium text-slate-900">{s.name}</td>
                          <td className="px-5 py-3.5 text-slate-600">{s.progress}</td>
                          <td className="px-5 py-3.5">
                            <StatusBadge status={s.status} />
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            {s.status === 'locked' ? (
                              <button
                                onClick={() => handleUnlock(s.id)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 text-amber-700 border border-amber-200 text-xs font-semibold hover:bg-amber-100"
                              >
                                <Unlock className="w-3.5 h-3.5" />
                                Buka Kunci
                              </button>
                            ) : (
                              <span className="text-xs text-slate-400">-</span>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'violations' && (
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200">
                <h2 className="font-semibold text-slate-900">Log Pelanggaran Anti-Cheat</h2>
              </div>
              <div className="divide-y divide-slate-200">
                {state.violations.length === 0 ? (
                  <div className="p-6 text-sm text-slate-500 text-center">Belum ada pelanggaran.</div>
                ) : (
                  state.violations.map((v) => (
                    <div key={v.id} className="px-5 py-3.5 flex items-center justify-between text-sm">
                      <div>
                        <span className="font-semibold text-slate-900">{v.name}</span>{' '}
                        <span className="font-mono text-xs text-slate-500">({v.nis})</span>
                        <div className="text-rose-600 text-xs mt-0.5">{v.reason}</div>
                      </div>
                      <span className="font-mono text-xs text-slate-500">{v.time}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

function StatCard({ title, value, icon: Icon, tone }) {
  const tones = {
    indigo: 'bg-indigo-50 text-indigo-600',
    sky: 'bg-sky-50 text-sky-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    rose: 'bg-rose-50 text-rose-600',
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center justify-between">
      <div>
        <div className="text-xs font-medium text-slate-500">{title}</div>
        <div className="mt-1 text-2xl font-bold text-slate-900">{value}</div>
      </div>
      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${tones[tone]}`}>
        <Icon className="w-5 h-5" />
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  if (status === 'active') {
    return (
      <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium bg-sky-50 text-sky-700">
        Mengerjakan
      </span>
    );
  }
  if (status === 'finished') {
    return (
      <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700">
        Selesai
      </span>
    );
  }
  return (
    <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium bg-rose-50 text-rose-700">
      Terkunci
    </span>
  );
}
