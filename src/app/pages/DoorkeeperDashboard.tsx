import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { UserPlus, Clock, LogOut, Users, Minus, CheckCircle } from 'lucide-react';
import { clearStoredSession, getStoredSession } from '../services/auth';
import { doorAction, fetchDoorState, type DoorkeeperLog } from '../services/operations';

export default function DoorkeeperDashboard() {
  const navigate = useNavigate();
  const session = getStoredSession();
  const [doorkeeperName] = useState(session?.name || session?.username || 'Portería');
  const [currentTime, setCurrentTime] = useState('');
  const [counter, setCounter] = useState(0);
  const [history, setHistory] = useState<DoorkeeperLog[]>([]);
  const [apiError, setApiError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const updateTime = () => {
      setCurrentTime(
        new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const state = await fetchDoorState();
        setCounter(state.currentCount);
        setHistory([...state.logs].reverse());
      } catch (err) {
        setApiError(err instanceof Error ? err.message : 'No se pudo cargar portería');
      }
    })();
  }, []);

  const applyState = (state: { currentCount: number; logs: DoorkeeperLog[] }) => {
    setCounter(state.currentCount);
    setHistory([...state.logs].reverse());
  };

  const handleAddClient = async () => {
    try {
      setBusy(true);
      setApiError(null);
      applyState(await doorAction('IN'));
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'No se pudo registrar entrada');
    } finally {
      setBusy(false);
    }
  };

  const handleSubtractClient = async () => {
    if (counter <= 0) return;
    try {
      setBusy(true);
      setApiError(null);
      applyState(await doorAction('OUT'));
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'No se pudo registrar salida');
    } finally {
      setBusy(false);
    }
  };

  const handleCloseShift = () => {
    if (confirm(`¿Confirmas cerrar el turno?\n\nTotal de clientes: ${counter}`)) {
      clearStoredSession();
      navigate('/');
    }
  };

  return (
    <div className="min-h-screen bg-black overflow-auto">
      <div className="fixed inset-0 bg-gradient-to-br from-sky-950 via-black to-indigo-950" />
      <header className="sticky top-0 z-50 backdrop-blur-2xl bg-black/60 border-b border-sky-500/20">
        {apiError && <div className="px-6 py-2 bg-red-900/80 text-red-100 text-sm">{apiError}</div>}
        <div className="px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Users className="w-8 h-8 text-sky-400" />
            <div>
              <h1 className="text-white text-xl">{doorkeeperName}</h1>
              <p className="text-sky-300/60 text-sm flex items-center gap-2">
                <Clock className="w-4 h-4" /> {currentTime}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleCloseShift}
            className="flex items-center gap-2 px-4 py-2 border border-sky-400/30 rounded-lg text-sky-200"
          >
            <LogOut className="w-4 h-4" /> Cerrar turno
          </button>
        </div>
      </header>

      <main className="relative z-10 p-6 max-w-xl mx-auto space-y-6">
        <div className="text-center p-8 bg-black/40 border border-sky-400/20 rounded-2xl">
          <p className="text-sky-300/70 mb-2">Clientes en sala</p>
          <p className="text-6xl text-white font-mono">{counter}</p>
          <p className="text-sky-300/50 text-sm mt-2 flex items-center justify-center gap-1">
            <CheckCircle className="w-4 h-4" /> Persistido en PostgreSQL
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <button
            type="button"
            disabled={busy}
            onClick={handleAddClient}
            className="py-6 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white rounded-xl flex flex-col items-center gap-2"
          >
            <UserPlus className="w-8 h-8" /> Entrada
          </button>
          <button
            type="button"
            disabled={busy || counter <= 0}
            onClick={handleSubtractClient}
            className="py-6 bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white rounded-xl flex flex-col items-center gap-2"
          >
            <Minus className="w-8 h-8" /> Salida
          </button>
        </div>
        <div className="bg-black/40 border border-sky-400/20 rounded-xl p-4 max-h-64 overflow-auto">
          <h3 className="text-sky-200 mb-3">Historial del día</h3>
          {history.length === 0 && <p className="text-sky-300/50 text-sm">Sin movimientos aún</p>}
          {history.map((entry) => (
            <div key={entry.id} className="flex justify-between text-sm py-1 border-b border-sky-400/10 text-sky-100">
              <span>
                {entry.time} · {entry.action}
              </span>
              <span className="font-mono">{entry.currentCount}</span>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
