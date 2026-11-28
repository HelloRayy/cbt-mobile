export default function StatusBadge({ status }) {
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
