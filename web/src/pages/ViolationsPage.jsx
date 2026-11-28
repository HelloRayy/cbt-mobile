export default function ViolationsPage({ violations }) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-200">
        <h2 className="font-semibold text-slate-900">Log Pelanggaran Anti-Cheat</h2>
      </div>
      <div className="divide-y divide-slate-200">
        {violations.length === 0 ? (
          <div className="p-6 text-sm text-slate-500 text-center">Belum ada pelanggaran.</div>
        ) : (
          violations.map((v) => (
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
  );
}
