import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { DollarSign, Clock, Users, Box, Gift, Calculator, Wallet, ArrowDownToLine, ArrowUpFromLine, LogOut, TrendingUp, Package, Award, FileText, Coins, ArrowRight, Plus, Eye, Trash2, Edit2, X, Check, ShoppingCart, CheckCircle, AlertCircle } from 'lucide-react';
import PromoterFullDetailModal from '../components/PromoterFullDetailModal';
import PromoterClosingDetailModal from '../components/PromoterClosingDetailModal';
import ClosingReportPreview from '../components/ClosingReportPreview';
import DeliverBaseModal from '../components/DeliverBaseModal';
import RegisterBonusModal from '../components/RegisterBonusModal';
import { formatCOP } from '../utils/currency';

interface Promoter {
  id: number;
  name: string;
  awards: Array<{ id: number; time: string; machine: number; amount: number }>;
  bases: Array<{ id: number; amount: number; time: string; accepted: boolean }>;
  closing?: {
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
  };
}

export default function CashierDashboard() {
  const navigate = useNavigate();
  const [cashierName] = useState('María González');
  const [shiftStart] = useState(new Date());
  const [currentCash, setCurrentCash] = useState(500000);

  // Promoters management
  const [promoters, setPromoters] = useState<Promoter[]>([
    {
      id: 1,
      name: 'Carlos Ruiz',
      bases: [
        { id: 1, amount: 200000, time: '08:30', accepted: true },
        { id: 2, amount: 150000, time: '11:00', accepted: true }
      ],
      awards: [
        { id: 1, time: '09:15', machine: 5, amount: 50000 },
        { id: 2, time: '10:30', machine: 12, amount: 80000 },
        { id: 3, time: '11:45', machine: 8, amount: 65000 },
        { id: 4, time: '13:20', machine: 15, amount: 45000 }
      ],
      closing: {
        deliveredAmount: 110000,
        expectedAmount: 110000,
        difference: 0,
        closedAt: '14:30',
      }
    },
    {
      id: 2,
      name: 'Ana Martínez',
      bases: [
        { id: 1, amount: 300000, time: '08:45', accepted: true }
      ],
      awards: [
        { id: 1, time: '09:30', machine: 7, amount: 60000 },
        { id: 2, time: '10:45', machine: 14, amount: 75000 },
        { id: 3, time: '12:00', machine: 9, amount: 85000 }
      ],
      closing: {
        deliveredAmount: 85000,
        expectedAmount: 80000,
        difference: -5000,
        closedAt: '13:45',
        vale: {
          type: 'SOBRANTE',
          value: 5000,
          observations: 'Cliente devolvió dinero de apuesta no realizada',
          signature: 'vale-signature-data',
          closingSignature: 'closing-signature-data',
          date: '2026-05-16',
          time: '13:45'
        }
      }
    },
    {
      id: 3,
      name: 'Luis Pérez',
      bases: [
        { id: 1, amount: 180000, time: '09:00', accepted: true }
      ],
      awards: [
        { id: 1, time: '10:00', machine: 6, amount: 40000 },
        { id: 2, time: '11:30', machine: 13, amount: 50000 },
        { id: 3, time: '13:00', machine: 10, amount: 30000 }
      ],
      closing: {
        deliveredAmount: 58000,
        expectedAmount: 60000,
        difference: 2000,
        closedAt: '14:15',
        vale: {
          type: 'FALTANTE',
          value: 2000,
          observations: 'Se perdieron 4 monedas de 500 pesos durante el turno',
          signature: 'vale-signature-data',
          closingSignature: 'closing-signature-data',
          date: '2026-05-16',
          time: '14:15'
        }
      }
    }
  ]);

  // Sales management
  interface Sale {
    id: number;
    product: string;
    quantity: number;
    unitPrice: number;
    total: number;
    time: string;
  }

  const [sales, setSales] = useState<Sale[]>([
    { id: 1, product: 'Gaseosa Personal', quantity: 5, unitPrice: 3000, total: 15000, time: '09:20' },
    { id: 2, product: 'Agua Manantial', quantity: 8, unitPrice: 2000, total: 16000, time: '10:15' },
    { id: 3, product: 'Empanada', quantity: 12, unitPrice: 2500, total: 30000, time: '11:30' },
    { id: 4, product: 'Gaseosa Grande', quantity: 3, unitPrice: 5000, total: 15000, time: '12:00' },
  ]);

  const [showAddSaleModal, setShowAddSaleModal] = useState(false);
  const [newSale, setNewSale] = useState({
    product: '',
    quantity: 0,
    unitPrice: 0
  });

  const [newPromoterName, setNewPromoterName] = useState('');
  const [selectedPromoter, setSelectedPromoter] = useState<Promoter | null>(null);
  const [selectedClosedPromoter, setSelectedClosedPromoter] = useState<Promoter | null>(null);
  const [showReportPreview, setShowReportPreview] = useState(false);
  const [showDeliverBaseModal, setShowDeliverBaseModal] = useState(false);
  const [showRegisterBonusModal, setShowRegisterBonusModal] = useState(false);
  const [editingPromoterId, setEditingPromoterId] = useState<number | null>(null);
  const [editingName, setEditingName] = useState('');
  const [showAddAwardModal, setShowAddAwardModal] = useState(false);
  const [selectedPromoterForAward, setSelectedPromoterForAward] = useState<number | null>(null);
  const [newAward, setNewAward] = useState({ time: '', machine: '', amount: '' });

  const handleCreatePromoter = () => {
    if (newPromoterName.trim()) {
      const newPromoter: Promoter = {
        id: promoters.length + 1,
        name: newPromoterName.trim(),
        bases: [],
        awards: []
      };
      setPromoters([...promoters, newPromoter]);
      setNewPromoterName('');
    }
  };

  const handleDeliverBase = (promoterId: number, amount: number, signature: string) => {
    const now = new Date();
    const time = now.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' });

    setPromoters(promoters.map(p => {
      if (p.id === promoterId) {
        return {
          ...p,
          bases: [...p.bases, {
            id: p.bases.length + 1,
            amount,
            time,
            accepted: true
          }]
        };
      }
      return p;
    }));

    console.log('Base delivered with signature:', signature);
  };

  const handleRegisterBonus = (bonusData: any) => {
    console.log('Bonus registered:', bonusData);
    // Here you would add the bonus to your state/database
  };

  const handleDeletePromoter = (promoterId: number) => {
    if (confirm('¿Está seguro de eliminar este promotor?')) {
      setPromoters(promoters.filter(p => p.id !== promoterId));
    }
  };

  const handleEditPromoter = (promoterId: number, newName: string) => {
    setPromoters(promoters.map(p =>
      p.id === promoterId ? { ...p, name: newName } : p
    ));
    setEditingPromoterId(null);
    setEditingName('');
  };

  const handleAddAward = () => {
    if (selectedPromoterForAward && newAward.machine && newAward.amount) {
      const time = newAward.time || new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' });

      setPromoters(promoters.map(p => {
        if (p.id === selectedPromoterForAward) {
          return {
            ...p,
            awards: [...p.awards, {
              id: p.awards.length + 1,
              time,
              machine: parseInt(newAward.machine),
              amount: parseFloat(newAward.amount)
            }]
          };
        }
        return p;
      }));

      setNewAward({ time: '', machine: '', amount: '' });
      setShowAddAwardModal(false);
      setSelectedPromoterForAward(null);
    }
  };

  const handleAddSale = () => {
    if (newSale.product && newSale.quantity > 0 && newSale.unitPrice > 0) {
      const time = new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' });
      const sale: Sale = {
        id: Math.max(...sales.map(s => s.id), 0) + 1,
        product: newSale.product,
        quantity: newSale.quantity,
        unitPrice: newSale.unitPrice,
        total: newSale.quantity * newSale.unitPrice,
        time
      };
      setSales([...sales, sale]);
      setNewSale({ product: '', quantity: 0, unitPrice: 0 });
      setShowAddSaleModal(false);
    }
  };

  const totalSales = sales.reduce((sum, sale) => sum + sale.total, 0);

  // Calculate elapsed time
  const [elapsedTime, setElapsedTime] = useState('00:00:00');

  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      const diff = now.getTime() - shiftStart.getTime();
      const hours = Math.floor(diff / 3600000);
      const minutes = Math.floor((diff % 3600000) / 60000);
      const seconds = Math.floor((diff % 60000) / 1000);
      setElapsedTime(`${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`);
    }, 1000);
    return () => clearInterval(interval);
  }, [shiftStart]);

  return (
    <div className="min-h-screen bg-black overflow-auto">
      {/* Animated background */}
      <div className="fixed inset-0 bg-gradient-to-br from-purple-950 via-black to-emerald-950">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-emerald-600/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
      </div>

      {/* HEADER */}
      <header className="sticky top-0 z-50 backdrop-blur-2xl bg-black/60 border-b border-purple-500/20">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              {/* Cashier info */}
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-600 to-emerald-600 flex items-center justify-center border-2 border-purple-400/30">
                  <span className="text-white text-lg font-medium">{cashierName.split(' ').map(n => n[0]).join('')}</span>
                </div>
                <div>
                  <p className="text-purple-100 text-sm font-light">Cajera</p>
                  <p className="text-white tracking-wide">{cashierName}</p>
                </div>
              </div>

              {/* Shift timer */}
              <div className="flex items-center gap-2 bg-black/40 px-4 py-2 rounded-lg border border-emerald-400/20">
                <Clock className="w-5 h-5 text-emerald-400" />
                <div>
                  <p className="text-emerald-200/60 text-xs">Turno Activo</p>
                  <p className="text-emerald-300 text-lg font-mono tracking-wider">{elapsedTime}</p>
                </div>
              </div>

              {/* Current cash */}
              <div className="flex items-center gap-2 bg-black/40 px-6 py-2 rounded-lg border border-purple-400/20">
                <DollarSign className="w-6 h-6 text-purple-400 animate-pulse" />
                <div>
                  <p className="text-purple-200/60 text-xs">Efectivo Operativo</p>
                  <p className="text-2xl text-purple-300 font-mono tracking-wider">{formatCOP(currentCash)}</p>
                </div>
              </div>
            </div>

            {/* Close shift button */}
            <button className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-red-600/80 to-red-700/80 hover:from-red-600 hover:to-red-700 text-white rounded-lg shadow-lg shadow-red-500/20 hover:shadow-red-500/40 transition-all duration-300">
              <LogOut className="w-5 h-5" />
              <span className="tracking-wide">Cerrar Turno</span>
            </button>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="relative z-10 p-6 max-w-[1800px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* BLOCK 1: Cash Opening and Movements */}
          <div className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-purple-950/20 to-black/50 border border-purple-400/20 rounded-2xl overflow-hidden shadow-2xl">
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-purple-400/40 to-transparent" />
            <div className="p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-purple-600/20 rounded-xl flex items-center justify-center border border-purple-400/30">
                  <Wallet className="w-6 h-6 text-purple-400" />
                </div>
                <div>
                  <h2 className="text-xl text-purple-100 tracking-wide">Apertura y Movimientos</h2>
                  <p className="text-purple-300/50 text-sm">Registro de efectivo inicial y operaciones</p>
                </div>
              </div>

              <div className="space-y-4">
                {/* Quick actions */}
                <div className="grid grid-cols-2 gap-3">
                  <button className="flex items-center gap-2 px-4 py-3 bg-black/40 hover:bg-black/60 border border-purple-400/20 hover:border-purple-400/40 rounded-lg transition-all">
                    <ArrowDownToLine className="w-5 h-5 text-purple-400" />
                    <span className="text-purple-200 text-sm">Registrar Apertura</span>
                  </button>
                  <button className="flex items-center gap-2 px-4 py-3 bg-black/40 hover:bg-black/60 border border-emerald-400/20 hover:border-emerald-400/40 rounded-lg transition-all">
                    <TrendingUp className="w-5 h-5 text-emerald-400" />
                    <span className="text-emerald-200 text-sm">Recibir Base</span>
                  </button>
                </div>

                {/* Movement history */}
                <div className="bg-black/30 rounded-lg p-4 border border-purple-400/10">
                  <p className="text-purple-200/60 text-xs mb-3 uppercase tracking-wider">Historial de Movimientos</p>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {[
                      { time: '08:00:15', type: 'Apertura de caja', amount: 5000, user: 'Sistema' },
                      { time: '08:15:32', type: 'Base recibida', amount: 2000, user: 'Admin' },
                      { time: '09:20:10', type: 'Colecta máquina', amount: 1500, user: 'M. González' },
                    ].map((mov, i) => (
                      <div key={i} className="flex items-center justify-between p-2 bg-black/40 rounded border border-purple-400/10">
                        <div className="flex-1">
                          <p className="text-white text-sm">{mov.type}</p>
                          <p className="text-purple-300/50 text-xs">{mov.time} • {mov.user}</p>
                        </div>
                        <p className="text-emerald-400 font-mono">${mov.amount.toLocaleString()}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* BLOCK 2: Bases delivered to promoters */}
          <div className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-emerald-950/20 to-black/50 border border-emerald-400/20 rounded-2xl overflow-hidden shadow-2xl">
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-emerald-400/40 to-transparent" />
            <div className="p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-emerald-600/20 rounded-xl flex items-center justify-center border border-emerald-400/30">
                  <Users className="w-6 h-6 text-emerald-400" />
                </div>
                <div>
                  <h2 className="text-xl text-emerald-100 tracking-wide">Bases a Promotores</h2>
                  <p className="text-emerald-300/50 text-sm">Entrega y control de efectivo</p>
                </div>
              </div>

              <div className="space-y-4">
                <button
                  onClick={() => setShowDeliverBaseModal(true)}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-emerald-600/80 to-emerald-700/80 hover:from-emerald-600 hover:to-emerald-700 text-white rounded-lg shadow-lg transition-all"
                >
                  <ArrowUpFromLine className="w-5 h-5" />
                  <span className="tracking-wide">Entregar Nueva Base</span>
                </button>

                {/* Active promoters */}
                <div className="bg-black/30 rounded-lg p-4 border border-emerald-400/10">
                  <p className="text-emerald-200/60 text-xs mb-3 uppercase tracking-wider">Promotores Activos</p>
                  <div className="space-y-3 max-h-[400px] overflow-y-auto">
                    {promoters.map((promoter) => {
                      const totalBases = promoter.bases.reduce((sum, base) => sum + base.amount, 0);
                      const totalAwards = promoter.awards.reduce((sum, award) => sum + award.amount, 0);
                      const shouldReturn = totalBases - totalAwards;

                      // Determine closing status
                      let closingStatus = null;
                      if (promoter.closing) {
                        const diff = promoter.closing.difference;
                        if (Math.abs(diff) < 1) {
                          closingStatus = { type: 'CUADRADO', color: 'emerald', icon: '🟢' };
                        } else if (diff < 0) {
                          closingStatus = { type: 'SOBRANTE CON VALE', color: 'yellow', icon: '🟡' };
                        } else {
                          closingStatus = { type: 'FALTANTE CON VALE', color: 'red', icon: '🔴' };
                        }
                      }

                      return (
                        <div key={promoter.id} className="p-3 bg-black/40 rounded-lg border border-emerald-400/10 hover:border-emerald-400/30 transition-all">
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex-1">
                              <p className="text-white font-medium">{promoter.name}</p>
                              <p className="text-emerald-300/50 text-xs">
                                {promoter.bases.length} bases • {promoter.awards.length} premios
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="text-emerald-400 font-mono text-sm">{formatCOP(totalBases)}</p>
                              <p className="text-emerald-300/40 text-xs">entregado</p>
                            </div>
                          </div>

                          {/* Closing status */}
                          {closingStatus && (
                            <div className={`mt-2 mb-2 px-3 py-2 rounded border ${
                              closingStatus.color === 'emerald'
                                ? 'bg-emerald-600/10 border-emerald-400/30'
                                : closingStatus.color === 'yellow'
                                ? 'bg-yellow-600/10 border-yellow-400/30'
                                : 'bg-red-600/10 border-red-400/30'
                            }`}>
                              <div className="flex items-center gap-2">
                                <span className="text-sm">{closingStatus.icon}</span>
                                <p className={`text-xs font-medium ${
                                  closingStatus.color === 'emerald'
                                    ? 'text-emerald-300'
                                    : closingStatus.color === 'yellow'
                                    ? 'text-yellow-300'
                                    : 'text-red-300'
                                }`}>
                                  {closingStatus.type}
                                </p>
                                <span className="text-xs text-gray-400 ml-auto">
                                  {promoter.closing.closedAt}
                                </span>
                              </div>
                            </div>
                          )}

                          <button
                            onClick={() => setSelectedPromoter(promoter)}
                            className="w-full mt-2 flex items-center justify-center gap-2 px-3 py-2 bg-emerald-600/20 hover:bg-emerald-600/40 border border-emerald-400/30 hover:border-emerald-400/50 rounded-lg text-emerald-300 text-xs transition-all"
                          >
                            <Eye className="w-3 h-3" />
                            🔍 Ver Detalle Completo
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* BLOCK 3: Specific machine collections */}
          <div className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-purple-950/20 to-black/50 border border-purple-400/20 rounded-2xl overflow-hidden shadow-2xl">
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-purple-400/40 to-transparent" />
            <div className="p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-fuchsia-600/20 rounded-xl flex items-center justify-center border border-fuchsia-400/30">
                  <Box className="w-6 h-6 text-fuchsia-400" />
                </div>
                <div>
                  <h2 className="text-xl text-fuchsia-100 tracking-wide">Colectas de Máquinas</h2>
                  <p className="text-fuchsia-300/50 text-sm">Registro específico por equipo</p>
                </div>
              </div>

              <div className="space-y-4">
                {/* Quick collection form */}
                <div className="grid grid-cols-3 gap-3">
                  <input
                    type="number"
                    placeholder="Máquina #"
                    className="px-3 py-2 bg-black/40 border border-fuchsia-400/20 rounded-lg text-white placeholder:text-gray-500 focus:outline-none focus:border-fuchsia-400/50 transition-all"
                  />
                  <input
                    type="number"
                    placeholder="Monto"
                    className="px-3 py-2 bg-black/40 border border-fuchsia-400/20 rounded-lg text-white placeholder:text-gray-500 focus:outline-none focus:border-fuchsia-400/50 transition-all"
                  />
                  <button className="px-4 py-2 bg-fuchsia-600/80 hover:bg-fuchsia-600 text-white rounded-lg transition-all">
                    Registrar
                  </button>
                </div>

                <div className="bg-black/30 rounded-lg p-4 border border-fuchsia-400/10">
                  <p className="text-fuchsia-200/60 text-xs mb-3 uppercase tracking-wider">Colectas del Turno</p>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {[
                      { machine: 15, amount: 450, time: '09:20', reason: 'Colecta programada' },
                      { machine: 22, amount: 320, time: '10:15', reason: null },
                      { machine: 8, amount: 680, time: '11:00', reason: 'Recarga base' },
                    ].map((collect, i) => (
                      <div key={i} className="flex items-center justify-between p-2 bg-black/40 rounded border border-fuchsia-400/10">
                        <div className="flex-1">
                          <p className="text-white">Máquina #{collect.machine}</p>
                          <p className="text-fuchsia-300/50 text-xs">{collect.time} {collect.reason && `• ${collect.reason}`}</p>
                        </div>
                        <p className="text-emerald-400 font-mono">${collect.amount.toLocaleString()}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* BLOCK 4: Recaudo de Monedas de 50 Pesos */}
          <div className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-yellow-950/20 to-black/50 border border-yellow-400/20 rounded-2xl overflow-hidden shadow-2xl">
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-yellow-400/40 to-transparent" />
            <div className="p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-yellow-600/20 rounded-xl flex items-center justify-center border border-yellow-400/30">
                  <Coins className="w-6 h-6 text-yellow-400" />
                </div>
                <div>
                  <h2 className="text-xl text-yellow-100 tracking-wide">Recaudo de Monedas</h2>
                  <p className="text-yellow-300/50 text-sm">Tragamonedas de $50 COP</p>
                </div>
              </div>

              <div className="space-y-4">
                {/* Quick register form */}
                <div className="grid grid-cols-3 gap-3">
                  <input
                    type="number"
                    placeholder="Máquina #"
                    className="px-3 py-2 bg-black/40 border border-yellow-400/20 rounded-lg text-white placeholder:text-gray-500 focus:outline-none focus:border-yellow-400/50 transition-all"
                  />
                  <input
                    type="number"
                    placeholder="Cantidad"
                    className="px-3 py-2 bg-black/40 border border-yellow-400/20 rounded-lg text-white placeholder:text-gray-500 focus:outline-none focus:border-yellow-400/50 transition-all"
                  />
                  <button className="px-4 py-2 bg-yellow-600/80 hover:bg-yellow-600 text-white rounded-lg transition-all">
                    Registrar
                  </button>
                </div>

                {/* Summary stats */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-black/40 p-3 rounded-lg border border-yellow-400/20">
                    <p className="text-yellow-300/60 text-xs mb-1">Total Monedas</p>
                    <p className="text-2xl text-yellow-400 font-mono">1,240</p>
                  </div>
                  <div className="bg-black/40 p-3 rounded-lg border border-yellow-400/20">
                    <p className="text-yellow-300/60 text-xs mb-1">Valor Total</p>
                    <p className="text-2xl text-yellow-400 font-mono">$62,000</p>
                  </div>
                </div>

                {/* Collection history */}
                <div className="bg-black/30 rounded-lg p-4 border border-yellow-400/10">
                  <p className="text-yellow-200/60 text-xs mb-3 uppercase tracking-wider">Recaudos del Turno</p>
                  <div className="space-y-2 max-h-32 overflow-y-auto">
                    {[
                      { machine: 5, coins: 320, time: '09:30' },
                      { machine: 12, coins: 450, time: '11:00' },
                      { machine: 8, coins: 280, time: '12:30' },
                    ].map((collection, i) => (
                      <div key={i} className="flex items-center justify-between p-2 bg-black/40 rounded border border-yellow-400/10">
                        <div className="flex-1">
                          <p className="text-white">Máquina #{collection.machine}</p>
                          <p className="text-yellow-300/50 text-xs">{collection.time}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-yellow-400 font-mono">{collection.coins} monedas</p>
                          <p className="text-yellow-300/50 text-xs">${(collection.coins * 50).toLocaleString()}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* QUICK ACCESS: Inventory Control */}
          <div
            onClick={() => navigate('/inventory')}
            className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-emerald-950/20 to-black/50 border border-emerald-400/20 rounded-2xl overflow-hidden shadow-2xl cursor-pointer hover:border-emerald-400/40 transition-all group"
          >
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-emerald-400/40 to-transparent" />
            <div className="p-6 flex flex-col items-center justify-center min-h-[280px]">
              <div className="w-20 h-20 bg-emerald-600/20 rounded-2xl flex items-center justify-center border border-emerald-400/30 mb-4 group-hover:scale-110 transition-transform">
                <Package className="w-10 h-10 text-emerald-400" />
              </div>
              <h2 className="text-2xl text-emerald-100 tracking-wide mb-2">Control de Inventario</h2>
              <p className="text-emerald-300/50 text-sm mb-6 text-center">Gestión completa de productos, bebidas y alimentos</p>

              <button className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-emerald-600/80 to-emerald-700/80 hover:from-emerald-600 hover:to-emerald-700 text-white rounded-lg shadow-lg transition-all">
                <span className="tracking-wide">Abrir Inventario</span>
                <ArrowRight className="w-5 h-5" />
              </button>

              <div className="mt-4 flex items-center gap-4 text-xs text-emerald-300/40">
                <span>Gaseosas</span>
                <div className="w-1 h-1 bg-emerald-400/40 rounded-full" />
                <span>Aguas</span>
                <div className="w-1 h-1 bg-emerald-400/40 rounded-full" />
                <span>Alimentos</span>
              </div>
            </div>
          </div>

          {/* BLOCK 5: Bonuses authorized */}
          <div className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-purple-950/20 to-black/50 border border-purple-400/20 rounded-2xl overflow-hidden shadow-2xl">
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-purple-400/40 to-transparent" />
            <div className="p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-purple-600/20 rounded-xl flex items-center justify-center border border-purple-400/30">
                  <Award className="w-6 h-6 text-purple-400" />
                </div>
                <div>
                  <h2 className="text-xl text-purple-100 tracking-wide">Bonos Autorizados</h2>
                  <p className="text-purple-300/50 text-sm">Por gerente de piso</p>
                </div>
              </div>

              <div className="space-y-4">
                <button
                  onClick={() => setShowRegisterBonusModal(true)}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-purple-600/80 to-purple-700/80 hover:from-purple-600 hover:to-purple-700 text-white rounded-lg shadow-lg transition-all"
                >
                  <Gift className="w-5 h-5" />
                  <span className="tracking-wide">Registrar Nuevo Bono</span>
                </button>

                <div className="bg-black/30 rounded-lg p-4 border border-purple-400/10">
                  <p className="text-purple-200/60 text-xs mb-3 uppercase tracking-wider">Bonos del Turno</p>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {[
                      { client: 'VIP-0123', amount: 50000, manager: 'J. Rodríguez', time: '10:30' },
                      { client: 'VIP-0456', amount: 100000, manager: 'M. López', time: '12:15' },
                    ].map((bonus, i) => (
                      <div key={i} className="p-3 bg-black/40 rounded border border-purple-400/10">
                        <div className="flex items-center justify-between mb-1">
                          <p className="text-white">{bonus.client}</p>
                          <p className="text-purple-400 font-mono text-lg">{formatCOP(bonus.amount)}</p>
                        </div>
                        <div className="flex items-center justify-between text-xs text-purple-300/50">
                          <span>Autorizado: {bonus.manager}</span>
                          <span>{bonus.time}</span>
                        </div>
                        <button className="mt-2 text-purple-300/60 hover:text-purple-300 text-xs">Ver firma digital</button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* BLOCK 5B: Sales of Inventory */}
          <div className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-blue-950/20 to-black/50 border border-blue-400/20 rounded-2xl overflow-hidden shadow-2xl">
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-blue-400/40 to-transparent" />
            <div className="p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-blue-600/20 rounded-xl flex items-center justify-center border border-blue-400/30">
                  <ShoppingCart className="w-6 h-6 text-blue-400" />
                </div>
                <div>
                  <h2 className="text-xl text-blue-100 tracking-wide">Ventas de Inventario</h2>
                  <p className="text-blue-300/50 text-sm">Alimentos y bebidas</p>
                </div>
              </div>

              <div className="space-y-4">
                <button
                  onClick={() => setShowAddSaleModal(true)}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-blue-600/80 to-blue-700/80 hover:from-blue-600 hover:to-blue-700 text-white rounded-lg shadow-lg transition-all"
                >
                  <Plus className="w-5 h-5" />
                  <span className="tracking-wide">Registrar Nueva Venta</span>
                </button>

                {/* Summary stats */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-black/40 p-3 rounded-lg border border-blue-400/20">
                    <p className="text-blue-300/60 text-xs mb-1">Total Ventas</p>
                    <p className="text-xl text-blue-400 font-mono">{sales.length}</p>
                  </div>
                  <div className="bg-black/40 p-3 rounded-lg border border-blue-400/20">
                    <p className="text-blue-300/60 text-xs mb-1">Total Ingreso</p>
                    <p className="text-xl text-blue-400 font-mono">{formatCOP(totalSales)}</p>
                  </div>
                </div>

                <div className="bg-black/30 rounded-lg p-4 border border-blue-400/10">
                  <p className="text-blue-200/60 text-xs mb-3 uppercase tracking-wider">Ventas del Turno</p>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {sales.map((sale) => (
                      <div key={sale.id} className="p-2 bg-black/40 rounded border border-blue-400/10">
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex-1">
                            <p className="text-white text-sm">{sale.product}</p>
                            <p className="text-blue-300/50 text-xs">
                              {sale.time} • {sale.quantity} unidades × {formatCOP(sale.unitPrice)}
                            </p>
                          </div>
                          <p className="text-blue-400 font-mono">{formatCOP(sale.total)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* BLOCK 6: Cierres de Turno de Promotores */}
          <div className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-indigo-950/20 to-black/50 border border-indigo-400/20 rounded-2xl overflow-hidden shadow-2xl lg:col-span-2">
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-indigo-400/40 to-transparent" />
            <div className="p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-indigo-600/20 rounded-xl flex items-center justify-center border border-indigo-400/30">
                  <FileText className="w-6 h-6 text-indigo-400" />
                </div>
                <div>
                  <h2 className="text-xl text-indigo-100 tracking-wide">🧾 Cierres de Turno de Promotores</h2>
                  <p className="text-indigo-300/50 text-sm">Promotores que ya cerraron su turno</p>
                </div>
              </div>

              {/* Tabla de cierres */}
              <div className="bg-black/40 rounded-lg border border-indigo-400/20 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-indigo-600/10">
                      <tr className="border-b border-indigo-400/20">
                        <th className="px-4 py-3 text-left text-indigo-300/60 text-xs uppercase tracking-wider">Promotor</th>
                        <th className="px-4 py-3 text-left text-indigo-300/60 text-xs uppercase tracking-wider">Hora Cierre</th>
                        <th className="px-4 py-3 text-right text-indigo-300/60 text-xs uppercase tracking-wider">Bases</th>
                        <th className="px-4 py-3 text-right text-indigo-300/60 text-xs uppercase tracking-wider">Premios</th>
                        <th className="px-4 py-3 text-right text-indigo-300/60 text-xs uppercase tracking-wider">Debía</th>
                        <th className="px-4 py-3 text-right text-indigo-300/60 text-xs uppercase tracking-wider">Entregó</th>
                        <th className="px-4 py-3 text-right text-indigo-300/60 text-xs uppercase tracking-wider">Diferencia</th>
                        <th className="px-4 py-3 text-center text-indigo-300/60 text-xs uppercase tracking-wider">Estado</th>
                        <th className="px-4 py-3 text-center text-indigo-300/60 text-xs uppercase tracking-wider">Acción</th>
                      </tr>
                    </thead>
                    <tbody>
                      {promoters.filter(p => p.closing).map((promoter) => {
                        const totalBases = promoter.bases.reduce((sum, base) => sum + base.amount, 0);
                        const totalAwards = promoter.awards.reduce((sum, award) => sum + award.amount, 0);
                        const expectedAmount = totalBases - totalAwards;
                        const hasDifference = Math.abs(promoter.closing!.difference) >= 1;
                        const isCuadrado = !hasDifference;

                        return (
                          <tr key={promoter.id} className="border-b border-indigo-400/10 hover:bg-indigo-400/5 transition-colors">
                            <td className="px-4 py-3 text-indigo-100 font-medium">{promoter.name}</td>
                            <td className="px-4 py-3 text-indigo-200">{promoter.closing!.closedAt}</td>
                            <td className="px-4 py-3 text-right text-emerald-400 font-mono">{formatCOP(totalBases)}</td>
                            <td className="px-4 py-3 text-right text-purple-400 font-mono">{formatCOP(totalAwards)}</td>
                            <td className="px-4 py-3 text-right text-blue-400 font-mono">{formatCOP(expectedAmount)}</td>
                            <td className="px-4 py-3 text-right text-fuchsia-400 font-mono">{formatCOP(promoter.closing!.deliveredAmount)}</td>
                            <td className="px-4 py-3 text-right">
                              {hasDifference ? (
                                <span className={`font-mono ${
                                  promoter.closing!.difference < 0 ? 'text-yellow-400' : 'text-red-400'
                                }`}>
                                  {promoter.closing!.difference < 0 ? '+' : '-'}{formatCOP(Math.abs(promoter.closing!.difference))}
                                </span>
                              ) : (
                                <span className="text-emerald-400 font-mono">$0</span>
                              )}
                            </td>
                            <td className="px-4 py-3 text-center">
                              {isCuadrado ? (
                                <span className="inline-flex items-center gap-1 px-3 py-1 bg-emerald-600/20 rounded-full border border-emerald-400/30 text-emerald-300 text-xs">
                                  <CheckCircle className="w-3 h-3" />
                                  Cuadra
                                </span>
                              ) : (
                                <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full border text-xs ${
                                  promoter.closing!.difference < 0
                                    ? 'bg-yellow-600/20 border-yellow-400/30 text-yellow-300'
                                    : 'bg-red-600/20 border-red-400/30 text-red-300'
                                }`}>
                                  <AlertCircle className="w-3 h-3" />
                                  Tiene Vale
                                </span>
                              )}
                            </td>
                            <td className="px-4 py-3 text-center">
                              <button
                                onClick={() => setSelectedClosedPromoter(promoter)}
                                className="inline-flex items-center gap-1 px-3 py-2 bg-indigo-600/20 hover:bg-indigo-600/40 border border-indigo-400/30 hover:border-indigo-400/50 rounded-lg text-indigo-300 text-xs transition-all"
                              >
                                <Eye className="w-3 h-3" />
                                Ver Detalle
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                      {promoters.filter(p => p.closing).length === 0 && (
                        <tr>
                          <td colSpan={9} className="px-4 py-8 text-center text-indigo-400/40">
                            No hay promotores que hayan cerrado turno todavía
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Resumen */}
              {promoters.filter(p => p.closing).length > 0 && (
                <div className="mt-6 grid grid-cols-3 gap-4">
                  <div className="bg-emerald-600/10 p-4 rounded-lg border border-emerald-400/20">
                    <p className="text-emerald-300/60 text-xs mb-1">Promotores con Cuadre Perfecto</p>
                    <p className="text-3xl text-emerald-400 font-mono">
                      {promoters.filter(p => p.closing && Math.abs(p.closing.difference) < 1).length}
                    </p>
                  </div>
                  <div className="bg-yellow-600/10 p-4 rounded-lg border border-yellow-400/20">
                    <p className="text-yellow-300/60 text-xs mb-1">Con Vale por Diferencia</p>
                    <p className="text-3xl text-yellow-400 font-mono">
                      {promoters.filter(p => p.closing && Math.abs(p.closing.difference) >= 1).length}
                    </p>
                  </div>
                  <div className="bg-indigo-600/10 p-4 rounded-lg border border-indigo-400/20">
                    <p className="text-indigo-300/60 text-xs mb-1">Total Cierres Registrados</p>
                    <p className="text-3xl text-indigo-400 font-mono">
                      {promoters.filter(p => p.closing).length}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* BLOCK 7: Smart cash reconciliation */}
          <div className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-fuchsia-950/20 to-black/50 border border-fuchsia-400/20 rounded-2xl overflow-hidden shadow-2xl lg:col-span-2">
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-fuchsia-400/40 to-transparent" />
            <div className="p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-fuchsia-600/20 rounded-xl flex items-center justify-center border border-fuchsia-400/30">
                  <Calculator className="w-6 h-6 text-fuchsia-400" />
                </div>
                <div>
                  <h2 className="text-xl text-fuchsia-100 tracking-wide">Cuadre de Caja Inteligente</h2>
                  <p className="text-fuchsia-300/50 text-sm">Cierre completo de turno con bases y premios</p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Left column: Cash calculation */}
                <div className="space-y-4">
                  <h3 className="text-fuchsia-200/70 text-sm uppercase tracking-wider mb-3">Cálculo de Efectivo</h3>

                  {/* Expected vs Counted */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-black/40 p-4 rounded-lg border border-emerald-400/20">
                      <p className="text-emerald-300/60 text-xs mb-1">Efectivo Esperado</p>
                      <p className="text-2xl text-emerald-400 font-mono">$12,450.00</p>
                      <p className="text-emerald-300/40 text-xs mt-1">Calculado automáticamente</p>
                    </div>
                    <div className="bg-black/40 p-4 rounded-lg border border-purple-400/20">
                      <p className="text-purple-300/60 text-xs mb-1">Efectivo Contado</p>
                      <input
                        type="number"
                        placeholder="0.00"
                        className="w-full text-2xl bg-transparent text-purple-400 font-mono focus:outline-none"
                      />
                      <p className="text-purple-300/40 text-xs mt-1">Ingrese el monto físico</p>
                    </div>
                  </div>

                  {/* Difference indicator */}
                  <div className="bg-gradient-to-r from-yellow-600/20 to-orange-600/20 p-4 rounded-lg border border-yellow-400/30">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-yellow-300">Diferencia</p>
                      <p className="text-2xl text-yellow-400 font-mono">-$50.00</p>
                    </div>
                    <p className="text-yellow-300/60 text-xs mb-3">Se requiere observación obligatoria</p>
                    <textarea
                      placeholder="Explicar motivo de la diferencia..."
                      className="w-full px-3 py-2 bg-black/40 border border-yellow-400/20 rounded-lg text-white placeholder:text-gray-500 focus:outline-none focus:border-yellow-400/50 resize-none"
                      rows={2}
                    />
                  </div>
                </div>

                {/* Right column: Promoters management */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-fuchsia-200/70 text-sm uppercase tracking-wider">Gestión de Promotores</h3>
                  </div>

                  {/* Create new promoter */}
                  <div className="bg-black/40 p-4 rounded-lg border border-fuchsia-400/20">
                    <p className="text-fuchsia-300/60 text-xs mb-3 uppercase tracking-wider">Crear Nuevo Promotor</p>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Nombre del promotor"
                        value={newPromoterName}
                        onChange={(e) => setNewPromoterName(e.target.value)}
                        className="flex-1 px-3 py-2 bg-black/60 border border-fuchsia-400/20 rounded-lg text-white placeholder:text-gray-500 text-sm focus:outline-none focus:border-fuchsia-400/50 transition-all"
                      />
                      <button
                        onClick={handleCreatePromoter}
                        className="px-4 py-2 bg-fuchsia-600/80 hover:bg-fuchsia-600 text-white rounded-lg transition-all flex items-center gap-2"
                      >
                        <Plus className="w-4 h-4" />
                        Crear
                      </button>
                    </div>
                  </div>

                  {/* Promoters list */}
                  <div className="bg-black/30 rounded-lg p-4 border border-fuchsia-400/10 max-h-[300px] overflow-y-auto">
                    <p className="text-fuchsia-300/60 text-xs mb-3 uppercase tracking-wider">Promotores Activos</p>
                    {promoters.map((promoter) => {
                      const totalBases = promoter.bases.reduce((sum, base) => sum + base.amount, 0);
                      const totalAwards = promoter.awards.reduce((sum, award) => sum + award.amount, 0);
                      const shouldReturn = totalBases - totalAwards;
                      const isEditing = editingPromoterId === promoter.id;

                      return (
                        <div key={promoter.id} className="mb-3 p-3 bg-black/40 rounded-lg border border-fuchsia-400/10 hover:border-fuchsia-400/30 transition-all">
                          <div className="flex items-center justify-between mb-2">
                            {isEditing ? (
                              <div className="flex items-center gap-2 flex-1">
                                <input
                                  type="text"
                                  value={editingName}
                                  onChange={(e) => setEditingName(e.target.value)}
                                  className="flex-1 px-2 py-1 bg-black/60 border border-fuchsia-400/30 rounded text-white text-sm focus:outline-none focus:border-fuchsia-400/60"
                                />
                                <button
                                  onClick={() => handleEditPromoter(promoter.id, editingName)}
                                  className="p-1 bg-emerald-600/20 hover:bg-emerald-600/40 border border-emerald-400/30 rounded transition-all"
                                >
                                  <Check className="w-4 h-4 text-emerald-400" />
                                </button>
                                <button
                                  onClick={() => {
                                    setEditingPromoterId(null);
                                    setEditingName('');
                                  }}
                                  className="p-1 bg-red-600/20 hover:bg-red-600/40 border border-red-400/30 rounded transition-all"
                                >
                                  <X className="w-4 h-4 text-red-400" />
                                </button>
                              </div>
                            ) : (
                              <p className="text-white font-medium">{promoter.name}</p>
                            )}

                            {!isEditing && (
                              <div className="flex items-center gap-1">
                                <button
                                  onClick={() => {
                                    setEditingPromoterId(promoter.id);
                                    setEditingName(promoter.name);
                                  }}
                                  className="p-1 bg-purple-600/20 hover:bg-purple-600/40 border border-purple-400/30 rounded transition-all"
                                  title="Editar nombre"
                                >
                                  <Edit2 className="w-3 h-3 text-purple-400" />
                                </button>
                                <button
                                  onClick={() => {
                                    setSelectedPromoterForAward(promoter.id);
                                    setShowAddAwardModal(true);
                                  }}
                                  className="p-1 bg-emerald-600/20 hover:bg-emerald-600/40 border border-emerald-400/30 rounded transition-all"
                                  title="Agregar premio"
                                >
                                  <Plus className="w-3 h-3 text-emerald-400" />
                                </button>
                                <button
                                  onClick={() => setSelectedPromoter(promoter)}
                                  className="flex items-center gap-1 px-2 py-1 bg-fuchsia-600/20 hover:bg-fuchsia-600/40 border border-fuchsia-400/30 rounded text-fuchsia-300 text-xs transition-all"
                                >
                                  <Eye className="w-3 h-3" />
                                  Ver
                                </button>
                                <button
                                  onClick={() => handleDeletePromoter(promoter.id)}
                                  className="p-1 bg-red-600/20 hover:bg-red-600/40 border border-red-400/30 rounded transition-all"
                                  title="Eliminar promotor"
                                >
                                  <Trash2 className="w-3 h-3 text-red-400" />
                                </button>
                              </div>
                            )}
                          </div>

                          <div className="grid grid-cols-2 gap-2 text-sm">
                            <div className="bg-black/40 p-2 rounded border border-emerald-400/10">
                              <p className="text-emerald-300/50 text-xs">Bases</p>
                              <p className="text-emerald-400 font-mono text-sm">${totalBases.toLocaleString()}</p>
                            </div>
                            <div className="bg-black/40 p-2 rounded border border-purple-400/10">
                              <p className="text-purple-300/50 text-xs">Premios</p>
                              <p className="text-purple-400 font-mono text-sm">${totalAwards.toLocaleString()}</p>
                            </div>
                          </div>

                          <div className="mt-2 pt-2 border-t border-fuchsia-400/10">
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-fuchsia-300/50">Debe devolver</span>
                              <span className={shouldReturn < 0 ? 'text-red-400 font-mono' : 'text-emerald-400 font-mono'}>
                                {formatCOP(Math.abs(shouldReturn))}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Totals */}
                  <div className="bg-gradient-to-r from-fuchsia-600/20 to-purple-600/20 p-4 rounded-lg border border-fuchsia-400/30">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-fuchsia-300/60 text-xs mb-1">Total Bases</p>
                        <p className="text-xl text-fuchsia-400 font-mono">
                          {formatCOP(promoters.reduce((sum, p) => sum + p.bases.reduce((s, b) => s + b.amount, 0), 0))}
                        </p>
                      </div>
                      <div>
                        <p className="text-purple-300/60 text-xs mb-1">Total Premios</p>
                        <p className="text-xl text-purple-400 font-mono">
                          {formatCOP(promoters.reduce((sum, p) => sum + p.awards.reduce((s, a) => s + a.amount, 0), 0))}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Generate report button */}
              <button
                onClick={() => setShowReportPreview(true)}
                className="w-full mt-6 flex items-center justify-center gap-2 px-4 py-4 bg-gradient-to-r from-fuchsia-600/80 to-purple-600/80 hover:from-fuchsia-600 hover:to-purple-600 text-white rounded-lg shadow-lg transition-all"
              >
                <FileText className="w-5 h-5" />
                <span className="tracking-wide">Generar Reporte Completo de Cierre</span>
              </button>
            </div>
          </div>

        </div>
      </main>

      {/* Modals */}
      {selectedPromoter && (
        <PromoterFullDetailModal
          promoter={selectedPromoter}
          onClose={() => setSelectedPromoter(null)}
        />
      )}

      {selectedClosedPromoter && selectedClosedPromoter.closing && (
        <PromoterClosingDetailModal
          promoter={selectedClosedPromoter as any}
          onClose={() => setSelectedClosedPromoter(null)}
        />
      )}

      {showReportPreview && (
        <ClosingReportPreview onClose={() => setShowReportPreview(false)} />
      )}

      {showDeliverBaseModal && (
        <DeliverBaseModal
          promoters={promoters.map(p => ({ id: p.id, name: p.name }))}
          onClose={() => setShowDeliverBaseModal(false)}
          onDeliver={handleDeliverBase}
        />
      )}

      {showRegisterBonusModal && (
        <RegisterBonusModal
          onClose={() => setShowRegisterBonusModal(false)}
          onRegister={handleRegisterBonus}
        />
      )}

      {/* Add Sale Modal */}
      {showAddSaleModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-6">
          <div className="relative w-full max-w-md bg-gradient-to-br from-black/90 via-blue-950/40 to-black/90 border border-blue-400/30 rounded-2xl shadow-2xl">
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-blue-400/40 to-transparent" />

            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl text-blue-100 tracking-wide">Registrar Venta</h2>
                  <p className="text-blue-300/50 text-sm">Venta de inventario</p>
                </div>
                <button
                  onClick={() => {
                    setShowAddSaleModal(false);
                    setNewSale({ product: '', quantity: 0, unitPrice: 0 });
                  }}
                  className="w-8 h-8 bg-red-600/20 hover:bg-red-600/40 border border-red-400/30 rounded-lg flex items-center justify-center transition-all"
                >
                  <X className="w-4 h-4 text-red-400" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-blue-300/60 text-sm mb-2">Producto</label>
                  <input
                    type="text"
                    value={newSale.product}
                    onChange={(e) => setNewSale({ ...newSale, product: e.target.value })}
                    placeholder="Ej: Gaseosa Personal"
                    className="w-full px-4 py-3 bg-black/60 border border-blue-400/30 rounded-lg text-white placeholder:text-gray-600 focus:outline-none focus:border-blue-400/60 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-blue-300/60 text-sm mb-2">Cantidad</label>
                  <input
                    type="number"
                    value={newSale.quantity || ''}
                    onChange={(e) => setNewSale({ ...newSale, quantity: parseInt(e.target.value) || 0 })}
                    placeholder="0"
                    className="w-full px-4 py-3 bg-black/60 border border-blue-400/30 rounded-lg text-white placeholder:text-gray-600 focus:outline-none focus:border-blue-400/60 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-blue-300/60 text-sm mb-2">Precio Unitario (COP)</label>
                  <input
                    type="number"
                    value={newSale.unitPrice || ''}
                    onChange={(e) => setNewSale({ ...newSale, unitPrice: parseInt(e.target.value) || 0 })}
                    placeholder="0"
                    className="w-full px-4 py-3 bg-black/60 border border-blue-400/30 rounded-lg text-white placeholder:text-gray-600 focus:outline-none focus:border-blue-400/60 transition-all"
                  />
                </div>

                {newSale.quantity > 0 && newSale.unitPrice > 0 && (
                  <div className="bg-blue-600/10 p-3 rounded border border-blue-400/20">
                    <p className="text-blue-300 text-sm">
                      Total: <span className="text-blue-400 font-mono text-lg">
                        {formatCOP(newSale.quantity * newSale.unitPrice)}
                      </span>
                    </p>
                  </div>
                )}
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => {
                    setShowAddSaleModal(false);
                    setNewSale({ product: '', quantity: 0, unitPrice: 0 });
                  }}
                  className="flex-1 px-4 py-3 bg-black/60 hover:bg-black/80 border border-blue-400/20 hover:border-blue-400/40 text-blue-200 rounded-lg transition-all"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleAddSale}
                  disabled={!newSale.product || newSale.quantity <= 0 || newSale.unitPrice <= 0}
                  className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-600/80 to-blue-700/80 hover:from-blue-600 hover:to-blue-700 disabled:from-gray-600/40 disabled:to-gray-700/40 disabled:cursor-not-allowed text-white rounded-lg transition-all flex items-center justify-center gap-2"
                >
                  <Plus className="w-5 h-5" />
                  Registrar Venta
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Award Modal */}
      {showAddAwardModal && selectedPromoterForAward && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-6">
          <div className="relative w-full max-w-md bg-gradient-to-br from-black/90 via-emerald-950/40 to-black/90 border border-emerald-400/30 rounded-2xl shadow-2xl">
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-emerald-400/40 to-transparent" />

            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl text-emerald-100 tracking-wide">Agregar Premio</h2>
                  <p className="text-emerald-300/50 text-sm">
                    {promoters.find(p => p.id === selectedPromoterForAward)?.name}
                  </p>
                </div>
                <button
                  onClick={() => {
                    setShowAddAwardModal(false);
                    setSelectedPromoterForAward(null);
                    setNewAward({ time: '', machine: '', amount: '' });
                  }}
                  className="w-8 h-8 bg-red-600/20 hover:bg-red-600/40 border border-red-400/30 rounded-lg flex items-center justify-center transition-all"
                >
                  <X className="w-4 h-4 text-red-400" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-emerald-300/60 text-sm mb-2">Hora (opcional)</label>
                  <input
                    type="time"
                    value={newAward.time}
                    onChange={(e) => setNewAward({ ...newAward, time: e.target.value })}
                    className="w-full px-4 py-3 bg-black/60 border border-emerald-400/30 rounded-lg text-white focus:outline-none focus:border-emerald-400/60 transition-all"
                  />
                  <p className="text-emerald-400/40 text-xs mt-1">Si se deja vacío, se usará la hora actual</p>
                </div>

                <div>
                  <label className="block text-emerald-300/60 text-sm mb-2">Número de Máquina</label>
                  <input
                    type="number"
                    value={newAward.machine}
                    onChange={(e) => setNewAward({ ...newAward, machine: e.target.value })}
                    placeholder="Ej: 15"
                    className="w-full px-4 py-3 bg-black/60 border border-emerald-400/30 rounded-lg text-white placeholder:text-gray-600 focus:outline-none focus:border-emerald-400/60 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-emerald-300/60 text-sm mb-2">Monto del Premio</label>
                  <input
                    type="number"
                    value={newAward.amount}
                    onChange={(e) => setNewAward({ ...newAward, amount: e.target.value })}
                    placeholder="0.00"
                    className="w-full px-4 py-3 bg-black/60 border border-emerald-400/30 rounded-lg text-white placeholder:text-gray-600 focus:outline-none focus:border-emerald-400/60 transition-all"
                  />
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => {
                    setShowAddAwardModal(false);
                    setSelectedPromoterForAward(null);
                    setNewAward({ time: '', machine: '', amount: '' });
                  }}
                  className="flex-1 px-4 py-3 bg-black/60 hover:bg-black/80 border border-emerald-400/20 hover:border-emerald-400/40 text-emerald-200 rounded-lg transition-all"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleAddAward}
                  disabled={!newAward.machine || !newAward.amount}
                  className="flex-1 px-4 py-3 bg-gradient-to-r from-emerald-600/80 to-emerald-700/80 hover:from-emerald-600 hover:to-emerald-700 disabled:from-gray-600/40 disabled:to-gray-700/40 disabled:cursor-not-allowed text-white rounded-lg transition-all flex items-center justify-center gap-2"
                >
                  <Plus className="w-5 h-5" />
                  Agregar Premio
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
