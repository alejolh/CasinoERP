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
  Package,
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

interface TurnoDetail {
  user: string;
  role: string;
  date: string;
  start: string;
  end: string;
  diff: number;
  totalBases: number;
  totalAwards: number;
  expectedReturn: number;
  deliveredAmount: number;
  bases: Array<{ id: number; time: string; amount: number }>;
  awards: Array<{ id: number; time: string; machine: number; amount: number }>;
  vale?: {
    type: "FALTANTE" | "SOBRANTE";
    value: number;
    observations: string;
  };
}

interface Usuario {
  id: number;
  name: string;
  email: string;
  role: string;
  status: "active" | "inactive";
}

interface RolePermissions {
  role: string;
  permissions: {
    [key: string]: boolean;
  };
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [currentSection, setCurrentSection] = useState<Section>("monitor");
  const [sidebarOpen, setSidebarOpen] = useState(false); // Cerrado por defecto en móvil
  const [currentTime, setCurrentTime] = useState("");
  const [selectedTurno, setSelectedTurno] = useState<TurnoDetail | null>(null);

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
      {/* Modal de Detalle de Turno - Renderizado al nivel más alto */}
      {selectedTurno && (
        <TurnoDetailModal
          turno={selectedTurno}
          onClose={() => setSelectedTurno(null)}
        />
      )}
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

      {/* Sidebar Overlay (mobile) */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:relative z-50 lg:z-30 h-full transition-all duration-300 backdrop-blur-2xl bg-black/95 lg:bg-black/60 border-r border-cyan-500/20 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        } w-64 lg:w-auto ${sidebarOpen ? "lg:w-64" : "lg:w-20"}`}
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
          <div className="px-4 lg:px-6 py-4">
            <div className="flex items-center justify-between gap-4">
              {/* Mobile Hamburger */}
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="lg:hidden p-2 bg-cyan-600/20 hover:bg-cyan-600/40 border border-cyan-400/30 rounded-lg transition-all"
              >
                <Menu className="w-5 h-5 text-cyan-400" />
              </button>

              <div className="flex-1">
                <h1 className="text-lg lg:text-2xl text-cyan-100 tracking-wide truncate">
                  {menuItems.find((m) => m.id === currentSection)?.label}
                </h1>
                <p className="text-cyan-300/50 text-xs lg:text-sm hidden sm:block">
                  Panel de control y supervisión
                </p>
              </div>

              <div className="flex items-center gap-2 lg:gap-4">
                <div className="hidden sm:flex items-center gap-2">
                  <Clock className="w-4 lg:w-5 h-4 lg:h-5 text-cyan-400" />
                  <span className="text-cyan-100 font-mono text-sm lg:text-lg">
                    {currentTime}
                  </span>
                </div>

                <div className="px-2 lg:px-4 py-1 lg:py-2 bg-cyan-600/20 rounded-lg border border-cyan-400/30">
                  <p className="text-cyan-400 text-xs lg:text-sm font-medium">
                    Admin
                  </p>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="p-6">
          {currentSection === "monitor" && <MonitorSection />}
          {currentSection === "turnos" && (
            <TurnosSection onViewDetail={setSelectedTurno} />
          )}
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
    <div className="space-y-4 lg:space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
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

// Turnos y Cuadres - CON MODAL DE DETALLE
function TurnosSection({
  onViewDetail,
}: {
  onViewDetail: (turno: TurnoDetail) => void;
}) {
  const [turnos, setTurnos] = useState<TurnoDetail[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const { fetchTurnos } = await import("../services/operations");
        const rows = await fetchTurnos();
        setTurnos(
          rows.map((t) => ({
            user: t.user,
            role: t.role,
            date: t.date,
            start: t.start,
            end: t.end,
            diff: t.diff,
            totalBases: t.totalBases,
            totalAwards: t.totalAwards,
            expectedReturn: t.expectedReturn,
            deliveredAmount: t.deliveredAmount,
            bases: t.bases.map((b) => ({
              id: b.id,
              time: b.time,
              amount: b.amount,
            })),
            awards: t.awards,
            vale: t.vale
              ? {
                  type: t.vale.type,
                  value: t.vale.value,
                  observations: t.vale.observations,
                }
              : undefined,
          })),
        );
      } catch (err) {
        setLoadError(
          err instanceof Error ? err.message : "No se pudieron cargar turnos",
        );
      }
    })();
  }, []);

  if (loadError) {
    return (
      <div className="p-4 bg-red-900/40 text-red-100 rounded-xl border border-red-500/30">
        {loadError}
      </div>
    );
  }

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

      {/* Table / Cards */}
      <div className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-cyan-950/20 to-black/50 border border-cyan-400/20 rounded-xl overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-400/40 to-transparent" />

        {/* Desktop Table */}
        <div className="hidden lg:block overflow-x-auto">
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
              {turnos.map((turno, i) => (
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
                      <button
                        onClick={() => onViewDetail(turno)}
                        className="p-2 bg-cyan-600/20 hover:bg-cyan-600/40 border border-cyan-400/30 rounded-lg transition-all"
                      >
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

        {/* Mobile Cards */}
        <div className="lg:hidden p-3 space-y-3">
          {turnos.map((turno, i) => (
            <div
              key={i}
              className="bg-black/40 p-4 rounded-lg border border-cyan-400/20"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="text-cyan-100 font-medium">{turno.user}</p>
                  <p className="text-cyan-400/60 text-xs">{turno.role}</p>
                </div>
                <span className="inline-flex items-center gap-1 px-2 py-1 bg-emerald-600/20 border border-emerald-400/30 rounded-full text-emerald-300 text-xs">
                  <CheckCircle className="w-3 h-3" />
                  Cerrado
                </span>
              </div>

              <div className="space-y-2 text-sm mb-3">
                <div className="flex justify-between">
                  <span className="text-cyan-400/60">Fecha:</span>
                  <span className="text-cyan-200">{turno.date}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-cyan-400/60">Horario:</span>
                  <span className="text-cyan-200">
                    {turno.start} - {turno.end}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-cyan-400/60">Diferencia:</span>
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
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => onViewDetail(turno)}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-cyan-600/20 hover:bg-cyan-600/40 border border-cyan-400/30 rounded-lg transition-all text-cyan-300 text-sm"
                >
                  <Eye className="w-4 h-4" />
                  Ver Detalle
                </button>
                <button className="px-4 py-2 bg-yellow-600/20 hover:bg-yellow-600/40 border border-yellow-400/30 rounded-lg transition-all">
                  <RotateCcw className="w-4 h-4 text-yellow-400" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Modal de Detalle de Turno
function TurnoDetailModal({
  turno,
  onClose,
}: {
  turno: TurnoDetail;
  onClose: () => void;
}) {
  const hasDifference = Math.abs(turno.diff) >= 1;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[9999] flex items-center justify-center p-0 lg:p-6">
      <div className="relative w-full h-full lg:h-auto lg:max-w-6xl bg-gradient-to-br from-black/90 via-cyan-950/40 to-black/90 border-0 lg:border border-cyan-400/30 rounded-none lg:rounded-2xl shadow-2xl lg:max-h-[90vh] flex flex-col">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-400/40 to-transparent" />

        {/* Header */}
        <div className="p-6 border-b border-cyan-400/20 flex-shrink-0">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl text-cyan-100 tracking-wide mb-1">
                Detalle de Turno
              </h2>
              <p className="text-cyan-300/60 text-sm">
                <span className="text-cyan-200 font-medium">{turno.user}</span>{" "}
                • {turno.role} • {turno.date} • {turno.start} - {turno.end}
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

        {/* Content */}
        <div className="p-6 space-y-6 overflow-y-auto flex-1">
          {/* Resumen Financiero */}
          <div>
            <h3 className="text-cyan-100 text-lg mb-4 flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-cyan-400" />
              Resumen Financiero
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
              <div className="backdrop-blur-xl bg-gradient-to-br from-emerald-600/20 via-emerald-900/10 to-black/40 p-5 rounded-xl border border-emerald-400/30">
                <p className="text-emerald-300/70 text-sm mb-2 uppercase tracking-wide">
                  Total Bases Recibidas
                </p>
                <p className="text-3xl text-emerald-400 font-mono font-bold">
                  {formatCOP(turno.totalBases)}
                </p>
              </div>
              <div className="backdrop-blur-xl bg-gradient-to-br from-purple-600/20 via-purple-900/10 to-black/40 p-5 rounded-xl border border-purple-400/30">
                <p className="text-purple-300/70 text-sm mb-2 uppercase tracking-wide">
                  Total Premios Pagados
                </p>
                <p className="text-3xl text-purple-400 font-mono font-bold">
                  {formatCOP(turno.totalAwards)}
                </p>
              </div>
              <div className="backdrop-blur-xl bg-gradient-to-br from-blue-600/20 via-blue-900/10 to-black/40 p-5 rounded-xl border border-blue-400/30">
                <p className="text-blue-300/70 text-sm mb-2 uppercase tracking-wide">
                  Debía Entregar
                </p>
                <p className="text-3xl text-blue-400 font-mono font-bold">
                  {formatCOP(turno.expectedReturn)}
                </p>
              </div>
              <div className="backdrop-blur-xl bg-gradient-to-br from-cyan-600/20 via-cyan-900/10 to-black/40 p-5 rounded-xl border border-cyan-400/30">
                <p className="text-cyan-300/70 text-sm mb-2 uppercase tracking-wide">
                  Efectivamente Entregó
                </p>
                <p className="text-3xl text-cyan-400 font-mono font-bold">
                  {formatCOP(turno.deliveredAmount)}
                </p>
              </div>
            </div>
          </div>

          {/* Diferencia Badge */}
          {hasDifference && (
            <div
              className={`p-4 rounded-xl border-2 flex items-center justify-center gap-3 ${
                turno.diff < 0
                  ? "bg-yellow-600/10 border-yellow-400/40"
                  : "bg-red-600/10 border-red-400/40"
              }`}
            >
              <AlertTriangle
                className={`w-6 h-6 ${turno.diff < 0 ? "text-yellow-400" : "text-red-400"}`}
              />
              <div className="text-center">
                <p className="text-white text-lg">
                  {turno.diff < 0 ? "SOBRANTE" : "FALTANTE"} de{" "}
                  <span
                    className={`font-mono font-bold ${turno.diff < 0 ? "text-yellow-400" : "text-red-400"}`}
                  >
                    {formatCOP(Math.abs(turno.diff))}
                  </span>
                </p>
              </div>
            </div>
          )}

          {/* Tablas de Detalle */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6">
            {/* Bases Recibidas */}
            <div>
              <h3 className="text-emerald-200 text-lg mb-3 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-emerald-400" />
                Bases Recibidas ({turno.bases.length})
              </h3>
              <div className="backdrop-blur-xl bg-black/60 rounded-xl border border-emerald-400/20 overflow-hidden">
                <div className="max-h-64 overflow-y-auto">
                  <table className="w-full">
                    <thead className="bg-emerald-600/10 sticky top-0">
                      <tr className="border-b border-emerald-400/20">
                        <th className="px-4 py-3 text-left text-emerald-300/70 text-xs uppercase">
                          #
                        </th>
                        <th className="px-4 py-3 text-left text-emerald-300/70 text-xs uppercase">
                          Hora
                        </th>
                        <th className="px-4 py-3 text-right text-emerald-300/70 text-xs uppercase">
                          Monto
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {turno.bases.map((base, index) => (
                        <tr
                          key={base.id}
                          className="border-b border-emerald-400/10 hover:bg-emerald-400/5"
                        >
                          <td className="px-4 py-3 text-emerald-300/60 text-sm">
                            {index + 1}
                          </td>
                          <td className="px-4 py-3 text-emerald-200">
                            {base.time}
                          </td>
                          <td className="px-4 py-3 text-right text-emerald-400 font-mono font-bold">
                            {formatCOP(base.amount)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-emerald-600/10">
                      <tr className="border-t-2 border-emerald-400/30">
                        <td
                          colSpan={2}
                          className="px-4 py-3 text-emerald-200 font-bold"
                        >
                          TOTAL
                        </td>
                        <td className="px-4 py-3 text-right text-emerald-400 font-mono font-bold text-lg">
                          {formatCOP(turno.totalBases)}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            </div>

            {/* Premios Pagados */}
            <div>
              <h3 className="text-purple-200 text-lg mb-3 flex items-center gap-2">
                <TrendingDown className="w-5 h-5 text-purple-400" />
                Premios Pagados ({turno.awards.length})
              </h3>
              <div className="backdrop-blur-xl bg-black/60 rounded-xl border border-purple-400/20 overflow-hidden">
                <div className="max-h-64 overflow-y-auto">
                  <table className="w-full">
                    <thead className="bg-purple-600/10 sticky top-0">
                      <tr className="border-b border-purple-400/20">
                        <th className="px-4 py-3 text-left text-purple-300/70 text-xs uppercase">
                          #
                        </th>
                        <th className="px-4 py-3 text-left text-purple-300/70 text-xs uppercase">
                          Hora
                        </th>
                        <th className="px-4 py-3 text-center text-purple-300/70 text-xs uppercase">
                          Máq
                        </th>
                        <th className="px-4 py-3 text-right text-purple-300/70 text-xs uppercase">
                          Monto
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {turno.awards.map((award, index) => (
                        <tr
                          key={award.id}
                          className="border-b border-purple-400/10 hover:bg-purple-400/5"
                        >
                          <td className="px-4 py-3 text-purple-300/60 text-sm">
                            {index + 1}
                          </td>
                          <td className="px-4 py-3 text-purple-200">
                            {award.time}
                          </td>
                          <td className="px-4 py-3 text-center">
                            <span className="px-2 py-1 bg-purple-600/20 border border-purple-400/30 rounded text-purple-300 text-xs font-mono">
                              #{award.machine}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right text-purple-400 font-mono font-bold">
                            {formatCOP(award.amount)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-purple-600/10">
                      <tr className="border-t-2 border-purple-400/30">
                        <td
                          colSpan={3}
                          className="px-4 py-3 text-purple-200 font-bold"
                        >
                          TOTAL
                        </td>
                        <td className="px-4 py-3 text-right text-purple-400 font-mono font-bold text-lg">
                          {formatCOP(turno.totalAwards)}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            </div>
          </div>

          {/* Vale si existe */}
          {hasDifference && turno.vale && (
            <div
              className={`backdrop-blur-xl p-6 rounded-xl border-2 ${
                turno.vale.type === "FALTANTE"
                  ? "bg-gradient-to-br from-red-600/20 via-red-900/10 to-black/40 border-red-400/50"
                  : "bg-gradient-to-br from-yellow-600/20 via-yellow-900/10 to-black/40 border-yellow-400/50"
              }`}
            >
              <h3
                className={`text-xl mb-4 flex items-center gap-2 ${
                  turno.vale.type === "FALTANTE"
                    ? "text-red-200"
                    : "text-yellow-200"
                }`}
              >
                <FileText className="w-6 h-6" />
                Vale Registrado
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div
                  className={`p-4 rounded-lg ${
                    turno.vale.type === "FALTANTE"
                      ? "bg-red-600/20 border border-red-400/30"
                      : "bg-yellow-600/20 border border-yellow-400/30"
                  }`}
                >
                  <p className="text-xs text-gray-300 mb-1 uppercase tracking-wide">
                    Tipo
                  </p>
                  <p
                    className={`text-2xl font-bold ${
                      turno.vale.type === "FALTANTE"
                        ? "text-red-400"
                        : "text-yellow-400"
                    }`}
                  >
                    {turno.vale.type}
                  </p>
                </div>
                <div
                  className={`p-4 rounded-lg ${
                    turno.vale.type === "FALTANTE"
                      ? "bg-red-600/20 border border-red-400/30"
                      : "bg-yellow-600/20 border border-yellow-400/30"
                  }`}
                >
                  <p className="text-xs text-gray-300 mb-1 uppercase tracking-wide">
                    Valor
                  </p>
                  <p
                    className={`text-2xl font-bold font-mono ${
                      turno.vale.type === "FALTANTE"
                        ? "text-red-400"
                        : "text-yellow-400"
                    }`}
                  >
                    {formatCOP(turno.vale.value)}
                  </p>
                </div>
              </div>
              <div className="bg-black/40 p-4 rounded-lg border border-white/10">
                <p className="text-xs text-gray-400 mb-2 uppercase tracking-wide">
                  Observaciones
                </p>
                <p className="text-white text-base leading-relaxed">
                  {turno.vale.observations}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-cyan-400/20 flex-shrink-0">
          <button
            onClick={onClose}
            className="w-full px-6 py-3 bg-gradient-to-r from-cyan-600/80 to-blue-600/80 hover:from-cyan-600 hover:to-blue-600 text-white rounded-xl font-medium transition-all shadow-lg shadow-cyan-500/20"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}

// Vales, Bases y Bonos - CON TABLA COMPLETA
function ValesSection() {
  const [filterType, setFilterType] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  const registros = [
    {
      id: 1,
      type: "Vale",
      subtype: "FALTANTE",
      user: "Luis Pérez",
      amount: 2000,
      date: "2026-05-16",
      time: "14:15",
    },
    {
      id: 2,
      type: "Vale",
      subtype: "SOBRANTE",
      user: "Ana Martínez",
      amount: 5000,
      date: "2026-05-16",
      time: "13:45",
    },
    {
      id: 3,
      type: "Base",
      subtype: null,
      user: "Carlos Ruiz",
      amount: 200000,
      date: "2026-05-16",
      time: "08:30",
    },
    {
      id: 4,
      type: "Base",
      subtype: null,
      user: "Carlos Ruiz",
      amount: 150000,
      date: "2026-05-16",
      time: "11:00",
    },
    {
      id: 5,
      type: "Base",
      subtype: null,
      user: "Ana Martínez",
      amount: 300000,
      date: "2026-05-16",
      time: "08:45",
    },
    {
      id: 6,
      type: "Bono",
      subtype: null,
      user: "VIP-0123",
      amount: 50000,
      date: "2026-05-16",
      time: "10:30",
    },
    {
      id: 7,
      type: "Bono",
      subtype: null,
      user: "VIP-0456",
      amount: 100000,
      date: "2026-05-16",
      time: "12:15",
    },
  ];

  const filteredRegistros = registros.filter((r) => {
    if (filterType !== "all" && r.type !== filterType) return false;
    if (searchTerm && !r.user.toLowerCase().includes(searchTerm.toLowerCase()))
      return false;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-red-950/20 to-black/50 border border-red-400/20 rounded-xl p-5">
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-red-400/40 to-transparent" />
          <p className="text-red-200 mb-2">Total Vales</p>
          <p className="text-3xl font-bold text-red-400">
            {registros.filter((r) => r.type === "Vale").length}
          </p>
        </div>
        <div className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-emerald-950/20 to-black/50 border border-emerald-400/20 rounded-xl p-5">
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-emerald-400/40 to-transparent" />
          <p className="text-emerald-200 mb-2">Total Bases</p>
          <p className="text-3xl font-bold text-emerald-400">
            {registros.filter((r) => r.type === "Base").length}
          </p>
        </div>
        <div className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-purple-950/20 to-black/50 border border-purple-400/20 rounded-xl p-5">
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-purple-400/40 to-transparent" />
          <p className="text-purple-200 mb-2">Total Bonos</p>
          <p className="text-3xl font-bold text-purple-400">
            {registros.filter((r) => r.type === "Bono").length}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-cyan-950/20 to-black/50 border border-cyan-400/20 rounded-xl p-5">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-400/40 to-transparent" />
        <div className="flex items-center gap-4">
          <Search className="w-5 h-5 text-cyan-400" />
          <input
            type="text"
            placeholder="Buscar por usuario..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-1 px-4 py-2 bg-black/60 border border-cyan-400/30 rounded-lg text-white placeholder:text-gray-500 focus:outline-none focus:border-cyan-400/60"
          />
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-4 py-2 bg-black/60 border border-cyan-400/30 rounded-lg text-white focus:outline-none focus:border-cyan-400/60"
          >
            <option value="all">Todos los tipos</option>
            <option value="Vale">Vales</option>
            <option value="Base">Bases</option>
            <option value="Bono">Bonos</option>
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
                  Tipo
                </th>
                <th className="px-4 py-3 text-left text-cyan-300/60 text-xs uppercase">
                  Subtipo
                </th>
                <th className="px-4 py-3 text-left text-cyan-300/60 text-xs uppercase">
                  Usuario
                </th>
                <th className="px-4 py-3 text-right text-cyan-300/60 text-xs uppercase">
                  Monto
                </th>
                <th className="px-4 py-3 text-left text-cyan-300/60 text-xs uppercase">
                  Fecha
                </th>
                <th className="px-4 py-3 text-left text-cyan-300/60 text-xs uppercase">
                  Hora
                </th>
                <th className="px-4 py-3 text-center text-cyan-300/60 text-xs uppercase">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredRegistros.map((reg) => (
                <tr
                  key={reg.id}
                  className="border-b border-cyan-400/10 hover:bg-cyan-400/5"
                >
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex px-2 py-1 rounded-full text-xs ${
                        reg.type === "Vale"
                          ? "bg-red-600/20 border border-red-400/30 text-red-300"
                          : reg.type === "Base"
                            ? "bg-emerald-600/20 border border-emerald-400/30 text-emerald-300"
                            : "bg-purple-600/20 border border-purple-400/30 text-purple-300"
                      }`}
                    >
                      {reg.type}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {reg.subtype ? (
                      <span
                        className={`text-xs ${
                          reg.subtype === "FALTANTE"
                            ? "text-red-400"
                            : "text-yellow-400"
                        }`}
                      >
                        {reg.subtype}
                      </span>
                    ) : (
                      <span className="text-cyan-400/40 text-xs">-</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-cyan-100">{reg.user}</td>
                  <td className="px-4 py-3 text-right text-cyan-400 font-mono">
                    {formatCOP(reg.amount)}
                  </td>
                  <td className="px-4 py-3 text-cyan-200">{reg.date}</td>
                  <td className="px-4 py-3 text-cyan-200">{reg.time}</td>
                  <td className="px-4 py-3 text-center">
                    <button className="p-2 bg-cyan-600/20 hover:bg-cyan-600/40 border border-cyan-400/30 rounded-lg transition-all">
                      <Eye className="w-4 h-4 text-cyan-400" />
                    </button>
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

// Usuarios y Roles - CON GESTIÓN COMPLETA
function UsuariosSection() {
  const [showAddUser, setShowAddUser] = useState(false);
  const [showConfigRole, setShowConfigRole] = useState<string | null>(null);
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [usersError, setUsersError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const { fetchUsers } = await import("../services/operations");
        const rows = await fetchUsers();
        setUsuarios(
          rows.map((u) => ({
            id: u.id,
            name: u.name || u.username,
            email: u.email,
            role: u.role,
            status: u.status === "inactive" ? "inactive" : "active",
          })),
        );
      } catch (err) {
        setUsersError(
          err instanceof Error ? err.message : "No se pudieron cargar usuarios",
        );
      }
    })();
  }, []);

  const [searchUser, setSearchUser] = useState("");

  const handleDeleteUser = (id: number) => {
    if (
      confirm(
        "Los usuarios no se eliminan para preservar la auditoría. Puedes desactivarlos desde el API en una versión futura.",
      )
    ) {
      void id;
    }
  };

  const filteredUsers = usuarios.filter(
    (u) =>
      u.name.toLowerCase().includes(searchUser.toLowerCase()) ||
      u.email.toLowerCase().includes(searchUser.toLowerCase()) ||
      u.role.toLowerCase().includes(searchUser.toLowerCase()),
  );

  if (usersError) {
    return (
      <div className="p-4 bg-red-900/40 text-red-100 rounded-xl">
        {usersError}
      </div>
    );
  }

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
                <button
                  onClick={() => setShowConfigRole(role)}
                  className="px-3 py-1 bg-cyan-600/20 hover:bg-cyan-600/40 border border-cyan-400/30 rounded text-cyan-300 text-xs transition-all"
                >
                  Configurar
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Usuarios */}
        <div className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-cyan-950/20 to-black/50 border border-cyan-400/20 rounded-xl p-6">
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-400/40 to-transparent" />
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-cyan-100 text-lg flex items-center gap-2">
              <Users className="w-5 h-5 text-cyan-400" />
              Gestión de Usuarios
            </h3>
            <button
              onClick={() => setShowAddUser(true)}
              className="flex items-center gap-2 px-3 py-2 bg-emerald-600/20 hover:bg-emerald-600/40 border border-emerald-400/30 rounded-lg text-emerald-300 text-sm transition-all"
            >
              <UserPlus className="w-4 h-4" />
              Agregar
            </button>
          </div>

          <div className="mb-4">
            <input
              type="text"
              placeholder="Buscar usuario..."
              value={searchUser}
              onChange={(e) => setSearchUser(e.target.value)}
              className="w-full px-3 py-2 bg-black/60 border border-cyan-400/30 rounded-lg text-white placeholder:text-gray-500 text-sm focus:outline-none focus:border-cyan-400/60"
            />
          </div>

          <div className="space-y-2 max-h-96 overflow-y-auto">
            {filteredUsers.map((user) => (
              <div
                key={user.id}
                className="p-3 bg-black/40 rounded-lg border border-cyan-400/10 flex items-center justify-between group"
              >
                <div>
                  <p className="text-cyan-200 text-sm">{user.name}</p>
                  <p className="text-cyan-400/60 text-xs">
                    {user.email} • {user.role}
                  </p>
                </div>
                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button className="p-1 bg-cyan-600/20 hover:bg-cyan-600/40 border border-cyan-400/30 rounded transition-all">
                    <Edit2 className="w-3 h-3 text-cyan-400" />
                  </button>
                  <button
                    onClick={() => handleDeleteUser(user.id)}
                    className="p-1 bg-red-600/20 hover:bg-red-600/40 border border-red-400/30 rounded transition-all"
                  >
                    <Trash2 className="w-3 h-3 text-red-400" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Modal Configurar Rol */}
      {showConfigRole && (
        <RoleConfigModal
          role={showConfigRole}
          onClose={() => setShowConfigRole(null)}
        />
      )}

      {/* Modal Agregar Usuario */}
      {showAddUser && (
        <AddUserModal
          onClose={() => setShowAddUser(false)}
          onAdd={(user) => {
            setUsuarios([
              ...usuarios,
              { ...user, id: Math.max(...usuarios.map((u) => u.id)) + 1 },
            ]);
            setShowAddUser(false);
          }}
        />
      )}
    </div>
  );
}

// Modal Configurar Rol
function RoleConfigModal({
  role,
  onClose,
}: {
  role: string;
  onClose: () => void;
}) {
  const [permissions, setPermissions] = useState({
    "Ver dashboard": true,
    "Registrar bases": role === "Cajera" || role === "Administrador",
    "Registrar premios": role === "Promotor" || role === "Administrador",
    "Control de inventario":
      role === "Cajera" || role === "Cocina" || role === "Administrador",
    "Ver reportes": role === "Administrador" || role === "Jefe de Sala",
    "Gestionar usuarios": role === "Administrador",
    "Contadores de máquinas":
      role === "Jefe de Sala" || role === "Administrador",
    "Cerrar turnos": true,
  });

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-6">
      <div className="relative w-full max-w-2xl bg-gradient-to-br from-black/90 via-cyan-950/40 to-black/90 border border-cyan-400/30 rounded-2xl shadow-2xl">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-400/40 to-transparent" />

        <div className="p-6 border-b border-cyan-400/20">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl text-cyan-100">Configurar Permisos</h2>
              <p className="text-cyan-400/60 text-sm">Rol: {role}</p>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 bg-red-600/20 hover:bg-red-600/40 border border-red-400/30 rounded-lg flex items-center justify-center transition-all"
            >
              <X className="w-4 h-4 text-red-400" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-3">
          {Object.entries(permissions).map(([perm, enabled]) => (
            <div
              key={perm}
              className="flex items-center justify-between p-3 bg-black/40 rounded-lg border border-cyan-400/10"
            >
              <span className="text-cyan-200">{perm}</span>
              <label className="relative inline-block w-12 h-6">
                <input
                  type="checkbox"
                  checked={enabled}
                  onChange={() =>
                    setPermissions({ ...permissions, [perm]: !enabled })
                  }
                  className="opacity-0 w-0 h-0 peer"
                />
                <span className="absolute cursor-pointer inset-0 bg-gray-600 rounded-full transition-all peer-checked:bg-emerald-600">
                  <span
                    className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-all ${enabled ? "translate-x-6" : ""}`}
                  />
                </span>
              </label>
            </div>
          ))}
        </div>

        <div className="p-6 border-t border-cyan-400/20 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-3 bg-black/60 hover:bg-black/80 border border-cyan-400/20 text-cyan-200 rounded-lg transition-all"
          >
            Cancelar
          </button>
          <button className="flex-1 px-4 py-3 bg-cyan-600/80 hover:bg-cyan-600 text-white rounded-lg transition-all flex items-center justify-center gap-2">
            <Save className="w-5 h-5" />
            Guardar Cambios
          </button>
        </div>
      </div>
    </div>
  );
}

// Modal Agregar Usuario
function AddUserModal({
  onClose,
  onAdd,
}: {
  onClose: () => void;
  onAdd: (user: Omit<Usuario, "id">) => void;
}) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    role: "Cajera",
    status: "active" as "active" | "inactive",
  });

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-6">
      <div className="relative w-full max-w-md bg-gradient-to-br from-black/90 via-cyan-950/40 to-black/90 border border-cyan-400/30 rounded-2xl shadow-2xl">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-400/40 to-transparent" />

        <div className="p-6 border-b border-cyan-400/20">
          <div className="flex items-center justify-between">
            <h2 className="text-xl text-cyan-100">Agregar Usuario</h2>
            <button
              onClick={onClose}
              className="w-8 h-8 bg-red-600/20 hover:bg-red-600/40 border border-red-400/30 rounded-lg flex items-center justify-center transition-all"
            >
              <X className="w-4 h-4 text-red-400" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-4">
          <div>
            <label className="block text-cyan-300/60 text-sm mb-2">
              Nombre completo
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              className="w-full px-4 py-2 bg-black/60 border border-cyan-400/30 rounded-lg text-white focus:outline-none focus:border-cyan-400/60"
            />
          </div>
          <div>
            <label className="block text-cyan-300/60 text-sm mb-2">Email</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              className="w-full px-4 py-2 bg-black/60 border border-cyan-400/30 rounded-lg text-white focus:outline-none focus:border-cyan-400/60"
            />
          </div>
          <div>
            <label className="block text-cyan-300/60 text-sm mb-2">Rol</label>
            <select
              value={formData.role}
              onChange={(e) =>
                setFormData({ ...formData, role: e.target.value })
              }
              className="w-full px-4 py-2 bg-black/60 border border-cyan-400/30 rounded-lg text-white focus:outline-none focus:border-cyan-400/60"
            >
              <option>Cajera</option>
              <option>Promotor</option>
              <option>Jefe de Sala</option>
              <option>Portero</option>
              <option>Cocina</option>
              <option>Administrador</option>
            </select>
          </div>
        </div>

        <div className="p-6 border-t border-cyan-400/20 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-3 bg-black/60 hover:bg-black/80 border border-cyan-400/20 text-cyan-200 rounded-lg transition-all"
          >
            Cancelar
          </button>
          <button
            onClick={() => onAdd(formData)}
            disabled={!formData.name || !formData.email}
            className="flex-1 px-4 py-3 bg-emerald-600/80 hover:bg-emerald-600 disabled:bg-gray-600/40 text-white rounded-lg transition-all flex items-center justify-center gap-2"
          >
            <UserPlus className="w-5 h-5" />
            Agregar
          </button>
        </div>
      </div>
    </div>
  );
}

// Inventario Cocina - CON HISTORIAL COMPLETO
function InventarioSection() {
  const conteos = [
    {
      id: 1,
      fecha: "2026-05-16",
      hora: "14:30",
      usuario: "María López",
      productos: [
        { nombre: "Gaseosa Coca-Cola", cantidad: 45 },
        { nombre: "Agua Embotellada", cantidad: 60 },
        { nombre: "Cerveza", cantidad: 30 },
        { nombre: "Empanadas", cantidad: 20 },
      ],
    },
    {
      id: 2,
      fecha: "2026-05-15",
      hora: "18:00",
      usuario: "María López",
      productos: [
        { nombre: "Gaseosa Coca-Cola", cantidad: 50 },
        { nombre: "Agua Embotellada", cantidad: 70 },
        { nombre: "Cerveza", cantidad: 35 },
        { nombre: "Empanadas", cantidad: 25 },
      ],
    },
  ];

  const [selectedConteo, setSelectedConteo] = useState<
    (typeof conteos)[0] | null
  >(null);

  return (
    <div className="space-y-6">
      <div className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-cyan-950/20 to-black/50 border border-cyan-400/20 rounded-xl p-6">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-400/40 to-transparent" />
        <h3 className="text-cyan-100 text-lg mb-4 flex items-center gap-2">
          <Package className="w-5 h-5 text-cyan-400" />
          Historial de Conteos de Cocina
        </h3>

        <div className="space-y-3">
          {conteos.map((conteo) => (
            <div
              key={conteo.id}
              className="p-4 bg-black/40 rounded-lg border border-cyan-400/10 flex items-center justify-between hover:border-cyan-400/30 transition-all"
            >
              <div>
                <p className="text-cyan-100 font-medium">
                  {conteo.fecha} - {conteo.hora}
                </p>
                <p className="text-cyan-400/60 text-sm">
                  Usuario: {conteo.usuario}
                </p>
                <p className="text-cyan-400/60 text-sm">
                  {conteo.productos.length} productos contados
                </p>
              </div>
              <button
                onClick={() => setSelectedConteo(conteo)}
                className="px-4 py-2 bg-cyan-600/20 hover:bg-cyan-600/40 border border-cyan-400/30 rounded-lg text-cyan-300 text-sm transition-all flex items-center gap-2"
              >
                <Eye className="w-4 h-4" />
                Ver Detalle
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Modal Detalle Conteo */}
      {selectedConteo && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-6">
          <div className="relative w-full max-w-2xl bg-gradient-to-br from-black/90 via-cyan-950/40 to-black/90 border border-cyan-400/30 rounded-2xl shadow-2xl">
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-400/40 to-transparent" />

            <div className="p-6 border-b border-cyan-400/20">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl text-cyan-100">Detalle del Conteo</h2>
                  <p className="text-cyan-400/60 text-sm">
                    {selectedConteo.fecha} - {selectedConteo.hora}
                  </p>
                  <p className="text-cyan-400/60 text-sm">
                    Realizado por: {selectedConteo.usuario}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedConteo(null)}
                  className="w-8 h-8 bg-red-600/20 hover:bg-red-600/40 border border-red-400/30 rounded-lg flex items-center justify-center transition-all"
                >
                  <X className="w-4 h-4 text-red-400" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-2 max-h-96 overflow-y-auto">
              {selectedConteo.productos.map((prod, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-3 bg-black/40 rounded-lg border border-cyan-400/10"
                >
                  <span className="text-cyan-200">{prod.nombre}</span>
                  <span className="text-cyan-400 font-mono text-lg">
                    {prod.cantidad}
                  </span>
                </div>
              ))}
            </div>

            <div className="p-6 border-t border-cyan-400/20">
              <button
                onClick={() => setSelectedConteo(null)}
                className="w-full px-4 py-3 bg-cyan-600/80 hover:bg-cyan-600 text-white rounded-lg transition-all"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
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
