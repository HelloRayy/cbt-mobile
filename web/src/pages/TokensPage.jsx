import { useState } from 'react';
import { Copy, Check } from 'lucide-react';

export default function TokensPage({ startToken, onGenerateToken }) {
  const [customToken, setCustomToken] = useState('');
  const [copied, setCopied] = useState(false);

  const copyToken = () => {
    navigator.clipboard?.writeText(startToken);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleSaveCustom = (e) => {
    e.preventDefault();
    const trimmed = customToken.trim().toUpperCase();
    if (!trimmed) return;
    onGenerateToken(trimmed);
    setCustomToken('');
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
      <div>
        <div className="text-xs font-medium text-slate-500 uppercase tracking-wider">
          Token Masuk Ujian Aktif
        </div>
        <div className="mt-1 flex items-center gap-3">
          <span className="text-2xl font-mono font-bold tracking-widest text-indigo-600">
            {startToken}
          </span>
          <button
            onClick={copyToken}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Copy className="w-3.5 h-3.5" />
            {copied ? 'Tersalin' : 'Salin'}
          </button>
        </div>
      </div>

      <form onSubmit={handleSaveCustom} className="flex items-center gap-2">
        <input
          type="text"
          value={customToken}
          onChange={(e) => setCustomToken(e.target.value.toUpperCase())}
          placeholder="Token custom (cth: UJIAN1)"
          className="px-3 py-2 rounded-lg border border-slate-200 text-sm font-mono uppercase focus:outline-none focus:border-indigo-600 w-48"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700"
        >
          <Check className="w-4 h-4" />
          Simpan
        </button>
      </form>
    </div>
  );
}
