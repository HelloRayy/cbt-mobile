import { useState } from 'react';
import { Copy, RefreshCw } from 'lucide-react';

export default function TokensPage({ startToken, onGenerateToken }) {
  const [copied, setCopied] = useState(false);

  const copyToken = () => {
    navigator.clipboard?.writeText(startToken);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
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
          onClick={onGenerateToken}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700"
        >
          <RefreshCw className="w-4 h-4" />
          Generate Baru
        </button>
      </div>
    </div>
  );
}
