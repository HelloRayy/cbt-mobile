import { useEffect, useState, useCallback } from 'react';
import { Power, Menu } from 'lucide-react';
import { adminApi } from './services/api';
import Sidebar, { NAV_ITEMS } from './components/Sidebar';
import OverviewPage from './pages/OverviewPage';
import QuestionsPage from './pages/QuestionsPage';
import StudentsPage from './pages/StudentsPage';
import TokensPage from './pages/TokensPage';
import ViolationsPage from './pages/ViolationsPage';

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

  const fetchState = useCallback(async () => {
    try {
      const res = await adminApi.getState();
      if (res.ok && res.data) setState(res.data);
    } catch {
      // Abaikan jika server sedang restart
    }
  }, []);

  useEffect(() => {
    fetchState();
    const interval = setInterval(fetchState, 3000);
    return () => clearInterval(interval);
  }, [fetchState]);

  const handleGenerateToken = async (customToken = '') => {
    const res = await adminApi.generateToken(customToken);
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

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        resetToken={state.resetToken}
      />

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

        <div className="p-4 sm:p-8 max-w-6xl w-full">
          {activeTab === 'overview' && (
            <OverviewPage
              state={state}
              onGenerateToken={handleGenerateToken}
              onUnlock={handleUnlock}
            />
          )}
          {activeTab === 'questions' && <QuestionsPage />}
          {activeTab === 'students' && (
            <StudentsPage students={state.students} onUnlock={handleUnlock} />
          )}
          {activeTab === 'tokens' && (
            <TokensPage
              startToken={state.startToken}
              onGenerateToken={handleGenerateToken}
            />
          )}
          {activeTab === 'violations' && (
            <ViolationsPage violations={state.violations} />
          )}
        </div>
      </main>
    </div>
  );
}
