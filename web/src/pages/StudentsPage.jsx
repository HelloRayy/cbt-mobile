import { Unlock } from 'lucide-react';
import StatusBadge from '../components/StatusBadge';

function ProgressBullets({ progress, status }) {
  const [rawDone = '0', rawTotal = '4'] = String(progress || '0/4').split('/');
  const done = Math.max(0, parseInt(rawDone, 10) || 0);
  const total = Math.max(1, parseInt(rawTotal, 10) || 4);

  return (
    <div className="flex items-center gap-2.5 flex-wrap">
      <div className="flex items-center gap-1.5 flex-wrap">
        {Array.from({ length: total }, (_, idx) => {
          const num = idx + 1;
          const isFinished = status === 'finished' || num <= done;
          const isCurrent = status !== 'finished' && num === done + 1;

          let style = 'bg-slate-100 text-slate-400 border-slate-200';
          if (isFinished) {
            style = 'bg-emerald-600 text-white border-emerald-600';
          } else if (isCurrent) {
            style =
              status === 'locked'
                ? 'bg-rose-100 text-rose-700 border-rose-400 ring-2 ring-rose-200'
                : 'bg-indigo-600 text-white border-indigo-600 ring-2 ring-indigo-200';
          }

          return (
            <span
              key={num}
              title={`Soal ${num}`}
              className={`w-6 h-6 rounded-full border text-[11px] font-bold flex items-center justify-center transition-colors ${style}`}
            >
              {num}
            </span>
          );
        })}
      </div>
      <span className="text-xs font-mono text-slate-500">{progress}</span>
    </div>
  );
}

export default function StudentsPage({ students, onUnlock }) {
  return (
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
              <th className="px-5 py-3 font-medium">Progres Soal</th>
              <th className="px-5 py-3 font-medium">Status</th>
              <th className="px-5 py-3 font-medium text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {students.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-5 py-8 text-center text-sm text-slate-500">
                  Belum ada peserta yang login.
                </td>
              </tr>
            ) : (
              students.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50/60">
                  <td className="px-5 py-3.5 font-mono text-slate-600">{s.id}</td>
                  <td className="px-5 py-3.5 font-medium text-slate-900">{s.name}</td>
                  <td className="px-5 py-3.5">
                    <ProgressBullets progress={s.progress} status={s.status} />
                  </td>
                  <td className="px-5 py-3.5">
                    <StatusBadge status={s.status} />
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    {s.status === 'locked' ? (
                      <button
                        onClick={() => onUnlock(s.id)}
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
  );
}
