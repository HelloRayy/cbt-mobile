import { Users, Clock, CheckCircle2, AlertTriangle } from 'lucide-react';
import StatCard from '../components/StatCard';
import TokensPage from './TokensPage';
import StudentsPage from './StudentsPage';

export default function OverviewPage({ state, onGenerateToken, onUnlock }) {
  const activeCount = state.students.filter((s) => s.status === 'active').length;
  const finishedCount = state.students.filter((s) => s.status === 'finished').length;
  const lockedCount = state.students.filter((s) => s.status === 'locked').length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Peserta" value={state.students.length} icon={Users} tone="indigo" />
        <StatCard title="Sedang Mengerjakan" value={activeCount} icon={Clock} tone="sky" />
        <StatCard title="Selesai" value={finishedCount} icon={CheckCircle2} tone="emerald" />
        <StatCard title="Terkunci" value={lockedCount} icon={AlertTriangle} tone="rose" />
      </div>

      <TokensPage startToken={state.startToken} onGenerateToken={onGenerateToken} />
      <StudentsPage students={state.students} onUnlock={onUnlock} />
    </div>
  );
}
