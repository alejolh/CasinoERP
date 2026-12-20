import { X, Award, CheckCircle, Clock } from 'lucide-react';
import { useState, useEffect } from 'react';
import { formatCOP } from '../utils/currency';

interface Award {
  id: number;
  machine: number;
  amount: number;
  time: string;
}

interface RegisterAwardModalProps {
  onClose: () => void;
  onRegister: (
    machine: number,
    amount: number,
    time: string,
  ) => Promise<boolean>;
  editingAward?: Award | null;
}

export default function RegisterAwardModal({ onClose, onRegister, editingAward }: RegisterAwardModalProps) {
  const [machine, setMachine] = useState('');
  const [amount, setAmount] = useState('');
  const [useManualTime, setUseManualTime] = useState(false);
  const [manualTime, setManualTime] = useState('');
  const [currentTime, setCurrentTime] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Si estamos editando, llenar los campos
    if (editingAward) {
      setMachine(editingAward.machine.toString());
      setAmount(editingAward.amount.toString());
      setManualTime(editingAward.time);
      setUseManualTime(true);
    }
  }, [editingAward]);

  useEffect(() => {
    // Actualizar hora actual cada segundo
    const interval = setInterval(() => {
      const now = new Date();
      const time = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
      setCurrentTime(time);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = async () => {
    if (machine && amount && parseInt(amount) > 0) {
      const finalTime = useManualTime ? manualTime : currentTime;
      setIsSubmitting(true);
      setError(null);
      try {
        const saved = await onRegister(parseInt(machine), parseInt(amount), finalTime);
        if (saved) onClose();
        else setError("No se guardó el premio. Revisa la conexión e inténtalo otra vez.");
      } catch (err) {
        setError(err instanceof Error ? err.message : "No se pudo guardar el premio");
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const canSubmit = machine && amount && parseInt(amount) > 0 && (useManualTime ? manualTime : true);

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-2 sm:p-6 overflow-y-auto">
      <div className="relative w-full max-w-lg max-h-[calc(100dvh-16px)] overflow-y-auto bg-gradient-to-br from-black/90 via-purple-950/40 to-black/90 border border-purple-400/30 rounded-2xl shadow-2xl">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-purple-400/40 to-transparent" />

        {/* Header */}
        <div className="p-4 sm:p-6 border-b border-purple-400/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-purple-600/20 rounded-xl flex items-center justify-center border border-purple-400/30">
                <Award className="w-6 h-6 text-purple-400" />
              </div>
              <div>
                <h2 className="text-lg sm:text-2xl text-purple-100 tracking-wide">
                  {editingAward ? 'Editar Premio Pagado' : 'Registrar Premio Pagado'}
                </h2>
                <p className="text-purple-300/50 text-sm">
                  {editingAward ? 'Modifica los datos del premio' : 'Anota el premio que acabas de pagar'}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="w-10 h-10 bg-red-600/20 hover:bg-red-600/40 border border-red-400/30 rounded-lg flex items-center justify-center transition-all"
            >
              <X className="w-5 h-5 text-red-400" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-6 space-y-4 sm:space-y-6">
          {/* Instrucciones */}
          <div className="bg-gradient-to-r from-blue-600/10 to-blue-700/10 p-4 rounded-lg border border-blue-400/30">
            <p className="text-blue-300 text-sm">
              💡 <strong>Instrucciones:</strong> Escribe el número de la máquina y el valor del premio que pagaste al cliente.
            </p>
          </div>

          {/* Hora del premio */}
          <div className="bg-black/40 p-3 sm:p-5 rounded-lg border border-purple-400/20">
            <label className="block text-purple-300/80 text-sm mb-3">🕐 Hora del Premio</label>

            <div className="flex items-center gap-3 mb-3">
              <button
                onClick={() => setUseManualTime(false)}
                className={`flex-1 px-4 py-2 rounded-lg transition-all ${
                  !useManualTime
                    ? 'bg-purple-600/40 border-2 border-purple-400/50 text-purple-200'
                    : 'bg-black/40 border border-purple-400/20 text-purple-400/60'
                }`}
              >
                <div className="flex items-center justify-center gap-2">
                  <Clock className="w-4 h-4" />
                  <span className="text-sm">Hora Actual</span>
                </div>
              </button>
              <button
                onClick={() => setUseManualTime(true)}
                className={`flex-1 px-4 py-2 rounded-lg transition-all ${
                  useManualTime
                    ? 'bg-purple-600/40 border-2 border-purple-400/50 text-purple-200'
                    : 'bg-black/40 border border-purple-400/20 text-purple-400/60'
                }`}
              >
                <span className="text-sm">Hora Manual</span>
              </button>
            </div>

            {!useManualTime ? (
              <div className="flex items-center justify-center gap-3 p-4 bg-purple-600/20 rounded-lg border border-purple-400/30">
                <Clock className="w-5 h-5 text-purple-400" />
                <span className="text-2xl text-purple-300 font-mono">{currentTime}</span>
              </div>
            ) : (
              <input
                type="time"
                value={manualTime}
                onChange={(e) => setManualTime(e.target.value)}
                className="w-full px-4 py-3 bg-black/60 border border-purple-400/30 rounded-lg text-white text-lg font-mono focus:outline-none focus:border-purple-400/60 transition-all"
              />
            )}
          </div>

          {/* Número de máquina */}
          <div className="bg-black/40 p-3 sm:p-5 rounded-lg border border-purple-400/20">
            <label className="block text-purple-300/80 text-sm mb-3">🎰 Número de Máquina</label>
            <input
              type="number"
              min="1"
              inputMode="numeric"
              value={machine}
              onChange={(e) => setMachine(e.target.value)}
              placeholder="Ejemplo: 12"
              autoFocus
              className="w-full px-4 py-3 bg-black/60 border border-purple-400/30 rounded-lg text-white text-lg placeholder:text-gray-600 focus:outline-none focus:border-purple-400/60 transition-all"
            />
          </div>

          {/* Valor del premio */}
          <div className="bg-black/40 p-3 sm:p-5 rounded-lg border border-purple-400/20">
            <label className="block text-purple-300/80 text-sm mb-3">💰 Valor del Premio en Pesos</label>
            <input
              type="number"
              min="0"
              step="1000"
              inputMode="numeric"
              value={amount}
              onChange={(e) => {
                const value = e.target.value;
                if (value === '' || parseInt(value) >= 0) {
                  setAmount(value);
                }
              }}
              placeholder="Ejemplo: 50000"
              className="w-full px-4 py-3 bg-black/60 border border-purple-400/30 rounded-lg text-white text-lg font-mono placeholder:text-gray-600 focus:outline-none focus:border-purple-400/60 transition-all"
            />
            {amount && parseInt(amount) > 0 && (
              <p className="text-purple-400/60 text-sm mt-2">
                {editingAward ? 'Nuevo valor:' : 'Vas a registrar:'} {formatCOP(parseInt(amount))}
              </p>
            )}
          </div>

          {/* Resumen */}
          {machine && amount && parseInt(amount) > 0 && (
            <div className="bg-gradient-to-r from-purple-600/10 to-purple-700/10 p-5 rounded-lg border border-purple-400/30">
              <h3 className="text-purple-200 mb-3 flex items-center gap-2">
                <CheckCircle className="w-5 h-5" />
                Resumen
              </h3>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-purple-300/60">Máquina:</span>
                  <span className="text-white font-medium">#{machine}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-purple-300/60">Premio pagado:</span>
                  <span className="text-purple-400 font-mono text-lg">{formatCOP(parseInt(amount))}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-purple-300/60">Hora:</span>
                  <span className="text-white font-medium">{useManualTime ? manualTime : currentTime}</span>
                </div>
              </div>
            </div>
          )}
          {error && (
            <p role="alert" className="rounded-lg bg-red-900/40 p-3 text-sm text-red-200">
              {error}
            </p>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 sm:p-6 border-t border-purple-400/20 flex flex-col-reverse gap-3 sm:flex-row">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-3 bg-black/60 hover:bg-black/80 border border-purple-400/20 hover:border-purple-400/40 text-purple-200 rounded-lg transition-all"
          >
            Cancelar
          </button>
          <button
            onClick={handleSubmit}
            disabled={!canSubmit || isSubmitting}
            className="flex-1 px-4 py-3 bg-gradient-to-r from-purple-600/80 to-purple-700/80 hover:from-purple-600 hover:to-purple-700 disabled:from-gray-600/40 disabled:to-gray-700/40 disabled:cursor-not-allowed text-white rounded-lg shadow-lg transition-all flex items-center justify-center gap-2"
          >
            <CheckCircle className="w-5 h-5" />
            {isSubmitting
              ? "Guardando..."
              : editingAward
                ? "Guardar Cambios"
                : "Registrar Premio"}
          </button>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-purple-400/40 to-transparent" />
      </div>
    </div>
  );
}
