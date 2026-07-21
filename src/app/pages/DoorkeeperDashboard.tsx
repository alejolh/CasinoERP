import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { UserPlus, Clock, LogOut, Users, Minus, CheckCircle } from 'lucide-react';

interface HistoryEntry {
  id: number;
  time: string;
  count: number;
}

export default function DoorkeeperDashboard() {
  const navigate = useNavigate();
  const [doorkeeperName] = useState('Juan Pérez');
  const [currentTime, setCurrentTime] = useState('');
  const [counter, setCounter] = useState(0);
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  // Update current time every second
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const timeString = now.toLocaleTimeString('es-CO', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });
      setCurrentTime(timeString);
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleAddClient = () => {
    const now = new Date();
    const timeString = now.toLocaleTimeString('es-CO', {
      hour: '2-digit',
      minute: '2-digit'
    });

    const newCount = counter + 1;
    setCounter(newCount);

    // Add to history
    const newEntry: HistoryEntry = {
      id: Date.now(),
      time: timeString,
      count: newCount
    };
    setHistory([newEntry, ...history]);
  };

  const handleSubtractClient = () => {
    if (counter > 0) {
      const now = new Date();
      const timeString = now.toLocaleTimeString('es-CO', {
        hour: '2-digit',
        minute: '2-digit'
      });

      const newCount = counter - 1;
      setCounter(newCount);

      // Add correction to history
      const newEntry: HistoryEntry = {
        id: Date.now(),
        time: timeString,
        count: newCount
      };
      setHistory([newEntry, ...history]);
    }
  };

  const handleCloseShift = () => {
    if (confirm(`¿Confirmas cerrar el turno?\n\nTotal de clientes: ${counter}`)) {
      alert(`✓ Turno cerrado exitosamente.\n\nTotal de clientes que ingresaron: ${counter}`);
      navigate('/');
    }
  };

  return (
    <div className="min-h-screen bg-black overflow-auto">
      {/* Animated background */}
      <div className="fixed inset-0 bg-gradient-to-br from-cyan-950 via-black to-blue-950">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-cyan-600/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-cyan-600/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-2xl bg-black/60 border-b border-cyan-500/20">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 bg-gradient-to-br from-cyan-600/30 to-blue-600/30 rounded-xl flex items-center justify-center border border-cyan-400/30">
                  <Users className="w-7 h-7 text-cyan-400" />
                </div>
                <div>
                  <h1 className="text-2xl text-cyan-100 tracking-wide">Control de Ingreso de Clientes</h1>
                  <p className="text-cyan-300/50 text-sm">Contador de personas</p>
                </div>
              </div>

              <div className="h-12 w-px bg-cyan-400/20" />

              <div className="flex items-center gap-2">
                <div className="w-10 h-10 bg-cyan-600/20 rounded-lg flex items-center justify-center border border-cyan-400/30">
                  <Clock className="w-5 h-5 text-cyan-400" />
                </div>
                <div>
                  <p className="text-cyan-300/60 text-xs">Hora Actual</p>
                  <p className="text-cyan-100 font-mono font-medium text-lg">{currentTime}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="w-10 h-10 bg-blue-600/20 rounded-lg flex items-center justify-center border border-blue-400/30">
                  <UserPlus className="w-5 h-5 text-blue-400" />
                </div>
                <div>
                  <p className="text-blue-300/60 text-xs">Portero</p>
                  <p className="text-blue-100 font-medium">{doorkeeperName}</p>
                </div>
              </div>
            </div>

            <button
              onClick={() => navigate('/')}
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-red-600/80 to-red-700/80 hover:from-red-600 hover:to-red-700 text-white rounded-lg shadow-lg shadow-red-500/20 hover:shadow-red-500/40 transition-all duration-300"
            >
              <LogOut className="w-5 h-5" />
              <span className="tracking-wide">Salir</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 p-6 max-w-5xl mx-auto">

        {/* Central Counter - Main Protagonist */}
        <div className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-cyan-950/30 to-black/50 border border-cyan-400/30 rounded-3xl overflow-hidden shadow-2xl mb-8">
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-400/40 to-transparent" />

          {/* Glow effects */}
          <div className="absolute -top-32 -left-32 w-72 h-72 bg-cyan-500/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-32 -right-32 w-72 h-72 bg-blue-500/10 rounded-full blur-3xl" />

          <div className="relative p-12 text-center">
            <p className="text-cyan-300/60 text-lg mb-6 tracking-wider uppercase">Clientes que han ingresado</p>

            {/* Big Counter Display */}
            <div className="relative inline-block">
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 via-blue-500 to-cyan-500 blur-2xl opacity-30 animate-pulse" style={{ animationDuration: '3s' }} />
              <div className="relative bg-black/60 px-20 py-12 rounded-2xl border-2 border-cyan-400/40">
                <div className="text-[140px] font-bold text-transparent bg-gradient-to-r from-cyan-300 via-cyan-400 to-blue-400 bg-clip-text leading-none font-mono">
                  {counter}
                </div>
              </div>
            </div>

            <p className="text-cyan-400/60 text-sm mt-6">Personas</p>
          </div>

          <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-400/40 to-transparent" />
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          {/* Add Client Button - BIG GREEN */}
          <button
            onClick={handleAddClient}
            className="group relative overflow-hidden bg-gradient-to-r from-emerald-600/90 to-emerald-700/90 hover:from-emerald-600 hover:to-emerald-700 text-white rounded-2xl shadow-2xl shadow-emerald-500/30 hover:shadow-emerald-500/50 transition-all duration-300 p-8"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
            <div className="relative flex flex-col items-center gap-4">
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                <UserPlus className="w-8 h-8" />
              </div>
              <span className="text-3xl font-bold tracking-wide">+1 Cliente Entra</span>
              <span className="text-emerald-200/60 text-sm">Presiona cada vez que ingrese una persona</span>
            </div>
          </button>

          {/* Subtract Button - SMALL RED */}
          <button
            onClick={handleSubtractClient}
            disabled={counter === 0}
            className="group relative overflow-hidden bg-gradient-to-r from-red-600/60 to-red-700/60 hover:from-red-600/80 hover:to-red-700/80 disabled:from-gray-600/40 disabled:to-gray-700/40 disabled:cursor-not-allowed text-white rounded-2xl shadow-lg shadow-red-500/20 hover:shadow-red-500/30 transition-all duration-300 p-6"
          >
            <div className="relative flex flex-col items-center gap-3">
              <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                <Minus className="w-6 h-6" />
              </div>
              <span className="text-xl font-medium tracking-wide">Corregir -1</span>
              <span className="text-red-200/60 text-xs">Solo si te equivocaste</span>
            </div>
          </button>
        </div>

        {/* History Section */}
        <div className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-blue-950/20 to-black/50 border border-blue-400/20 rounded-2xl overflow-hidden shadow-xl mb-8">
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-blue-400/40 to-transparent" />

          <div className="p-6">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 bg-blue-600/20 rounded-lg flex items-center justify-center border border-blue-400/30">
                <Clock className="w-5 h-5 text-blue-400" />
              </div>
              <h2 className="text-xl text-blue-100 tracking-wide">Historial de Hoy</h2>
            </div>

            {history.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-blue-400/40 text-lg">No hay registros todavía</p>
                <p className="text-blue-400/30 text-sm mt-2">Presiona "+1 Cliente Entra" para comenzar</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-80 overflow-y-auto">
                {history.map((entry) => (
                  <div
                    key={entry.id}
                    className="flex items-center justify-between p-4 bg-black/40 rounded-lg border border-blue-400/20 hover:border-blue-400/30 transition-all"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-blue-600/20 rounded-lg flex items-center justify-center border border-blue-400/30">
                        <Clock className="w-5 h-5 text-blue-400" />
                      </div>
                      <div>
                        <p className="text-blue-200 text-lg font-mono">{entry.time}</p>
                        <p className="text-blue-400/60 text-sm">Registro de ingreso</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-blue-400/60 text-xs">Total en ese momento</p>
                      <p className="text-3xl text-cyan-400 font-mono font-bold">{entry.count}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer - Total and Close Shift */}
        <div className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-cyan-950/30 to-black/50 border border-cyan-400/30 rounded-2xl overflow-hidden shadow-2xl">
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-400/40 to-transparent" />

          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-cyan-600/20 rounded-xl flex items-center justify-center border border-cyan-400/30">
                  <Users className="w-7 h-7 text-cyan-400" />
                </div>
                <div>
                  <p className="text-cyan-300/60 text-sm">Total del Turno</p>
                  <p className="text-5xl text-cyan-400 font-mono font-bold">{counter}</p>
                  <p className="text-cyan-400/60 text-sm mt-1">Clientes ingresaron</p>
                </div>
              </div>

              <button
                onClick={handleCloseShift}
                className="flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-cyan-600/80 to-blue-600/80 hover:from-cyan-600 hover:to-blue-600 text-white rounded-xl shadow-lg shadow-cyan-500/20 hover:shadow-cyan-500/40 transition-all duration-300"
              >
                <CheckCircle className="w-6 h-6" />
                <div className="text-left">
                  <p className="text-lg font-bold tracking-wide">Cerrar Turno</p>
                  <p className="text-cyan-200/60 text-xs">Finalizar y guardar</p>
                </div>
              </button>
            </div>

            <div className="bg-cyan-600/10 p-4 rounded-lg border border-cyan-400/20">
              <p className="text-cyan-300/80 text-sm text-center">
                💡 Presiona "Cerrar Turno" cuando termines tu jornada
              </p>
            </div>
          </div>

          <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-400/40 to-transparent" />
        </div>
      </main>
    </div>
  );
}
