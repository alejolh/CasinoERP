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
  Calendar,
  ChevronLeft,
} from "lucide-react";
import { apiRequest } from "../services/api";
import { getStoredSession } from "../services/auth";
import { ThemeToggle } from "../components/ThemeToggle";
import { toast } from "sonner";
import { formatCOP } from "../utils/currency";
import {
  fetchAdminMonitor,
  fetchTurnos,
  fetchMachineReadings,
  fetchInventory,
  createUser,
  updateUser,
  deleteUser,
  setUserStatus,
} from "../services/operations";
import type {
  AdminMonitorState,
  MachineCounter,
  InventoryItem,
  TurnoDetail,
} from "../services/operations";

type Section =
  | "monitor"
  | "turnos"
  | "vales"
  | "contadores"
  | "usuarios"
  | "inventario"
  | "reportes"
  | "solicitudes"
  | "historial";

function formatBusinessDate(date: string): string {
  const parsed = new Date(`${date}T12:00:00Z`);
  return parsed.toLocaleDateString("es-CO", {
    timeZone: "UTC",
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

interface Usuario {
  id: number;
  name: string;
  email: string;
  username: string;
  role: string;
  status: "active" | "inactive";
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [currentSection, setCurrentSection] = useState<Section>("monitor");
  const [sidebarOpen, setSidebarOpen] = useState(false); // Cerrado por defecto en móvil
  const [currentTime, setCurrentTime] = useState("");
  const [selectedTurno, setSelectedTurno] = useState<TurnoDetail | null>(null);
  const [pendingRequestsCount, setPendingRequestsCount] = useState<number>(0);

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

  // Fetch pending register requests count
  useEffect(() => {
    apiRequest<{ id: number; status: string }[]>(
      "/api/v1/auth/register-requests",
    )
      .then((data) => {
        setPendingRequestsCount(
          data.filter((r) => r.status === "pending").length,
        );
      })
      .catch(() => {
        // Sin permisos o error: ignorar silenciosamente
      });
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
    {
      id: "solicitudes" as Section,
      label: "Solicitudes de Acceso",
      icon: UserPlus,
    },
    { id: "historial" as Section, label: "Historial de Días", icon: Calendar },
  ];

  return (
    <div className="h-dvh min-h-dvh min-w-0 max-w-[100vw] bg-black overflow-hidden flex">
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
        className={`fixed lg:relative z-50 lg:z-30 h-dvh lg:h-full shrink-0 transition-all duration-300 backdrop-blur-2xl bg-black/95 lg:bg-black/60 border-r border-cyan-500/20 pt-[env(safe-area-inset-top)] ${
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
                  {item.id === "solicitudes" && pendingRequestsCount > 0 && (
                    <span className="ml-auto flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs text-white font-bold">
                      {pendingRequestsCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Sidebar Footer */}
          <div className="p-4 border-t border-cyan-500/20 space-y-2">
            {sidebarOpen && (
              <ThemeToggle
                variant="with-label"
                className="w-full justify-center"
              />
            )}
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
      <main className="relative z-10 h-dvh min-w-0 flex-1 overflow-x-hidden overflow-y-auto">
        {/* Header */}
        <header className="sticky top-0 z-20 pt-[env(safe-area-inset-top)] backdrop-blur-2xl bg-black/60 border-b border-cyan-500/20">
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
        <div className="min-w-0 max-w-full p-3 sm:p-4 lg:p-6">
          {currentSection === "monitor" && <MonitorSection />}
          {currentSection === "turnos" && (
            <TurnosSection onViewDetail={setSelectedTurno} />
          )}
          {currentSection === "vales" && <ValesSection />}
          {currentSection === "contadores" && <ContadoresSection />}
          {currentSection === "usuarios" && <UsuariosSection />}
          {currentSection === "inventario" && <InventarioSection />}
          {currentSection === "reportes" && <ReportesSection />}
          {currentSection === "solicitudes" && (
            <SolicitudesSection
              onApproveReject={() => {
                apiRequest<{ id: number; status: string }[]>(
                  "/api/v1/auth/register-requests",
                )
                  .then((data) =>
                    setPendingRequestsCount(
                      data.filter((r) => r.status === "pending").length,
                    ),
                  )
                  .catch(() => {});
              }}
            />
          )}
          {currentSection === "historial" && <HistorialSection />}
        </div>
      </main>
    </div>
  );
}

// Monitor en Tiempo Real
function MonitorSection() {
  const [monitor, setMonitor] = useState<AdminMonitorState | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    fetchAdminMonitor()
      .then((data) => {
        setMonitor(data);
        setError(null);
      })
      .catch((err: unknown) => {
        setError(
          err instanceof Error ? err.message : "Error al cargar el monitor",
        );
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-4 lg:space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 lg:gap-4">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-cyan-950/20 to-black/50 border border-cyan-400/20 rounded-xl p-5 animate-pulse"
            >
              <div className="h-4 bg-cyan-400/20 rounded w-3/4 mb-3" />
              <div className="h-10 bg-cyan-400/20 rounded w-1/2 mb-2" />
              <div className="h-3 bg-cyan-400/10 rounded w-2/3" />
            </div>
          ))}
        </div>
        <div className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-cyan-950/20 to-black/50 border border-cyan-400/20 rounded-xl p-6 animate-pulse">
          <div className="h-5 bg-cyan-400/20 rounded w-1/4 mb-4" />
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-16 bg-cyan-400/10 rounded-lg mb-3" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-red-950/20 to-black/50 border border-red-400/30 rounded-xl p-6">
        <div className="flex items-center gap-3 text-red-300">
          <AlertTriangle className="w-5 h-5" />
          <span>Error al cargar el monitor: {error}</span>
        </div>
      </div>
    );
  }

  if (!monitor || monitor.businessDayId === null) {
    return (
      <div className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-cyan-950/20 to-black/50 border border-cyan-400/20 rounded-xl p-12 text-center">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-400/40 to-transparent" />
        <LayoutDashboard className="w-12 h-12 text-cyan-400/40 mx-auto mb-4" />
        <p className="text-cyan-300 text-lg font-medium">No hay día activo</p>
        <p className="text-cyan-400/50 text-sm mt-2">
          Abre un día de caja para ver el monitor en tiempo real.
        </p>
      </div>
    );
  }

  const activePromoters = monitor.promoters.filter((p) => p.status === "open");
  const openVales = monitor.promoters.filter(
    (p) => p.closing?.vale !== undefined,
  ).length;

  return (
    <div className="space-y-4 lg:space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 lg:gap-4">
        {/* Saldo en Caja */}
        <div className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-emerald-950/20 to-black/50 border border-emerald-400/20 rounded-xl p-5">
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-emerald-400/40 to-transparent" />
          <div className="flex items-center gap-3 mb-3">
            <DollarSign className="w-6 h-6 text-emerald-400" />
            <p className="text-emerald-200 font-medium">Saldo en Caja</p>
          </div>
          <p className="text-3xl font-bold text-emerald-400 font-mono">
            {formatCOP(monitor.cashBalance)}
          </p>
          <p className="mt-2 text-sm capitalize text-emerald-300/70">
            Jornada del {formatBusinessDate(monitor.date)}
          </p>
        </div>

        {/* Promotores Activos */}
        <div className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-purple-950/20 to-black/50 border border-purple-400/20 rounded-xl p-5">
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-purple-400/40 to-transparent" />
          <div className="flex items-center gap-3 mb-3">
            <Award className="w-6 h-6 text-purple-400" />
            <p className="text-purple-200 font-medium">Promotores Activos</p>
          </div>
          <p className="text-4xl font-bold text-purple-400 font-mono">
            {monitor.promoters.length}
          </p>
          <p className="text-purple-400/60 text-sm mt-2">
            {activePromoters.length} con turno abierto
          </p>
        </div>

        {/* Vales */}
        <div className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-red-950/20 to-black/50 border border-red-400/20 rounded-xl p-5">
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-red-400/40 to-transparent" />
          <div className="flex items-center gap-3 mb-3">
            <FileText className="w-6 h-6 text-red-400" />
            <p className="text-red-200 font-medium">Vales Emitidos</p>
          </div>
          <p className="text-4xl font-bold text-red-400 font-mono">
            {openVales}
          </p>
          <p className="text-red-400/60 text-sm mt-2">En el día actual</p>
        </div>
      </div>

      {/* Lista de promotores activos */}
      <div className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-cyan-950/20 to-black/50 border border-cyan-400/20 rounded-xl p-6">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-400/40 to-transparent" />
        <h3 className="text-cyan-100 text-lg mb-4">Promotores del Día</h3>

        {activePromoters.length === 0 ? (
          <p className="text-cyan-400/50 text-sm text-center py-6">
            No hay promotores con turno abierto actualmente.
          </p>
        ) : (
          <div className="space-y-3">
            {activePromoters.map((promoter) => {
              const expectedMoney =
                promoter.bases.reduce((sum, b) => sum + b.amount, 0) -
                promoter.awards.reduce((sum, a) => sum + a.amount, 0);
              return (
                <div
                  key={promoter.id}
                  className="flex items-center justify-between p-4 bg-black/40 rounded-lg border border-cyan-400/10"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-cyan-600/20 rounded-full flex items-center justify-center border border-cyan-400/30">
                      <Users className="w-5 h-5 text-cyan-400" />
                    </div>
                    <div>
                      <p className="text-cyan-100">{promoter.name}</p>
                      <p className="text-cyan-400/60 text-sm">
                        Promotor · {promoter.scheduleLabel || "Horario sin indicar"}
                      </p>
                      <p className="text-cyan-400/50 text-xs">
                        {promoter.startedAt
                          ? `Inicio real: ${promoter.startedAt}`
                          : `Fecha operativa: ${formatBusinessDate(monitor.date)}`}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-cyan-400 font-mono">
                        {formatCOP(expectedMoney)}
                      </p>
                      <p className="text-cyan-400/60 text-xs">
                        Dinero esperado
                      </p>
                    </div>
                    <div className="w-3 h-3 bg-emerald-400 rounded-full animate-pulse" />
                  </div>
                </div>
              );
            })}
          </div>
        )}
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
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const { fetchTurnos } = await import("../services/operations");
        const rows = await fetchTurnos();
        setTurnos(
          rows.map((t) => ({
            id: t.id,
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
            vale: t.vale,
          })),
        );
      } catch (err) {
        setLoadError(
          err instanceof Error ? err.message : "No se pudieron cargar turnos",
        );
      }
    })();
  }, []);

  const filteredTurnos = turnos.filter(
    (turno) =>
      turno.user.toLowerCase().includes(searchTerm.trim().toLowerCase()) &&
      (roleFilter === "all" || turno.role === roleFilter) &&
      (!dateFilter || turno.date === dateFilter),
  );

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
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          <Filter className="w-5 h-5 text-cyan-400" />
          <input
            type="text"
            placeholder="Buscar por usuario..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            className="min-w-0 w-full flex-1 px-4 py-2 bg-black/60 border border-cyan-400/30 rounded-lg text-white placeholder:text-gray-500 focus:outline-none focus:border-cyan-400/60 sm:w-auto"
          />
          <select
            value={roleFilter}
            onChange={(event) => setRoleFilter(event.target.value)}
            className="min-w-0 flex-1 px-4 py-2 bg-black/60 border border-cyan-400/30 rounded-lg text-white focus:outline-none focus:border-cyan-400/60 sm:flex-none"
          >
            <option value="all">Todos los roles</option>
            <option value="cashier">Cajera</option>
            <option value="promoter">Promotor</option>
            <option value="jefe-de-sala">Jefe de sala</option>
          </select>
          <input
            type="date"
            value={dateFilter}
            onChange={(event) => setDateFilter(event.target.value)}
            className="min-w-0 w-full flex-1 px-4 py-2 bg-black/60 border border-cyan-400/30 rounded-lg text-white focus:outline-none focus:border-cyan-400/60 sm:w-auto"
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
              {filteredTurnos.map((turno) => (
                <tr
                  key={turno.id}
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
                    </div>
                  </td>
                </tr>
              ))}
              {filteredTurnos.length === 0 && (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-sm text-cyan-200/60">
                    {turnos.length === 0
                      ? "Todavía no hay turnos cerrados."
                      : "No hay turnos que coincidan con los filtros."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="lg:hidden p-3 space-y-3">
          {filteredTurnos.map((turno) => (
            <div
              key={turno.id}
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
              </div>
            </div>
          ))}
          {filteredTurnos.length === 0 && (
            <p className="rounded-lg border border-cyan-400/10 bg-black/30 p-6 text-center text-sm text-cyan-200/60">
              {turnos.length === 0
                ? "Todavía no hay turnos cerrados."
                : "No hay turnos que coincidan con los filtros."}
            </p>
          )}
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
                • {turno.role} • {turno.date} • {turno.scheduleLabel || "Horario no registrado"}
                <br />
                Inicio real: {turno.start} • Fin: {turno.end}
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
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6 gap-3 lg:gap-4">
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
                  Total premios registrados
                </p>
                <p className="text-3xl text-purple-400 font-mono font-bold">
                  {formatCOP(turno.totalAwards)}
                </p>
              </div>
              <div className="backdrop-blur-xl bg-gradient-to-br from-indigo-600/20 via-indigo-900/10 to-black/40 p-5 rounded-xl border border-indigo-400/30">
                <p className="text-indigo-300/70 text-sm mb-2 uppercase tracking-wide">
                  Efectivo entregado a clientes
                </p>
                <p className="text-2xl text-indigo-300 font-mono font-bold">
                  {formatCOP(turno.paidAwards ?? turno.awards.reduce((sum, award) => sum + (award.paidAmount ?? Math.floor(award.amount / 1000) * 1000), 0))}
                </p>
              </div>
              <div className="backdrop-blur-xl bg-gradient-to-br from-amber-600/20 via-amber-900/10 to-black/40 p-5 rounded-xl border border-amber-400/30">
                <p className="text-amber-300/70 text-sm mb-2 uppercase tracking-wide">
                  Puchitos para el promotor
                </p>
                <p className="text-2xl text-amber-300 font-mono font-bold">
                  {formatCOP(turno.retainedAmount ?? turno.awards.reduce((sum, award) => sum + (award.retainedAmount ?? award.amount - Math.floor(award.amount / 1000) * 1000), 0))}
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
                <div className="max-h-64 overflow-x-auto overflow-y-auto">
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
                <div className="max-h-64 overflow-x-auto overflow-y-auto">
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
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [registros, setRegistros] = useState<
    {
      id: number;
      type: string;
      subtype: string | null;
      user: string;
      amount: number;
      date: string;
      time: string;
    }[]
  >([]);

  useEffect(() => {
    setLoading(true);
    fetchTurnos()
      .then((turnos: TurnoDetail[]) => {
        const flat: typeof registros = [];
        for (const turno of turnos) {
          for (const base of turno.bases) {
            flat.push({
              id: base.id,
              type: "Base",
              subtype: null,
              user: turno.user,
              amount: base.amount,
              date: turno.date,
              time: base.time,
            });
          }
          if (turno.vale) {
            flat.push({
              id: turno.id * 1000,
              type: "Vale",
              subtype: turno.vale.type,
              user: turno.user,
              amount: turno.vale.value,
              date: turno.date,
              time: turno.vale.time || turno.end,
            });
          }
        }
        setRegistros(flat);
        setError(null);
      })
      .catch((err: unknown) => {
        setError(
          err instanceof Error ? err.message : "Error al cargar registros",
        );
      })
      .finally(() => setLoading(false));
  }, []);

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

      {loading && (
        <div className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-cyan-950/20 to-black/50 border border-cyan-400/20 rounded-xl p-8 text-center">
          <p className="text-cyan-400/70 animate-pulse">
            Cargando registros...
          </p>
        </div>
      )}

      {error && (
        <div className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-red-950/20 to-black/50 border border-red-400/30 rounded-xl p-6">
          <div className="flex items-center gap-3 text-red-300">
            <AlertTriangle className="w-5 h-5" />
            <span>Error al cargar registros: {error}</span>
          </div>
        </div>
      )}

      {/* Table */}
      {!loading && !error && (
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
      )}
    </div>
  );
}

// Contadores de Máquinas
function ContadoresSection() {
  const [counters, setCounters] = useState<MachineCounter[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const todayStr = new Date().toLocaleDateString("es-CO", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });

  useEffect(() => {
    setLoading(true);
    fetchMachineReadings()
      .then((data) => {
        setCounters(data);
        setError(null);
      })
      .catch((err: unknown) => {
        setError(
          err instanceof Error ? err.message : "Error al cargar contadores",
        );
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-cyan-950/20 to-black/50 border border-cyan-400/20 rounded-xl p-8 text-center animate-pulse">
        <p className="text-cyan-400/70">Cargando contadores...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-red-950/20 to-black/50 border border-red-400/30 rounded-xl p-6">
        <div className="flex items-center gap-3 text-red-300">
          <AlertTriangle className="w-5 h-5" />
          <span>Error al cargar contadores: {error}</span>
        </div>
      </div>
    );
  }

  if (counters.length === 0) {
    return (
      <div className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-cyan-950/20 to-black/50 border border-cyan-400/20 rounded-xl p-12 text-center">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-400/40 to-transparent" />
        <Activity className="w-12 h-12 text-cyan-400/40 mx-auto mb-4" />
        <p className="text-cyan-300 text-lg font-medium">
          No hay contadores registrados para hoy.
        </p>
        <p className="text-cyan-400/50 text-sm mt-2">
          El Jefe de Sala debe registrarlos desde su dashboard.
        </p>
      </div>
    );
  }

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
            {counters.map((counter) => {
              const inVal = counter.totalIn ?? 0;
              const outVal = counter.totalOut ?? 0;
              const profit = inVal - outVal;
              return (
                <tr
                  key={counter.id}
                  className="border-b border-cyan-400/10 hover:bg-cyan-400/5"
                >
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center justify-center w-10 h-10 bg-cyan-600/20 rounded-lg border border-cyan-400/30 text-cyan-300 font-bold">
                      #{counter.machineNumber}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right text-emerald-400 font-mono">
                    {formatCOP(inVal)}
                  </td>
                  <td className="px-4 py-3 text-right text-purple-400 font-mono">
                    {formatCOP(outVal)}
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
                  <td className="px-4 py-3 text-cyan-200">Jefe de Sala</td>
                  <td className="px-4 py-3 text-cyan-200">{todayStr}</td>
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
  const [editingUser, setEditingUser] = useState<Usuario | null>(null);
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [usersError, setUsersError] = useState<string | null>(null);
  const currentUsername = getStoredSession()?.username;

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
            username: u.username,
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

  const handleSetUserStatus = async (user: Usuario) => {
    if (user.username === currentUsername && user.status === "active") return;
    const status = user.status === "active" ? "inactive" : "active";
    const action = status === "active" ? "activar" : "desactivar";
    if (!confirm(`¿Quieres ${action} la cuenta de ${user.name}?`)) return;
    try {
      const result = await setUserStatus(user.id, status);
      setUsuarios((current) =>
        current.map((item) =>
          item.id === result.id ? { ...item, status: result.status } : item,
        ),
      );
      setUsersError(null);
      toast.success(`Cuenta ${action === "activar" ? "activada" : "desactivada"}`, {
        description: user.name,
      });
    } catch (err) {
      toast.error("No se pudo actualizar la cuenta", {
        description: err instanceof Error ? err.message : "Intenta de nuevo.",
      });
    }
  };

  const handleAddUser = async (user: NewUserForm) => {
    const created = await createUser({ ...user, password: user.password ?? "" });
    setUsuarios((current) => [
      ...current,
      {
        id: created.id,
        name: created.name || created.username,
        email: created.email,
        username: created.username,
        role: created.role,
        status: created.status,
      },
    ]);
    toast.success("Usuario creado correctamente");
  };

  const handleUpdateUser = async (user: NewUserForm) => {
    if (!editingUser) return;
    const updated = await updateUser(editingUser.id, user);
    setUsuarios((current) =>
        current.map((item) =>
          item.id === updated.id
            ? {
                ...item,
                name: updated.name,
                username: updated.username,
                email: updated.email,
                role: updated.role,
              }
            : item,
        ),
    );
    setEditingUser(null);
    toast.success("Cuenta modificada correctamente");
  };

  const handleDeleteUser = async (user: Usuario) => {
    if (!window.confirm(`¿Eliminar la cuenta de ${user.name}?`)) return;
    try {
        await deleteUser(user.id);
        setUsuarios((current) => current.filter((item) => item.id !== user.id));
        toast.success("Cuenta eliminada", { description: user.name });
    } catch (err) {
        toast.error("No se pudo eliminar la cuenta", {
          description:
            err instanceof Error
              ? err.message
              : "Si tiene historial, desactívala para conservar sus registros.",
        });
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
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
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
                className="p-3 bg-black/40 rounded-lg border border-cyan-400/10 flex items-center justify-between gap-3"
              >
                <span className="text-cyan-200">{role}</span>
                <span className="text-cyan-400/60 text-xs">Permisos por rol</span>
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
                className="p-3 bg-black/40 rounded-lg border border-cyan-400/10 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-cyan-200 text-sm">{user.name}</p>
                  <p className="text-cyan-400/60 text-xs break-all">
                    @{user.username} • {user.email} • {user.role} •{" "}
                    {user.status === "active" ? "Activo" : "Inactivo"}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    aria-label={`Modificar cuenta ${user.username}`}
                    onClick={() => setEditingUser(user)}
                    className="flex h-10 w-10 items-center justify-center rounded-lg border border-cyan-400/30 text-cyan-200 hover:bg-cyan-600/20"
                  >
                    <Edit2 className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => void handleSetUserStatus(user)}
                    disabled={user.username === currentUsername && user.status === "active"}
                    className="min-h-10 rounded-lg border border-cyan-400/30 px-3 text-xs text-cyan-200 hover:bg-cyan-600/30 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {user.status === "active" ? "Desactivar" : "Activar"}
                  </button>
                  <button
                    type="button"
                    aria-label={`Eliminar cuenta ${user.username}`}
                    onClick={() => void handleDeleteUser(user)}
                    disabled={user.username === currentUsername}
                    className="flex h-10 w-10 items-center justify-center rounded-lg border border-red-400/30 text-red-300 hover:bg-red-600/20 disabled:opacity-40"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Modal Agregar Usuario */}
      {showAddUser && (
        <AddUserModal
          onClose={() => setShowAddUser(false)}
          onAdd={async (user) => {
            await handleAddUser(user);
            setShowAddUser(false);
          }}
        />
      )}
      {editingUser && (
        <AddUserModal
          initialUser={editingUser}
          onClose={() => setEditingUser(null)}
          onAdd={handleUpdateUser}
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
type NewUserForm = {
  username: string;
  name: string;
  email: string;
  password?: string;
  role: string;
};

function AddUserModal({
  onClose,
  onAdd,
  initialUser,
}: {
  onClose: () => void;
  onAdd: (user: NewUserForm) => Promise<void>;
  initialUser?: Usuario;
}) {
  const isEditing = Boolean(initialUser);
  const [formData, setFormData] = useState({
    username: initialUser?.username ?? "",
    name: initialUser?.name ?? "",
    email: initialUser?.email ?? "",
    password: "",
    role: initialUser?.role ?? "cashier",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setIsSubmitting(true);
    setError(null);
    try {
      await onAdd(formData);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "No se pudo crear el usuario",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-6">
      <div className="relative w-full max-w-md max-h-[calc(100dvh-24px)] overflow-y-auto bg-gradient-to-br from-black/90 via-cyan-950/40 to-black/90 border border-cyan-400/30 rounded-2xl shadow-2xl">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-400/40 to-transparent" />

        <div className="p-4 sm:p-6 border-b border-cyan-400/20">
          <div className="flex items-center justify-between">
            <h2 className="text-xl text-cyan-100">
              {isEditing ? "Modificar Usuario" : "Agregar Usuario"}
            </h2>
            <button
              onClick={onClose}
              className="w-8 h-8 bg-red-600/20 hover:bg-red-600/40 border border-red-400/30 rounded-lg flex items-center justify-center transition-all"
            >
              <X className="w-4 h-4 text-red-400" />
            </button>
          </div>
        </div>

        <div className="p-4 sm:p-6 space-y-4">
          <div>
            <label className="block text-cyan-300/60 text-sm mb-2">
              Username
            </label>
            <input
              type="text"
              autoComplete="username"
              value={formData.username}
              onChange={(e) =>
                setFormData({ ...formData, username: e.target.value })
              }
              className="w-full px-4 py-3 bg-black/60 border border-cyan-400/30 rounded-lg text-white focus:outline-none focus:border-cyan-400/60"
              required
              minLength={3}
            />
          </div>
          <div>
            <label className="block text-cyan-300/60 text-sm mb-2">
              Nombre completo
            </label>
            <input
              type="text"
              autoComplete="name"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              className="w-full px-4 py-2 bg-black/60 border border-cyan-400/30 rounded-lg text-white focus:outline-none focus:border-cyan-400/60"
              required
            />
          </div>
          <div>
            <label className="block text-cyan-300/60 text-sm mb-2">Email</label>
            <input
              type="email"
              autoComplete="email"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              className="w-full px-4 py-2 bg-black/60 border border-cyan-400/30 rounded-lg text-white focus:outline-none focus:border-cyan-400/60"
              required
            />
          </div>
          <div>
            <label className="block text-cyan-300/60 text-sm mb-2">
              Contraseña inicial (mínimo 8 caracteres)
            </label>
            <input
              type="password"
              autoComplete="new-password"
              minLength={8}
              value={formData.password}
              onChange={(e) =>
                setFormData({ ...formData, password: e.target.value })
              }
              className="w-full px-4 py-3 bg-black/60 border border-cyan-400/30 rounded-lg text-white focus:outline-none focus:border-cyan-400/60"
              required={!isEditing}
              placeholder={isEditing ? "Dejar vacío para conservarla" : ""}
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
              <option value="cashier">Cajera</option>
              <option value="promoter">Promotor</option>
              <option value="jefe-de-sala">Jefe de Sala</option>
              <option value="doorkeeper">Portero</option>
              <option value="kitchen">Cocina</option>
              <option value="admin">Administrador</option>
            </select>
          </div>
          {error && (
            <p role="alert" className="rounded-lg bg-red-900/40 p-3 text-sm text-red-200">
              {error}
            </p>
          )}
        </div>

        <div className="p-4 sm:p-6 border-t border-cyan-400/20 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-3 bg-black/60 hover:bg-black/80 border border-cyan-400/20 text-cyan-200 rounded-lg transition-all"
          >
            Cancelar
          </button>
          <button
            onClick={() => void submit()}
            disabled={
              isSubmitting ||
              !formData.username.trim() ||
              !formData.name.trim() ||
              !formData.email.trim() ||
              (!isEditing && formData.password.length < 8) ||
              (isEditing && formData.password !== "" && formData.password.length < 8)
            }
            className="flex-1 px-4 py-3 bg-emerald-600/80 hover:bg-emerald-600 disabled:bg-gray-600/40 text-white rounded-lg transition-all flex items-center justify-center gap-2"
          >
            <UserPlus className="w-5 h-5" />
            {isSubmitting
              ? isEditing
                ? "Guardando..."
                : "Creando..."
              : isEditing
                ? "Guardar cambios"
                : "Crear Usuario"}
          </button>
        </div>
      </div>
    </div>
  );
}

// Inventario Cocina - CON HISTORIAL COMPLETO
function InventarioSection() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    fetchInventory()
      .then((data) => {
        setItems(data);
        setError(null);
      })
      .catch((err: unknown) => {
        setError(
          err instanceof Error ? err.message : "Error al cargar inventario",
        );
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-cyan-950/20 to-black/50 border border-cyan-400/20 rounded-xl p-8 text-center animate-pulse">
        <p className="text-cyan-400/70">Cargando inventario...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-red-950/20 to-black/50 border border-red-400/30 rounded-xl p-6">
        <div className="flex items-center gap-3 text-red-300">
          <AlertTriangle className="w-5 h-5" />
          <span>Error al cargar inventario: {error}</span>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-cyan-950/20 to-black/50 border border-cyan-400/20 rounded-xl p-12 text-center">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-400/40 to-transparent" />
        <Package className="w-12 h-12 text-cyan-400/40 mx-auto mb-4" />
        <p className="text-cyan-300 text-lg font-medium">
          No hay items de inventario registrados.
        </p>
        <p className="text-cyan-400/50 text-sm mt-2">
          Los items se registran desde el módulo de cocina.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-cyan-950/20 to-black/50 border border-cyan-400/20 rounded-xl overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-400/40 to-transparent" />
        <div className="px-6 py-4 border-b border-cyan-400/20">
          <h3 className="text-cyan-100 text-lg flex items-center gap-2">
            <Package className="w-5 h-5 text-cyan-400" />
            Inventario del Día
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-cyan-600/10">
              <tr className="border-b border-cyan-400/20">
                <th className="px-4 py-3 text-left text-cyan-300/60 text-xs uppercase">
                  Producto
                </th>
                <th className="px-4 py-3 text-left text-cyan-300/60 text-xs uppercase">
                  Categoría
                </th>
                <th className="px-4 py-3 text-right text-cyan-300/60 text-xs uppercase">
                  Inicial
                </th>
                <th className="px-4 py-3 text-right text-cyan-300/60 text-xs uppercase">
                  Final
                </th>
                <th className="px-4 py-3 text-right text-cyan-300/60 text-xs uppercase">
                  Diferencia
                </th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => {
                const diff = item.initial - item.final;
                return (
                  <tr
                    key={item.id}
                    className="border-b border-cyan-400/10 hover:bg-cyan-400/5"
                  >
                    <td className="px-4 py-3 text-cyan-100">{item.product}</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex px-2 py-1 rounded-full text-xs bg-cyan-600/20 border border-cyan-400/30 text-cyan-300">
                        {item.category}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right text-cyan-200 font-mono">
                      {item.initial}
                    </td>
                    <td className="px-4 py-3 text-right text-cyan-200 font-mono">
                      {item.final}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {diff > 0 ? (
                          <TrendingDown className="w-4 h-4 text-emerald-400" />
                        ) : diff < 0 ? (
                          <TrendingUp className="w-4 h-4 text-yellow-400" />
                        ) : null}
                        <span
                          className={`font-mono ${
                            diff > 0
                              ? "text-emerald-400"
                              : diff < 0
                                ? "text-yellow-400"
                                : "text-cyan-400/60"
                          }`}
                        >
                          {diff > 0
                            ? `-${diff}`
                            : diff < 0
                              ? `+${Math.abs(diff)}`
                              : "0"}
                        </span>
                        <span className="text-cyan-400/40 text-xs">
                          {diff > 0 ? "consumido" : diff < 0 ? "sobrante" : ""}
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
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

// =====================================================
// SOLICITUDES DE ACCESO
// =====================================================

interface RegisterRequest {
  id: number;
  username: string;
  email: string;
  role: string;
  name: string;
  status: "pending" | "approved" | "rejected";
  requestedAt: string;
  reviewedAt: string | null;
  rejectionReason: string | null;
}

function SolicitudesSection({
  onApproveReject,
}: {
  onApproveReject: () => void;
}) {
  const [requests, setRequests] = useState<RegisterRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"pending" | "all">("pending");
  const [rejectingId, setRejectingId] = useState<number | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [actionError, setActionError] = useState<string | null>(null);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const data = await apiRequest<RegisterRequest[]>(
        "/api/v1/auth/register-requests",
      );
      setRequests(data);
      setError(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Error al cargar solicitudes",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleApprove = async (id: number) => {
    setActionError(null);
    try {
      await apiRequest(`/api/v1/auth/register-requests/${id}/approve`, {
        method: "POST",
      });
      await fetchRequests();
      onApproveReject();
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Error al aprobar solicitud",
      );
    }
  };

  const handleReject = async (id: number) => {
    if (!rejectReason.trim()) return;
    setActionError(null);
    try {
      await apiRequest(`/api/v1/auth/register-requests/${id}/reject`, {
        method: "POST",
        body: JSON.stringify({ reason: rejectReason.trim() }),
      });
      setRejectingId(null);
      setRejectReason("");
      await fetchRequests();
      onApproveReject();
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Error al rechazar solicitud",
      );
    }
  };

  const pendingCount = requests.filter((r) => r.status === "pending").length;
  const displayed =
    activeTab === "pending"
      ? requests.filter((r) => r.status === "pending")
      : requests;

  const roleLabel: Record<string, string> = {
    cashier: "Cajera",
    promoter: "Promotor",
    doorkeeper: "Portero",
    kitchen: "Cocina",
    admin: "Administrador",
  };

  const statusBadge = (status: RegisterRequest["status"]) => {
    if (status === "pending")
      return (
        <span className="px-2 py-0.5 rounded-full text-xs bg-yellow-600/20 border border-yellow-400/30 text-yellow-300">
          Pendiente
        </span>
      );
    if (status === "approved")
      return (
        <span className="px-2 py-0.5 rounded-full text-xs bg-emerald-600/20 border border-emerald-400/30 text-emerald-300">
          Aprobado
        </span>
      );
    return (
      <span className="px-2 py-0.5 rounded-full text-xs bg-red-600/20 border border-red-400/30 text-red-300">
        Rechazado
      </span>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-cyan-400 animate-pulse text-lg">
          Cargando solicitudes...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-red-900/40 text-red-100 rounded-xl border border-red-500/30">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header con tabs */}
      <div className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-cyan-950/20 to-black/50 border border-cyan-400/20 rounded-xl p-5">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-400/40 to-transparent" />
        <div className="flex items-center gap-4">
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab("pending")}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === "pending"
                  ? "bg-gradient-to-r from-cyan-600/40 to-blue-600/40 border border-cyan-400/50 text-cyan-100"
                  : "bg-black/20 border border-cyan-400/10 text-cyan-300/60 hover:bg-cyan-600/20 hover:text-cyan-200"
              }`}
            >
              Pendientes
              {pendingCount > 0 && (
                <span className="ml-2 px-1.5 py-0.5 bg-red-500 text-white text-xs rounded-full">
                  {pendingCount}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab("all")}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === "all"
                  ? "bg-gradient-to-r from-cyan-600/40 to-blue-600/40 border border-cyan-400/50 text-cyan-100"
                  : "bg-black/20 border border-cyan-400/10 text-cyan-300/60 hover:bg-cyan-600/20 hover:text-cyan-200"
              }`}
            >
              Todas ({requests.length})
            </button>
          </div>
        </div>
      </div>

      {/* Error de acción */}
      {actionError && (
        <div className="p-3 bg-red-900/40 text-red-200 rounded-xl border border-red-500/30 text-sm">
          {actionError}
        </div>
      )}

      {/* Lista de solicitudes */}
      {displayed.length === 0 ? (
        <div className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-cyan-950/20 to-black/50 border border-cyan-400/20 rounded-xl p-12 text-center">
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-400/40 to-transparent" />
          <UserPlus className="w-12 h-12 text-cyan-400/30 mx-auto mb-4" />
          <p className="text-cyan-300/50 text-lg">
            {activeTab === "pending"
              ? "No hay solicitudes pendientes"
              : "No hay solicitudes registradas"}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {displayed.map((req) => (
            <div
              key={req.id}
              className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-cyan-950/20 to-black/50 border border-cyan-400/20 rounded-xl p-5"
            >
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-400/40 to-transparent" />

              <div className="flex items-start justify-between gap-4">
                {/* Info de la solicitud */}
                <div className="flex-1 space-y-1.5">
                  <div className="flex items-center gap-3">
                    <p className="text-cyan-100 font-semibold text-lg">
                      {req.name}
                    </p>
                    {statusBadge(req.status)}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-sm">
                    <div>
                      <span className="text-cyan-400/60">Usuario: </span>
                      <span className="text-cyan-200 font-mono">
                        {req.username}
                      </span>
                    </div>
                    <div>
                      <span className="text-cyan-400/60">Email: </span>
                      <span className="text-cyan-200">{req.email}</span>
                    </div>
                    <div>
                      <span className="text-cyan-400/60">Rol solicitado: </span>
                      <span className="text-purple-300 font-medium">
                        {roleLabel[req.role] ?? req.role}
                      </span>
                    </div>
                  </div>
                  <div className="text-xs text-cyan-400/40">
                    Solicitado:{" "}
                    {new Date(req.requestedAt).toLocaleString("es-CO")}
                    {req.reviewedAt && (
                      <span className="ml-3">
                        Revisado:{" "}
                        {new Date(req.reviewedAt).toLocaleString("es-CO")}
                      </span>
                    )}
                    {req.rejectionReason && (
                      <span className="ml-3 text-red-400/70">
                        Motivo: {req.rejectionReason}
                      </span>
                    )}
                  </div>
                </div>

                {/* Botones de acción (solo para pendientes) */}
                {req.status === "pending" && rejectingId !== req.id && (
                  <div className="flex gap-2 shrink-0">
                    <button
                      onClick={() => handleApprove(req.id)}
                      className="flex items-center gap-2 px-4 py-2 bg-emerald-600/20 hover:bg-emerald-600/40 border border-emerald-400/30 rounded-lg text-emerald-300 text-sm transition-all"
                    >
                      <CheckCircle className="w-4 h-4" />
                      Aprobar
                    </button>
                    <button
                      onClick={() => {
                        setRejectingId(req.id);
                        setRejectReason("");
                      }}
                      className="flex items-center gap-2 px-4 py-2 bg-red-600/20 hover:bg-red-600/40 border border-red-400/30 rounded-lg text-red-300 text-sm transition-all"
                    >
                      <XCircle className="w-4 h-4" />
                      Rechazar
                    </button>
                  </div>
                )}
              </div>

              {/* Formulario de rechazo inline */}
              {req.status === "pending" && rejectingId === req.id && (
                <div className="mt-4 p-4 bg-red-950/30 border border-red-500/20 rounded-lg space-y-3">
                  <p className="text-red-200 text-sm font-medium">
                    Motivo del rechazo:
                  </p>
                  <textarea
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    placeholder="Escribe el motivo del rechazo..."
                    rows={2}
                    className="w-full px-3 py-2 bg-black/60 border border-red-400/30 rounded-lg text-white placeholder:text-gray-500 focus:outline-none focus:border-red-400/60 text-sm resize-none"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleReject(req.id)}
                      disabled={!rejectReason.trim()}
                      className="flex items-center gap-2 px-4 py-2 bg-red-600/40 hover:bg-red-600/60 border border-red-400/40 rounded-lg text-red-200 text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <XCircle className="w-4 h-4" />
                      Confirmar rechazo
                    </button>
                    <button
                      onClick={() => {
                        setRejectingId(null);
                        setRejectReason("");
                      }}
                      className="px-4 py-2 bg-black/40 hover:bg-black/60 border border-cyan-400/20 rounded-lg text-cyan-300/60 text-sm transition-all"
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// =====================================================
// HISTORIAL DE DÍAS
// =====================================================

interface BusinessDaySummary {
  id: number;
  date: string;
  status: "open" | "closed";
  cashBalance: number;
  totalShifts: number;
  closedShifts: number;
  openShifts: number;
  notStartedShifts: number;
  totalBases: number;
  totalAwards: number;
  totalVales: number;
}

interface BusinessDayDetail {
  id: number;
  date: string;
  status: string;
  shiftCounts: {
    closed: number;
    open: number;
    notStarted: number;
    total: number;
  };
  cashBalance: number;
  shifts: TurnoDetail[];
  doorkeeperMaxCount: number;
  doorkeeperLogs: Array<{
    id: number;
    time: string;
    action: string;
    count: number;
  }>;
  kitchenCount: {
    nevera: Array<{ name: string; emoji: string; count: number }>;
    congelador: Array<{ name: string; emoji: string; count: number }>;
    updatedBy: string | null;
    updatedAt: string | null;
  } | null;
}

function HistorialSection() {
  const [days, setDays] = useState<BusinessDaySummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [detail, setDetail] = useState<BusinessDayDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);

  useEffect(() => {
    apiRequest<BusinessDaySummary[]>("/api/v1/cashier/days")
      .then((data) => {
        setDays(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(
          err instanceof Error ? err.message : "Error al cargar historial",
        );
        setLoading(false);
      });
  }, []);

  const handleViewDetail = async (date: string) => {
    setSelectedDate(date);
    setDetailLoading(true);
    setDetailError(null);
    setDetail(null);
    try {
      const data = await apiRequest<BusinessDayDetail>(
        `/api/v1/cashier/days/${date}`,
      );
      setDetail(data);
    } catch (err) {
      setDetailError(
        err instanceof Error ? err.message : "Error al cargar detalle del día",
      );
    } finally {
      setDetailLoading(false);
    }
  };

  const handleBack = () => {
    setSelectedDate(null);
    setDetail(null);
    setDetailError(null);
  };

  // ---- Vista de detalle ----
  if (selectedDate) {
    return (
      <div className="space-y-6">
        {/* Botón volver */}
        <button
          onClick={handleBack}
          className="flex items-center gap-2 px-4 py-2 bg-cyan-600/20 hover:bg-cyan-600/40 border border-cyan-400/30 rounded-lg text-cyan-300 transition-all text-sm"
        >
          <ChevronLeft className="w-4 h-4" />
          Volver a la lista
        </button>

        {detailLoading && (
          <div className="flex items-center justify-center py-20">
            <div className="text-cyan-400 animate-pulse text-lg">
              Cargando detalle...
            </div>
          </div>
        )}

        {detailError && (
          <div className="p-4 bg-red-900/40 text-red-100 rounded-xl border border-red-500/30">
            {detailError}
          </div>
        )}

        {detail && (
          <>
            {/* Header */}
            <div className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-cyan-950/20 to-black/50 border border-cyan-400/20 rounded-xl p-6">
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-400/40 to-transparent" />
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl text-cyan-100 font-bold">
                    {detail.date}
                  </h2>
                  <p className="text-cyan-400/60 text-sm mt-1">
                    Detalle completo del día
                  </p>
                </div>
                <span
                  className={`px-3 py-1.5 rounded-full text-sm font-medium border ${
                    detail.status === "closed"
                      ? "bg-emerald-600/20 border-emerald-400/30 text-emerald-300"
                      : "bg-yellow-600/20 border-yellow-400/30 text-yellow-300"
                  }`}
                >
                  {detail.status === "closed" ? "Día cerrado" : "Sin cierre diario"}
                </span>
              </div>
            </div>

            {/* Cards de resumen */}
            <div className="grid grid-cols-1 sm:grid-cols-2 2xl:grid-cols-4 gap-4">
              {[
                {
                  label: "Saldo final",
                  value: formatCOP(detail.cashBalance),
                  color: "emerald",
                  icon: DollarSign,
                },
                {
                  label: "Aforo máximo del día",
                  value: `${detail.doorkeeperMaxCount} personas`,
                  color: "cyan",
                  icon: Users,
                },
                {
                  label: "Turnos cerrados",
                  value: `${detail.shiftCounts.closed}`,
                  color: "purple",
                  icon: Clock,
                },
                {
                  label: "Turnos todavía abiertos",
                  value: `${detail.shiftCounts.open}`,
                  color: "yellow",
                  icon: Activity,
                },
                {
                  label: "Turnos sin iniciar",
                  value: `${detail.shiftCounts.notStarted}`,
                  color: "cyan",
                  icon: Clock,
                },
              ].map((card, i) => (
                <div
                  key={i}
                  className={`relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-${card.color}-950/20 to-black/50 border border-${card.color}-400/20 rounded-xl p-5`}
                >
                  <div
                    className={`absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-${card.color}-400/40 to-transparent`}
                  />
                  <card.icon
                    className={`w-6 h-6 text-${card.color}-400 mb-2`}
                  />
                  <p
                    className={`text-${card.color}-400/60 text-xs uppercase mb-1`}
                  >
                    {card.label}
                  </p>
                  <p
                    className={`text-${card.color}-100 text-xl font-bold font-mono`}
                  >
                    {card.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Turnos del día */}
            {detail.shifts.length > 0 && (
              <div className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-cyan-950/20 to-black/50 border border-cyan-400/20 rounded-xl overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-400/40 to-transparent" />
                <div className="p-4 border-b border-cyan-400/10">
                  <h3 className="text-cyan-100 font-semibold flex items-center gap-2">
                    <Clock className="w-5 h-5 text-cyan-400" />
                    Turnos del día
                  </h3>
                </div>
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
                          Inicio
                        </th>
                        <th className="px-4 py-3 text-left text-cyan-300/60 text-xs uppercase">
                          Cierre
                        </th>
                        <th className="px-4 py-3 text-right text-cyan-300/60 text-xs uppercase">
                          Bases
                        </th>
                        <th className="px-4 py-3 text-right text-cyan-300/60 text-xs uppercase">
                          Premios
                        </th>
                        <th className="px-4 py-3 text-right text-cyan-300/60 text-xs uppercase">
                          Diferencia
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {detail.shifts.map((t, i) => (
                        <tr
                          key={i}
                          className="border-b border-cyan-400/10 hover:bg-cyan-400/5"
                        >
                          <td className="px-4 py-3 text-cyan-100">{t.user}</td>
                          <td className="px-4 py-3 text-cyan-200">{t.role}</td>
                          <td className="px-4 py-3 text-cyan-200">{t.start}</td>
                          <td className="px-4 py-3 text-cyan-200">{t.end}</td>
                          <td className="px-4 py-3 text-right text-cyan-200 font-mono">
                            {formatCOP(t.totalBases)}
                          </td>
                          <td className="px-4 py-3 text-right text-cyan-200 font-mono">
                            {formatCOP(t.totalAwards)}
                          </td>
                          <td className="px-4 py-3 text-right font-mono">
                            {t.diff === 0 ? (
                              <span className="text-emerald-400">
                                {formatCOP(0)}
                              </span>
                            ) : (
                              <span
                                className={`${
                                  t.diff < 0
                                    ? "text-yellow-400"
                                    : "text-red-400"
                                }`}
                              >
                                {t.diff < 0 ? "+" : "-"}
                                {formatCOP(Math.abs(t.diff))}
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Conteo de Cocina */}
            {detail.kitchenCount && (
              <div className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-emerald-950/20 to-black/50 border border-emerald-400/20 rounded-xl p-5">
                <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-emerald-400/40 to-transparent" />
                <h3 className="text-emerald-100 font-semibold flex items-center gap-2 mb-4">
                  <ChefHat className="w-5 h-5 text-emerald-400" />
                  Conteo de Cocina
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <p className="text-emerald-400/60 text-xs uppercase mb-2">
                      Nevera
                    </p>
                    <div className="space-y-1">
                      {detail.kitchenCount.nevera.map((item, i) => (
                        <div
                          key={i}
                          className="flex items-center justify-between py-1 border-b border-emerald-400/10"
                        >
                          <span className="text-emerald-200 text-sm">
                            {item.emoji} {item.name}
                          </span>
                          <span className="text-emerald-100 font-mono font-semibold">
                            {item.count}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-emerald-400/60 text-xs uppercase mb-2">
                      Congelador
                    </p>
                    <div className="space-y-1">
                      {detail.kitchenCount.congelador.map((item, i) => (
                        <div
                          key={i}
                          className="flex items-center justify-between py-1 border-b border-emerald-400/10"
                        >
                          <span className="text-emerald-200 text-sm">
                            {item.emoji} {item.name}
                          </span>
                          <span className="text-emerald-100 font-mono font-semibold">
                            {item.count}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                {detail.kitchenCount.updatedBy && (
                  <p className="text-emerald-400/40 text-xs mt-3">
                    Actualizado por: {detail.kitchenCount.updatedBy}
                    {detail.kitchenCount.updatedAt &&
                      ` · ${new Date(
                        detail.kitchenCount.updatedAt,
                      ).toLocaleString("es-CO")}`}
                  </p>
                )}
              </div>
            )}

            {/* Registro de Portería */}
            {detail.doorkeeperLogs.length > 0 && (
              <div className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-purple-950/20 to-black/50 border border-purple-400/20 rounded-xl p-5">
                <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-purple-400/40 to-transparent" />
                <h3 className="text-purple-100 font-semibold flex items-center gap-2 mb-4">
                  <Users className="w-5 h-5 text-purple-400" />
                  Registro de Portería
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-purple-600/10">
                      <tr className="border-b border-purple-400/20">
                        <th className="px-4 py-2 text-left text-purple-300/60 text-xs uppercase">
                          Hora
                        </th>
                        <th className="px-4 py-2 text-left text-purple-300/60 text-xs uppercase">
                          Acción
                        </th>
                        <th className="px-4 py-2 text-right text-purple-300/60 text-xs uppercase">
                          Aforo
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {detail.doorkeeperLogs.map((log, i) => (
                        <tr
                          key={i}
                          className="border-b border-purple-400/10 hover:bg-purple-400/5"
                        >
                          <td className="px-4 py-2 text-purple-200 font-mono text-sm">
                            {log.time}
                          </td>
                          <td className="px-4 py-2">
                            <span
                              className={`px-2 py-0.5 rounded-full text-xs border ${
                                log.action === "IN"
                                  ? "bg-emerald-600/20 border-emerald-400/30 text-emerald-300"
                                  : "bg-red-600/20 border-red-400/30 text-red-300"
                              }`}
                            >
                              {log.action === "IN" ? "Entrada" : "Salida"}
                            </span>
                          </td>
                          <td className="px-4 py-2 text-right text-purple-100 font-mono font-semibold">
                            {log.count}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    );
  }

  // ---- Vista de lista ----
  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-cyan-400 animate-pulse text-lg">
          Cargando historial...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-red-900/40 text-red-100 rounded-xl border border-red-500/30">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-cyan-400/20 bg-cyan-950/30 p-4 text-sm leading-relaxed text-cyan-100/80">
        <strong className="text-cyan-100">“Sin cierre diario”</strong>{" "}
        significa que no se registró un cierre general de caja. No indica que el promotor siga conectado: cada turno se abre y se cierra por separado. Los registros históricos se conservan; no se cierran automáticamente.
      </div>
      <div className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-cyan-950/20 to-black/50 border border-cyan-400/20 rounded-xl overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-400/40 to-transparent" />

        {days.length === 0 ? (
          <div className="p-12 text-center">
            <Calendar className="w-12 h-12 text-cyan-400/30 mx-auto mb-4" />
            <p className="text-cyan-300/50 text-lg">No hay días registrados</p>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full">
                <thead className="bg-cyan-600/10">
                  <tr className="border-b border-cyan-400/20">
                    <th className="px-4 py-3 text-left text-cyan-300/60 text-xs uppercase">
                      Fecha
                    </th>
                    <th className="px-4 py-3 text-left text-cyan-300/60 text-xs uppercase">
                      Estado
                    </th>
                    <th className="px-4 py-3 text-right text-cyan-300/60 text-xs uppercase">
                      Saldo
                    </th>
                    <th className="px-4 py-3 text-right text-cyan-300/60 text-xs uppercase">
                      Turnos
                    </th>
                    <th className="px-4 py-3 text-right text-cyan-300/60 text-xs uppercase">
                      Bases
                    </th>
                    <th className="px-4 py-3 text-right text-cyan-300/60 text-xs uppercase">
                      Premios
                    </th>
                    <th className="px-4 py-3 text-right text-cyan-300/60 text-xs uppercase">
                      Vales
                    </th>
                    <th className="px-4 py-3 text-center text-cyan-300/60 text-xs uppercase">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {days.map((day) => (
                    <tr
                      key={day.id}
                      className="border-b border-cyan-400/10 hover:bg-cyan-400/5"
                    >
                      <td className="px-4 py-3 text-cyan-100 font-mono">
                        {day.date}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs border ${
                            day.status === "closed"
                              ? "bg-emerald-600/20 border-emerald-400/30 text-emerald-300"
                              : "bg-yellow-600/20 border-yellow-400/30 text-yellow-300"
                          }`}
                        >
                          {day.status === "closed" ? (
                            <CheckCircle className="w-3 h-3" />
                          ) : (
                            <Activity className="w-3 h-3" />
                          )}
                          {day.status === "closed" ? "Cerrado" : "Sin cierre diario"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right text-emerald-300 font-mono">
                        {formatCOP(day.cashBalance)}
                      </td>
                      <td className="px-4 py-3 text-right text-cyan-200">
                        {day.closedShifts} cerrados · {day.openShifts} abiertos
                        {day.notStartedShifts > 0 &&
                          ` · ${day.notStartedShifts} sin iniciar`}
                      </td>
                      <td className="px-4 py-3 text-right text-cyan-200 font-mono">
                        {formatCOP(day.totalBases)}
                      </td>
                      <td className="px-4 py-3 text-right text-cyan-200 font-mono">
                        {formatCOP(day.totalAwards)}
                      </td>
                      <td className="px-4 py-3 text-right text-cyan-200">
                        {day.totalVales}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button
                          onClick={() => handleViewDetail(day.date)}
                          className="flex items-center gap-2 px-3 py-1.5 bg-cyan-600/20 hover:bg-cyan-600/40 border border-cyan-400/30 rounded-lg text-cyan-300 text-sm transition-all mx-auto"
                        >
                          <Eye className="w-4 h-4" />
                          Ver detalle
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="lg:hidden p-3 space-y-3">
              {days.map((day) => (
                <div
                  key={day.id}
                  className="bg-black/40 p-4 rounded-lg border border-cyan-400/20"
                >
                  <div className="flex items-start justify-between mb-3">
                    <p className="text-cyan-100 font-mono font-semibold">
                      {day.date}
                    </p>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs border ${
                        day.status === "closed"
                          ? "bg-emerald-600/20 border-emerald-400/30 text-emerald-300"
                          : "bg-yellow-600/20 border-yellow-400/30 text-yellow-300"
                      }`}
                    >
                      {day.status === "closed" ? "Cerrado" : "Sin cierre diario"}
                    </span>
                  </div>
                  <div className="space-y-2 text-sm mb-3">
                    <div className="flex justify-between">
                      <span className="text-cyan-400/60">Saldo:</span>
                      <span className="text-emerald-300 font-mono">
                        {formatCOP(day.cashBalance)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-cyan-400/60">Turnos:</span>
                      <span className="text-right text-cyan-200">
                        {day.closedShifts} cerrados · {day.openShifts} abiertos
                        {day.notStartedShifts > 0 &&
                          ` · ${day.notStartedShifts} sin iniciar`}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-cyan-400/60">Bases:</span>
                      <span className="text-cyan-200 font-mono">
                        {formatCOP(day.totalBases)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-cyan-400/60">Premios:</span>
                      <span className="text-cyan-200 font-mono">
                        {formatCOP(day.totalAwards)}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => handleViewDetail(day.date)}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-cyan-600/20 hover:bg-cyan-600/40 border border-cyan-400/30 rounded-lg text-cyan-300 text-sm transition-all"
                  >
                    <Eye className="w-4 h-4" />
                    Ver detalle
                  </button>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
