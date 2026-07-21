import { X, FileCheck, DollarSign, Gift, AlertCircle, CheckCircle, FileText, Clock, List } from 'lucide-react';
import { useState } from 'react';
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

interface Closing {
  deliveredAmount: number;
  expectedAmount: number;
  difference: number;
  closedAt: string;
  vale?: {
    type: 'FALTANTE' | 'SOBRANTE';
    value: number;
    observations: string;
    signature: string;
    closingSignature: string;
    date: string;
    time: string;
  };
}

interface Promoter {
  id: number;
  name: string;
  bases: Base[];
  awards: Award[];
  closing?: Closing;
}

interface PromoterFullDetailModalProps {
  promoter: Promoter;
  onClose: () => void;
}

export default function PromoterFullDetailModal({ promoter, onClose }: PromoterFullDetailModalProps) {
  const [showBasesModal, setShowBasesModal] = useState(false);
  const [showAwardsModal, setShowAwardsModal] = useState(false);

  const totalBases = promoter.bases.reduce((sum, base) => sum + base.amount, 0);
  const totalAwards = promoter.awards.reduce((sum, award) => sum + award.amount, 0);
  const expectedReturn = totalBases - totalAwards;

  const hasClosed = !!promoter.closing;
  const hasVale = hasClosed && !!promoter.closing.vale;

  return (
    <>
      <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-6 overflow-y-auto">
        <div className="relative w-full max-w-4xl my-8 bg-gradient-to-br from-black/90 via-emerald-950/40 to-black/90 border border-emerald-400/30 rounded-2xl shadow-2xl">
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-emerald-400/40 to-transparent" />

          {/* Header */}
          <div className="p-6 border-b border-emerald-400/20">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-emerald-600/20 rounded-xl flex items-center justify-center border border-emerald-400/30">
                  <FileCheck className="w-6 h-6 text-emerald-400" />
                </div>
                <div>
                  <h2 className="text-2xl text-emerald-100 tracking-wide">Detalle Completo del Promotor</h2>
                  <p className="text-emerald-300/50 text-sm">{promoter.name}</p>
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

            {/* Closing Section - Solo si el promotor cerró turno */}
            {hasClosed && (
              <div className="bg-black/40 p-5 rounded-lg border border-emerald-400/20">
                <div className="flex items-center gap-2 mb-5">
                  <FileCheck className="w-6 h-6 text-emerald-400" />
                  <h3 className="text-xl text-emerald-200 tracking-wide">Cierre de Turno del Promotor</h3>
                  <span className="ml-auto flex items-center gap-2 text-emerald-400 text-sm">
                    <Clock className="w-4 h-4" />
                    Cerrado a las {promoter.closing.closedAt}
                  </span>
                </div>

                {/* Summary grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-5">
                  <div className="bg-emerald-600/10 p-4 rounded-lg border border-emerald-400/20">
                    <p className="text-emerald-300/60 text-xs mb-1">Total Bases Recibidas</p>
                    <p className="text-xl text-emerald-400 font-mono">{formatCOP(totalBases)}</p>
                  </div>

                  <div className="bg-purple-600/10 p-4 rounded-lg border border-purple-400/20">
                    <p className="text-purple-300/60 text-xs mb-1">Total Premios Pagados</p>
                    <p className="text-xl text-purple-400 font-mono">{formatCOP(totalAwards)}</p>
                  </div>

                  <div className="bg-blue-600/10 p-4 rounded-lg border border-blue-400/20">
                    <p className="text-blue-300/60 text-xs mb-1">Debía Devolver</p>
                    <p className="text-xl text-blue-400 font-mono">{formatCOP(expectedReturn)}</p>
                  </div>

                  <div className="bg-fuchsia-600/10 p-4 rounded-lg border border-fuchsia-400/20">
                    <p className="text-fuchsia-300/60 text-xs mb-1">Entregó Realmente</p>
                    <p className="text-xl text-fuchsia-400 font-mono">{formatCOP(promoter.closing.deliveredAmount)}</p>
                  </div>
                </div>

                {/* Difference indicator */}
                <div className={`p-5 rounded-lg border-2 ${
                  Math.abs(promoter.closing.difference) < 1
                    ? 'bg-emerald-600/10 border-emerald-400/30'
                    : promoter.closing.difference < 0
                    ? 'bg-yellow-600/10 border-yellow-400/30'
                    : 'bg-red-600/10 border-red-400/30'
                }`}>
                  <div className="flex items-center gap-3">
                    {Math.abs(promoter.closing.difference) < 1 ? (
                      <CheckCircle className="w-8 h-8 text-emerald-400" />
                    ) : (
                      <AlertCircle className="w-8 h-8 text-yellow-400" />
                    )}
                    <div className="flex-1">
                      <p className={`text-lg font-medium ${
                        Math.abs(promoter.closing.difference) < 1
                          ? 'text-emerald-300'
                          : promoter.closing.difference < 0
                          ? 'text-yellow-300'
                          : 'text-red-300'
                      }`}>
                        {Math.abs(promoter.closing.difference) < 1
                          ? '✓ Cuadre perfecto - Sin diferencia'
                          : promoter.closing.difference < 0
                          ? '⚠️ Sobrante detectado'
                          : '⚠️ Faltante detectado'}
                      </p>
                      <p className="text-sm text-gray-400">
                        Diferencia: {formatCOP(Math.abs(promoter.closing.difference))}
                      </p>
                    </div>
                    {Math.abs(promoter.closing.difference) >= 1 && (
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

                {/* Vale section - Solo si existe */}
                {hasVale && (
                  <div className={`mt-5 p-6 rounded-lg border-2 ${
                    promoter.closing.vale!.type === 'FALTANTE'
                      ? 'bg-red-600/10 border-red-400/40'
                      : 'bg-yellow-600/10 border-yellow-400/40'
                  }`}>
                    <div className="flex items-center gap-3 mb-5">
                      <FileText className={`w-6 h-6 ${
                        promoter.closing.vale!.type === 'FALTANTE' ? 'text-red-400' : 'text-yellow-400'
                      }`} />
                      <h4 className={`text-xl font-medium ${
                        promoter.closing.vale!.type === 'FALTANTE' ? 'text-red-200' : 'text-yellow-200'
                      }`}>
                        🧾 VALE REGISTRADO
                      </h4>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mb-5">
                      <div className={`p-4 rounded-lg border ${
                        promoter.closing.vale!.type === 'FALTANTE'
                          ? 'bg-red-600/10 border-red-400/30'
                          : 'bg-yellow-600/10 border-yellow-400/30'
                      }`}>
                        <p className="text-xs text-gray-400 mb-1">Tipo de Vale:</p>
                        <p className={`text-2xl font-bold ${
                          promoter.closing.vale!.type === 'FALTANTE' ? 'text-red-400' : 'text-yellow-400'
                        }`}>
                          {promoter.closing.vale!.type}
                        </p>
                      </div>

                      <div className={`p-4 rounded-lg border ${
                        promoter.closing.vale!.type === 'FALTANTE'
                          ? 'bg-red-600/10 border-red-400/30'
                          : 'bg-yellow-600/10 border-yellow-400/30'
                      }`}>
                        <p className="text-xs text-gray-400 mb-1">Valor del Vale:</p>
                        <p className={`text-2xl font-bold font-mono ${
                          promoter.closing.vale!.type === 'FALTANTE' ? 'text-red-400' : 'text-yellow-400'
                        }`}>
                          {formatCOP(promoter.closing.vale!.value)}
                        </p>
                      </div>
                    </div>

                    {/* Observations */}
                    <div className="mb-5">
                      <p className="text-sm text-gray-400 mb-2">📝 Observaciones del Promotor:</p>
                      <div className="bg-black/60 p-4 rounded-lg border border-gray-600/30">
                        <p className="text-white">{promoter.closing.vale!.observations}</p>
                      </div>
                    </div>

                    {/* Vale signature */}
                    <div className="mb-5">
                      <p className="text-sm text-gray-400 mb-2">✍️ Firma Digital del Vale:</p>
                      <div className={`bg-black/60 p-4 rounded-lg border-2 ${
                        promoter.closing.vale!.type === 'FALTANTE'
                          ? 'border-red-400/40'
                          : 'border-yellow-400/40'
                      }`}>
                        <div className="h-32 flex items-center justify-center text-gray-500">
                          <p className="text-sm">[Firma digital capturada en canvas]</p>
                        </div>
                      </div>
                    </div>

                    {/* Closing signature */}
                    <div className="mb-5">
                      <p className="text-sm text-gray-400 mb-2">✍️ Firma de Cierre:</p>
                      <div className="bg-black/60 p-4 rounded-lg border-2 border-fuchsia-400/40">
                        <div className="h-32 flex items-center justify-center text-gray-500">
                          <p className="text-sm">[Firma digital de cierre capturada en canvas]</p>
                        </div>
                      </div>
                    </div>

                    {/* Date and time */}
                    <div className="flex items-center gap-2 text-sm text-gray-400">
                      <Clock className="w-4 h-4" />
                      <span>Vale registrado el {promoter.closing.vale!.date} a las {promoter.closing.vale!.time}</span>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Action buttons */}
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => setShowBasesModal(true)}
                className="flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-emerald-600/80 to-emerald-700/80 hover:from-emerald-600 hover:to-emerald-700 text-white rounded-lg shadow-lg transition-all"
              >
                <List className="w-5 h-5" />
                📋 Ver Bases del Promotor
              </button>

              <button
                onClick={() => setShowAwardsModal(true)}
                className="flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-purple-600/80 to-purple-700/80 hover:from-purple-600 hover:to-purple-700 text-white rounded-lg shadow-lg transition-all"
              >
                <List className="w-5 h-5" />
                📋 Ver Premios del Promotor
              </button>
            </div>

            {/* Quick summary if not closed */}
            {!hasClosed && (
              <div className="bg-black/40 p-5 rounded-lg border border-gray-400/20">
                <p className="text-gray-300 text-center mb-4">
                  ⏳ Este promotor aún no ha cerrado su turno
                </p>
                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-emerald-600/10 p-3 rounded border border-emerald-400/20 text-center">
                    <p className="text-emerald-300/60 text-xs mb-1">Bases Recibidas</p>
                    <p className="text-lg text-emerald-400 font-mono">{formatCOP(totalBases)}</p>
                  </div>
                  <div className="bg-purple-600/10 p-3 rounded border border-purple-400/20 text-center">
                    <p className="text-purple-300/60 text-xs mb-1">Premios Pagados</p>
                    <p className="text-lg text-purple-400 font-mono">{formatCOP(totalAwards)}</p>
                  </div>
                  <div className="bg-blue-600/10 p-3 rounded border border-blue-400/20 text-center">
                    <p className="text-blue-300/60 text-xs mb-1">Debe Devolver</p>
                    <p className="text-lg text-blue-400 font-mono">{formatCOP(expectedReturn)}</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="p-6 border-t border-emerald-400/20">
            <button
              onClick={onClose}
              className="w-full px-4 py-3 bg-black/60 hover:bg-black/80 border border-emerald-400/20 hover:border-emerald-400/40 text-emerald-200 rounded-lg transition-all"
            >
              Cerrar
            </button>
          </div>

          <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-emerald-400/40 to-transparent" />
        </div>
      </div>

      {/* Bases Modal */}
      {showBasesModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[60] flex items-center justify-center p-6">
          <div className="relative w-full max-w-3xl bg-gradient-to-br from-black/90 via-emerald-950/40 to-black/90 border border-emerald-400/30 rounded-2xl shadow-2xl">
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-emerald-400/40 to-transparent" />

            <div className="p-6 border-b border-emerald-400/20">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <DollarSign className="w-6 h-6 text-emerald-400" />
                  <div>
                    <h3 className="text-xl text-emerald-100 tracking-wide">Bases Recibidas</h3>
                    <p className="text-emerald-300/50 text-sm">{promoter.name}</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowBasesModal(false)}
                  className="w-8 h-8 bg-red-600/20 hover:bg-red-600/40 border border-red-400/30 rounded-lg flex items-center justify-center transition-all"
                >
                  <X className="w-4 h-4 text-red-400" />
                </button>
              </div>
            </div>

            <div className="p-6 max-h-[500px] overflow-y-auto">
              <div className="space-y-3">
                {promoter.bases.map((base) => (
                  <div key={base.id} className="p-4 bg-black/40 rounded-lg border border-emerald-400/20">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-emerald-300/60 text-sm">Base #{base.id}</p>
                        <p className="text-emerald-400/60 text-xs">Hora: {base.time}</p>
                        <div className="mt-1">
                          {base.accepted ? (
                            <span className="inline-flex items-center gap-1 px-2 py-1 bg-emerald-600/20 border border-emerald-400/30 rounded text-emerald-300 text-xs">
                              <CheckCircle className="w-3 h-3" />
                              Aceptada
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-1 bg-gray-600/20 border border-gray-400/30 rounded text-gray-300 text-xs">
                              Pendiente
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl text-emerald-400 font-mono">{formatCOP(base.amount)}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 p-4 bg-gradient-to-r from-emerald-600/20 to-emerald-700/20 rounded-lg border border-emerald-400/30">
                <div className="flex items-center justify-between">
                  <p className="text-emerald-300 font-medium">Total Bases Recibidas:</p>
                  <p className="text-3xl text-emerald-400 font-mono">{formatCOP(totalBases)}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Awards Modal */}
      {showAwardsModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[60] flex items-center justify-center p-6">
          <div className="relative w-full max-w-3xl bg-gradient-to-br from-black/90 via-purple-950/40 to-black/90 border border-purple-400/30 rounded-2xl shadow-2xl">
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-purple-400/40 to-transparent" />

            <div className="p-6 border-b border-purple-400/20">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Gift className="w-6 h-6 text-purple-400" />
                  <div>
                    <h3 className="text-xl text-purple-100 tracking-wide">Premios Pagados</h3>
                    <p className="text-purple-300/50 text-sm">{promoter.name}</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowAwardsModal(false)}
                  className="w-8 h-8 bg-red-600/20 hover:bg-red-600/40 border border-red-400/30 rounded-lg flex items-center justify-center transition-all"
                >
                  <X className="w-4 h-4 text-red-400" />
                </button>
              </div>
            </div>

            <div className="p-6 max-h-[500px] overflow-y-auto">
              <div className="space-y-3">
                {promoter.awards.map((award) => (
                  <div key={award.id} className="p-4 bg-black/40 rounded-lg border border-purple-400/20">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <p className="text-purple-300/60 text-sm">Premio #{award.id}</p>
                          <span className="px-2 py-0.5 bg-purple-600/20 border border-purple-400/30 rounded text-purple-300 text-xs">
                            Máquina #{award.machine}
                          </span>
                        </div>
                        <p className="text-purple-400/60 text-xs">Hora: {award.time}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl text-purple-400 font-mono">{formatCOP(award.amount)}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 p-4 bg-gradient-to-r from-purple-600/20 to-purple-700/20 rounded-lg border border-purple-400/30">
                <div className="flex items-center justify-between">
                  <p className="text-purple-300 font-medium">Total Premios Pagados:</p>
                  <p className="text-3xl text-purple-400 font-mono">{formatCOP(totalAwards)}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
