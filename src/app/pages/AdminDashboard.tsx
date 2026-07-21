import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { clearStoredSession } from "../services/auth";
import {
  LayoutDashboard,
  Clock,
  FileText,
  Activity,
  Users,
  ChefHat,
  BarChart3,
  LogOut,
  Menu,
  X,
  AlertTriangle,
  DollarSign,
  Award,
  Settings,
  Filter,
  Search,
  Download,
  Eye,
  RotateCcw,
  CheckCircle,
  XCircle,
  TrendingUp,
  TrendingDown,
  Edit2,
  Trash2,
  Plus,
  Save,
  UserPlus,
} from "lucide-react";
import { formatCOP } from "../utils/currency";

type Section =
  | "monitor"
  | "turnos"
  | "vales"
  | "contadores"
  | "usuarios"
  | "inventario"
  | "reportes";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [currentSection, setCurrentSection] = useState<Section>("monitor");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [currentTime, setCurrentTime] = useState("");

  // Update current time
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const timeString = now.toLocaleTimeString("es-CO", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      });
      setCurrentTime(timeString);
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const menuItems = [
    {
      id: "monitor" as Section,
      label: "Monitor en Tiempo Real",
      icon: LayoutDashboard,
    },
    { id: "turnos" as Section, label: "Turnos y Cuadres", icon: Clock },
    { id: "vales" as Section, label: "Vales, Bases y Bonos", icon: FileText },
    {
      id: "contadores" as Section,
      label: "Contadores de Máquinas",
      icon: Activity,
    },
    { id: "usuarios" as Section, label: "Usuarios y Roles", icon: Users },
    { id: "inventario" as Section, label: "Inventario Cocina", icon: ChefHat },
    { id: "reportes" as Section, label: "Reportes", icon: BarChart3 },
  ];

  return (
    <div className="min-h-screen bg-black overflow-hidden flex">
      {/* Animated background */}
      <div className="fixed inset-0 bg-gradient-to-br from-blue-950 via-black to-purple-950">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl animate-pulse" />
        <div
          className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: "1s" }}
        />
        <div
          className="absolute top-1/2 left-1/2 w-96 h-96 bg-cyan-600/10 rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: "2s" }}
        />
      </div>

      {/* Sidebar */}
      <aside
        className={`relative z-30 ${
          sidebarOpen ? "w-64" : "w-20"
        } transition-all duration-300 backdrop-blur-2xl bg-black/60 border-r border-cyan-500/20`}
      >
        <div className="h-full flex flex-col">
          {/* Sidebar Header */}
          <div className="p-4 border-b border-cyan-500/20">
            <div className="flex items-center justify-between">
              {sidebarOpen && (
                <div>
                  <h2 className="text-cyan-100 text-lg font-bold tracking-wide">
                    Backoffice
                  </h2>
                  <p className="text-cyan-400/60 text-xs">
                    Panel Administrativo
                  </p>
                </div>
              )}
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="p-2 bg-cyan-600/20 hover:bg-cyan-600/40 border border-cyan-400/30 rounded-lg transition-all"
              >
                {sidebarOpen ? (
                  <X className="w-5 h-5 text-cyan-400" />
                ) : (
                  <Menu className="w-5 h-5 text-cyan-400" />
                )}
              </button>
            </div>
          </div>

          {/* Menu Items */}
          <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentSection === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => setCurrentSection(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                    isActive
                      ? "bg-gradient-to-r from-cyan-600/30 to-blue-600/30 border border-cyan-400/50 text-cyan-100"
                      : "bg-black/20 border border-cyan-400/10 text-cyan-300/60 hover:bg-cyan-600/20 hover:border-cyan-400/30 hover:text-cyan-200"
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  {sidebarOpen && <span className="text-sm">{item.label}</span>}
                </button>
              );
            })}
          </nav>

          {/* Sidebar Footer */}
          <div className="p-4 border-t border-cyan-500/20">
            <button
              onClick={() => {
                clearStoredSession();
                navigate("/");
              }}
              className="w-full flex items-center gap-3 px-4 py-3 bg-red-600/20 hover:bg-red-600/40 border border-red-400/30 rounded-lg text-red-300 transition-all"
            >
              <LogOut className="w-5 h-5" />
              {sidebarOpen && <span className="text-sm">Salir</span>}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 relative z-10 overflow-auto">
        {/* Header */}
        <header className="sticky top-0 z-20 backdrop-blur-2xl bg-black/60 border-b border-cyan-500/20">
          <div className="px-6 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl text-cyan-100 tracking-wide">
                  {menuItems.find((m) => m.id === currentSection)?.label}
                </h1>
                <p className="text-cyan-300/50 text-sm">
                  Panel de control y supervisión
                </p>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-cyan-400" />
                  <span className="text-cyan-100 font-mono text-lg">
                    {currentTime}
                  </span>
                </div>

                <div className="px-4 py-2 bg-cyan-600/20 rounded-lg border border-cyan-400/30">
                  <p className="text-cyan-400 text-sm font-medium">
                    Administrador
                  </p>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="p-6">
          {currentSection === "monitor" && <MonitorSection />}
          {currentSection === "turnos" && <TurnosSection />}
          {currentSection === "vales" && <ValesSection />}
          {currentSection === "contadores" && <ContadoresSection />}
          {currentSection === "usuarios" && <UsuariosSection />}
          {currentSection === "inventario" && <InventarioSection />}
          {currentSection === "reportes" && <ReportesSection />}
        </div>
      </main>
    </div>
  );
}

// Monitor en Tiempo Real
function MonitorSection() {
  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Cajeras */}
        <div className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-emerald-950/20 to-black/50 border border-emerald-400/20 rounded-xl p-5">
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-emerald-400/40 to-transparent" />
          <div className="flex items-center gap-3 mb-3">
            <DollarSign className="w-6 h-6 text-emerald-400" />
            <p className="text-emerald-200 font-medium">Cajeras en Turno</p>
          </div>
          <p className="text-4xl font-bold text-emerald-400 font-mono">2</p>
          <p className="text-emerald-400/60 text-sm mt-2">
            Dinero total: {formatCOP(1500000)}
          </p>
        </div>

        {/* Promotores */}
        <div className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-purple-950/20 to-black/50 border border-purple-400/20 rounded-xl p-5">
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-purple-400/40 to-transparent" />
          <div className="flex items-center gap-3 mb-3">
            <Award className="w-6 h-6 text-purple-400" />
            <p className="text-purple-200 font-medium">Promotores en Turno</p>
          </div>
          <p className="text-4xl font-bold text-purple-400 font-mono">3</p>
          <p className="text-purple-400/60 text-sm mt-2">
            Dinero total: {formatCOP(850000)}
          </p>
        </div>

        {/* Alertas */}
        <div className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-yellow-950/20 to-black/50 border border-yellow-400/20 rounded-xl p-5">
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-yellow-400/40 to-transparent" />
          <div className="flex items-center gap-3 mb-3">
            <AlertTriangle className="w-6 h-6 text-yellow-400" />
            <p className="text-yellow-200 font-medium">Alertas de Descuadre</p>
          </div>
          <p className="text-4xl font-bold text-yellow-400 font-mono">1</p>
          <p className="text-yellow-400/60 text-sm mt-2">Requieren atención</p>
        </div>

        {/* Vales */}
        <div className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-red-950/20 to-black/50 border border-red-400/20 rounded-xl p-5">
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-red-400/40 to-transparent" />
          <div className="flex items-center gap-3 mb-3">
            <FileText className="w-6 h-6 text-red-400" />
            <p className="text-red-200 font-medium">Vales Pendientes</p>
          </div>
          <p className="text-4xl font-bold text-red-400 font-mono">2</p>
          <p className="text-red-400/60 text-sm mt-2">Por revisar</p>
        </div>
      </div>

      {/* Active Users */}
      <div className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-cyan-950/20 to-black/50 border border-cyan-400/20 rounded-xl p-6">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-400/40 to-transparent" />
        <h3 className="text-cyan-100 text-lg mb-4">Usuarios Activos</h3>

        <div className="space-y-3">
          {[
            {
              name: "María González",
              role: "Cajera",
              status: "active",
              money: 500000,
            },
            {
              name: "Carlos Ruiz",
              role: "Promotor",
              status: "active",
              money: 350000,
            },
            {
              name: "Ana Martínez",
              role: "Promotor",
              status: "active",
              money: 280000,
            },
          ].map((user, i) => (
            <div
              key={i}
              className="flex items-center justify-between p-4 bg-black/40 rounded-lg border border-cyan-400/10"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-cyan-600/20 rounded-full flex items-center justify-center border border-cyan-400/30">
                  <Users className="w-5 h-5 text-cyan-400" />
                </div>
                <div>
                  <p className="text-cyan-100">{user.name}</p>
                  <p className="text-cyan-400/60 text-sm">{user.role}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-cyan-400 font-mono">
                    {formatCOP(user.money)}
                  </p>
                  <p className="text-cyan-400/60 text-xs">En turno</p>
                </div>
                <div className="w-3 h-3 bg-emerald-400 rounded-full animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Turnos y Cuadres
function TurnosSection() {
  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-cyan-950/20 to-black/50 border border-cyan-400/20 rounded-xl p-5">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-400/40 to-transparent" />
        <div className="flex items-center gap-4">
          <Filter className="w-5 h-5 text-cyan-400" />
          <input
            type="text"
            placeholder="Buscar por usuario..."
            className="flex-1 px-4 py-2 bg-black/60 border border-cyan-400/30 rounded-lg text-white placeholder:text-gray-500 focus:outline-none focus:border-cyan-400/60"
          />
          <select className="px-4 py-2 bg-black/60 border border-cyan-400/30 rounded-lg text-white focus:outline-none focus:border-cyan-400/60">
            <option>Todos los roles</option>
            <option>Cajera</option>
            <option>Promotor</option>
          </select>
          <input
            type="date"
            className="px-4 py-2 bg-black/60 border border-cyan-400/30 rounded-lg text-white focus:outline-none focus:border-cyan-400/60"
          />
        </div>
      </div>

      {/* Table */}
      <div className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-cyan-950/20 to-black/50 border border-cyan-400/20 rounded-xl overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-400/40 to-transparent" />
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-cyan-600/10">
              <tr className="border-b border-cyan-400/20">
                <th className="px-4 py-3 text-left text-cyan-300/60 text-xs uppercase">
                  Usuario
                </th>
                <th className="px-4 py-3 text-left text-cyan-300/60 text-xs uppercase">
                  Rol
                </th>
                <th className="px-4 py-3 text-left text-cyan-300/60 text-xs uppercase">
                  Fecha
                </th>
                <th className="px-4 py-3 text-left text-cyan-300/60 text-xs uppercase">
                  Hora Inicio
                </th>
                <th className="px-4 py-3 text-left text-cyan-300/60 text-xs uppercase">
                  Hora Cierre
                </th>
                <th className="px-4 py-3 text-right text-cyan-300/60 text-xs uppercase">
                  Diferencia
                </th>
                <th className="px-4 py-3 text-center text-cyan-300/60 text-xs uppercase">
                  Estado
                </th>
                <th className="px-4 py-3 text-center text-cyan-300/60 text-xs uppercase">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody>
              {[
                {
                  user: "Carlos Ruiz",
                  role: "Promotor",
                  date: "2026-05-16",
                  start: "08:30",
                  end: "14:30",
                  diff: 0,
                  status: "closed",
                },
                {
                  user: "Ana Martínez",
                  role: "Promotor",
                  date: "2026-05-16",
                  start: "08:45",
                  end: "13:45",
                  diff: -5000,
                  status: "closed",
                },
                {
                  user: "Luis Pérez",
                  role: "Promotor",
                  date: "2026-05-16",
                  start: "09:00",
                  end: "14:15",
                  diff: 2000,
                  status: "closed",
                },
              ].map((turno, i) => (
                <tr
                  key={i}
                  className="border-b border-cyan-400/10 hover:bg-cyan-400/5"
                >
                  <td className="px-4 py-3 text-cyan-100">{turno.user}</td>
                  <td className="px-4 py-3 text-cyan-200">{turno.role}</td>
                  <td className="px-4 py-3 text-cyan-200">{turno.date}</td>
                  <td className="px-4 py-3 text-cyan-200">{turno.start}</td>
                  <td className="px-4 py-3 text-cyan-200">{turno.end}</td>
                  <td className="px-4 py-3 text-right">
                    {turno.diff === 0 ? (
                      <span className="text-emerald-400 font-mono">
                        {formatCOP(0)}
                      </span>
                    ) : (
                      <span
                        className={`font-mono ${turno.diff < 0 ? "text-yellow-400" : "text-red-400"}`}
                      >
                        {turno.diff < 0 ? "+" : "-"}
                        {formatCOP(Math.abs(turno.diff))}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className="inline-flex items-center gap-1 px-2 py-1 bg-emerald-600/20 border border-emerald-400/30 rounded-full text-emerald-300 text-xs">
                      <CheckCircle className="w-3 h-3" />
                      Cerrado
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <button className="p-2 bg-cyan-600/20 hover:bg-cyan-600/40 border border-cyan-400/30 rounded-lg transition-all">
                        <Eye className="w-4 h-4 text-cyan-400" />
                      </button>
                      <button className="p-2 bg-yellow-600/20 hover:bg-yellow-600/40 border border-yellow-400/30 rounded-lg transition-all">
                        <RotateCcw className="w-4 h-4 text-yellow-400" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// Vales, Bases y Bonos
function ValesSection() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-4">
        <div className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-red-950/20 to-black/50 border border-red-400/20 rounded-xl p-5">
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-red-400/40 to-transparent" />
          <p className="text-red-200 mb-2">Total Vales</p>
          <p className="text-3xl font-bold text-red-400">5</p>
        </div>
        <div className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-emerald-950/20 to-black/50 border border-emerald-400/20 rounded-xl p-5">
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-emerald-400/40 to-transparent" />
          <p className="text-emerald-200 mb-2">Total Bases</p>
          <p className="text-3xl font-bold text-emerald-400">15</p>
        </div>
        <div className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-purple-950/20 to-black/50 border border-purple-400/20 rounded-xl p-5">
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-purple-400/40 to-transparent" />
          <p className="text-purple-200 mb-2">Total Bonos</p>
          <p className="text-3xl font-bold text-purple-400">8</p>
        </div>
      </div>

      <div className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-cyan-950/20 to-black/50 border border-cyan-400/20 rounded-xl p-5">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-400/40 to-transparent" />
        <p className="text-cyan-100 text-center text-lg">
          Vista detallada de vales, bases y bonos con filtros y búsqueda
        </p>
      </div>
    </div>
  );
}

// Contadores de Máquinas
function ContadoresSection() {
  return (
    <div className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-cyan-950/20 to-black/50 border border-cyan-400/20 rounded-xl overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-400/40 to-transparent" />
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-cyan-600/10">
            <tr className="border-b border-cyan-400/20">
              <th className="px-4 py-3 text-left text-cyan-300/60 text-xs uppercase">
                Máquina
              </th>
              <th className="px-4 py-3 text-right text-cyan-300/60 text-xs uppercase">
                Total IN
              </th>
              <th className="px-4 py-3 text-right text-cyan-300/60 text-xs uppercase">
                Total OUT
              </th>
              <th className="px-4 py-3 text-right text-cyan-300/60 text-xs uppercase">
                Beneficio
              </th>
              <th className="px-4 py-3 text-left text-cyan-300/60 text-xs uppercase">
                Usuario
              </th>
              <th className="px-4 py-3 text-left text-cyan-300/60 text-xs uppercase">
                Fecha
              </th>
            </tr>
          </thead>
          <tbody>
            {[
              {
                machine: 5,
                in: 850000,
                out: 620000,
                user: "Jefe Sala",
                date: "2026-05-16",
              },
              {
                machine: 12,
                in: 1200000,
                out: 950000,
                user: "Jefe Sala",
                date: "2026-05-16",
              },
              {
                machine: 3,
                in: 450000,
                out: 380000,
                user: "Jefe Sala",
                date: "2026-05-16",
              },
            ].map((counter, i) => {
              const profit = counter.in - counter.out;
              return (
                <tr
                  key={i}
                  className="border-b border-cyan-400/10 hover:bg-cyan-400/5"
                >
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center justify-center w-10 h-10 bg-cyan-600/20 rounded-lg border border-cyan-400/30 text-cyan-300 font-bold">
                      #{counter.machine}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right text-emerald-400 font-mono">
                    {formatCOP(counter.in)}
                  </td>
                  <td className="px-4 py-3 text-right text-purple-400 font-mono">
                    {formatCOP(counter.out)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {profit > 0 ? (
                        <TrendingUp className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <TrendingDown className="w-4 h-4 text-red-400" />
                      )}
                      <span
                        className={`font-mono ${profit > 0 ? "text-emerald-400" : "text-red-400"}`}
                      >
                        {formatCOP(Math.abs(profit))}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-cyan-200">{counter.user}</td>
                  <td className="px-4 py-3 text-cyan-200">{counter.date}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// Usuarios y Roles
function UsuariosSection() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-6">
        {/* Roles */}
        <div className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-cyan-950/20 to-black/50 border border-cyan-400/20 rounded-xl p-6">
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-400/40 to-transparent" />
          <h3 className="text-cyan-100 text-lg mb-4 flex items-center gap-2">
            <Settings className="w-5 h-5 text-cyan-400" />
            Roles del Sistema
          </h3>
          <div className="space-y-3">
            {[
              "Cajera",
              "Promotor",
              "Jefe de Sala",
              "Portero",
              "Cocina",
              "Administrador",
            ].map((role, i) => (
              <div
                key={i}
                className="p-3 bg-black/40 rounded-lg border border-cyan-400/10 flex items-center justify-between"
              >
                <span className="text-cyan-200">{role}</span>
                <button className="px-3 py-1 bg-cyan-600/20 hover:bg-cyan-600/40 border border-cyan-400/30 rounded text-cyan-300 text-xs transition-all">
                  Configurar
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Usuarios */}
        <div className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-cyan-950/20 to-black/50 border border-cyan-400/20 rounded-xl p-6">
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-400/40 to-transparent" />
          <h3 className="text-cyan-100 text-lg mb-4 flex items-center gap-2">
            <Users className="w-5 h-5 text-cyan-400" />
            Gestión de Usuarios
          </h3>
          <p className="text-cyan-400/60 text-center py-8">
            Panel de administración de usuarios y asignación de roles
          </p>
        </div>
      </div>
    </div>
  );
}

// Inventario Cocina
function InventarioSection() {
  return (
    <div className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-cyan-950/20 to-black/50 border border-cyan-400/20 rounded-xl p-6">
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-400/40 to-transparent" />
      <h3 className="text-cyan-100 text-lg mb-4">
        Historial de Conteos de Cocina
      </h3>
      <p className="text-cyan-400/60 text-center py-8">
        Vista histórica de conteos de inventario por fecha y usuario
      </p>
    </div>
  );
}

// Reportes
function ReportesSection() {
  return (
    <div className="grid grid-cols-2 gap-6">
      {[
        {
          title: "Reporte de Turnos",
          desc: "Exportar todos los turnos del período",
          color: "cyan",
        },
        {
          title: "Reporte de Vales",
          desc: "Listado de vales registrados",
          color: "red",
        },
        {
          title: "Reporte de Máquinas",
          desc: "Rendimiento de contadores",
          color: "purple",
        },
        {
          title: "Reporte de Inventario",
          desc: "Historial de conteos de cocina",
          color: "emerald",
        },
      ].map((report, i) => (
        <div
          key={i}
          className={`relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-${report.color}-950/20 to-black/50 border border-${report.color}-400/20 rounded-xl p-6`}
        >
          <div
            className={`absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-${report.color}-400/40 to-transparent`}
          />
          <h3 className={`text-${report.color}-100 text-lg mb-2`}>
            {report.title}
          </h3>
          <p className={`text-${report.color}-400/60 text-sm mb-4`}>
            {report.desc}
          </p>
          <button
            className={`w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-${report.color}-600/80 to-${report.color}-700/80 hover:from-${report.color}-600 hover:to-${report.color}-700 text-white rounded-lg transition-all`}
          >
            <Download className="w-5 h-5" />
            Exportar Excel
          </button>
        </div>
      ))}
    </div>
  );
}
