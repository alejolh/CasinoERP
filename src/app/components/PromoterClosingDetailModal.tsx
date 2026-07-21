import { X, FileCheck, DollarSign, Gift, FileText, CheckCircle, AlertCircle } from 'lucide-react';
import { useState, useRef } from 'react';
import { formatCOP } from '../utils/currency';

interface Base {
  id: number;
  amount: number;
  time: string;
  accepted: boolean;
}

interface Award {
  id: number;
  time: string;
  machine: number;
  amount: number;
}

interface Vale {
  type: 'FALTANTE' | 'SOBRANTE';
  value: number;
  observations: string;
  promoterSignature: string;
  date: string;
  time: string;
}

interface Closing {
  deliveredAmount: number;
  expectedAmount: number;
  difference: number;
  closedAt: string;
  vale?: Vale;
}

interface PromoterClosing {
  id: number;
  name: string;
  bases: Base[];
  awards: Award[];
  closing: Closing;
}

interface PromoterClosingDetailModalProps {
  promoter: PromoterClosing;
  onClose: () => void;
}

export default function PromoterClosingDetailModal({ promoter, onClose }: PromoterClosingDetailModalProps) {
  const [cashierSignatureSaved, setCashierSignatureSaved] = useState(false);
  const [isDrawing, setIsDrawing] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const totalBases = promoter.bases.reduce((sum, base) => sum + base.amount, 0);
  const totalAwards = promoter.awards.reduce((sum, award) => sum + award.amount, 0);
  const hasDifference = Math.abs(promoter.closing.difference) >= 1;

  // Canvas signature functions for cashier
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
        ctx.strokeStyle = '#34d399';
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
    setCashierSignatureSaved(false);
  };

  const saveSignature = () => {
    setCashierSignatureSaved(true);
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-6 overflow-y-auto">
      <div className="relative w-full max-w-6xl my-8 bg-gradient-to-br from-black/90 via-purple-950/40 to-black/90 border border-purple-400/30 rounded-2xl shadow-2xl">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-purple-400/40 to-transparent" />

        {/* Header */}
        <div className="p-6 border-b border-purple-400/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-purple-600/20 rounded-xl flex items-center justify-center border border-purple-400/30">
                <FileCheck className="w-6 h-6 text-purple-400" />
              </div>
              <div>
                <h2 className="text-2xl text-purple-100 tracking-wide">Detalle de Cierre de Turno</h2>
                <p className="text-purple-300/50 text-sm">{promoter.name} • Cerrado a las {promoter.closing.closedAt}</p>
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
        <div className="p-6 space-y-6 max-h-[calc(100vh-200px)] overflow-y-auto">

          {/* Grid layout for tables */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

            {/* SECCIÓN 1: Tabla de Bases Recibidas */}
            <div className="bg-black/40 p-5 rounded-lg border border-emerald-400/20">
              <div className="flex items-center gap-2 mb-4">
                <DollarSign className="w-5 h-5 text-emerald-400" />
                <h3 className="text-lg text-emerald-200 tracking-wide">Bases Recibidas</h3>
              </div>

              <div className="bg-black/60 rounded-lg border border-emerald-400/20 overflow-hidden max-h-64 overflow-y-auto">
                <table className="w-full">
                  <thead className="sticky top-0 bg-emerald-600/10 backdrop-blur-sm">
                    <tr className="border-b border-emerald-400/20">
                      <th className="px-3 py-2 text-left text-emerald-300/60 text-xs uppercase">Hora</th>
                      <th className="px-3 py-2 text-right text-emerald-300/60 text-xs uppercase">Monto</th>
                    </tr>
                  </thead>
                  <tbody>
                    {promoter.bases.map((base) => (
                      <tr key={base.id} className="border-b border-emerald-400/10">
                        <td className="px-3 py-2 text-emerald-200 text-sm">{base.time}</td>
                        <td className="px-3 py-2 text-right text-emerald-400 font-mono">{formatCOP(base.amount)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-3 p-3 bg-gradient-to-r from-emerald-600/20 to-emerald-700/20 rounded border border-emerald-400/30">
                <div className="flex items-center justify-between">
                  <span className="text-emerald-300/80 text-sm">Total Bases:</span>
                  <span className="text-xl text-emerald-400 font-mono font-bold">{formatCOP(totalBases)}</span>
                </div>
              </div>
            </div>

            {/* SECCIÓN 2: Tabla de Premios Pagados */}
            <div className="bg-black/40 p-5 rounded-lg border border-purple-400/20">
              <div className="flex items-center gap-2 mb-4">
                <Gift className="w-5 h-5 text-purple-400" />
                <h3 className="text-lg text-purple-200 tracking-wide">Premios Pagados</h3>
              </div>

              <div className="bg-black/60 rounded-lg border border-purple-400/20 overflow-hidden max-h-64 overflow-y-auto">
                <table className="w-full">
                  <thead className="sticky top-0 bg-purple-600/10 backdrop-blur-sm">
                    <tr className="border-b border-purple-400/20">
                      <th className="px-3 py-2 text-left text-purple-300/60 text-xs uppercase">Hora</th>
                      <th className="px-3 py-2 text-left text-purple-300/60 text-xs uppercase">Máq.</th>
                      <th className="px-3 py-2 text-right text-purple-300/60 text-xs uppercase">Monto</th>
                    </tr>
                  </thead>
                  <tbody>
                    {promoter.awards.map((award) => (
                      <tr key={award.id} className="border-b border-purple-400/10">
                        <td className="px-3 py-2 text-purple-200 text-sm">{award.time}</td>
                        <td className="px-3 py-2 text-purple-200 text-sm">#{award.machine}</td>
                        <td className="px-3 py-2 text-right text-purple-400 font-mono">{formatCOP(award.amount)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-3 p-3 bg-gradient-to-r from-purple-600/20 to-purple-700/20 rounded border border-purple-400/30">
                <div className="flex items-center justify-between">
                  <span className="text-purple-300/80 text-sm">Total Premios:</span>
                  <span className="text-xl text-purple-400 font-mono font-bold">{formatCOP(totalAwards)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* SECCIÓN 3: Resumen Matemático del Turno */}
          <div className="bg-black/40 p-6 rounded-lg border border-blue-400/20">
            <h3 className="text-xl text-blue-200 tracking-wide mb-5">📊 Resumen Matemático del Turno</h3>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-emerald-600/10 p-4 rounded-lg border border-emerald-400/20">
                <p className="text-emerald-300/60 text-xs mb-1">Total Recibido</p>
                <p className="text-xl text-emerald-400 font-mono">{formatCOP(totalBases)}</p>
              </div>

              <div className="bg-purple-600/10 p-4 rounded-lg border border-purple-400/20">
                <p className="text-purple-300/60 text-xs mb-1">Total Pagado</p>
                <p className="text-xl text-purple-400 font-mono">{formatCOP(totalAwards)}</p>
              </div>

              <div className="bg-blue-600/10 p-4 rounded-lg border border-blue-400/20">
                <p className="text-blue-300/60 text-xs mb-1">Debía Entregar</p>
                <p className="text-xl text-blue-400 font-mono">{formatCOP(promoter.closing.expectedAmount)}</p>
              </div>

              <div className="bg-fuchsia-600/10 p-4 rounded-lg border border-fuchsia-400/20">
                <p className="text-fuchsia-300/60 text-xs mb-1">Entregó Realmente</p>
                <p className="text-xl text-fuchsia-400 font-mono">{formatCOP(promoter.closing.deliveredAmount)}</p>
              </div>
            </div>

            {/* Difference indicator */}
            <div className={`mt-5 p-5 rounded-lg border-2 ${
              !hasDifference
                ? 'bg-emerald-600/10 border-emerald-400/30'
                : promoter.closing.difference < 0
                ? 'bg-yellow-600/10 border-yellow-400/30'
                : 'bg-red-600/10 border-red-400/30'
            }`}>
              <div className="flex items-center gap-3">
                {!hasDifference ? (
                  <CheckCircle className="w-8 h-8 text-emerald-400" />
                ) : (
                  <AlertCircle className="w-8 h-8 text-yellow-400" />
                )}
                <div className="flex-1">
                  <p className={`text-lg font-medium ${
                    !hasDifference
                      ? 'text-emerald-300'
                      : promoter.closing.difference < 0
                      ? 'text-yellow-300'
                      : 'text-red-300'
                  }`}>
                    {!hasDifference
                      ? '✓ Cuadre perfecto - Sin diferencia'
                      : promoter.closing.difference < 0
                      ? '⚠️ Sobrante detectado'
                      : '⚠️ Faltante detectado'}
                  </p>
                  <p className="text-sm text-gray-400">
                    Diferencia: {formatCOP(Math.abs(promoter.closing.difference))}
                  </p>
                </div>
                {hasDifference && (
                  <div className="text-right">
                    <p className={`text-3xl font-mono ${
                      promoter.closing.difference < 0 ? 'text-yellow-400' : 'text-red-400'
                    }`}>
                      {promoter.closing.difference < 0 ? '+' : '-'}{formatCOP(Math.abs(promoter.closing.difference))}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* SECCIÓN 4: VALE (Condicional - solo si hay diferencia) */}
          {hasDifference && promoter.closing.vale && (
            <div className={`bg-black/40 p-6 rounded-lg border-2 ${
              promoter.closing.vale.type === 'FALTANTE'
                ? 'border-red-400/40'
                : 'border-yellow-400/40'
            }`}>
              <div className="flex items-center gap-3 mb-5">
                <FileText className={`w-6 h-6 ${
                  promoter.closing.vale.type === 'FALTANTE' ? 'text-red-400' : 'text-yellow-400'
                }`} />
                <h3 className={`text-2xl font-medium ${
                  promoter.closing.vale.type === 'FALTANTE' ? 'text-red-200' : 'text-yellow-200'
                }`}>
                  🧾 VALE REGISTRADO POR EL PROMOTOR
                </h3>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-5">
                <div className={`p-4 rounded-lg border ${
                  promoter.closing.vale.type === 'FALTANTE'
                    ? 'bg-red-600/10 border-red-400/30'
                    : 'bg-yellow-600/10 border-yellow-400/30'
                }`}>
                  <p className="text-xs text-gray-400 mb-1">Tipo de Vale:</p>
                  <p className={`text-2xl font-bold ${
                    promoter.closing.vale.type === 'FALTANTE' ? 'text-red-400' : 'text-yellow-400'
                  }`}>
                    {promoter.closing.vale.type}
                  </p>
                </div>

                <div className={`p-4 rounded-lg border ${
                  promoter.closing.vale.type === 'FALTANTE'
                    ? 'bg-red-600/10 border-red-400/30'
                    : 'bg-yellow-600/10 border-yellow-400/30'
                }`}>
                  <p className="text-xs text-gray-400 mb-1">Valor del Vale:</p>
                  <p className={`text-2xl font-bold font-mono ${
                    promoter.closing.vale.type === 'FALTANTE' ? 'text-red-400' : 'text-yellow-400'
                  }`}>
                    {formatCOP(promoter.closing.vale.value)}
                  </p>
                </div>
              </div>

              {/* Observations from promoter */}
              <div className="mb-5">
                <p className="text-sm text-gray-400 mb-2">📝 Observaciones del Promotor:</p>
                <div className="bg-black/60 p-4 rounded-lg border border-gray-600/30">
                  <p className="text-white">{promoter.closing.vale.observations}</p>
                </div>
              </div>

              {/* Promoter's signature */}
              <div className="mb-5">
                <p className="text-sm text-gray-400 mb-2">✍️ Firma Digital del Promotor:</p>
                <div className={`bg-black/60 p-4 rounded-lg border-2 ${
                  promoter.closing.vale.type === 'FALTANTE'
                    ? 'border-red-400/40'
                    : 'border-yellow-400/40'
                }`}>
                  <div className="h-32 flex items-center justify-center text-gray-500">
                    <p className="text-sm">[Firma digital del promotor capturada]</p>
                  </div>
                </div>
              </div>

              {/* Cashier's signature for confirmation */}
              <div className="mt-6 p-5 bg-emerald-950/20 rounded-lg border border-emerald-400/30">
                <h4 className="text-emerald-200 text-lg mb-3">✍️ Firma de Cajera - Confirmación de Recepción</h4>
                <p className="text-emerald-400/60 text-sm mb-4">
                  Como cajera, firma aquí para confirmar que recibiste el dinero y el vale del promotor
                </p>

                <canvas
                  ref={canvasRef}
                  width={800}
                  height={150}
                  className="w-full bg-black/60 border-2 border-emerald-400/30 rounded-lg cursor-crosshair"
                  onMouseDown={startDrawing}
                  onMouseMove={draw}
                  onMouseUp={stopDrawing}
                  onMouseLeave={stopDrawing}
                />

                <div className="flex gap-3 mt-3">
                  {!cashierSignatureSaved ? (
                    <>
                      <button
                        onClick={clearSignature}
                        className="px-4 py-2 bg-red-600/20 hover:bg-red-600/40 border border-red-400/30 rounded text-red-300 text-sm transition-all"
                      >
                        Borrar Firma
                      </button>
                      <button
                        onClick={saveSignature}
                        className="flex-1 px-4 py-3 bg-gradient-to-r from-emerald-600/80 to-emerald-700/80 hover:from-emerald-600 hover:to-emerald-700 text-white rounded-lg transition-all flex items-center justify-center gap-2"
                      >
                        <CheckCircle className="w-5 h-5" />
                        Confirmar Firma de Recepción
                      </button>
                    </>
                  ) : (
                    <div className="flex-1 p-3 bg-emerald-600/20 border border-emerald-400/30 rounded-lg flex items-center justify-center gap-2 text-emerald-300">
                      <CheckCircle className="w-5 h-5" />
                      ✓ Recepción confirmada por la cajera
                    </div>
                  )}
                </div>
              </div>

              {/* Date and time */}
              <div className="mt-4 text-sm text-gray-400">
                Vale registrado el {promoter.closing.vale.date} a las {promoter.closing.vale.time}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-purple-400/20">
          <button
            onClick={onClose}
            className="w-full px-4 py-3 bg-black/60 hover:bg-black/80 border border-purple-400/20 hover:border-purple-400/40 text-purple-200 rounded-lg transition-all"
          >
            Cerrar
          </button>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-purple-400/40 to-transparent" />
      </div>
    </div>
  );
}
