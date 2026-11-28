import { useState } from 'react';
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
} from 'lucide-react';

const INITIAL_STUDENTS = [
  { id: '202401001', name: 'Rayhan Pratama', exam: 'Matematika Wajib', progress: '28/40', status: 'active', violations: 0 },
  { id: '202401002', name: 'Siti Aisyah', exam: 'Matematika Wajib', progress: '40/40', status: 'finished', violations: 0 },
  { id: '202401003', name: 'Budi Santoso', exam: 'Matematika Wajib', progress: '15/40', status: 'locked', violations: 2 },
  { id: '202401004', name: 'Dewi Lestari', exam: 'Matematika Wajib', progress: '33/40', status: 'active', violations: 0 },
];

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'students', label: 'Monitoring Siswa', icon: Users },
  { id: 'tokens', label: 'Token & Ujian', icon: KeyRound },
  { id: 'violations', label: 'Log Pelanggaran', icon: ShieldAlert },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [startToken, setStartToken] = useState('CBT2026');
  const [resetToken] = useState('RESET123');
  const [students, setStudents] = useState(INITIAL_STUDENTS);
  const [copied, setCopied] = useState(false);

  const generateToken = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let next = '';
    for (let i = 0; i < 6; i++) {
      next += chars[Math.floor(Math.random() * chars.length)];
    }
    setStartToken(next);
  };

  const copyToken = () => {
    navigator.clipboard?.writeText(startToken);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const unlockStudent = (id) => {
    setStudents((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status: 'active' } : s))
    );
  };

  const activeCount = students.filter((s) => s.status === 'active').length;
  const finishedCount = students.filter((s) => s.status === 'finished').length;
  const lockedCount = students.filter((s) => s.status === 'locked').length;

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col">
        <div className="h-16 px-6 flex items-center gap-3 border-b border-slate-200">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold text-sm">
            CBT
          </div>
          <div>
            <div className="font-bold text-sm text-slate-900">CBT Admin</div>
            <div className="text-xs text-slate-500">Panel Pengawas</div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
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
          Reset Token: <span className="font-mono font-semibold text-slate-800">{resetToken}</span>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between">
          <h1 className="text-lg font-bold text-slate-900">
            {NAV_ITEMS.find((n) => n.id === activeTab)?.label}
          </h1>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
              Ujian Berlangsung
            </span>
          </div>
        </header>

        <div className="p-8 space-y-6 max-w-6xl w-full">
          {/* KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard title="Total Peserta" value={students.length} icon={Users} tone="indigo" />
            <StatCard title="Sedang Mengerjakan" value={activeCount} icon={Clock} tone="sky" />
            <StatCard title="Selesai" value={finishedCount} icon={CheckCircle2} tone="emerald" />
            <StatCard title="Terkunci (Pelanggaran)" value={lockedCount} icon={AlertTriangle} tone="rose" />
          </div>

          {/* Token Card */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                Token Masuk Ujian Aktif
              </div>
              <div className="mt-1 text-2xl font-mono font-bold tracking-widest text-indigo-600">
                {startToken}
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
                onClick={generateToken}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700"
              >
                <RefreshCw className="w-4 h-4" />
                Generate Baru
              </button>
            </div>
          </div>

          {/* Monitoring Table */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="font-semibold text-slate-900">Monitoring Peserta Real-Time</h2>
              <span className="text-xs text-slate-500">Matematika Wajib</span>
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
                  {students.map((s) => (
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
                            onClick={() => unlockStudent(s.id)}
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
                  ))}
                </tbody>
              </table>
            </div>
          </div>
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
