import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { Package, ArrowLeft, Save, Plus, Minus, X } from 'lucide-react';
import { fetchInventory, saveInventoryItem, type InventoryItem } from '../services/operations';

export default function InventoryControl() {
  const navigate = useNavigate();
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [apiError, setApiError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [showAddProduct, setShowAddProduct] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: '',
    category: 'Bebidas',
    initial: 0,
  });

  useEffect(() => {
    (async () => {
      try {
        setApiError(null);
        setInventory(await fetchInventory());
      } catch (err) {
        setApiError(err instanceof Error ? err.message : 'No se pudo cargar inventario');
      }
    })();
  }, []);

  const updateFinal = (id: number, value: number) => {
    setInventory(inventory.map((item) => (item.id === id ? { ...item, final: Math.max(0, value) } : item)));
  };

  const getDifference = (item: InventoryItem) => item.initial - item.final;

  const handleAddProduct = async () => {
    if (!newProduct.name || newProduct.initial <= 0) return;
    try {
      setApiError(null);
      const created = await saveInventoryItem({
        id: 0,
        product: newProduct.name,
        category: newProduct.category,
        initial: newProduct.initial,
        final: newProduct.initial,
      });
      setInventory([...inventory, created]);
      setNewProduct({ name: '', category: 'Bebidas', initial: 0 });
      setShowAddProduct(false);
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'No se pudo añadir producto');
    }
  };

  const handleSaveInventory = async () => {
    try {
      setSaving(true);
      setApiError(null);
      const saved: InventoryItem[] = [];
      for (const item of inventory) {
        saved.push(await saveInventoryItem(item));
      }
      setInventory(saved);
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'No se pudo guardar el inventario');
    } finally {
      setSaving(false);
    }
  };

  const categories = Array.from(new Set(inventory.map((item) => item.category)));

  return (
    <div className="min-h-screen bg-black overflow-auto">
      <div className="fixed inset-0 bg-gradient-to-br from-purple-950 via-black to-emerald-950">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-emerald-600/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
      </div>

      <header className="sticky top-0 z-50 backdrop-blur-2xl bg-black/60 border-b border-emerald-500/20">
        {apiError && (
          <div className="px-6 py-2 bg-red-900/80 text-red-100 text-sm">{apiError}</div>
        )}
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/cashier')}
                className="flex items-center gap-2 px-4 py-2 bg-black/40 hover:bg-black/60 border border-emerald-400/20 hover:border-emerald-400/40 rounded-lg transition-all"
              >
                <ArrowLeft className="w-5 h-5 text-emerald-400" />
                <span className="text-emerald-300">Volver</span>
              </button>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-600 to-teal-600 flex items-center justify-center">
                  <Package className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl text-white tracking-wide">Control de Inventario</h1>
                  <p className="text-emerald-300/50 text-sm">Persistido en PostgreSQL por día operativo</p>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowAddProduct(true)}
                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600/80 to-purple-700/80 text-white rounded-lg"
              >
                <Plus className="w-5 h-5" />
                <span>Añadir Producto</span>
              </button>
              <button
                onClick={handleSaveInventory}
                disabled={saving}
                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-emerald-600/80 to-emerald-700/80 text-white rounded-lg disabled:opacity-50"
              >
                <Save className="w-5 h-5" />
                <span>{saving ? 'Guardando…' : 'Guardar Inventario'}</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="relative z-10 p-6 max-w-[1600px] mx-auto">
        {categories.map((category) => (
          <div key={category} className="mb-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-px flex-1 bg-gradient-to-r from-transparent via-emerald-400/30 to-transparent" />
              <h2 className="text-xl text-emerald-300/80 tracking-widest uppercase">{category}</h2>
              <div className="h-px flex-1 bg-gradient-to-r from-transparent via-emerald-400/30 to-transparent" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {inventory
                .filter((item) => item.category === category)
                .map((item) => {
                  const difference = getDifference(item);
                  const isDifferent = difference !== 0;
                  return (
                    <div
                      key={item.id}
                      className="p-4 backdrop-blur-xl bg-black/40 border border-emerald-400/20 rounded-xl"
                    >
                      <p className="text-white font-medium mb-3">{item.product}</p>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-emerald-300/60 text-sm">Inicial: {item.initial}</span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => updateFinal(item.id, item.final - 1)}
                            className="p-1 border border-emerald-400/30 rounded"
                          >
                            <Minus className="w-4 h-4 text-emerald-300" />
                          </button>
                          <input
                            type="number"
                            value={item.final}
                            onChange={(e) => updateFinal(item.id, parseInt(e.target.value, 10) || 0)}
                            className="w-16 text-center bg-black/60 border border-emerald-400/30 rounded text-white"
                          />
                          <button
                            type="button"
                            onClick={() => updateFinal(item.id, item.final + 1)}
                            className="p-1 border border-emerald-400/30 rounded"
                          >
                            <Plus className="w-4 h-4 text-emerald-300" />
                          </button>
                        </div>
                      </div>
                      {isDifferent && (
                        <p className={`text-sm ${difference > 0 ? 'text-yellow-400' : 'text-red-400'}`}>
                          Diferencia: {difference > 0 ? '-' : '+'}
                          {Math.abs(difference)}
                        </p>
                      )}
                    </div>
                  );
                })}
            </div>
          </div>
        ))}
      </main>

      {showAddProduct && (
        <div className="fixed inset-0 z-[100] bg-black/70 flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-emerald-400/30 rounded-xl p-6 w-full max-w-md space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-white text-lg">Nuevo producto</h3>
              <button type="button" onClick={() => setShowAddProduct(false)}>
                <X className="w-5 h-5 text-white" />
              </button>
            </div>
            <input
              className="w-full px-3 py-2 bg-black border border-emerald-400/30 rounded text-white"
              placeholder="Nombre"
              value={newProduct.name}
              onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
            />
            <input
              className="w-full px-3 py-2 bg-black border border-emerald-400/30 rounded text-white"
              placeholder="Categoría"
              value={newProduct.category}
              onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
            />
            <input
              type="number"
              className="w-full px-3 py-2 bg-black border border-emerald-400/30 rounded text-white"
              placeholder="Cantidad inicial"
              value={newProduct.initial || ''}
              onChange={(e) => setNewProduct({ ...newProduct, initial: parseInt(e.target.value, 10) || 0 })}
            />
            <button
              type="button"
              onClick={handleAddProduct}
              className="w-full py-2 bg-emerald-600 text-white rounded"
            >
              Guardar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
