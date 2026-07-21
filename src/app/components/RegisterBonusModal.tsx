import { X, Gift, DollarSign, UserCheck, CheckCircle, Shield } from 'lucide-react';
import { useState, useRef } from 'react';
import { formatCOP } from '../utils/currency';

interface RegisterBonusModalProps {
  onClose: () => void;
  onRegister: (bonusData: {
    clientId: string;
    amount: number;
    authorizedBy: string;
    managerSignature: string;
    clientSignature: string;
  }) => void;
}

export default function RegisterBonusModal({ onClose, onRegister }: RegisterBonusModalProps) {
  const [clientId, setClientId] = useState('');
  const [amount, setAmount] = useState('');
  const [authorizedBy, setAuthorizedBy] = useState('');
  const [currentSignature, setCurrentSignature] = useState<'manager' | 'client' | null>(null);
  const [managerSignatureSaved, setManagerSignatureSaved] = useState(false);
  const [clientSignatureSaved, setClientSignatureSaved] = useState(false);
  const [isDrawing, setIsDrawing] = useState(false);

  const managerCanvasRef = useRef<HTMLCanvasElement>(null);
  const clientCanvasRef = useRef<HTMLCanvasElement>(null);

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>, type: 'manager' | 'client') => {
    setIsDrawing(true);
    setCurrentSignature(type);
    const canvas = type === 'manager' ? managerCanvasRef.current : clientCanvasRef.current;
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
    if (!isDrawing || !currentSignature) return;
    const canvas = currentSignature === 'manager' ? managerCanvasRef.current : clientCanvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const rect = canvas.getBoundingClientRect();
        ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
        ctx.strokeStyle = currentSignature === 'manager' ? '#a855f7' : '#10b981';
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.stroke();
      }
    }
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    setCurrentSignature(null);
  };

  const clearSignature = (type: 'manager' | 'client') => {
    const canvas = type === 'manager' ? managerCanvasRef.current : clientCanvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    if (type === 'manager') setManagerSignatureSaved(false);
    else setClientSignatureSaved(false);
  };

  const saveSignature = (type: 'manager' | 'client') => {
    const canvas = type === 'manager' ? managerCanvasRef.current : clientCanvasRef.current;
    if (canvas) {
      const dataUrl = canvas.toDataURL();
      if (type === 'manager') setManagerSignatureSaved(true);
      else setClientSignatureSaved(true);
      return dataUrl;
    }
    return '';
  };

  const handleRegister = () => {
    if (clientId && amount && authorizedBy && managerSignatureSaved && clientSignatureSaved) {
      const managerSig = managerCanvasRef.current?.toDataURL() || '';
      const clientSig = clientCanvasRef.current?.toDataURL() || '';

      onRegister({
        clientId,
        amount: parseFloat(amount),
        authorizedBy,
        managerSignature: managerSig,
        clientSignature: clientSig
      });
      onClose();
    }
  };

  const canSubmit = clientId && amount && parseFloat(amount) > 0 && authorizedBy && managerSignatureSaved && clientSignatureSaved;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 overflow-y-auto">
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="relative w-full max-w-3xl my-8 bg-gradient-to-br from-black/90 via-purple-950/40 to-black/90 border border-purple-400/30 rounded-2xl shadow-2xl">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-purple-400/40 to-transparent" />

        {/* Header */}
        <div className="sticky top-0 z-10 backdrop-blur-xl bg-black/60 p-6 border-b border-purple-400/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-purple-600/20 rounded-xl flex items-center justify-center border border-purple-400/30">
                <Gift className="w-6 h-6 text-purple-400" />
              </div>
              <div>
                <h2 className="text-2xl text-purple-100 tracking-wide">Dar Bono a un Cliente</h2>
                <p className="text-purple-300/50 text-sm">Se necesita permiso del gerente y ambos deben firmar</p>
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
          {/* Authorization Notice */}
          <div className="bg-gradient-to-r from-yellow-600/10 to-orange-600/10 p-4 rounded-lg border border-yellow-400/30 flex items-start gap-3">
            <Shield className="w-5 h-5 text-yellow-400 mt-0.5" />
            <div>
              <p className="text-yellow-300 text-sm font-medium mb-1">⚠️ Importante</p>
              <p className="text-yellow-400/60 text-xs">
                Para dar un bono, el gerente debe autorizar y firmar. Después el cliente también debe firmar para confirmar que recibió el bono.
              </p>
            </div>
          </div>

          {/* Step 1: Client Information */}
          <div className="bg-black/40 p-5 rounded-lg border border-purple-400/20">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-purple-600/30 rounded-full flex items-center justify-center border border-purple-400/40">
                <span className="text-purple-300 text-sm font-bold">1</span>
              </div>
              <h3 className="text-purple-200 tracking-wide">Información del Cliente</h3>
            </div>
            <p className="text-purple-400/60 text-sm mb-3">Escribe el código del cliente y cuánto dinero vas a darle</p>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-purple-300/60 text-sm mb-2">ID Cliente / VIP</label>
                <input
                  type="text"
                  value={clientId}
                  onChange={(e) => setClientId(e.target.value)}
                  placeholder="VIP-0000"
                  className="w-full px-4 py-3 bg-black/60 border border-purple-400/30 rounded-lg text-white placeholder:text-gray-600 focus:outline-none focus:border-purple-400/60 transition-all"
                />
              </div>
              <div>
                <label className="block text-purple-300/60 text-sm mb-2">Monto del Bono</label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-purple-400" />
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.00"
                    className="w-full pl-11 pr-4 py-3 bg-black/60 border border-purple-400/30 rounded-lg text-white font-mono placeholder:text-gray-600 focus:outline-none focus:border-purple-400/60 transition-all"
                  />
                </div>
              </div>
            </div>

            {amount && parseFloat(amount) > 0 && (
              <div className="mt-3 p-3 bg-purple-600/10 rounded border border-purple-400/20">
                <p className="text-purple-300 text-sm">
                  Monto total: <span className="text-purple-400 font-mono text-lg">
                    {formatCOP(parseFloat(amount))}
                  </span>
                </p>
              </div>
            )}
          </div>

          {/* Step 2: Manager Authorization */}
          <div className="bg-black/40 p-5 rounded-lg border border-purple-400/20">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-purple-600/30 rounded-full flex items-center justify-center border border-purple-400/40">
                <span className="text-purple-300 text-sm font-bold">2</span>
              </div>
              <h3 className="text-purple-200 tracking-wide">El Gerente Autoriza</h3>
            </div>
            <p className="text-purple-400/60 text-sm mb-3">El gerente debe escribir su nombre y firmar para dar permiso</p>

            <div className="mb-4">
              <label className="block text-purple-300/60 text-sm mb-2">Nombre del Gerente de Piso</label>
              <div className="relative">
                <UserCheck className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-purple-400" />
                <input
                  type="text"
                  value={authorizedBy}
                  onChange={(e) => setAuthorizedBy(e.target.value)}
                  placeholder="Nombre completo del gerente"
                  className="w-full pl-11 pr-4 py-3 bg-black/60 border border-purple-400/30 rounded-lg text-white placeholder:text-gray-600 focus:outline-none focus:border-purple-400/60 transition-all"
                />
              </div>
            </div>

            <div className="relative">
              <div className="flex items-center justify-between mb-2">
                <p className="text-purple-300/60 text-sm">✍️ Firma del Gerente (con el dedo o el mouse)</p>
                <button
                  onClick={() => clearSignature('manager')}
                  className="px-3 py-1 bg-red-600/20 hover:bg-red-600/40 border border-red-400/30 rounded text-red-300 text-xs transition-all"
                >
                  Borrar
                </button>
              </div>

              <canvas
                ref={managerCanvasRef}
                width={600}
                height={150}
                className="w-full bg-black/60 border-2 border-purple-400/30 rounded-lg cursor-crosshair"
                onMouseDown={(e) => startDrawing(e, 'manager')}
                onMouseMove={draw}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
              />
              <p className="text-purple-400/40 text-xs mt-1 text-center">
                {authorizedBy || 'Ingrese el nombre del gerente primero'}
              </p>

              {!managerSignatureSaved ? (
                <button
                  onClick={() => saveSignature('manager')}
                  disabled={!authorizedBy}
                  className="w-full mt-3 px-4 py-2 bg-purple-600/80 hover:bg-purple-600 disabled:bg-gray-600/40 disabled:cursor-not-allowed text-white rounded-lg transition-all flex items-center justify-center gap-2 text-sm"
                >
                  <CheckCircle className="w-4 h-4" />
                  Confirmar Firma del Gerente
                </button>
              ) : (
                <div className="mt-3 p-2 bg-purple-600/20 border border-purple-400/30 rounded flex items-center justify-center gap-2 text-purple-300 text-sm">
                  <CheckCircle className="w-4 h-4" />
                  Firma del gerente confirmada
                </div>
              )}
            </div>
          </div>

          {/* Step 3: Client Signature */}
          <div className="bg-black/40 p-5 rounded-lg border border-emerald-400/20">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-emerald-600/30 rounded-full flex items-center justify-center border border-emerald-400/40">
                <span className="text-emerald-300 text-sm font-bold">3</span>
              </div>
              <h3 className="text-emerald-200 tracking-wide">El Cliente Firma</h3>
            </div>
            <p className="text-emerald-400/60 text-sm mb-3">Ahora el cliente debe firmar para confirmar que recibió el bono</p>

            <div className="relative">
              <div className="flex items-center justify-between mb-2">
                <p className="text-emerald-300/60 text-sm">✍️ Firma del Cliente (con el dedo o el mouse)</p>
                <button
                  onClick={() => clearSignature('client')}
                  className="px-3 py-1 bg-red-600/20 hover:bg-red-600/40 border border-red-400/30 rounded text-red-300 text-xs transition-all"
                >
                  Borrar
                </button>
              </div>

              <canvas
                ref={clientCanvasRef}
                width={600}
                height={150}
                className="w-full bg-black/60 border-2 border-emerald-400/30 rounded-lg cursor-crosshair"
                onMouseDown={(e) => startDrawing(e, 'client')}
                onMouseMove={draw}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
              />
              <p className="text-emerald-400/40 text-xs mt-1 text-center">
                Cliente {clientId || '(ID pendiente)'}
              </p>

              {!clientSignatureSaved ? (
                <button
                  onClick={() => saveSignature('client')}
                  disabled={!clientId}
                  className="w-full mt-3 px-4 py-2 bg-emerald-600/80 hover:bg-emerald-600 disabled:bg-gray-600/40 disabled:cursor-not-allowed text-white rounded-lg transition-all flex items-center justify-center gap-2 text-sm"
                >
                  <CheckCircle className="w-4 h-4" />
                  Confirmar Firma del Cliente
                </button>
              ) : (
                <div className="mt-3 p-2 bg-emerald-600/20 border border-emerald-400/30 rounded flex items-center justify-center gap-2 text-emerald-300 text-sm">
                  <CheckCircle className="w-4 h-4" />
                  Firma del cliente confirmada
                </div>
              )}
            </div>
          </div>

          {/* Summary */}
          {clientId && amount && authorizedBy && (
            <div className="bg-gradient-to-r from-purple-600/10 to-purple-700/10 p-5 rounded-lg border border-purple-400/30">
              <h3 className="text-purple-200 mb-3 flex items-center gap-2">
                <Gift className="w-5 h-5" />
                Resumen del Bono
              </h3>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-purple-300/60">Cliente:</span>
                  <span className="text-white font-medium">{clientId}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-purple-300/60">Monto del Bono:</span>
                  <span className="text-purple-400 font-mono text-lg">
                    {formatCOP(parseFloat(amount))}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-purple-300/60">Autorizado por:</span>
                  <span className="text-white font-medium">{authorizedBy}</span>
                </div>
                <div className="pt-2 border-t border-purple-400/20 mt-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-purple-300/60">Firma Gerente:</span>
                    <span className={managerSignatureSaved ? 'text-emerald-400' : 'text-yellow-400'}>
                      {managerSignatureSaved ? '✓ Confirmada' : '⚠ Pendiente'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm mt-1">
                    <span className="text-purple-300/60">Firma Cliente:</span>
                    <span className={clientSignatureSaved ? 'text-emerald-400' : 'text-yellow-400'}>
                      {clientSignatureSaved ? '✓ Confirmada' : '⚠ Pendiente'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 backdrop-blur-xl bg-black/60 p-6 border-t border-purple-400/20 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-3 bg-black/60 hover:bg-black/80 border border-purple-400/20 hover:border-purple-400/40 text-purple-200 rounded-lg transition-all"
          >
            Cancelar
          </button>
          <button
            onClick={handleRegister}
            disabled={!canSubmit}
            className="flex-1 px-4 py-3 bg-gradient-to-r from-purple-600/80 to-purple-700/80 hover:from-purple-600 hover:to-purple-700 disabled:from-gray-600/40 disabled:to-gray-700/40 disabled:cursor-not-allowed text-white rounded-lg shadow-lg transition-all flex items-center justify-center gap-2"
          >
            <Gift className="w-5 h-5" />
            Registrar Bono Autorizado
          </button>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-purple-400/40 to-transparent" />
        </div>
      </div>
    </div>
  );
}
