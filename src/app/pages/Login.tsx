import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { Mail, Lock, Shield } from "lucide-react";
import { ImageWithFallback } from "../components/figma/ImageWithFallback";
import CasinoLogo from "../components/CasinoLogo";
import {
  getStoredSession,
  loginWithCredentials,
  registerAccount,
} from "../services/auth";

type AuthMode = "login" | "register";

export default function Login() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });
  const [registerData, setRegisterData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "cashier",
  });
  const [mode, setMode] = useState<AuthMode>("login");
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const session = getStoredSession();
    if (session) {
      navigate("/" + session.role, { replace: true });
    }
  }, [navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setIsSubmitting(true);

    try {
      const session = await loginWithCredentials(
        formData.username.trim(),
        formData.password,
      );
      if (session.role === "admin") {
        navigate("/admin", { replace: true });
        return;
      }

      if (session.role === "cashier") {
        navigate("/cashier", { replace: true });
        return;
      }

      if (session.role === "promoter" || session.role === "jefe-de-sala") {
        navigate("/promoter", { replace: true });
        return;
      }

      if (session.role === "doorkeeper") {
        navigate("/doorkeeper", { replace: true });
        return;
      }

      if (session.role === "kitchen") {
        navigate("/kitchen", { replace: true });
        return;
      }

      navigate("/cashier", { replace: true });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "No se pudo iniciar sesión",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (registerData.password !== registerData.confirmPassword) {
      setFeedback({ type: "error", text: "Las contraseñas no coinciden." });
      return;
    }

    setIsSubmitting(true);

    try {
      await registerAccount({
        username: registerData.username.trim(),
        email: registerData.email.trim(),
        password: registerData.password,
        role: registerData.role,
      });

      setFeedback({
        type: "success",
        text: "Cuenta creada correctamente. Redirigiendo al inicio de sesión...",
      });
      setFormData((prev) => ({
        ...prev,
        username: registerData.username.trim(),
      }));
      setRegisterData({
        username: "",
        email: "",
        password: "",
        confirmPassword: "",
        role: "cashier",
      });

      window.setTimeout(() => {
        setMode("login");
        setFeedback(null);
      }, 1400);
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "No se pudo crear la cuenta",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLoginChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleRegisterChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    setRegisterData({
      ...registerData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-black">
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-950 via-black to-emerald-950" />
        <div className="absolute top-0 left-1/4 h-72 w-72 rounded-full bg-purple-600/20 blur-3xl animate-pulse" />
        <div
          className="absolute bottom-0 right-1/4 h-72 w-72 rounded-full bg-emerald-600/20 blur-3xl animate-pulse"
          style={{ animationDelay: "1s" }}
        />
        <div
          className="absolute left-1/2 top-1/2 h-[32rem] w-[32rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-fuchsia-600/10 blur-3xl animate-pulse"
          style={{ animationDelay: "2s" }}
        />
      </div>

      <div className="absolute inset-0">
        <ImageWithFallback
          src="https://images.unsplash.com/photo-1552749412-02bd58bcff5f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1920"
          alt="Casino background"
          className="h-full w-full object-cover opacity-10 blur-md"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-purple-950/40 to-black/80" />
      </div>

      <div className="relative z-10 flex min-h-screen items-center justify-center px-3 py-4 sm:px-6 sm:py-6 lg:px-8">
        <div className="relative w-full max-w-6xl overflow-hidden rounded-[2rem] border border-purple-400/20 bg-gradient-to-br from-black/70 via-purple-950/20 to-black/70 shadow-2xl shadow-black/50 backdrop-blur-3xl">
          <div className="absolute inset-0 bg-gradient-to-r from-purple-500/10 via-transparent to-emerald-500/10 pointer-events-none" />
          <div className="grid lg:grid-cols-[1.05fr_0.95fr]">
            <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-10">
              <div className="mx-auto flex w-full max-w-xl flex-col items-center text-center">
                <div className="relative mb-6 sm:mb-8">
                  <div
                    className="absolute inset-0 rounded-full bg-gradient-to-r from-purple-500 via-emerald-500 to-red-500 blur-3xl opacity-30 animate-pulse"
                    style={{ animationDuration: "3s" }}
                  />
                  <CasinoLogo className="relative h-24 w-48 drop-shadow-[0_0_25px_rgba(168,85,247,0.5)] sm:h-28 sm:w-56" />
                </div>

                <div className="flex flex-col items-center gap-3">
                  <div className="flex items-center gap-3">
                    <span className="text-sm uppercase tracking-[0.25em] text-emerald-300/60 font-light">
                      ERP
                    </span>
                    <h1 className="text-[2.2rem] sm:text-[2.75rem] tracking-[0.15em] bg-gradient-to-r from-purple-200 via-fuchsia-100 to-emerald-200 bg-clip-text text-transparent drop-shadow-[0_0_15px_rgba(168,85,247,0.4)] font-light">
                      C<span className="text-emerald-200">A</span>SINO
                    </h1>
                  </div>
                  <div className="h-px w-24 bg-gradient-to-r from-transparent via-purple-400/40 to-transparent" />
                  <div className="flex flex-wrap items-center justify-center gap-2.5 text-[10px] sm:text-[11px] uppercase tracking-[0.15em] text-purple-200/50 font-light">
                    <span>Gestión</span>
                    <div className="h-1 w-1 rounded-full bg-emerald-300/50" />
                    <span>Control</span>
                    <div className="h-1 w-1 rounded-full bg-purple-300/50" />
                    <span>Rentabilidad</span>
                  </div>
                </div>

                <div className="mt-8 w-full rounded-2xl border border-purple-400/20 bg-black/30 p-4 text-left text-sm text-purple-100/70 sm:p-5">
                  <p className="font-medium text-purple-100">
                    Acceso seguro para cada rol del casino
                  </p>
                  <p className="mt-2 leading-6 text-purple-200/60">
                    Administra operaciones, cierres, inventario y turnos desde
                    una sola experiencia con controles de acceso real.
                  </p>
                </div>
              </div>
            </div>

            <div className="border-t border-purple-400/20 bg-black/20 p-6 sm:p-8 lg:border-l lg:border-t-0 lg:p-10">
              <div className="mx-auto flex w-full max-w-md flex-col">
                <div className="mb-6 flex rounded-2xl border border-purple-400/20 bg-black/30 p-1">
                  <button
                    type="button"
                    onClick={() => {
                      setMode("login");
                      setFeedback(null);
                    }}
                    className={`flex-1 rounded-xl px-4 py-3 text-sm font-medium transition-all ${mode === "login" ? "bg-gradient-to-r from-purple-600/80 to-emerald-600/80 text-white shadow-lg shadow-purple-500/20" : "text-purple-200/70 hover:text-white"}`}
                  >
                    Iniciar sesión
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMode("register");
                      setFeedback(null);
                    }}
                    className={`flex-1 rounded-xl px-4 py-3 text-sm font-medium transition-all ${mode === "register" ? "bg-gradient-to-r from-purple-600/80 to-emerald-600/80 text-white shadow-lg shadow-purple-500/20" : "text-purple-200/70 hover:text-white"}`}
                  >
                    Crear cuenta
                  </button>
                </div>

                {feedback && (
                  <div
                    className={`mb-4 rounded-xl border px-4 py-3 text-sm ${feedback.type === "success" ? "border-emerald-400/40 bg-emerald-500/10 text-emerald-200" : "border-red-400/40 bg-red-500/10 text-red-200"}`}
                  >
                    {feedback.text}
                  </div>
                )}

                {mode === "login" ? (
                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="space-y-2.5">
                      <label
                        htmlFor="username"
                        className="ml-1 block text-sm font-light tracking-wide text-purple-100/70"
                      >
                        Usuario
                      </label>
                      <div className="group relative">
                        <div className="absolute -inset-0.5 rounded-xl bg-gradient-to-r from-purple-500/40 to-emerald-500/40 opacity-0 blur-sm transition-opacity duration-300 group-focus-within:opacity-100" />
                        <div className="relative">
                          <Mail className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-purple-300/40 transition-colors duration-300 group-focus-within:text-purple-300/80" />
                          <input
                            type="text"
                            id="username"
                            name="username"
                            value={formData.username}
                            onChange={handleLoginChange}
                            className="w-full rounded-xl border border-purple-400/20 bg-black/40 py-3.5 pl-12 pr-4 text-white placeholder:text-gray-500/60 shadow-lg shadow-black/20 transition-all duration-300 focus:border-purple-400/50 focus:bg-black/60 focus:outline-none"
                            placeholder="usuario o correo@casino.com"
                            autoComplete="username"
                            required
                          />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      <label
                        htmlFor="password"
                        className="ml-1 block text-sm font-light tracking-wide text-emerald-100/70"
                      >
                        Contraseña
                      </label>
                      <div className="group relative">
                        <div className="absolute -inset-0.5 rounded-xl bg-gradient-to-r from-emerald-500/40 to-purple-500/40 opacity-0 blur-sm transition-opacity duration-300 group-focus-within:opacity-100" />
                        <div className="relative">
                          <Lock className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-emerald-300/40 transition-colors duration-300 group-focus-within:text-emerald-300/80" />
                          <input
                            type="password"
                            id="password"
                            name="password"
                            value={formData.password}
                            onChange={handleLoginChange}
                            className="w-full rounded-xl border border-emerald-400/20 bg-black/40 py-3.5 pl-12 pr-4 text-white placeholder:text-gray-500/60 shadow-lg shadow-black/20 transition-all duration-300 focus:border-emerald-400/50 focus:bg-black/60 focus:outline-none"
                            placeholder="Ingresa tu contraseña"
                            autoComplete="current-password"
                            required
                          />
                        </div>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="relative mt-2 w-full overflow-hidden rounded-xl bg-gradient-to-r from-purple-600/90 via-fuchsia-600/90 to-emerald-600/90 py-4 text-sm font-light uppercase tracking-[0.2em] text-white shadow-2xl shadow-purple-500/30 transition-all duration-500 hover:shadow-purple-500/50 disabled:opacity-70"
                    >
                      <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-1000 group-hover:translate-x-full" />
                      <span className="relative flex items-center justify-center gap-3">
                        <Shield className="h-5 w-5" />
                        {isSubmitting ? "Ingresando..." : "Iniciar Sesión"}
                        <Shield className="h-5 w-5" />
                      </span>
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleRegister} className="space-y-5">
                    <div className="space-y-2.5">
                      <label
                        htmlFor="registerUsername"
                        className="ml-1 block text-sm font-light tracking-wide text-purple-100/70"
                      >
                        Nombre de usuario
                      </label>
                      <div className="group relative">
                        <div className="absolute -inset-0.5 rounded-xl bg-gradient-to-r from-purple-500/40 to-emerald-500/40 opacity-0 blur-sm transition-opacity duration-300 group-focus-within:opacity-100" />
                        <div className="relative">
                          <Mail className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-purple-300/40 transition-colors duration-300 group-focus-within:text-purple-300/80" />
                          <input
                            type="text"
                            id="registerUsername"
                            name="username"
                            value={registerData.username}
                            onChange={handleRegisterChange}
                            className="w-full rounded-xl border border-purple-400/20 bg-black/40 py-3.5 pl-12 pr-4 text-white placeholder:text-gray-500/60 shadow-lg shadow-black/20 transition-all duration-300 focus:border-purple-400/50 focus:bg-black/60 focus:outline-none"
                            placeholder="Elige un usuario"
                            required
                          />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      <label
                        htmlFor="registerEmail"
                        className="ml-1 block text-sm font-light tracking-wide text-purple-100/70"
                      >
                        Correo electrónico
                      </label>
                      <div className="group relative">
                        <div className="absolute -inset-0.5 rounded-xl bg-gradient-to-r from-purple-500/40 to-emerald-500/40 opacity-0 blur-sm transition-opacity duration-300 group-focus-within:opacity-100" />
                        <div className="relative">
                          <Mail className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-purple-300/40 transition-colors duration-300 group-focus-within:text-purple-300/80" />
                          <input
                            type="email"
                            id="registerEmail"
                            name="email"
                            value={registerData.email}
                            onChange={handleRegisterChange}
                            className="w-full rounded-xl border border-purple-400/20 bg-black/40 py-3.5 pl-12 pr-4 text-white placeholder:text-gray-500/60 shadow-lg shadow-black/20 transition-all duration-300 focus:border-purple-400/50 focus:bg-black/60 focus:outline-none"
                            placeholder="tu.correo@casino.com"
                            required
                          />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      <label
                        htmlFor="registerRole"
                        className="ml-1 block text-sm font-light tracking-wide text-emerald-100/70"
                      >
                        Rol de acceso
                      </label>
                      <div className="group relative">
                        <select
                          id="registerRole"
                          name="role"
                          value={registerData.role}
                          onChange={handleRegisterChange}
                          className="w-full rounded-xl border border-emerald-400/20 bg-black/40 py-3.5 px-4 text-white shadow-lg shadow-black/20 transition-all duration-300 focus:border-emerald-400/50 focus:bg-black/60 focus:outline-none"
                        >
                          <option
                            value="cashier"
                            className="bg-black text-white"
                          >
                            Cajero
                          </option>
                          <option
                            value="promoter"
                            className="bg-black text-white"
                          >
                            Promotor
                          </option>
                          <option
                            value="doorkeeper"
                            className="bg-black text-white"
                          >
                            Portero
                          </option>
                          <option
                            value="kitchen"
                            className="bg-black text-white"
                          >
                            Cocina
                          </option>
                        </select>
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      <label
                        htmlFor="registerPassword"
                        className="ml-1 block text-sm font-light tracking-wide text-emerald-100/70"
                      >
                        Contraseña
                      </label>
                      <div className="group relative">
                        <div className="absolute -inset-0.5 rounded-xl bg-gradient-to-r from-emerald-500/40 to-purple-500/40 opacity-0 blur-sm transition-opacity duration-300 group-focus-within:opacity-100" />
                        <div className="relative">
                          <Lock className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-emerald-300/40 transition-colors duration-300 group-focus-within:text-emerald-300/80" />
                          <input
                            type="password"
                            id="registerPassword"
                            name="password"
                            value={registerData.password}
                            onChange={handleRegisterChange}
                            className="w-full rounded-xl border border-emerald-400/20 bg-black/40 py-3.5 pl-12 pr-4 text-white placeholder:text-gray-500/60 shadow-lg shadow-black/20 transition-all duration-300 focus:border-emerald-400/50 focus:bg-black/60 focus:outline-none"
                            placeholder="Mínimo 8 caracteres"
                            required
                          />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      <label
                        htmlFor="confirmPassword"
                        className="ml-1 block text-sm font-light tracking-wide text-emerald-100/70"
                      >
                        Confirmar contraseña
                      </label>
                      <div className="group relative">
                        <div className="absolute -inset-0.5 rounded-xl bg-gradient-to-r from-emerald-500/40 to-purple-500/40 opacity-0 blur-sm transition-opacity duration-300 group-focus-within:opacity-100" />
                        <div className="relative">
                          <Lock className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-emerald-300/40 transition-colors duration-300 group-focus-within:text-emerald-300/80" />
                          <input
                            type="password"
                            id="confirmPassword"
                            name="confirmPassword"
                            value={registerData.confirmPassword}
                            onChange={handleRegisterChange}
                            className="w-full rounded-xl border border-emerald-400/20 bg-black/40 py-3.5 pl-12 pr-4 text-white placeholder:text-gray-500/60 shadow-lg shadow-black/20 transition-all duration-300 focus:border-emerald-400/50 focus:bg-black/60 focus:outline-none"
                            placeholder="Repite la contraseña"
                            required
                          />
                        </div>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="relative mt-2 w-full overflow-hidden rounded-xl bg-gradient-to-r from-purple-600/90 via-fuchsia-600/90 to-emerald-600/90 py-4 text-sm font-light uppercase tracking-[0.2em] text-white shadow-2xl shadow-purple-500/30 transition-all duration-500 hover:shadow-purple-500/50 disabled:opacity-70"
                    >
                      <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-1000 group-hover:translate-x-full" />
                      <span className="relative flex items-center justify-center gap-3">
                        <Shield className="h-5 w-5" />
                        {isSubmitting ? "Creando cuenta..." : "Crear cuenta"}
                        <Shield className="h-5 w-5" />
                      </span>
                    </button>
                  </form>
                )}

                <div className="mt-6 text-center text-xs uppercase tracking-[0.2em] text-purple-200/40">
                  Conexión segura encriptada
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
