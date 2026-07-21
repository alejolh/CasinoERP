import { X, Plus, Check, AlertCircle, CheckCircle } from 'lucide-react';
import { useState } from 'react';
import { formatCOP } from '../utils/currency';

interface Award {
  id: number;
  time: string;
  machine: number;
  amount: number;
}

interface Base {
  id: number;
  amount: number;
  time: string;
  accepted: boolean;
}

interface Promoter {
  id: number;
  name: string;
  awards: Award[];
  bases: Base[];
}

interface PromoterDetailModalProps {
  promoter: Promoter;
  onClose: () => void;
}

export default function PromoterDetailModal({ promoter, onClose }: PromoterDetailModalProps) {
  const [newAward, setNewAward] = useState({ machine: '', amount: '' });
  const [deliveredAmount, setDeliveredAmount] = useState('');

  // Calculations
  const totalBases = promoter.bases.reduce((sum, base) => sum + base.amount, 0);
  const totalAwards = promoter.awards.reduce((sum, award) => sum + award.amount, 0);
  const shouldReturn = totalBases - totalAwards;
  const delivered = parseFloat(deliveredAmount) || 0;
  const difference = shouldReturn - delivered;
  const isBalanced = Math.abs(difference) < 1;
  const isCorrect = totalBases > totalAwards;

  const handleAddAward = () => {
    if (newAward.machine && newAward.amount) {
      // This would update the parent state
      console.log('Add award:', newAward);
      setNewAward({ machine: '', amount: '' });
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-6">
      <div className="relative w-full max-w-6xl max-h-[90vh] overflow-y-auto bg-gradient-to-br from-black/90 via-purple-950/40 to-black/90 border border-purple-400/30 rounded-2xl shadow-2xl">
        <div className="sticky top-0 z-10 backdrop-blur-xl bg-black/60 border-b border-purple-400/20 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl text-purple-100 tracking-wide mb-1">Detalle de Promotor</h2>
              <p className="text-3xl text-transparent bg-gradient-to-r from-purple-300 to-fuchsia-300 bg-clip-text font-light">
                {promoter.name}
              </p>
            </div>
            <button
              onClick={onClose}
              className="w-10 h-10 bg-red-600/20 hover:bg-red-600/40 border border-red-400/30 rounded-lg flex items-center justify-center transition-all"
            >
              <X className="w-5 h-5 text-red-400" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Status indicator */}
          <div className={`p-4 rounded-lg border ${isCorrect ? 'bg-emerald-600/10 border-emerald-400/30' : 'bg-red-600/10 border-red-400/30'}`}>
            <div className="flex items-center gap-3">
              {isCorrect ? (
                <CheckCircle className="w-6 h-6 text-emerald-400" />
              ) : (
                <AlertCircle className="w-6 h-6 text-red-400" />
              )}
              <div>
                <p className={`text-lg ${isCorrect ? 'text-emerald-300' : 'text-red-300'}`}>
                  {isCorrect ? '✓ Todo bien' : '⚠️ Alerta: Los premios pagados son más que el dinero entregado'}
                </p>
                <p className={`text-sm ${isCorrect ? 'text-emerald-400/60' : 'text-red-400/60'}`}>
                  {isCorrect ? 'El promotor recibió más dinero del que pagó en premios' : 'Puede que falte anotar dinero que le diste al promotor'}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left Column: Awards Table */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-purple-200 text-lg tracking-wide">Premios Pagados</h3>
                <div className="px-3 py-1 bg-purple-600/20 rounded-lg border border-purple-400/30">
                  <span className="text-purple-300 text-sm">Total: {formatCOP(totalAwards)}</span>
                </div>
              </div>

              {/* Add new award */}
              <div className="bg-black/40 p-4 rounded-lg border border-purple-400/20">
                <p className="text-purple-300/60 text-xs mb-3 uppercase tracking-wider">Registrar Nuevo Premio</p>
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="time"
                    className="px-3 py-2 bg-black/60 border border-purple-400/20 rounded-lg text-white text-sm focus:outline-none focus:border-purple-400/50 transition-all"
                  />
                  <input
                    type="number"
                    placeholder="Máquina #"
                    value={newAward.machine}
                    onChange={(e) => setNewAward({ ...newAward, machine: e.target.value })}
                    className="px-3 py-2 bg-black/60 border border-purple-400/20 rounded-lg text-white placeholder:text-gray-500 text-sm focus:outline-none focus:border-purple-400/50 transition-all"
                  />
                  <input
                    type="number"
                    placeholder="Valor"
                    value={newAward.amount}
                    onChange={(e) => setNewAward({ ...newAward, amount: e.target.value })}
                    className="px-3 py-2 bg-black/60 border border-purple-400/20 rounded-lg text-white placeholder:text-gray-500 text-sm focus:outline-none focus:border-purple-400/50 transition-all"
                  />
                </div>
                <button
                  onClick={handleAddAward}
                  className="w-full mt-2 flex items-center justify-center gap-2 px-3 py-2 bg-purple-600/80 hover:bg-purple-600 text-white rounded-lg transition-all text-sm"
                >
                  <Plus className="w-4 h-4" />
                  Agregar Premio
                </button>
              </div>

              {/* Awards list */}
              <div className="bg-black/30 rounded-lg border border-purple-400/10 max-h-96 overflow-y-auto">
                <table className="w-full">
                  <thead className="sticky top-0 bg-black/80 backdrop-blur-sm">
                    <tr className="border-b border-purple-400/20">
                      <th className="px-4 py-3 text-left text-purple-300/60 text-xs uppercase tracking-wider">Hora</th>
                      <th className="px-4 py-3 text-left text-purple-300/60 text-xs uppercase tracking-wider">Máquina</th>
                      <th className="px-4 py-3 text-right text-purple-300/60 text-xs uppercase tracking-wider">Valor</th>
                    </tr>
                  </thead>
                  <tbody>
                    {promoter.awards.map((award) => (
                      <tr key={award.id} className="border-b border-purple-400/10 hover:bg-purple-400/5 transition-colors">
                        <td className="px-4 py-3 text-purple-200 text-sm">{award.time}</td>
                        <td className="px-4 py-3 text-purple-200 text-sm">#{award.machine}</td>
                        <td className="px-4 py-3 text-right text-purple-400 font-mono text-sm">{formatCOP(award.amount)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Right Column: Bases Table */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-emerald-200 text-lg tracking-wide">Bases Entregadas</h3>
                <div className="px-3 py-1 bg-emerald-600/20 rounded-lg border border-emerald-400/30">
                  <span className="text-emerald-300 text-sm">Total: {formatCOP(totalBases)}</span>
                </div>
              </div>

              {/* Bases list */}
              <div className="bg-black/30 rounded-lg border border-emerald-400/10 max-h-[500px] overflow-y-auto">
                <table className="w-full">
                  <thead className="sticky top-0 bg-black/80 backdrop-blur-sm">
                    <tr className="border-b border-emerald-400/20">
                      <th className="px-4 py-3 text-left text-emerald-300/60 text-xs uppercase tracking-wider">Hora</th>
                      <th className="px-4 py-3 text-right text-emerald-300/60 text-xs uppercase tracking-wider">Monto</th>
                      <th className="px-4 py-3 text-center text-emerald-300/60 text-xs uppercase tracking-wider">Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {promoter.bases.map((base) => (
                      <tr key={base.id} className="border-b border-emerald-400/10 hover:bg-emerald-400/5 transition-colors">
                        <td className="px-4 py-3 text-emerald-200 text-sm">{base.time}</td>
                        <td className="px-4 py-3 text-right text-emerald-400 font-mono text-sm">{formatCOP(base.amount)}</td>
                        <td className="px-4 py-3 text-center">
                          {base.accepted ? (
                            <span className="inline-flex items-center gap-1 px-2 py-1 bg-emerald-600/20 rounded border border-emerald-400/30 text-emerald-300 text-xs">
                              <Check className="w-3 h-3" />
                              Aceptada
                            </span>
                          ) : (
                            <button className="px-2 py-1 bg-yellow-600/20 hover:bg-yellow-600/40 rounded border border-yellow-400/30 text-yellow-300 text-xs transition-all">
                              Pendiente
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Settlement Calculation */}
          <div className="bg-gradient-to-r from-fuchsia-600/10 to-purple-600/10 p-6 rounded-lg border border-fuchsia-400/30">
            <h3 className="text-fuchsia-200 text-lg mb-4 tracking-wide">¿Cuánto dinero debe devolver el promotor?</h3>
            <p className="text-fuchsia-400/60 text-sm mb-4">
              💡 Se calcula así: Dinero que le diste - Premios que pagó = Lo que debe devolver
            </p>

            <div className="grid grid-cols-4 gap-4 mb-4">
              <div className="bg-black/40 p-3 rounded-lg border border-emerald-400/20">
                <p className="text-emerald-300/60 text-xs mb-1">💰 Dinero que le diste</p>
                <p className="text-xl text-emerald-400 font-mono">{formatCOP(totalBases)}</p>
              </div>
              <div className="bg-black/40 p-3 rounded-lg border border-purple-400/20">
                <p className="text-purple-300/60 text-xs mb-1">🎁 Premios que pagó</p>
                <p className="text-xl text-purple-400 font-mono">{formatCOP(totalAwards)}</p>
              </div>
              <div className="bg-black/40 p-3 rounded-lg border border-fuchsia-400/20">
                <p className="text-fuchsia-300/60 text-xs mb-1">↩️ Debe devolver</p>
                <p className="text-xl text-fuchsia-400 font-mono">{formatCOP(shouldReturn)}</p>
                <p className="text-fuchsia-300/40 text-xs mt-1">(Dinero - Premios)</p>
              </div>
              <div className="bg-black/40 p-3 rounded-lg border border-yellow-400/20">
                <p className="text-yellow-300/60 text-xs mb-1">✋ Te está entregando</p>
                <input
                  type="number"
                  placeholder="0"
                  value={deliveredAmount}
                  onChange={(e) => setDeliveredAmount(e.target.value)}
                  className="w-full text-xl bg-transparent text-yellow-400 font-mono focus:outline-none"
                />
              </div>
            </div>

            {/* Difference indicator */}
            <div className={`p-4 rounded-lg border ${
              isBalanced ? 'bg-emerald-600/20 border-emerald-400/30' :
              difference > 0 ? 'bg-yellow-600/20 border-yellow-400/30' :
              'bg-red-600/20 border-red-400/30'
            }`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-lg mb-1 ${
                    isBalanced ? 'text-emerald-300' :
                    difference > 0 ? 'text-yellow-300' :
                    'text-red-300'
                  }`}>
                    {isBalanced ? '✓ Perfecto, todo cuadra' :
                     difference > 0 ? '⚠️ Le falta entregar dinero' :
                     '⚠️ Está entregando dinero de más'}
                  </p>
                  <p className={`text-sm ${
                    isBalanced ? 'text-emerald-400/60' :
                    difference > 0 ? 'text-yellow-400/60' :
                    'text-red-400/60'
                  }`}>
                    {difference === 0 ? 'No hay diferencia, todo está bien' : `Diferencia: ${formatCOP(Math.abs(difference))}`}
                  </p>
                </div>
                <div className="text-right">
                  <p className={`text-3xl font-mono ${
                    isBalanced ? 'text-emerald-400' :
                    difference > 0 ? 'text-yellow-400' :
                    'text-red-400'
                  }`}>
                    {formatCOP(Math.abs(difference))}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    {difference > 0 ? 'Faltante' : difference < 0 ? 'Sobrante' : 'Exacto'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
