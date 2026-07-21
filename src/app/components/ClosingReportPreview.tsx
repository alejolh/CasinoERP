import { X, Download, Printer } from 'lucide-react';
import CasinoLogo from './CasinoLogo';
import { formatCOP } from '../utils/currency';

interface ClosingReportPreviewProps {
  onClose: () => void;
}

export default function ClosingReportPreview({ onClose }: ClosingReportPreviewProps) {
  const reportDate = new Date().toLocaleDateString('es-CO', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
  const reportTime = new Date().toLocaleTimeString('es-CO');

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-sm z-50 flex items-center justify-center p-6">
      <div className="relative w-full max-w-5xl max-h-[95vh] overflow-hidden bg-white rounded-2xl shadow-2xl flex flex-col">
        {/* Header controls */}
        <div className="sticky top-0 z-10 bg-gradient-to-r from-purple-600 to-emerald-600 p-4 flex items-center justify-between">
          <h2 className="text-white text-xl tracking-wide">Vista Previa - Reporte de Cierre de Turno</h2>
          <div className="flex items-center gap-2">
            <button className="flex items-center gap-2 px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-lg transition-all">
              <Download className="w-4 h-4" />
              Descargar PDF
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-lg transition-all">
              <Printer className="w-4 h-4" />
              Imprimir
            </button>
            <button
              onClick={onClose}
              className="w-10 h-10 bg-red-600/80 hover:bg-red-600 rounded-lg flex items-center justify-center transition-all"
            >
              <X className="w-5 h-5 text-white" />
            </button>
          </div>
        </div>

        {/* Report content - scrollable */}
        <div className="flex-1 overflow-y-auto bg-gray-50 p-8">
          <div className="bg-white shadow-xl max-w-4xl mx-auto p-12">
            {/* Header with logo */}
            <div className="border-b-2 border-purple-600 pb-6 mb-6">
              <div className="flex items-center justify-between mb-4">
                <CasinoLogo className="w-32 h-16" />
                <div className="text-right">
                  <h1 className="text-3xl font-bold text-gray-800 mb-1">REPORTE DE CIERRE</h1>
                  <p className="text-purple-600 font-semibold">Turno de Cajera</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm mt-4">
                <div>
                  <p className="text-gray-600">Cajera:</p>
                  <p className="font-semibold text-gray-800">María González</p>
                </div>
                <div className="text-right">
                  <p className="text-gray-600">Fecha:</p>
                  <p className="font-semibold text-gray-800">{reportDate}</p>
                </div>
                <div>
                  <p className="text-gray-600">Hora de Inicio:</p>
                  <p className="font-semibold text-gray-800">08:00:00</p>
                </div>
                <div className="text-right">
                  <p className="text-gray-600">Hora de Cierre:</p>
                  <p className="font-semibold text-gray-800">{reportTime}</p>
                </div>
              </div>
            </div>

            {/* 1. Apertura y Movimientos */}
            <section className="mb-8">
              <h2 className="text-xl font-bold text-purple-700 mb-4 pb-2 border-b border-purple-300">
                1. Apertura y Movimientos de Efectivo
              </h2>
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-purple-50">
                    <th className="text-left p-2 border">Hora</th>
                    <th className="text-left p-2 border">Tipo de Movimiento</th>
                    <th className="text-right p-2 border">Monto</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="p-2 border">08:00:15</td>
                    <td className="p-2 border">Apertura de caja</td>
                    <td className="text-right p-2 border">{formatCOP(500000)}</td>
                  </tr>
                  <tr>
                    <td className="p-2 border">08:15:32</td>
                    <td className="p-2 border">Base recibida</td>
                    <td className="text-right p-2 border">{formatCOP(200000)}</td>
                  </tr>
                  <tr>
                    <td className="p-2 border">09:20:10</td>
                    <td className="p-2 border">Colecta máquina #15</td>
                    <td className="text-right p-2 border">{formatCOP(150000)}</td>
                  </tr>
                  <tr className="bg-gray-100 font-semibold">
                    <td className="p-2 border" colSpan={2}>Total</td>
                    <td className="text-right p-2 border">{formatCOP(850000)}</td>
                  </tr>
                </tbody>
              </table>
            </section>

            {/* 2. Bases a Promotores */}
            <section className="mb-8">
              <h2 className="text-xl font-bold text-emerald-700 mb-4 pb-2 border-b border-emerald-300">
                2. Bases Entregadas a Promotores
              </h2>
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-emerald-50">
                    <th className="text-left p-2 border">Promotor</th>
                    <th className="text-left p-2 border">Hora</th>
                    <th className="text-right p-2 border">Monto</th>
                    <th className="text-center p-2 border">Estado</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="p-2 border">Carlos Ruiz</td>
                    <td className="p-2 border">08:30</td>
                    <td className="text-right p-2 border">{formatCOP(150000)}</td>
                    <td className="text-center p-2 border">✓ Aceptada</td>
                  </tr>
                  <tr>
                    <td className="p-2 border">Ana Martínez</td>
                    <td className="p-2 border">08:45</td>
                    <td className="text-right p-2 border">{formatCOP(100000)}</td>
                    <td className="text-center p-2 border">✓ Aceptada</td>
                  </tr>
                  <tr>
                    <td className="p-2 border">Luis Pérez</td>
                    <td className="p-2 border">09:00</td>
                    <td className="text-right p-2 border">{formatCOP(100000)}</td>
                    <td className="text-center p-2 border">✓ Aceptada</td>
                  </tr>
                  <tr className="bg-gray-100 font-semibold">
                    <td className="p-2 border" colSpan={2}>Total Bases Entregadas</td>
                    <td className="text-right p-2 border">{formatCOP(350000)}</td>
                    <td className="p-2 border"></td>
                  </tr>
                </tbody>
              </table>
            </section>

            {/* 3. Colectas de Máquinas */}
            <section className="mb-8">
              <h2 className="text-xl font-bold text-purple-700 mb-4 pb-2 border-b border-purple-300">
                3. Colectas de Máquinas
              </h2>
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-purple-50">
                    <th className="text-left p-2 border">Máquina</th>
                    <th className="text-left p-2 border">Hora</th>
                    <th className="text-right p-2 border">Monto</th>
                    <th className="text-left p-2 border">Razón</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="p-2 border">#15</td>
                    <td className="p-2 border">09:20</td>
                    <td className="text-right p-2 border">{formatCOP(450000)}</td>
                    <td className="p-2 border">Colecta programada</td>
                  </tr>
                  <tr>
                    <td className="p-2 border">#22</td>
                    <td className="p-2 border">10:15</td>
                    <td className="text-right p-2 border">{formatCOP(320000)}</td>
                    <td className="p-2 border">-</td>
                  </tr>
                  <tr>
                    <td className="p-2 border">#8</td>
                    <td className="p-2 border">11:00</td>
                    <td className="text-right p-2 border">{formatCOP(680000)}</td>
                    <td className="p-2 border">Recarga base</td>
                  </tr>
                  <tr className="bg-gray-100 font-semibold">
                    <td className="p-2 border" colSpan={2}>Total Colectas</td>
                    <td className="text-right p-2 border">{formatCOP(1450000)}</td>
                    <td className="p-2 border"></td>
                  </tr>
                </tbody>
              </table>
            </section>

            {/* 4. Recaudo de Monedas */}
            <section className="mb-8">
              <h2 className="text-xl font-bold text-yellow-700 mb-4 pb-2 border-b border-yellow-300">
                4. Recaudo de Monedas de $50 COP
              </h2>
              <table className="w-full text-sm mb-4">
                <thead>
                  <tr className="bg-yellow-50">
                    <th className="text-left p-2 border">Máquina</th>
                    <th className="text-left p-2 border">Hora</th>
                    <th className="text-right p-2 border">Cantidad Monedas</th>
                    <th className="text-right p-2 border">Valor Total</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="p-2 border">#5</td>
                    <td className="p-2 border">09:30</td>
                    <td className="text-right p-2 border">320</td>
                    <td className="text-right p-2 border">{formatCOP(16000)}</td>
                  </tr>
                  <tr>
                    <td className="p-2 border">#12</td>
                    <td className="p-2 border">11:00</td>
                    <td className="text-right p-2 border">450</td>
                    <td className="text-right p-2 border">{formatCOP(22500)}</td>
                  </tr>
                  <tr>
                    <td className="p-2 border">#8</td>
                    <td className="p-2 border">12:30</td>
                    <td className="text-right p-2 border">280</td>
                    <td className="text-right p-2 border">{formatCOP(14000)}</td>
                  </tr>
                  <tr className="bg-gray-100 font-semibold">
                    <td className="p-2 border" colSpan={2}>Total</td>
                    <td className="text-right p-2 border">1,050 monedas</td>
                    <td className="text-right p-2 border">{formatCOP(52500)}</td>
                  </tr>
                </tbody>
              </table>
            </section>

            {/* 5. Bonos Autorizados */}
            <section className="mb-8">
              <h2 className="text-xl font-bold text-purple-700 mb-4 pb-2 border-b border-purple-300">
                5. Bonos Autorizados
              </h2>
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-purple-50">
                    <th className="text-left p-2 border">Cliente</th>
                    <th className="text-left p-2 border">Hora</th>
                    <th className="text-right p-2 border">Monto</th>
                    <th className="text-left p-2 border">Autorizado por</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="p-2 border">VIP-0123</td>
                    <td className="p-2 border">10:30</td>
                    <td className="text-right p-2 border">{formatCOP(50000)}</td>
                    <td className="p-2 border">J. Rodríguez</td>
                  </tr>
                  <tr>
                    <td className="p-2 border">VIP-0456</td>
                    <td className="p-2 border">12:15</td>
                    <td className="text-right p-2 border">{formatCOP(100000)}</td>
                    <td className="p-2 border">M. López</td>
                  </tr>
                  <tr className="bg-gray-100 font-semibold">
                    <td className="p-2 border" colSpan={2}>Total Bonos</td>
                    <td className="text-right p-2 border">{formatCOP(150000)}</td>
                    <td className="p-2 border"></td>
                  </tr>
                </tbody>
              </table>
            </section>

            {/* 6. Ventas de Inventario */}
            <section className="mb-8">
              <h2 className="text-xl font-bold text-blue-700 mb-4 pb-2 border-b border-blue-300">
                6. Ventas de Inventario
              </h2>
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-blue-50">
                    <th className="text-left p-2 border">Producto</th>
                    <th className="text-left p-2 border">Hora</th>
                    <th className="text-right p-2 border">Cantidad</th>
                    <th className="text-right p-2 border">Precio Unit.</th>
                    <th className="text-right p-2 border">Total</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="p-2 border">Gaseosa Personal</td>
                    <td className="p-2 border">10:20</td>
                    <td className="text-right p-2 border">5</td>
                    <td className="text-right p-2 border">{formatCOP(3000)}</td>
                    <td className="text-right p-2 border">{formatCOP(15000)}</td>
                  </tr>
                  <tr>
                    <td className="p-2 border">Empanada</td>
                    <td className="p-2 border">11:00</td>
                    <td className="text-right p-2 border">8</td>
                    <td className="text-right p-2 border">{formatCOP(2500)}</td>
                    <td className="text-right p-2 border">{formatCOP(20000)}</td>
                  </tr>
                  <tr>
                    <td className="p-2 border">Agua Manantial</td>
                    <td className="p-2 border">12:15</td>
                    <td className="text-right p-2 border">12</td>
                    <td className="text-right p-2 border">{formatCOP(2000)}</td>
                    <td className="text-right p-2 border">{formatCOP(24000)}</td>
                  </tr>
                  <tr>
                    <td className="p-2 border">Chorizo</td>
                    <td className="p-2 border">13:45</td>
                    <td className="text-right p-2 border">6</td>
                    <td className="text-right p-2 border">{formatCOP(4500)}</td>
                    <td className="text-right p-2 border">{formatCOP(27000)}</td>
                  </tr>
                  <tr className="bg-gray-100 font-semibold">
                    <td className="p-2 border" colSpan={4}>Total Ventas</td>
                    <td className="text-right p-2 border">{formatCOP(86000)}</td>
                  </tr>
                </tbody>
              </table>
            </section>

            {/* 7. Resumen por Promotores */}
            <section className="mb-8">
              <h2 className="text-xl font-bold text-purple-700 mb-4 pb-2 border-b border-purple-300">
                7. Resumen de Promotores
              </h2>
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-purple-50">
                    <th className="text-left p-2 border">Promotor</th>
                    <th className="text-right p-2 border">Total Bases</th>
                    <th className="text-right p-2 border">Total Premios</th>
                    <th className="text-right p-2 border">Debe Devolver</th>
                    <th className="text-right p-2 border">Entregó</th>
                    <th className="text-center p-2 border">Estado</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="p-2 border">Carlos Ruiz</td>
                    <td className="text-right p-2 border">{formatCOP(350000)}</td>
                    <td className="text-right p-2 border">{formatCOP(240000)}</td>
                    <td className="text-right p-2 border text-green-600">{formatCOP(110000)}</td>
                    <td className="text-right p-2 border">{formatCOP(110000)}</td>
                    <td className="text-center p-2 border text-green-600">✓ Cuadrado</td>
                  </tr>
                  <tr>
                    <td className="p-2 border">Ana Martínez</td>
                    <td className="text-right p-2 border">{formatCOP(300000)}</td>
                    <td className="text-right p-2 border">{formatCOP(220000)}</td>
                    <td className="text-right p-2 border text-green-600">{formatCOP(80000)}</td>
                    <td className="text-right p-2 border">{formatCOP(80000)}</td>
                    <td className="text-center p-2 border text-green-600">✓ Cuadrado</td>
                  </tr>
                  <tr>
                    <td className="p-2 border">Luis Pérez</td>
                    <td className="text-right p-2 border">{formatCOP(180000)}</td>
                    <td className="text-right p-2 border">{formatCOP(120000)}</td>
                    <td className="text-right p-2 border text-green-600">{formatCOP(60000)}</td>
                    <td className="text-right p-2 border">{formatCOP(60000)}</td>
                    <td className="text-center p-2 border text-green-600">✓ Cuadrado</td>
                  </tr>
                </tbody>
              </table>
            </section>

            {/* 8. Cuadre Final de Caja */}
            <section className="mb-8 bg-purple-50 p-6 rounded-lg border-2 border-purple-300">
              <h2 className="text-2xl font-bold text-purple-800 mb-6">Cuadre Final de Caja</h2>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-white p-4 rounded border border-emerald-500">
                  <p className="text-gray-600 mb-2">Efectivo Esperado</p>
                  <p className="text-3xl font-bold text-emerald-600">{formatCOP(1245000)}</p>
                  <p className="text-xs text-gray-500 mt-1">Calculado automáticamente</p>
                </div>
                <div className="bg-white p-4 rounded border border-purple-500">
                  <p className="text-gray-600 mb-2">Efectivo Contado</p>
                  <p className="text-3xl font-bold text-purple-600">{formatCOP(1240000)}</p>
                  <p className="text-xs text-gray-500 mt-1">Conteo físico realizado</p>
                </div>
              </div>

              <div className="bg-yellow-100 p-4 rounded border-2 border-yellow-500">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-lg font-semibold text-yellow-800">Diferencia:</p>
                  <p className="text-3xl font-bold text-yellow-700">-{formatCOP(5000)}</p>
                </div>
                <p className="text-sm text-yellow-700 mb-3">¿Por qué hay diferencia?</p>
                <p className="text-gray-700 bg-white p-3 rounded">
                  Durante el turno se dio mucho cambio con monedas y billetes pequeños. Es normal que falten o sobren algunos pesos por el cambio que se dio a los clientes.
                </p>
              </div>
            </section>

            {/* Firmas */}
            <section className="mt-12 pt-8 border-t-2 border-gray-300">
              <div className="grid grid-cols-3 gap-8">
                <div className="text-center">
                  <div className="border-t-2 border-gray-400 pt-2 mt-16">
                    <p className="font-semibold">María González</p>
                    <p className="text-sm text-gray-600">Cajera</p>
                  </div>
                </div>
                <div className="text-center">
                  <div className="border-t-2 border-gray-400 pt-2 mt-16">
                    <p className="font-semibold">_________________</p>
                    <p className="text-sm text-gray-600">Supervisor</p>
                  </div>
                </div>
                <div className="text-center">
                  <div className="border-t-2 border-gray-400 pt-2 mt-16">
                    <p className="font-semibold">_________________</p>
                    <p className="text-sm text-gray-600">Gerente</p>
                  </div>
                </div>
              </div>

              <p className="text-xs text-gray-500 text-center mt-8">
                Documento generado el {reportDate} a las {reportTime}
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
