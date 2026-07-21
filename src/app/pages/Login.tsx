import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Mail, Lock, Shield, Wallet, DollarSign, Users, ChefHat, LayoutDashboard } from 'lucide-react';
import { ImageWithFallback } from '../components/figma/ImageWithFallback';
import CasinoLogo from '../components/CasinoLogo';

export default function Login() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [showRoleSelect, setShowRoleSelect] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Login attempt:', formData);
    // Show role selection after login
    setShowRoleSelect(true);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className="relative size-full flex items-center justify-center overflow-hidden bg-black">
      {/* Animated background gradients */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-950 via-black to-emerald-950" />
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-emerald-600/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-fuchsia-600/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
      </div>

      {/* Casino texture overlay */}
      <div className="absolute inset-0">
        <ImageWithFallback
          src="https://images.unsplash.com/photo-1552749412-02bd58bcff5f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1920"
          alt="Casino background"
          className="w-full h-full object-cover opacity-10 blur-md"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-purple-950/40 to-black/80" />
      </div>

      {/* Decorative neon lines */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-purple-500 to-transparent opacity-30" />
        <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-emerald-500 to-transparent opacity-30" />
      </div>

      {/* Main login container */}
      <div className="relative z-10 w-full max-w-md px-6">
        {/* Outer glow container */}
        <div className="relative">
          {/* Neon glow effects */}
          <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 via-fuchsia-600 to-emerald-600 rounded-2xl blur-2xl opacity-20 animate-pulse" />

          {/* Glassmorphism card */}
          <div className="relative backdrop-blur-3xl bg-gradient-to-br from-black/60 via-purple-950/20 to-black/60 border border-purple-400/15 rounded-3xl shadow-2xl overflow-hidden">
            {/* Top neon accent */}
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-purple-300/30 to-emerald-300/30" />

            {/* Inner glow effects - more subtle */}
            <div className="absolute -top-32 -left-32 w-72 h-72 bg-purple-500/10 rounded-full blur-3xl" />
            <div className="absolute -bottom-32 -right-32 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-fuchsia-500/5 rounded-full blur-3xl" />

            <div className="relative p-8">
              {/* Logo and branding */}
              <div className="flex flex-col items-center mb-10">
                {/* Poker chips logo */}
                <div className="relative mb-7">
                  <div className="absolute inset-0 bg-gradient-to-r from-purple-500 via-emerald-500 to-red-500 blur-3xl opacity-30 animate-pulse" style={{ animationDuration: '3s' }} />
                  <div className="relative">
                    <CasinoLogo className="w-48 h-24 drop-shadow-[0_0_25px_rgba(168,85,247,0.5)]" />
                  </div>
                </div>

                {/* Brand name with neon typography */}
                <div className="flex flex-col items-center gap-3">
                  <div className="flex items-center gap-3">
                    <span className="text-sm tracking-[0.25em] text-emerald-300/60 uppercase font-light">ERP</span>
                    <h1 className="text-[2.75rem] tracking-[0.15em] bg-gradient-to-r from-purple-200 via-fuchsia-100 to-emerald-200 bg-clip-text text-transparent drop-shadow-[0_0_15px_rgba(168,85,247,0.4)] font-light">
                      C<span className="text-emerald-200">A</span>SINO
                    </h1>
                  </div>

                  {/* Decorative line */}
                  <div className="w-32 h-px bg-gradient-to-r from-transparent via-purple-400/40 to-transparent" />

                  {/* Subtitle with dots separator */}
                  <div className="flex items-center gap-2.5 text-[11px] text-purple-200/50 tracking-[0.15em] uppercase font-light">
                    <span>Gestión</span>
                    <div className="w-1 h-1 bg-emerald-300/50 rounded-full" />
                    <span>Control</span>
                    <div className="w-1 h-1 bg-purple-300/50 rounded-full" />
                    <span>Rentabilidad</span>
                  </div>
                </div>
              </div>

              {/* Role selection or Login form */}
              {showRoleSelect ? (
                <div className="space-y-4">
                  <div className="text-center mb-6">
                    <h3 className="text-xl text-purple-100 mb-2">Selecciona tu Rol</h3>
                    <p className="text-purple-300/50 text-sm">¿Cómo quieres ingresar al sistema?</p>
                  </div>

                  <button
                    onClick={() => navigate('/cashier')}
                    className="w-full p-6 bg-gradient-to-r from-emerald-600/20 to-emerald-700/20 hover:from-emerald-600/40 hover:to-emerald-700/40 border border-emerald-400/30 hover:border-emerald-400/50 rounded-xl transition-all duration-300 group"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-emerald-600/30 rounded-xl flex items-center justify-center border border-emerald-400/40 group-hover:scale-110 transition-transform">
                        <DollarSign className="w-7 h-7 text-emerald-400" />
                      </div>
                      <div className="text-left">
                        <h4 className="text-lg text-emerald-100 font-medium">Soy Cajera</h4>
                        <p className="text-emerald-300/60 text-sm">Gestión de efectivo y turnos</p>
                      </div>
                    </div>
                  </button>

                  <button
                    onClick={() => navigate('/promoter')}
                    className="w-full p-6 bg-gradient-to-r from-purple-600/20 to-purple-700/20 hover:from-purple-600/40 hover:to-purple-700/40 border border-purple-400/30 hover:border-purple-400/50 rounded-xl transition-all duration-300 group"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-purple-600/30 rounded-xl flex items-center justify-center border border-purple-400/40 group-hover:scale-110 transition-transform">
                        <Wallet className="w-7 h-7 text-purple-400" />
                      </div>
                      <div className="text-left">
                        <h4 className="text-lg text-purple-100 font-medium">Soy Promotor</h4>
                        <p className="text-purple-300/60 text-sm">Control de premios y canguro</p>
                      </div>
                    </div>
                  </button>

                  <button
                    onClick={() => navigate('/doorkeeper')}
                    className="w-full p-6 bg-gradient-to-r from-cyan-600/20 to-cyan-700/20 hover:from-cyan-600/40 hover:to-cyan-700/40 border border-cyan-400/30 hover:border-cyan-400/50 rounded-xl transition-all duration-300 group"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-cyan-600/30 rounded-xl flex items-center justify-center border border-cyan-400/40 group-hover:scale-110 transition-transform">
                        <Users className="w-7 h-7 text-cyan-400" />
                      </div>
                      <div className="text-left">
                        <h4 className="text-lg text-cyan-100 font-medium">Soy Portero</h4>
                        <p className="text-cyan-300/60 text-sm">Control de ingreso de clientes</p>
                      </div>
                    </div>
                  </button>

                  <button
                    onClick={() => navigate('/kitchen')}
                    className="w-full p-6 bg-gradient-to-r from-green-600/20 to-green-700/20 hover:from-green-600/40 hover:to-green-700/40 border border-green-400/30 hover:border-green-400/50 rounded-xl transition-all duration-300 group"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-green-600/30 rounded-xl flex items-center justify-center border border-green-400/40 group-hover:scale-110 transition-transform">
                        <ChefHat className="w-7 h-7 text-green-400" />
                      </div>
                      <div className="text-left">
                        <h4 className="text-lg text-green-100 font-medium">Soy Cocina</h4>
                        <p className="text-green-300/60 text-sm">Conteo de inventario de productos</p>
                      </div>
                    </div>
                  </button>

                  <button
                    onClick={() => navigate('/admin')}
                    className="w-full p-6 bg-gradient-to-r from-blue-600/20 to-blue-700/20 hover:from-blue-600/40 hover:to-blue-700/40 border border-blue-400/30 hover:border-blue-400/50 rounded-xl transition-all duration-300 group"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-blue-600/30 rounded-xl flex items-center justify-center border border-blue-400/40 group-hover:scale-110 transition-transform">
                        <LayoutDashboard className="w-7 h-7 text-blue-400" />
                      </div>
                      <div className="text-left">
                        <h4 className="text-lg text-blue-100 font-medium">Soy Administrador</h4>
                        <p className="text-blue-300/60 text-sm">Panel de control y supervisión</p>
                      </div>
                    </div>
                  </button>

                  <button
                    onClick={() => setShowRoleSelect(false)}
                    className="w-full py-3 text-purple-300/60 hover:text-purple-300 text-sm transition-colors"
                  >
                    ← Volver al login
                  </button>
                </div>
              ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Email input */}
                <div className="space-y-2.5">
                  <label htmlFor="email" className="block text-sm text-purple-100/70 tracking-wide font-light ml-1">
                    Correo Electrónico
                  </label>
                  <div className="relative group">
                    <div className="absolute -inset-0.5 bg-gradient-to-r from-purple-500/40 to-emerald-500/40 rounded-xl opacity-0 group-focus-within:opacity-100 blur-sm transition-opacity duration-300" />
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-purple-300/40 group-focus-within:text-purple-300/80 transition-colors duration-300" />
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        className="w-full pl-12 pr-4 py-3.5 bg-black/40 backdrop-blur-sm border border-purple-400/20 rounded-xl text-white placeholder:text-gray-500/60 focus:outline-none focus:border-purple-400/50 focus:bg-black/60 transition-all duration-300 shadow-lg shadow-black/20"
                        placeholder="tu.correo@casino.com"
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Password input */}
                <div className="space-y-2.5">
                  <label htmlFor="password" className="block text-sm text-emerald-100/70 tracking-wide font-light ml-1">
                    Contraseña
                  </label>
                  <div className="relative group">
                    <div className="absolute -inset-0.5 bg-gradient-to-r from-emerald-500/40 to-purple-500/40 rounded-xl opacity-0 group-focus-within:opacity-100 blur-sm transition-opacity duration-300" />
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-emerald-300/40 group-focus-within:text-emerald-300/80 transition-colors duration-300" />
                      <input
                        type="password"
                        id="password"
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        className="w-full pl-12 pr-4 py-3.5 bg-black/40 backdrop-blur-sm border border-emerald-400/20 rounded-xl text-white placeholder:text-gray-500/60 focus:outline-none focus:border-emerald-400/50 focus:bg-black/60 transition-all duration-300 shadow-lg shadow-black/20"
                        placeholder="Ingresa tu contraseña"
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Login button */}
                <button
                  type="submit"
                  className="relative w-full mt-8 py-4 bg-gradient-to-r from-purple-600/90 via-fuchsia-600/90 to-emerald-600/90 hover:from-purple-600 hover:via-fuchsia-600 hover:to-emerald-600 text-white rounded-xl overflow-hidden group shadow-2xl shadow-purple-500/30 hover:shadow-purple-500/50 transition-all duration-500 backdrop-blur-sm"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                  <span className="relative tracking-[0.2em] uppercase flex items-center justify-center gap-3 font-light text-sm">
                    <Shield className="w-5 h-5" />
                    Iniciar Sesión
                    <Shield className="w-5 h-5" />
                  </span>
                </button>
              </form>
              )}

              {/* Forgot password link */}
              {!showRoleSelect && (
              <div className="mt-7 text-center">
                <button
                  type="button"
                  className="text-sm text-purple-200/40 hover:text-emerald-300/80 transition-colors duration-300 font-light tracking-wide"
                >
                  ¿Olvidaste tu contraseña?
                </button>
              </div>
              )}
            </div>

            {/* Bottom neon accent with animation */}
            <div className="relative h-px overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-purple-400/40 via-fuchsia-400/40 to-emerald-400/40" />
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent -translate-x-full animate-[slide_4s_ease-in-out_infinite]" />
            </div>
          </div>
        </div>

        {/* Secure connection indicator with neon */}
        <div className="mt-8 flex items-center justify-center gap-3 text-purple-200/40">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-emerald-400/70 rounded-full animate-pulse shadow-lg shadow-emerald-400/30" />
            <Lock className="w-4 h-4" />
          </div>
          <span className="text-xs tracking-wide font-light">Conexión Segura Encriptada</span>
        </div>
      </div>

      <style>{`
        @keyframes slide {
          0%, 100% {
            transform: translateX(-100%);
          }
          50% {
            transform: translateX(100%);
          }
        }
      `}</style>
    </div>
  );
}
