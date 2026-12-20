import { X, TrendingUp, CheckCircle, Clock } from 'lucide-react';
import { useState, useEffect } from 'react';
import { formatCOP } from '../utils/currency';

interface Base {
  id: number;
  amount: number;
  time: string;
  signature: string;
}

interface AddBaseModalProps {
  onClose: () => void;
  onAdd: (amount: number, time: string) => Promise<boolean>;
  editingBase?: Base | null;
}

export default function AddBaseModal({ onClose, onAdd, editingBase }: AddBaseModalProps) {
  const [amount, setAmount] = useState('');
  const [useManualTime, setUseManualTime] = useState(false);
  const [manualTime, setManualTime] = useState('');
  const [currentTime, setCurrentTime] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Si estamos editando, llenar los campos
    if (editingBase) {
      setAmount(editingBase.amount.toString());
      setManualTime(editingBase.time);
      setUseManualTime(true);
    }
  }, [editingBase]);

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
    if (amount && parseInt(amount) > 0) {
      const finalTime = useManualTime ? manualTime : currentTime;
      setIsSubmitting(true);
      setError(null);
      try {
        const saved = await onAdd(parseInt(amount), finalTime);
        if (saved) onClose();
        else setError("No se guardó la base. Revisa la conexión e inténtalo otra vez.");
      } catch (err) {
        setError(err instanceof Error ? err.message : "No se pudo guardar la base");
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const canSubmit = amount && parseInt(amount) > 0 && (useManualTime ? manualTime : true);

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-2 sm:p-6 overflow-y-auto">
      <div className="relative w-full max-w-lg max-h-[calc(100dvh-16px)] overflow-y-auto bg-gradient-to-br from-black/90 via-emerald-950/40 to-black/90 border border-emerald-400/30 rounded-2xl shadow-2xl">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-emerald-400/40 to-transparent" />

        {/* Header */}
        <div className="p-4 sm:p-6 border-b border-emerald-400/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-emerald-600/20 rounded-xl flex items-center justify-center border border-emerald-400/30">
                <TrendingUp className="w-6 h-6 text-emerald-400" />
              </div>
              <div>
                <h2 className="text-lg sm:text-2xl text-emerald-100 tracking-wide">
                  {editingBase ? 'Editar Base Recibida' : 'Añadir Base Recibida'}
                </h2>
                <p className="text-emerald-300/50 text-sm">
                  {editingBase ? 'Modifica los datos de la base' : 'Registra el dinero que recibiste'}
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
              💡 <strong>Instrucciones:</strong> Escribe cuánto dinero te entregó la cajera y la hora en que lo recibiste.
            </p>
          </div>

          {/* Hora */}
          <div className="bg-black/40 p-3 sm:p-5 rounded-lg border border-emerald-400/20">
            <label className="block text-emerald-300/80 text-sm mb-3">🕐 Hora en que recibiste el dinero</label>

            <div className="flex items-center gap-3 mb-3">
              <button
                onClick={() => setUseManualTime(false)}
                className={`flex-1 px-4 py-2 rounded-lg transition-all ${
                  !useManualTime
                    ? 'bg-emerald-600/40 border-2 border-emerald-400/50 text-emerald-200'
                    : 'bg-black/40 border border-emerald-400/20 text-emerald-400/60'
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
                    ? 'bg-emerald-600/40 border-2 border-emerald-400/50 text-emerald-200'
                    : 'bg-black/40 border border-emerald-400/20 text-emerald-400/60'
                }`}
              >
                <span className="text-sm">Hora Manual</span>
              </button>
            </div>

            {!useManualTime ? (
              <div className="flex items-center justify-center gap-3 p-4 bg-emerald-600/20 rounded-lg border border-emerald-400/30">
                <Clock className="w-5 h-5 text-emerald-400" />
                <span className="text-2xl text-emerald-300 font-mono">{currentTime}</span>
              </div>
            ) : (
              <input
                type="time"
                value={manualTime}
                onChange={(e) => setManualTime(e.target.value)}
                className="w-full px-4 py-3 bg-black/60 border border-emerald-400/30 rounded-lg text-white text-lg font-mono focus:outline-none focus:border-emerald-400/60 transition-all"
              />
            )}
          </div>

          {/* Valor de la base */}
          <div className="bg-black/40 p-3 sm:p-5 rounded-lg border border-emerald-400/20">
            <label className="block text-emerald-300/80 text-sm mb-3">💰 Dinero Recibido en Pesos</label>
            <input
              type="number"
              min="0"
              step="10000"
              inputMode="numeric"
              value={amount}
              onChange={(e) => {
                const value = e.target.value;
                if (value === '' || parseInt(value) >= 0) {
                  setAmount(value);
                }
              }}
              placeholder="Ejemplo: 200000"
              className="w-full px-4 py-3 bg-black/60 border border-emerald-400/30 rounded-lg text-white text-lg font-mono placeholder:text-gray-600 focus:outline-none focus:border-emerald-400/60 transition-all"
              autoFocus
            />
            {amount && parseInt(amount) > 0 && (
              <p className="text-emerald-400/60 text-sm mt-2">
                {editingBase ? 'Nuevo valor:' : 'Vas a registrar:'} {formatCOP(parseInt(amount))}
              </p>
            )}
          </div>

          {/* Resumen */}
          {amount && parseInt(amount) > 0 && (
            <div className="bg-gradient-to-r from-emerald-600/10 to-emerald-700/10 p-5 rounded-lg border border-emerald-400/30">
              <h3 className="text-emerald-200 mb-3 flex items-center gap-2">
                <CheckCircle className="w-5 h-5" />
                Resumen
              </h3>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-emerald-300/60">Hora:</span>
                  <span className="text-white font-medium">{useManualTime ? manualTime : currentTime}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-emerald-300/60">Dinero recibido:</span>
                  <span className="text-emerald-400 font-mono text-lg">{formatCOP(parseInt(amount))}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-emerald-300/60">Estado:</span>
                  <span className="text-emerald-300">✓ Firmada</span>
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
        <div className="p-4 sm:p-6 border-t border-emerald-400/20 flex flex-col-reverse gap-3 sm:flex-row">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-3 bg-black/60 hover:bg-black/80 border border-emerald-400/20 hover:border-emerald-400/40 text-emerald-200 rounded-lg transition-all"
          >
            Cancelar
          </button>
          <button
            onClick={handleSubmit}
            disabled={!canSubmit || isSubmitting}
            className="flex-1 px-4 py-3 bg-gradient-to-r from-emerald-600/80 to-emerald-700/80 hover:from-emerald-600 hover:to-emerald-700 disabled:from-gray-600/40 disabled:to-gray-700/40 disabled:cursor-not-allowed text-white rounded-lg shadow-lg transition-all flex items-center justify-center gap-2"
          >
            <CheckCircle className="w-5 h-5" />
            {isSubmitting
              ? "Guardando..."
              : editingBase
                ? "Guardar Cambios"
                : "Añadir Base"}
          </button>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-emerald-400/40 to-transparent" />
      </div>
    </div>
  );
}
