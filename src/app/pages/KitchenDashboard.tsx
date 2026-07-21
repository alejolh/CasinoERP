import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { ChefHat, Clock, LogOut, Save, CheckCircle } from 'lucide-react';
import { clearStoredSession, getStoredSession } from '../services/auth';
import { fetchKitchen, saveKitchen } from '../services/operations';

interface Product {
  id: number;
  name: string;
  emoji: string;
  quantity: string;
}

const DEFAULT_PRODUCTS: Product[] = [
  { id: 1, name: 'Gaseosa Coca-Cola', emoji: '🥤', quantity: '' },
  { id: 2, name: 'Gaseosa Postobón', emoji: '🥤', quantity: '' },
  { id: 3, name: 'Agua Embotellada', emoji: '💧', quantity: '' },
  { id: 4, name: 'Cerveza', emoji: '🍺', quantity: '' },
  { id: 5, name: 'Hielo (Bolsas)', emoji: '🧊', quantity: '' },
  { id: 6, name: 'Snacks (Paquetes)', emoji: '🍿', quantity: '' },
  { id: 7, name: 'Empanadas', emoji: '🥟', quantity: '' },
  { id: 8, name: 'Chorizos', emoji: '🌭', quantity: '' },
  { id: 9, name: 'Jugos', emoji: '🧃', quantity: '' },
  { id: 10, name: 'Sándwiches', emoji: '🥪', quantity: '' },
];

export default function KitchenDashboard() {
  const navigate = useNavigate();
  const session = getStoredSession();
  const [userName] = useState(session?.name || session?.username || 'Cocina');
  const [currentTime, setCurrentTime] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [products, setProducts] = useState<Product[]>(DEFAULT_PRODUCTS);

  useEffect(() => {
    const updateTime = () => {
      setCurrentTime(
        new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const data = await fetchKitchen();
        const nevera = data.nevera || [];
        if (nevera.length > 0) {
          setProducts(
            nevera.map((item, idx) => ({
              id: idx + 1,
              name: item.name,
              emoji: item.emoji || '📦',
              quantity: String(item.count ?? ''),
            })),
          );
        }
      } catch (err) {
        setApiError(err instanceof Error ? err.message : 'No se pudo cargar cocina');
      }
    })();
  }, []);

  const handleQuantityChange = (id: number, value: string) => {
    if (value === '' || /^\d+$/.test(value)) {
      setProducts(products.map((p) => (p.id === id ? { ...p, quantity: value } : p)));
    }
  };

  const handleSaveCount = async () => {
    const hasData = products.some((p) => p.quantity !== '');
    if (!hasData) {
      alert('Por favor, cuenta al menos un producto antes de guardar.');
      return;
    }
    try {
      setApiError(null);
      const nevera = products
        .filter((p) => p.quantity !== '')
        .map((p) => ({ name: p.name, emoji: p.emoji, count: parseInt(p.quantity, 10) || 0 }));
      await saveKitchen(nevera, []);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'No se pudo guardar el conteo');
    }
  };

  const countedProducts = products.filter((p) => p.quantity !== '').length;

  return (
    <div className="min-h-screen bg-black overflow-auto">
      <div className="fixed inset-0 bg-gradient-to-br from-orange-950 via-black to-amber-950" />
      <header className="sticky top-0 z-50 backdrop-blur-2xl bg-black/60 border-b border-orange-500/20">
        {apiError && <div className="px-6 py-2 bg-red-900/80 text-red-100 text-sm">{apiError}</div>}
        <div className="px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <ChefHat className="w-8 h-8 text-orange-400" />
            <div>
              <h1 className="text-white text-xl">{userName}</h1>
              <p className="text-orange-300/60 text-sm flex items-center gap-2">
                <Clock className="w-4 h-4" /> {currentTime}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              clearStoredSession();
              navigate('/');
            }}
            className="flex items-center gap-2 px-4 py-2 border border-orange-400/30 rounded-lg text-orange-200"
          >
            <LogOut className="w-4 h-4" /> Salir
          </button>
        </div>
      </header>

      <main className="relative z-10 p-6 max-w-4xl mx-auto space-y-4">
        {showSuccess && (
          <div className="flex items-center gap-2 p-3 bg-emerald-900/50 border border-emerald-400/30 rounded-lg text-emerald-200">
            <CheckCircle className="w-5 h-5" /> Conteo guardado en PostgreSQL
          </div>
        )}
        <p className="text-orange-200/70 text-sm">Productos contados: {countedProducts}</p>
        <div className="grid gap-3">
          {products.map((product) => (
            <div key={product.id} className="flex items-center gap-4 p-4 bg-black/40 border border-orange-400/20 rounded-xl">
              <span className="text-2xl">{product.emoji}</span>
              <span className="flex-1 text-white">{product.name}</span>
              <input
                className="w-24 px-3 py-2 bg-black/60 border border-orange-400/30 rounded text-white text-center"
                value={product.quantity}
                onChange={(e) => handleQuantityChange(product.id, e.target.value)}
                placeholder="0"
              />
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={handleSaveCount}
          className="w-full py-3 bg-orange-600 hover:bg-orange-500 text-white rounded-xl flex items-center justify-center gap-2"
        >
          <Save className="w-5 h-5" /> Guardar conteo
        </button>
      </main>
    </div>
  );
}
