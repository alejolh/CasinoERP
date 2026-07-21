import { X, FileCheck, CheckCircle, AlertCircle, FileText } from 'lucide-react';
import { useState, useRef } from 'react';
import { formatCOP } from '../utils/currency';

interface CloseShiftModalProps {
  totalBases: number;
  totalAwards: number;
  shouldReturn: number;
  onClose: () => void;
  onConfirmClosing?: (deliveredAmount: number, difference: number, vale?: any) => void;
}

export default function CloseShiftModal({ totalBases, totalAwards, shouldReturn, onClose, onConfirmClosing }: CloseShiftModalProps) {
  const [deliveringAmount, setDeliveringAmount] = useState('');
  const [isDrawing, setIsDrawing] = useState(false);
  const [signatureSaved, setSignatureSaved] = useState(false);
  const [valeObservations, setValeObservations] = useState('');
  const [valeSignatureSaved, setValeSignatureSaved] = useState(false);
  const [isDrawingVale, setIsDrawingVale] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const valeCanvasRef = useRef<HTMLCanvasElement>(null);

  const delivered = parseFloat(deliveringAmount) || 0;
  // En nuestro backend/modelo difference = esperado - entregado. Si esperado > entregado es FALTANTE (positivo)
  const difference = shouldReturn - delivered;
  const isBalanced = Math.abs(difference) < 1;
  const hasDifference = deliveringAmount && parseFloat(deliveringAmount) > 0 && !isBalanced;

  // Funciones para firma del cierre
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
        ctx.strokeStyle = '#c084fc';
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
    setSignatureSaved(true);
  };

  // Funciones para firma del vale
  const startDrawingVale = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsDrawingVale(true);
    const canvas = valeCanvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const rect = canvas.getBoundingClientRect();
        ctx.beginPath();
        ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
      }
    }
  };

  const drawVale = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawingVale) return;
    const canvas = valeCanvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const rect = canvas.getBoundingClientRect();
        ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
        ctx.strokeStyle = difference > 0 ? '#facc15' : '#ef4444';
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.stroke();
      }
    }
  };

  const stopDrawingVale = () => {
    setIsDrawingVale(false);
  };

  const clearValeSignature = () => {
    const canvas = valeCanvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    setValeSignatureSaved(false);
  };

  const saveValeSignature = () => {
    setValeSignatureSaved(true);
  };

  const handleCloseShift = () => {
    // Validar según si hay diferencia o no
    if (hasDifference) {
      // Si hay diferencia, debe tener vale completo (observaciones + firma del vale) + firma del cierre
      if (valeObservations.trim() && valeSignatureSaved && signatureSaved) {
        const type = difference > 0 ? 'FALTANTE' : 'SOBRANTE';
        const absoluteDiff = Math.abs(difference);
        alert(`✓ Turno cerrado exitosamente.\nVale por ${type} registrado: ${formatCOP(absoluteDiff)}`);
        
        if (onConfirmClosing) {
          onConfirmClosing(delivered, difference, {
            type,
            value: absoluteDiff,
            observations: valeObservations,
            signature: 'firma-vale-digital',
            closingSignature: 'firma-cierre-digital',
            date: new Date().toISOString().split('T')[0],
            time: new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' })
          });
        }
        onClose();
      }
    } else {
      // Si no hay diferencia, solo necesita firma del cierre
      if (signatureSaved) {
        alert('✓ Turno cerrado exitosamente. El dinero ha sido entregado a la cajera.');
        if (onConfirmClosing) {
          onConfirmClosing(delivered, 0);
        }
        onClose();
      }
    }
  };

  // Condiciones para habilitar botón de cierre
  const canSubmit = deliveringAmount && parseFloat(deliveringAmount) > 0 && signatureSaved &&
    (isBalanced || (valeObservations.trim() && valeSignatureSaved));

  // Determinar qué paso mostrar para firma
  const showValeStep = hasDifference;
  const showFinalSignature = deliveringAmount && parseFloat(deliveringAmount) > 0 &&
    (isBalanced || (showValeStep && valeObservations.trim() && valeSignatureSaved));

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-6 overflow-y-auto">
      <div className="relative w-full max-w-3xl my-8 bg-gradient-to-br from-black/90 via-fuchsia-950/40 to-black/90 border border-fuchsia-400/30 rounded-2xl shadow-2xl">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-fuchsia-400/40 to-transparent" />

        {/* Header */}
        <div className="p-6 border-b border-fuchsia-400/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-fuchsia-600/20 rounded-xl flex items-center justify-center border border-fuchsia-400/30">
                <FileCheck className="w-6 h-6 text-fuchsia-400" />
              </div>
              <div>
                <h2 className="text-2xl text-fuchsia-100 tracking-wide">Cerrar Turno</h2>
                <p className="text-fuchsia-300/50 text-sm">Entrega el dinero a la cajera y firma</p>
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
          {/* Paso 1: Resumen del turno */}
          <div className="bg-black/40 p-5 rounded-lg border border-fuchsia-400/20">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-fuchsia-600/30 rounded-full flex items-center justify-center border border-fuchsia-400/40">
                <span className="text-fuchsia-300 text-sm font-bold">1</span>
              </div>
              <h3 className="text-fuchsia-200 tracking-wide">📊 Resumen de tu Turno</h3>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-emerald-600/10 rounded border border-emerald-400/20">
                <span className="text-emerald-300/80">💰 Total recibido de la cajera</span>
                <span className="text-emerald-400 font-mono text-lg">{formatCOP(totalBases)}</span>
              </div>

              <div className="flex items-center justify-between p-3 bg-purple-600/10 rounded border border-purple-400/20">
                <span className="text-purple-300/80">🎁 Total pagado en premios</span>
                <span className="text-purple-400 font-mono text-lg">{formatCOP(totalAwards)}</span>
              </div>

              <div className="h-px bg-fuchsia-400/20" />

              <div className="flex items-center justify-between p-4 bg-gradient-to-r from-fuchsia-600/20 to-fuchsia-700/20 rounded-lg border border-fuchsia-400/30">
                <span className="text-fuchsia-300 font-medium">↩️ Debes devolver a la cajera</span>
                <span className="text-3xl text-fuchsia-400 font-mono font-bold">{formatCOP(shouldReturn)}</span>
              </div>
            </div>
          </div>

          {/* Paso 2: Cuánto estás entregando */}
          <div className="bg-black/40 p-5 rounded-lg border border-fuchsia-400/20">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-fuchsia-600/30 rounded-full flex items-center justify-center border border-fuchsia-400/40">
                <span className="text-fuchsia-300 text-sm font-bold">2</span>
              </div>
              <h3 className="text-fuchsia-200 tracking-wide">💵 ¿Cuánto dinero estás entregando?</h3>
            </div>
            <p className="text-fuchsia-400/60 text-sm mb-3">Cuenta el dinero de tu canguro y escribe el total aquí</p>

            <input
              type="number"
              value={deliveringAmount}
              onChange={(e) => setDeliveringAmount(e.target.value)}
              placeholder="Escribe cuánto dinero vas a entregar"
              className="w-full px-4 py-4 bg-black/60 border border-fuchsia-400/30 rounded-lg text-white text-2xl font-mono placeholder:text-gray-600 focus:outline-none focus:border-fuchsia-400/60 transition-all"
            />

            {deliveringAmount && parseFloat(deliveringAmount) > 0 && (
              <p className="text-fuchsia-400/60 text-sm mt-2">
                Estás entregando: {formatCOP(parseFloat(deliveringAmount))}
              </p>
            )}
          </div>

          {/* Indicador de diferencia */}
          {deliveringAmount && parseFloat(deliveringAmount) > 0 && (
            <div className={`p-5 rounded-lg border-2 ${
              isBalanced ? 'bg-emerald-600/10 border-emerald-400/30' :
              difference > 0 ? 'bg-yellow-600/10 border-yellow-400/30' :
              'bg-red-600/10 border-red-400/30'
            }`}>
              <div className="flex items-center gap-3">
                {isBalanced ? (
                  <CheckCircle className="w-8 h-8 text-emerald-400" />
                ) : (
                  <AlertCircle className="w-8 h-8 text-yellow-400" />
                )}
                <div className="flex-1">
                  <p className={`text-lg font-medium mb-1 ${
                    isBalanced ? 'text-emerald-300' :
                    difference > 0 ? 'text-yellow-300' :
                    'text-red-300'
                  }`}>
                    {isBalanced ? '✓ Perfecto, todo cuadra exacto' :
                     difference > 0 ? '⚠️ Te falta entregar dinero - Debes registrar un VALE' :
                     '⚠️ Estás entregando dinero de más - Debes registrar un VALE'}
                  </p>
                  <p className={`text-sm ${
                    isBalanced ? 'text-emerald-400/60' :
                    difference > 0 ? 'text-yellow-400/60' :
                    'text-red-400/60'
                  }`}>
                    {isBalanced
                      ? 'Puedes continuar y firmar para cerrar el turno'
                      : `Diferencia: ${formatCOP(Math.abs(difference))} ${difference > 0 ? 'faltante' : 'sobrante'} - Vale obligatorio`}
                  </p>
                </div>
                {!isBalanced && (
                  <div className="text-right">
                    <p className={`text-3xl font-mono ${difference > 0 ? 'text-yellow-400' : 'text-red-400'}`}>
                      {difference > 0 ? '-' : '+'}{formatCOP(Math.abs(difference))}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Paso 3: Registrar Vale (SOLO si hay diferencia) */}
          {showValeStep && (
            <div className={`bg-black/40 p-5 rounded-lg border-2 ${
              difference > 0 ? 'border-yellow-400/40' : 'border-red-400/40'
            }`}>
              <div className="flex items-center gap-2 mb-4">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center border ${
                  difference > 0
                    ? 'bg-yellow-600/30 border-yellow-400/40'
                    : 'bg-red-600/30 border-red-400/40'
                }`}>
                  <span className={`text-sm font-bold ${
                    difference > 0 ? 'text-yellow-300' : 'text-red-300'
                  }`}>3</span>
                </div>
                <h3 className={`text-xl tracking-wide flex items-center gap-2 ${
                  difference > 0 ? 'text-yellow-200' : 'text-red-200'
                }`}>
                  <FileText className="w-6 h-6" />
                  🧾 Registrar Vale por Diferencia
                </h3>
              </div>

              {/* Alerta importante */}
              <div className={`mb-5 p-4 rounded-lg border-2 ${
                difference > 0
                  ? 'bg-yellow-600/20 border-yellow-400/50'
                  : 'bg-red-600/20 border-red-400/50'
              }`}>
                <p className={`font-bold mb-2 ${
                  difference > 0 ? 'text-yellow-300' : 'text-red-300'
                }`}>
                  ⚠️ VALE OBLIGATORIO
                </p>
                <p className={`text-sm ${
                  difference > 0 ? 'text-yellow-400/80' : 'text-red-400/80'
                }`}>
                  Existe una diferencia en tu cuadre. Debes registrar un vale con observaciones y firma antes de cerrar el turno.
                </p>
              </div>

              {/* Tipo y valor del vale (automáticos) */}
              <div className="grid grid-cols-2 gap-4 mb-5">
                <div className={`p-4 rounded-lg border ${
                  difference > 0
                    ? 'bg-yellow-600/10 border-yellow-400/30'
                    : 'bg-red-600/10 border-red-400/30'
                }`}>
                  <p className="text-xs text-gray-400 mb-1">Tipo de Vale:</p>
                  <p className={`text-xl font-bold ${
                    difference > 0 ? 'text-yellow-400' : 'text-red-400'
                  }`}>
                    {difference > 0 ? 'FALTANTE' : 'SOBRANTE'}
                  </p>
                </div>

                <div className={`p-4 rounded-lg border ${
                  difference > 0
                    ? 'bg-yellow-600/10 border-yellow-400/30'
                    : 'bg-red-600/10 border-red-400/30'
                }`}>
                  <p className="text-xs text-gray-400 mb-1">Valor del Vale:</p>
                  <p className={`text-xl font-bold font-mono ${
                    difference > 0 ? 'text-yellow-400' : 'text-red-400'
                  }`}>
                    {formatCOP(Math.abs(difference))}
                  </p>
                </div>
              </div>

              {/* Observaciones obligatorias */}
              <div className="mb-5">
                <label className={`block mb-2 font-medium ${
                  difference > 0 ? 'text-yellow-300' : 'text-red-300'
                }`}>
                  📝 Observaciones (Obligatorio)
                </label>
                <p className="text-xs text-gray-400 mb-2">
                  Explica el motivo de la diferencia (ej: monedas perdidas, error en conteo, etc.)
                </p>
                <textarea
                  value={valeObservations}
                  onChange={(e) => setValeObservations(e.target.value)}
                  placeholder="Escribe aquí el motivo de la diferencia..."
                  className={`w-full px-4 py-3 bg-black/60 border rounded-lg text-white placeholder:text-gray-600 focus:outline-none transition-all resize-none ${
                    difference > 0
                      ? 'border-yellow-400/30 focus:border-yellow-400/60'
                      : 'border-red-400/30 focus:border-red-400/60'
                  }`}
                  rows={4}
                />
                {valeObservations.trim() && (
                  <p className="text-xs text-emerald-400 mt-1">
                    ✓ Observaciones registradas ({valeObservations.length} caracteres)
                  </p>
                )}
              </div>

              {/* Firma del vale */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className={`font-medium ${
                    difference > 0 ? 'text-yellow-300' : 'text-red-300'
                  }`}>
                    ✍️ Firma del Promotor en el Vale
                  </label>
                  <button
                    onClick={clearValeSignature}
                    className="px-3 py-1 bg-red-600/20 hover:bg-red-600/40 border border-red-400/30 rounded text-red-300 text-sm transition-all"
                  >
                    Borrar Firma
                  </button>
                </div>
                <p className="text-xs text-gray-400 mb-3">
                  Firma aquí para confirmar que reconoces la diferencia
                </p>

                <canvas
                  ref={valeCanvasRef}
                  width={600}
                  height={150}
                  className={`w-full bg-black/60 border-2 rounded-lg cursor-crosshair ${
                    difference > 0
                      ? 'border-yellow-400/40'
                      : 'border-red-400/40'
                  }`}
                  onMouseDown={startDrawingVale}
                  onMouseMove={drawVale}
                  onMouseUp={stopDrawingVale}
                  onMouseLeave={stopDrawingVale}
                />

                {!valeSignatureSaved ? (
                  <button
                    onClick={saveValeSignature}
                    disabled={!valeObservations.trim()}
                    className={`w-full mt-3 px-4 py-3 rounded-lg transition-all flex items-center justify-center gap-2 ${
                      valeObservations.trim()
                        ? difference > 0
                          ? 'bg-yellow-600/80 hover:bg-yellow-600 text-white'
                          : 'bg-red-600/80 hover:bg-red-600 text-white'
                        : 'bg-gray-600/40 text-gray-400 cursor-not-allowed'
                    }`}
                  >
                    <CheckCircle className="w-5 h-5" />
                    Confirmar Firma del Vale
                  </button>
                ) : (
                  <div className={`mt-3 p-3 rounded-lg flex items-center justify-center gap-2 ${
                    difference > 0
                      ? 'bg-yellow-600/20 border border-yellow-400/30 text-yellow-300'
                      : 'bg-red-600/20 border border-red-400/30 text-red-300'
                  }`}>
                    <CheckCircle className="w-5 h-5" />
                    ✓ Firma del vale confirmada
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Paso Final: Firma del Cierre */}
          {showFinalSignature && (
            <div className="bg-black/40 p-5 rounded-lg border border-fuchsia-400/20">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-fuchsia-600/30 rounded-full flex items-center justify-center border border-fuchsia-400/40">
                    <span className="text-fuchsia-300 text-sm font-bold">{hasDifference ? '4' : '3'}</span>
                  </div>
                  <h3 className="text-fuchsia-200 tracking-wide">Tu Firma de Cierre</h3>
                </div>
                <button
                  onClick={clearSignature}
                  className="px-3 py-1 bg-red-600/20 hover:bg-red-600/40 border border-red-400/30 rounded text-red-300 text-sm transition-all"
                >
                  Borrar Firma
                </button>
              </div>
              <p className="text-fuchsia-400/60 text-sm mb-3">
                ✍️ Firma aquí con el dedo o el mouse para confirmar que entregas el dinero
              </p>

              <canvas
                ref={canvasRef}
                width={600}
                height={200}
                className="w-full bg-black/60 border-2 border-fuchsia-400/30 rounded-lg cursor-crosshair"
                onMouseDown={startDrawing}
                onMouseMove={draw}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
              />

              {!signatureSaved ? (
                <button
                  onClick={saveSignature}
                  className="w-full mt-4 px-4 py-3 bg-fuchsia-600/80 hover:bg-fuchsia-600 text-white rounded-lg transition-all flex items-center justify-center gap-2"
                >
                  <CheckCircle className="w-5 h-5" />
                  Confirmar Firma de Cierre
                </button>
              ) : (
                <div className="mt-4 p-3 bg-fuchsia-600/20 border border-fuchsia-400/30 rounded-lg flex items-center justify-center gap-2 text-fuchsia-300">
                  <CheckCircle className="w-5 h-5" />
                  ✓ Firma de cierre confirmada
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-fuchsia-400/20 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-3 bg-black/60 hover:bg-black/80 border border-fuchsia-400/20 hover:border-fuchsia-400/40 text-fuchsia-200 rounded-lg transition-all"
          >
            Cancelar
          </button>
          <button
            onClick={handleCloseShift}
            disabled={!canSubmit}
            className="flex-1 px-4 py-3 bg-gradient-to-r from-fuchsia-600/80 to-fuchsia-700/80 hover:from-fuchsia-600 hover:to-fuchsia-700 disabled:from-gray-600/40 disabled:to-gray-700/40 disabled:cursor-not-allowed text-white rounded-lg shadow-lg transition-all flex items-center justify-center gap-2"
          >
            <FileCheck className="w-5 h-5" />
            {hasDifference ? 'Cerrar Turno con Vale' : 'Cerrar Turno Definitivamente'}
          </button>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-fuchsia-400/40 to-transparent" />
      </div>
    </div>
  );
}
