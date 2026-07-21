import { X, UserCheck, DollarSign, CheckCircle } from 'lucide-react';
import { useState, useRef } from 'react';
import { formatCOP } from '../utils/currency';

interface DeliverBaseModalProps {
  promoters: Array<{ id: number; name: string }>;
  onClose: () => void;
  onDeliver: (promoterId: number, amount: number, signature: string) => void;
}

export default function DeliverBaseModal({ promoters, onClose, onDeliver }: DeliverBaseModalProps) {
  const [selectedPromoterId, setSelectedPromoterId] = useState<number | null>(null);
  const [amount, setAmount] = useState('');
  const [isDrawing, setIsDrawing] = useState(false);
  const [signatureSaved, setSignatureSaved] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsDrawing(true);
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const rect = canvas.getBoundingClientRect();
        ctx.beginPath();
        ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
      }
    }
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const rect = canvas.getBoundingClientRect();
        ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
        ctx.strokeStyle = '#a855f7';
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.stroke();
      }
    }
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearSignature = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    setSignatureSaved(false);
  };

  const saveSignature = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const dataUrl = canvas.toDataURL();
      setSignatureSaved(true);
      return dataUrl;
    }
    return '';
  };

  const handleDeliver = () => {
    if (selectedPromoterId && amount && signatureSaved) {
      const signature = saveSignature();
      onDeliver(selectedPromoterId, parseFloat(amount), signature);
      onClose();
    }
  };

  const selectedPromoter = promoters.find(p => p.id === selectedPromoterId);
  const canSubmit = selectedPromoterId && amount && parseFloat(amount) > 0 && signatureSaved;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-6 overflow-y-auto">
      <div className="relative w-full max-w-2xl my-8 bg-gradient-to-br from-black/90 via-emerald-950/40 to-black/90 border border-emerald-400/30 rounded-2xl shadow-2xl">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-emerald-400/40 to-transparent" />

        {/* Header */}
        <div className="p-6 border-b border-emerald-400/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-emerald-600/20 rounded-xl flex items-center justify-center border border-emerald-400/30">
                <UserCheck className="w-6 h-6 text-emerald-400" />
              </div>
              <div>
                <h2 className="text-2xl text-emerald-100 tracking-wide">Entregar Dinero (Base) a un Promotor</h2>
                <p className="text-emerald-300/50 text-sm">El promotor debe firmar para confirmar que recibió el dinero</p>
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
        <div className="p-6 space-y-6">
          {/* Step 1: Select Promoter */}
          <div className="bg-black/40 p-5 rounded-lg border border-emerald-400/20">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-emerald-600/30 rounded-full flex items-center justify-center border border-emerald-400/40">
                <span className="text-emerald-300 text-sm font-bold">1</span>
              </div>
              <h3 className="text-emerald-200 tracking-wide">¿A quién le vas a entregar el dinero?</h3>
            </div>
            <p className="text-emerald-400/60 text-sm mb-3">Haz clic en el nombre del promotor</p>

            <div className="grid grid-cols-2 gap-3">
              {promoters.map(promoter => (
                <button
                  key={promoter.id}
                  onClick={() => setSelectedPromoterId(promoter.id)}
                  className={`p-4 rounded-lg border transition-all ${
                    selectedPromoterId === promoter.id
                      ? 'bg-emerald-600/30 border-emerald-400/50 shadow-lg shadow-emerald-500/20'
                      : 'bg-black/40 border-emerald-400/20 hover:border-emerald-400/40'
                  }`}
                >
                  <p className="text-white font-medium">{promoter.name}</p>
                  {selectedPromoterId === promoter.id && (
                    <p className="text-emerald-400 text-xs mt-1 flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" />
                      Seleccionado
                    </p>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Step 2: Enter Amount */}
          <div className="bg-black/40 p-5 rounded-lg border border-emerald-400/20">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-emerald-600/30 rounded-full flex items-center justify-center border border-emerald-400/40">
                <span className="text-emerald-300 text-sm font-bold">2</span>
              </div>
              <h3 className="text-emerald-200 tracking-wide">¿Cuánto dinero le vas a entregar?</h3>
            </div>
            <p className="text-emerald-400/60 text-sm mb-3">Escribe la cantidad en pesos colombianos</p>

            <div className="relative">
              <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-6 h-6 text-emerald-400" />
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="w-full pl-14 pr-4 py-4 bg-black/60 border border-emerald-400/30 rounded-xl text-white text-2xl font-mono placeholder:text-gray-600 focus:outline-none focus:border-emerald-400/60 transition-all"
              />
            </div>

            {amount && parseFloat(amount) > 0 && (
              <p className="text-emerald-400/60 text-sm mt-2 ml-1">
                Monto: {formatCOP(parseFloat(amount))}
              </p>
            )}
          </div>

          {/* Step 3: Digital Signature */}
          <div className="bg-black/40 p-5 rounded-lg border border-emerald-400/20">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-emerald-600/30 rounded-full flex items-center justify-center border border-emerald-400/40">
                  <span className="text-emerald-300 text-sm font-bold">3</span>
                </div>
                <h3 className="text-emerald-200 tracking-wide">Firma del Promotor</h3>
              </div>
              <button
                onClick={clearSignature}
                className="px-3 py-1 bg-red-600/20 hover:bg-red-600/40 border border-red-400/30 rounded text-red-300 text-sm transition-all"
              >
                Borrar Firma
              </button>
            </div>
            <p className="text-emerald-400/60 text-sm mb-3">
              ✍️ El promotor debe firmar aquí con el dedo o el mouse
            </p>

            <div className="relative">
              <canvas
                ref={canvasRef}
                width={600}
                height={200}
                className="w-full bg-black/60 border-2 border-emerald-400/30 rounded-lg cursor-crosshair"
                onMouseDown={startDrawing}
                onMouseMove={draw}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
              />
              <p className="text-emerald-400/40 text-xs mt-2 text-center">
                {selectedPromoter ? `${selectedPromoter.name} debe firmar en el recuadro de arriba` : 'Primero selecciona a quién le vas a entregar'}
              </p>
            </div>

            {!signatureSaved ? (
              <button
                onClick={() => {
                  saveSignature();
                  setSignatureSaved(true);
                }}
                disabled={!selectedPromoterId}
                className="w-full mt-4 px-4 py-3 bg-emerald-600/80 hover:bg-emerald-600 disabled:bg-gray-600/40 disabled:cursor-not-allowed text-white rounded-lg transition-all flex items-center justify-center gap-2"
              >
                <CheckCircle className="w-5 h-5" />
                Confirmar Firma
              </button>
            ) : (
              <div className="mt-4 p-3 bg-emerald-600/20 border border-emerald-400/30 rounded-lg flex items-center justify-center gap-2 text-emerald-300">
                <CheckCircle className="w-5 h-5" />
                Firma confirmada
              </div>
            )}
          </div>

          {/* Summary */}
          {selectedPromoterId && amount && (
            <div className="bg-gradient-to-r from-emerald-600/10 to-emerald-700/10 p-5 rounded-lg border border-emerald-400/30">
              <h3 className="text-emerald-200 mb-3">Resumen de Entrega</h3>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-emerald-300/60">Promotor:</span>
                  <span className="text-white font-medium">{selectedPromoter?.name}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-emerald-300/60">Monto de Base:</span>
                  <span className="text-emerald-400 font-mono text-lg">
                    {formatCOP(parseFloat(amount))}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-emerald-300/60">Firma Digital:</span>
                  <span className={signatureSaved ? 'text-emerald-400' : 'text-yellow-400'}>
                    {signatureSaved ? '✓ Confirmada' : '⚠ Pendiente'}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-emerald-400/20 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-3 bg-black/60 hover:bg-black/80 border border-emerald-400/20 hover:border-emerald-400/40 text-emerald-200 rounded-lg transition-all"
          >
            Cancelar
          </button>
          <button
            onClick={handleDeliver}
            disabled={!canSubmit}
            className="flex-1 px-4 py-3 bg-gradient-to-r from-emerald-600/80 to-emerald-700/80 hover:from-emerald-600 hover:to-emerald-700 disabled:from-gray-600/40 disabled:to-gray-700/40 disabled:cursor-not-allowed text-white rounded-lg shadow-lg transition-all flex items-center justify-center gap-2"
          >
            <CheckCircle className="w-5 h-5" />
            Entregar Base y Registrar
          </button>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-emerald-400/40 to-transparent" />
      </div>
    </div>
  );
}
