import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Package, ArrowLeft, Save, Plus, Minus, X } from 'lucide-react';

interface InventoryItem {
  id: number;
  product: string;
  category: string;
  initial: number;
  final: number;
}

export default function InventoryControl() {
  const navigate = useNavigate();
  const [inventory, setInventory] = useState<InventoryItem[]>([
    // Bebidas
    { id: 1, product: 'Gaseosa Personal (350ml)', category: 'Bebidas', initial: 48, final: 48 },
    { id: 2, product: 'Gaseosa Grande (1.5L)', category: 'Bebidas', initial: 24, final: 24 },
    { id: 3, product: 'Gatorade', category: 'Bebidas', initial: 36, final: 36 },
    { id: 4, product: 'Agua Manantial', category: 'Bebidas', initial: 60, final: 60 },
    { id: 5, product: 'Agua Mini', category: 'Bebidas', initial: 72, final: 72 },
    { id: 6, product: 'Agua Saborizada', category: 'Bebidas', initial: 30, final: 30 },
    { id: 7, product: 'Soda 1.5L', category: 'Bebidas', initial: 20, final: 20 },
    // Alimentos
    { id: 8, product: 'Chorizo', category: 'Alimentos', initial: 40, final: 40 },
    { id: 9, product: 'Empanada', category: 'Alimentos', initial: 50, final: 50 },
  ]);

  const [showAddProduct, setShowAddProduct] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: '',
    category: 'Bebidas',
    initial: 0
  });

  const updateFinal = (id: number, value: number) => {
    setInventory(inventory.map(item =>
      item.id === id ? { ...item, final: Math.max(0, value) } : item
    ));
  };

  const getDifference = (item: InventoryItem) => {
    return item.initial - item.final;
  };

  const handleAddProduct = () => {
    if (newProduct.name && newProduct.initial > 0) {
      const product: InventoryItem = {
        id: Math.max(...inventory.map(i => i.id), 0) + 1,
        product: newProduct.name,
        category: newProduct.category,
        initial: newProduct.initial,
        final: newProduct.initial
      };
      setInventory([...inventory, product]);
      setNewProduct({ name: '', category: 'Bebidas', initial: 0 });
      setShowAddProduct(false);
    }
  };

  const categories = Array.from(new Set(inventory.map(item => item.category)));

  return (
    <div className="min-h-screen bg-black overflow-auto">
      {/* Animated background */}
      <div className="fixed inset-0 bg-gradient-to-br from-purple-950 via-black to-emerald-950">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-emerald-600/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-2xl bg-black/60 border-b border-emerald-500/20">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/cashier')}
                className="flex items-center gap-2 px-4 py-2 bg-black/40 hover:bg-black/60 border border-emerald-400/20 hover:border-emerald-400/40 rounded-lg transition-all"
              >
                <ArrowLeft className="w-5 h-5 text-emerald-400" />
                <span className="text-emerald-200">Volver</span>
              </button>

              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-emerald-600/20 rounded-xl flex items-center justify-center border border-emerald-400/30">
                  <Package className="w-6 h-6 text-emerald-400" />
                </div>
                <div>
                  <h1 className="text-2xl text-emerald-100 tracking-wide">Control de Inventario</h1>
                  <p className="text-emerald-300/50 text-sm">Cuenta cuántos productos quedan al final del turno</p>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowAddProduct(true)}
                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600/80 to-purple-700/80 hover:from-purple-600 hover:to-purple-700 text-white rounded-lg shadow-lg shadow-purple-500/20 hover:shadow-purple-500/40 transition-all duration-300"
              >
                <Plus className="w-5 h-5" />
                <span className="tracking-wide">Añadir Producto</span>
              </button>
              <button className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-emerald-600/80 to-emerald-700/80 hover:from-emerald-600 hover:to-emerald-700 text-white rounded-lg shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/40 transition-all duration-300">
                <Save className="w-5 h-5" />
                <span className="tracking-wide">Guardar Inventario</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 p-6 max-w-[1600px] mx-auto">
        {categories.map(category => (
          <div key={category} className="mb-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-px flex-1 bg-gradient-to-r from-transparent via-emerald-400/30 to-transparent" />
              <h2 className="text-xl text-emerald-300/80 tracking-widest uppercase">{category}</h2>
              <div className="h-px flex-1 bg-gradient-to-r from-transparent via-emerald-400/30 to-transparent" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {inventory.filter(item => item.category === category).map(item => {
                const difference = getDifference(item);
                const isDifferent = difference !== 0;

                return (
                  <div
                    key={item.id}
                    className={`relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-emerald-950/20 to-black/50 border ${isDifferent ? 'border-yellow-400/30' : 'border-emerald-400/20'} rounded-2xl overflow-hidden shadow-xl p-6`}
                  >
                    <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-emerald-400/40 to-transparent" />

                    {/* Product name */}
                    <h3 className="text-white text-lg mb-4 tracking-wide">{item.product}</h3>

                    {/* Counters */}
                    <div className="space-y-4">
                      {/* Initial */}
                      <div className="flex items-center justify-between">
                        <span className="text-emerald-300/60 text-sm">📦 Al inicio había</span>
                        <div className="px-4 py-2 bg-black/40 rounded-lg border border-emerald-400/20">
                          <span className="text-emerald-300 font-mono text-lg">{item.initial}</span>
                        </div>
                      </div>

                      {/* Final with controls */}
                      <div className="flex items-center justify-between">
                        <span className="text-emerald-300/60 text-sm">📊 Ahora quedan</span>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => updateFinal(item.id, item.final - 1)}
                            className="w-8 h-8 bg-red-600/20 hover:bg-red-600/40 border border-red-400/30 rounded-lg flex items-center justify-center transition-all"
                          >
                            <Minus className="w-4 h-4 text-red-400" />
                          </button>
                          <div className="px-4 py-2 bg-black/60 rounded-lg border border-emerald-400/30 min-w-[60px] text-center">
                            <span className="text-emerald-400 font-mono text-lg">{item.final}</span>
                          </div>
                          <button
                            onClick={() => updateFinal(item.id, item.final + 1)}
                            className="w-8 h-8 bg-emerald-600/20 hover:bg-emerald-600/40 border border-emerald-400/30 rounded-lg flex items-center justify-center transition-all"
                          >
                            <Plus className="w-4 h-4 text-emerald-400" />
                          </button>
                        </div>
                      </div>

                      {/* Difference */}
                      <div className="pt-3 border-t border-emerald-400/10">
                        <div className="flex items-center justify-between">
                          <span className="text-emerald-300/60 text-sm">📉 Se vendieron/usaron</span>
                          <div className={`px-4 py-2 rounded-lg border ${
                            isDifferent
                              ? 'bg-yellow-600/20 border-yellow-400/30'
                              : 'bg-emerald-600/20 border-emerald-400/30'
                          }`}>
                            <span className={`font-mono text-lg ${
                              isDifferent ? 'text-yellow-400' : 'text-emerald-400'
                            }`}>
                              {difference > 0 ? '-' : difference < 0 ? '+' : ''}{Math.abs(difference)}
                            </span>
                          </div>
                        </div>
                        {isDifferent && (
                          <p className="text-yellow-400/60 text-xs mt-2">
                            {difference > 0 ? '✅ Se vendieron o usaron' : '➕ Se agregaron más al inventario'}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}

        {/* Summary */}
        <div className="relative backdrop-blur-xl bg-gradient-to-br from-black/60 via-emerald-950/30 to-black/60 border border-emerald-400/20 rounded-2xl overflow-hidden shadow-2xl p-6 mt-8">
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-emerald-400/40 to-transparent" />

          <h3 className="text-emerald-100 text-xl mb-4 tracking-wide">📊 Resumen del Inventario</h3>

          <div className="grid grid-cols-3 gap-6">
            <div className="bg-black/40 p-4 rounded-lg border border-emerald-400/20">
              <p className="text-emerald-300/60 text-sm mb-1">Productos en total</p>
              <p className="text-3xl text-emerald-400 font-mono">{inventory.length}</p>
            </div>
            <div className="bg-black/40 p-4 rounded-lg border border-yellow-400/20">
              <p className="text-yellow-300/60 text-sm mb-1">Que se vendieron</p>
              <p className="text-3xl text-yellow-400 font-mono">
                {inventory.filter(item => getDifference(item) !== 0).length}
              </p>
            </div>
            <div className="bg-black/40 p-4 rounded-lg border border-emerald-400/20">
              <p className="text-emerald-300/60 text-sm mb-1">Sin vender</p>
              <p className="text-3xl text-emerald-400 font-mono">
                {inventory.filter(item => getDifference(item) === 0).length}
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Add Product Modal */}
      {showAddProduct && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-6">
          <div className="relative w-full max-w-md bg-gradient-to-br from-black/90 via-purple-950/40 to-black/90 border border-purple-400/30 rounded-2xl shadow-2xl">
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-purple-400/40 to-transparent" />

            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl text-purple-100 tracking-wide">Añadir Nuevo Producto</h2>
                <button
                  onClick={() => setShowAddProduct(false)}
                  className="w-8 h-8 bg-red-600/20 hover:bg-red-600/40 border border-red-400/30 rounded-lg flex items-center justify-center transition-all"
                >
                  <X className="w-4 h-4 text-red-400" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-purple-300/60 text-sm mb-2">Nombre del Producto</label>
                  <input
                    type="text"
                    value={newProduct.name}
                    onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                    placeholder="Ej: Agua Mineral 500ml"
                    className="w-full px-4 py-3 bg-black/60 border border-purple-400/30 rounded-lg text-white placeholder:text-gray-600 focus:outline-none focus:border-purple-400/60 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-purple-300/60 text-sm mb-2">Categoría</label>
                  <select
                    value={newProduct.category}
                    onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                    className="w-full px-4 py-3 bg-black/60 border border-purple-400/30 rounded-lg text-white focus:outline-none focus:border-purple-400/60 transition-all"
                  >
                    <option value="Bebidas">Bebidas</option>
                    <option value="Alimentos">Alimentos</option>
                  </select>
                </div>

                <div>
                  <label className="block text-purple-300/60 text-sm mb-2">Cantidad Inicial</label>
                  <input
                    type="number"
                    value={newProduct.initial || ''}
                    onChange={(e) => setNewProduct({ ...newProduct, initial: parseInt(e.target.value) || 0 })}
                    placeholder="0"
                    className="w-full px-4 py-3 bg-black/60 border border-purple-400/30 rounded-lg text-white placeholder:text-gray-600 focus:outline-none focus:border-purple-400/60 transition-all"
                  />
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setShowAddProduct(false)}
                  className="flex-1 px-4 py-3 bg-black/60 hover:bg-black/80 border border-purple-400/20 hover:border-purple-400/40 text-purple-200 rounded-lg transition-all"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleAddProduct}
                  disabled={!newProduct.name || newProduct.initial <= 0}
                  className="flex-1 px-4 py-3 bg-gradient-to-r from-purple-600/80 to-purple-700/80 hover:from-purple-600 hover:to-purple-700 disabled:from-gray-600/40 disabled:to-gray-700/40 disabled:cursor-not-allowed text-white rounded-lg transition-all flex items-center justify-center gap-2"
                >
                  <Plus className="w-5 h-5" />
                  Añadir
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
