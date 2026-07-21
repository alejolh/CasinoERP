import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { ChefHat, Clock, LogOut, Save, CheckCircle, PackageCheck } from 'lucide-react';

interface Product {
  id: number;
  name: string;
  emoji: string;
  quantity: string;
}

export default function KitchenDashboard() {
  const navigate = useNavigate();
  const [userName] = useState('María López');
  const [currentTime, setCurrentTime] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);

  const [products, setProducts] = useState<Product[]>([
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
  ]);

  // Update current time every second
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const timeString = now.toLocaleTimeString('es-CO', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });
      setCurrentTime(timeString);
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleQuantityChange = (id: number, value: string) => {
    // Solo permitir números
    if (value === '' || /^\d+$/.test(value)) {
      setProducts(products.map(p =>
        p.id === id ? { ...p, quantity: value } : p
      ));
    }
  };

  const handleSaveCount = () => {
    // Verificar que al menos un producto tenga cantidad
    const hasData = products.some(p => p.quantity !== '');

    if (!hasData) {
      alert('⚠️ Por favor, cuenta al menos un producto antes de guardar.');
      return;
    }

    // Mostrar mensaje de éxito
    setShowSuccess(true);

    // Log para simular guardado
    console.log('Conteo guardado:', products.filter(p => p.quantity !== ''));

    // Ocultar mensaje después de 3 segundos
    setTimeout(() => {
      setShowSuccess(false);
    }, 3000);
  };

  // Contar cuántos productos tienen cantidad registrada
  const countedProducts = products.filter(p => p.quantity !== '').length;

  return (
    <div className="min-h-screen bg-black overflow-auto">
      {/* Animated background */}
      <div className="fixed inset-0 bg-gradient-to-br from-purple-950 via-black to-emerald-950">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-emerald-600/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-2xl bg-black/60 border-b border-purple-500/20">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 bg-gradient-to-br from-purple-600/30 to-emerald-600/30 rounded-xl flex items-center justify-center border border-purple-400/30">
                  <ChefHat className="w-7 h-7 text-purple-400" />
                </div>
                <div>
                  <h1 className="text-2xl text-purple-100 tracking-wide">Conteo de Inventario – Cocina</h1>
                  <p className="text-purple-300/50 text-sm">Registro de productos en nevera y congelador</p>
                </div>
              </div>

              <div className="h-12 w-px bg-purple-400/20" />

              <div className="flex items-center gap-2">
                <div className="w-10 h-10 bg-purple-600/20 rounded-lg flex items-center justify-center border border-purple-400/30">
                  <Clock className="w-5 h-5 text-purple-400" />
                </div>
                <div>
                  <p className="text-purple-300/60 text-xs">Hora Actual</p>
                  <p className="text-purple-100 font-mono font-medium text-lg">{currentTime}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="w-10 h-10 bg-emerald-600/20 rounded-lg flex items-center justify-center border border-emerald-400/30">
                  <ChefHat className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                  <p className="text-emerald-300/60 text-xs">Personal de Cocina</p>
                  <p className="text-emerald-100 font-medium">{userName}</p>
                </div>
              </div>
            </div>

            <button
              onClick={() => navigate('/')}
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-red-600/80 to-red-700/80 hover:from-red-600 hover:to-red-700 text-white rounded-lg shadow-lg shadow-red-500/20 hover:shadow-red-500/40 transition-all duration-300"
            >
              <LogOut className="w-5 h-5" />
              <span className="tracking-wide">Salir</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 p-6 max-w-4xl mx-auto">

        {/* Progress indicator */}
        <div className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-purple-950/30 to-black/50 border border-purple-400/30 rounded-2xl overflow-hidden shadow-xl mb-6">
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-purple-400/40 to-transparent" />

          <div className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <PackageCheck className="w-6 h-6 text-purple-400" />
                <div>
                  <p className="text-purple-200 text-lg">Progreso del Conteo</p>
                  <p className="text-purple-400/60 text-sm">Productos contados</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-4xl font-bold text-purple-400 font-mono">{countedProducts}/{products.length}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Success Message */}
        {showSuccess && (
          <div className="relative backdrop-blur-xl bg-gradient-to-br from-emerald-900/90 via-emerald-950/60 to-emerald-900/90 border-2 border-emerald-400/50 rounded-2xl overflow-hidden shadow-2xl mb-6 animate-pulse">
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-emerald-400/60 to-transparent" />

            <div className="p-6">
              <div className="flex items-center justify-center gap-3">
                <CheckCircle className="w-8 h-8 text-emerald-400" />
                <p className="text-2xl text-emerald-100 font-medium">✓ Conteo registrado correctamente</p>
              </div>
            </div>
          </div>
        )}

        {/* Instructions */}
        <div className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-emerald-950/20 to-black/50 border border-emerald-400/20 rounded-2xl overflow-hidden shadow-xl mb-6">
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-emerald-400/40 to-transparent" />

          <div className="p-6">
            <p className="text-emerald-200 text-lg text-center">
              💡 <span className="font-medium">Instrucciones:</span> Cuenta físicamente cada producto en la nevera y congelador, luego escribe la cantidad en cada casilla.
            </p>
          </div>
        </div>

        {/* Product List - Checklist Style */}
        <div className="space-y-4 mb-8">
          {products.map((product, index) => (
            <div
              key={product.id}
              className={`relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-purple-950/20 to-black/50 border rounded-2xl overflow-hidden shadow-xl transition-all duration-300 ${
                product.quantity !== ''
                  ? 'border-emerald-400/40 bg-gradient-to-br from-emerald-950/20 via-black/50 to-emerald-950/20'
                  : 'border-purple-400/20 hover:border-purple-400/40'
              }`}
            >
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-purple-400/40 to-transparent" />

              <div className="p-6">
                <div className="flex items-center justify-between gap-6">
                  {/* Product info */}
                  <div className="flex items-center gap-4 flex-1">
                    <div className="w-14 h-14 bg-purple-600/20 rounded-xl flex items-center justify-center border border-purple-400/30 text-3xl">
                      {product.emoji}
                    </div>
                    <div>
                      <p className="text-purple-100 text-xl font-medium">{product.name}</p>
                      <p className="text-purple-400/60 text-sm">Producto #{index + 1}</p>
                    </div>
                  </div>

                  {/* Quantity input */}
                  <div className="w-48">
                    <label className="block text-purple-300/60 text-sm mb-2">Cantidad</label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={product.quantity}
                      onChange={(e) => handleQuantityChange(product.id, e.target.value)}
                      placeholder="0"
                      className="w-full px-6 py-4 bg-black/60 border-2 border-purple-400/30 focus:border-purple-400/60 rounded-xl text-white text-3xl font-mono text-center placeholder:text-gray-600 focus:outline-none transition-all"
                    />
                  </div>

                  {/* Checkmark if filled */}
                  {product.quantity !== '' && (
                    <div className="w-12 h-12 bg-emerald-600/20 rounded-full flex items-center justify-center border-2 border-emerald-400/40">
                      <CheckCircle className="w-6 h-6 text-emerald-400" />
                    </div>
                  )}
                </div>
              </div>

              <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-purple-400/40 to-transparent" />
            </div>
          ))}
        </div>

        {/* Save Button */}
        <div className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-purple-950/30 to-black/50 border border-purple-400/30 rounded-2xl overflow-hidden shadow-2xl">
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-purple-400/40 to-transparent" />

          <div className="p-6">
            <button
              onClick={handleSaveCount}
              className="group relative w-full overflow-hidden bg-gradient-to-r from-purple-600/90 via-emerald-600/90 to-purple-600/90 hover:from-purple-600 hover:via-emerald-600 hover:to-purple-600 text-white rounded-xl shadow-2xl shadow-purple-500/30 hover:shadow-purple-500/50 transition-all duration-300 p-8"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
              <div className="relative flex flex-col items-center gap-4">
                <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                  <Save className="w-8 h-8" />
                </div>
                <span className="text-3xl font-bold tracking-wide">Guardar Conteo</span>
                <span className="text-purple-200/60 text-sm">Los números se registrarán en el sistema</span>
              </div>
            </button>

            <p className="text-center text-purple-400/60 text-sm mt-4">
              💾 Recuerda guardar después de contar todos los productos
            </p>
          </div>

          <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-purple-400/40 to-transparent" />
        </div>
      </main>
    </div>
  );
}
