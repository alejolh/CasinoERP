import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router";
import {
  Wallet,
  Award as AwardIcon,
  Calculator,
  LogOut,
  Clock,
  CheckCircle,
  AlertCircle,
  Plus,
  FileCheck,
  TrendingDown,
  TrendingUp,
  Edit2,
  Activity,
  X,
  CalendarClock,
  ClipboardCheck,
  ListChecks,
  Eye,
} from "lucide-react";
import { toast } from "sonner";
import RegisterAwardModal from "../components/RegisterAwardModal";
import CloseShiftModal from "../components/CloseShiftModal";
import AddBaseModal from "../components/AddBaseModal";
import { formatCOP } from "../utils/currency";
import {
  fetchPromoterState,
  registerPromoterAward,
  registerPromoterBase,
  closePromoterShift,
  startPromoterShift,
  setAwardPaperCheck,
  saveMachineReading,
  type Base,
  type Award,
  type Promoter,
  type MachineCounter,
  type Vale,
} from "../services/operations";
import { getStoredSession, clearStoredSession } from "../services/auth";

export default function PromoterDashboard() {
  const navigate = useNavigate();
  const session = getStoredSession();

  // Redirigir al login si no hay sesión
  useEffect(() => {
    if (
      !session ||
      (session.role !== "promoter" &&
        session.role !== "jefe-de-sala" &&
        session.role !== "admin")
    ) {
      navigate("/");
    }
  }, [session, navigate]);

  const [promoterName, setPromoterName] = useState(session?.name || "Promotor");
  const [promoterShift, setPromoterShift] = useState<Promoter | null>(null);
  const [elapsedTime, setElapsedTime] = useState("00:00:00");
  const [apiError, setApiError] = useState<string | null>(null);
  const [isStartingShift, setIsStartingShift] = useState(false);
  const startShiftInFlight = useRef(false);

  // RBAC: Role-Based Access Control
  const [userRole, setUserRole] = useState<"promotor" | "jefe-de-sala">(
    "promotor",
  );

  // Bases recibidas de la cajera
  const [bases, setBases] = useState<Base[]>([]);

  // Premios pagados
  const [awards, setAwards] = useState<Award[]>([]);
  const paperCheckQueue = useRef(new Map<number, Promise<void>>());
  const pendingPaperChecks = useRef(new Map<number, boolean>());
  const confirmedPaperChecks = useRef(new Map<number, boolean>());

  const [showRegisterAwardModal, setShowRegisterAwardModal] = useState(false);
  const [showCloseShiftModal, setShowCloseShiftModal] = useState(false);
  const [showAddBaseModal, setShowAddBaseModal] = useState(false);
  const [showPaperBases, setShowPaperBases] = useState(false);
  const [showPaperAwards, setShowPaperAwards] = useState(false);
  const [editingAward, setEditingAward] = useState<Award | null>(null);
  const [editingBase, setEditingBase] = useState<Base | null>(null);
  const [manualCashAmount, setManualCashAmount] = useState("");
  const [selectedSchedule, setSelectedSchedule] = useState("08:00-16:00");

  // Machine counters
  const [machineCounters, setMachineCounters] = useState<MachineCounter[]>([]);
  const [showRegisterCounterModal, setShowRegisterCounterModal] =
    useState(false);
  const [editingCounter, setEditingCounter] = useState<MachineCounter | null>(
    null,
  );

  const applyPromoterState = (
    state: Awaited<ReturnType<typeof fetchPromoterState>>,
  ) => {
    setPromoterName(state.promoter.name);
    setPromoterShift(state.promoter);
    setBases(state.promoter.bases);
    setAwards(state.promoter.awards);
    confirmedPaperChecks.current = new Map(
      state.promoter.awards.map((award) => [
        award.id,
        Boolean(award.paperChecked),
      ]),
    );
    setMachineCounters(state.machineCounters);
  };

  useEffect(() => {
    if (!session) return;
    setUserRole(session.role === "jefe-de-sala" ? "jefe-de-sala" : "promotor");
    let cancelled = false;
    (async () => {
      try {
        setApiError(null);
        const state = await fetchPromoterState();
        if (!cancelled) applyPromoterState(state);
      } catch (err) {
        if (!cancelled) {
          setApiError(
            err instanceof Error
              ? err.message
              : "No se pudieron cargar datos del promotor",
          );
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [session]);

  // El turno se cronometra desde la hora guardada por el servidor, no desde el login.
  useEffect(() => {
    if (promoterShift?.status !== "open" || !promoterShift.startedAt) {
      setElapsedTime("00:00:00");
      return;
    }

    const [day, time] = promoterShift.startedAt.split(" ");
    const start = new Date(`${day}T${time}:00-05:00`);
    const interval = setInterval(() => {
      const diff = Math.max(0, Date.now() - start.getTime());
      const hours = Math.floor(diff / 3600000);
      const minutes = Math.floor((diff % 3600000) / 60000);
      const seconds = Math.floor((diff % 60000) / 1000);
      setElapsedTime(
        `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`,
      );
    }, 1000);
    return () => clearInterval(interval);
  }, [promoterShift?.startedAt, promoterShift?.status]);

  // Cálculos
  const totalBases = bases.reduce((sum, base) => sum + base.amount, 0);
  const totalAwards = awards.reduce((sum, award) => sum + award.amount, 0);
  const paidAwards = awards.reduce(
    (sum, award) => sum + (award.paidAmount ?? Math.floor(award.amount / 1000) * 1000),
    0,
  );
  const retainedAmount = awards.reduce(
    (sum, award) => sum + (award.retainedAmount ?? award.amount - Math.floor(award.amount / 1000) * 1000),
    0,
  );
  const cashInBag = totalBases - paidAwards;
  const expectedMoney = cashInBag - retainedAmount;
  const manualCash = parseFloat(manualCashAmount) || 0;
  const cashDifference = manualCashAmount ? manualCash - cashInBag : 0;
  const isCashBalanced = manualCashAmount ? Math.abs(cashDifference) < 1 : true;
  const isPositive = expectedMoney >= 0;

  const handleRegisterAward = async (
    machine: number,
    amount: number,
    time: string,
  ): Promise<boolean> => {
    try {
      setApiError(null);
      const state = await registerPromoterAward(
        machine,
        amount,
        time,
        editingAward?.id,
      );
      applyPromoterState(state);
      setEditingAward(null);
      return true;
    } catch (err) {
      setApiError(
        err instanceof Error ? err.message : "No se pudo registrar el premio",
      );
      return false;
    }
  };

  const handleAddBase = async (
    amount: number,
    time: string,
  ): Promise<boolean> => {
    try {
      setApiError(null);
      const state = await registerPromoterBase(amount, time, editingBase?.id);
      applyPromoterState(state);
      setEditingBase(null);
      return true;
    } catch (err) {
      setApiError(
        err instanceof Error ? err.message : "No se pudo registrar la base",
      );
      return false;
    }
  };

  const handleEditAward = (award: Award) => {
    setEditingAward(award);
    setShowRegisterAwardModal(true);
  };

  const handleEditBase = (base: Base) => {
    setEditingBase(base);
    setShowAddBaseModal(true);
  };

  const handleRegisterCounter = async (
    machineNumber: number,
    totalIn: number,
    totalOut: number,
    observation: string,
  ): Promise<boolean> => {
    try {
      setApiError(null);
      const existingCounter = machineCounters.find(
        (c) => c.machineNumber === machineNumber,
      );
      if (existingCounter && !editingCounter) {
        if (
          !confirm(
            `Esta máquina (#${machineNumber}) ya tiene lectura del día. ¿Deseas actualizarla?`,
          )
        ) {
          return false;
        }
      }
      const state = await saveMachineReading(
        machineNumber,
        totalIn,
        totalOut,
        observation,
      );
      applyPromoterState(state);
      setEditingCounter(null);
      return true;
    } catch (err) {
      setApiError(
        err instanceof Error ? err.message : "No se pudo guardar el contador",
      );
      return false;
    }
  };

  const handleEditCounter = (counter: MachineCounter) => {
    setEditingCounter(counter);
    setShowRegisterCounterModal(true);
  };

  // Ordenar contadores por número de máquina
  const sortedCounters = [...machineCounters].sort(
    (a, b) => a.machineNumber - b.machineNumber,
  );

  // Calcular última hora de lectura
  const getLastReadingTime = () => {
    if (machineCounters.length === 0) return "N/A";
    const times = machineCounters.map((c) => c.time);
    return times[times.length - 1];
  };

  const handleConfirmClosing = async (
    deliveredAmount: number,
    difference: number,
    vale?: Vale,
    closingSignature = "",
  ): Promise<boolean> => {
    try {
      setApiError(null);
      const state = await closePromoterShift(
        deliveredAmount,
        difference,
        vale,
        closingSignature,
      );
      applyPromoterState(state);
      return true;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "No se pudo cerrar el turno";
      setApiError(message);
      throw new Error(message);
    }
  };

  const handleStartShift = async () => {
    if (startShiftInFlight.current || promoterShift?.status === "open") return;
    startShiftInFlight.current = true;
    setIsStartingShift(true);
    try {
      setApiError(null);
      applyPromoterState(await startPromoterShift(selectedSchedule));
      toast.success("Turno iniciado", {
        description: `Horario programado: ${selectedSchedule.replace("-", "–")}`,
      });
    } catch (err) {
      setApiError(
        err instanceof Error ? err.message : "No se pudo iniciar el turno",
      );
    } finally {
      startShiftInFlight.current = false;
      setIsStartingShift(false);
    }
  };

  const handlePaperCheck = (awardId: number, checked: boolean) => {
    setApiError(null);
    setAwards((current) =>
      current.map((award) =>
        award.id === awardId ? { ...award, paperChecked: checked } : award,
      ),
    );
    pendingPaperChecks.current.set(awardId, checked);

    const queuedSave = paperCheckQueue.current.get(awardId);
    if (queuedSave) return queuedSave;

    const saveLatestChecks = async () => {
      try {
        while (pendingPaperChecks.current.has(awardId)) {
          const nextValue = pendingPaperChecks.current.get(awardId)!;
          pendingPaperChecks.current.delete(awardId);
          try {
            await setAwardPaperCheck(awardId, nextValue);
            confirmedPaperChecks.current.set(awardId, nextValue);
          } catch (err) {
            if (!pendingPaperChecks.current.has(awardId)) throw err;
          }
        }
      } catch (err) {
        pendingPaperChecks.current.delete(awardId);
        const message =
          err instanceof Error ? err.message : "No se pudo guardar la marca";
        const confirmedValue =
          confirmedPaperChecks.current.get(awardId) ?? false;
        setAwards((current) =>
          current.map((award) =>
            award.id === awardId
              ? { ...award, paperChecked: confirmedValue }
              : award,
          ),
        );
        setApiError(message);
        toast.error("No se pudo guardar la marca", { description: message });
      } finally {
        paperCheckQueue.current.delete(awardId);
      }
    };

    const savePromise = saveLatestChecks();
    paperCheckQueue.current.set(awardId, savePromise);
    return savePromise;
  };

  const isShiftOpen = promoterShift?.status === "open";

  return (
    <div className="min-h-dvh w-full min-w-0 overflow-x-hidden bg-black">
      {/* Animated background */}
      <div className="fixed inset-0 bg-gradient-to-br from-purple-950 via-black to-blue-950">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl animate-pulse" />
        <div
          className="absolute bottom-0 right-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: "1s" }}
        />
        <div
          className="absolute top-1/2 left-1/2 w-96 h-96 bg-emerald-600/10 rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: "2s" }}
        />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 w-full pt-[env(safe-area-inset-top)] backdrop-blur-2xl bg-black/90 border-b border-purple-500/20">
        {apiError && (
          <div className="px-3 sm:px-6 py-2 bg-red-900/80 text-red-100 text-sm border-b border-red-500/40 flex justify-between gap-4">
            <span>{apiError}</span>
            <button
              type="button"
              className="underline"
              onClick={() => setApiError(null)}
            >
              Cerrar
            </button>
          </div>
        )}
        <div className="px-3 py-3 sm:px-6 sm:py-4">
          <div className="flex min-w-0 items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2 sm:gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-purple-400/30 bg-gradient-to-br from-purple-600/30 to-blue-600/30 sm:h-14 sm:w-14">
                <Wallet className="h-5 w-5 text-purple-400 sm:h-7 sm:w-7" />
              </div>
              <div className="min-w-0">
                <h1 className="truncate text-lg tracking-wide text-purple-100 sm:text-2xl">
                  {promoterName}
                </h1>
                <p className="hidden text-sm text-purple-300/50 sm:block">
                  Promotor · Control de efectivo y premios
                </p>
              </div>
            </div>

            <button
              aria-label="Cerrar sesión"
              onClick={() => {
                clearStoredSession();
                navigate("/", { replace: true });
              }}
              className="flex h-11 w-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-red-600/80 to-red-700/80 text-white shadow-lg shadow-red-500/20 transition-all hover:from-red-600 hover:to-red-700 sm:w-auto sm:px-5"
            >
              <LogOut className="h-5 w-5" />
              <span className="hidden tracking-wide sm:inline">Salir</span>
            </button>
          </div>
          <div className="mt-2 flex min-w-0 items-center">
            <div className="flex min-w-0 flex-1 items-center gap-2 rounded-lg border border-blue-400/20 bg-blue-600/10 px-3 py-2 text-xs text-blue-100 sm:text-sm">
              <CalendarClock className="h-4 w-4 shrink-0 text-blue-400" />
              <span className="min-w-0 flex-1 truncate">
                {isShiftOpen
                  ? `${promoterShift?.date || ""} · ${promoterShift?.scheduleLabel || "Fuera de horario"}`
                  : "Turno sin iniciar"}
              </span>
              {isShiftOpen && (
                <span className="shrink-0 rounded-md bg-blue-500/10 px-2 py-1 font-mono">
                  {elapsedTime}
                </span>
              )}
            </div>
          </div>
        </div>

        {isShiftOpen && (
          <nav
            aria-label="Acciones rápidas del promotor"
            className="space-y-2 px-3 pb-3 sm:px-6"
          >
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setShowPaperBases(true)}
                className="flex min-h-20 flex-col items-center justify-center gap-1 rounded-xl border border-emerald-400/30 bg-gradient-to-br from-emerald-600/25 to-emerald-950/30 px-2 text-emerald-100 shadow-lg shadow-emerald-950/30 transition-colors hover:bg-emerald-600/30"
              >
                <TrendingUp className="h-5 w-5 text-emerald-300" />
                <span className="text-center text-[11px] font-semibold leading-tight">
                  Bases recibidas
                </span>
                <span className="text-[10px] text-emerald-200/60">
                  {bases.length} registradas
                </span>
              </button>
              <button
                type="button"
                onClick={() => setShowPaperAwards(true)}
                className="flex min-h-20 flex-col items-center justify-center gap-1 rounded-xl border border-amber-400/30 bg-gradient-to-br from-amber-600/20 to-amber-950/30 px-2 text-amber-100 shadow-lg shadow-amber-950/30 transition-colors hover:bg-amber-600/30"
              >
                <ListChecks className="h-5 w-5 text-amber-300" />
                <span className="text-center text-[11px] font-semibold leading-tight">
                  Premios pagados
                </span>
                <span className="text-[10px] text-amber-200/60">
                  {awards.filter((award) => award.paperChecked).length}/{awards.length} pasados
                </span>
              </button>
              <button
                type="button"
                onClick={() => setShowCloseShiftModal(true)}
                className="flex min-h-20 flex-col items-center justify-center gap-1 rounded-xl border border-fuchsia-400/30 bg-gradient-to-br from-fuchsia-600/20 to-fuchsia-950/30 px-2 text-fuchsia-100 shadow-lg shadow-fuchsia-950/30 transition-colors hover:bg-fuchsia-600/30"
              >
                <FileCheck className="h-5 w-5 text-fuchsia-300" />
                <span className="text-xs font-semibold">Cerrar turno</span>
                <span className="text-[10px] text-fuchsia-200/60">Entrega y cuadre</span>
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setEditingBase(null);
                  setShowAddBaseModal(true);
                }}
                className="flex min-h-11 items-center justify-center gap-2 rounded-lg border border-emerald-400/30 bg-emerald-600/10 px-2 text-xs font-medium text-emerald-100 transition-colors hover:bg-emerald-600/20 sm:text-sm"
              >
                <Plus className="h-4 w-4" />
                Registrar base
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditingAward(null);
                  setShowRegisterAwardModal(true);
                }}
                className="flex min-h-11 items-center justify-center gap-2 rounded-lg border border-purple-400/30 bg-purple-600/10 px-2 text-xs font-medium text-purple-100 transition-colors hover:bg-purple-600/20 sm:text-sm"
              >
                <Plus className="h-4 w-4" />
                Registrar premio
              </button>
            </div>
          </nav>
        )}
      </header>

      {/* Main Content */}
      <main className="relative z-10 mx-auto w-full min-w-0 max-w-[1600px] px-3 py-4 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:p-6">
        {!isShiftOpen ? (
          <section className="mx-auto max-w-xl rounded-2xl border border-cyan-400/20 bg-black/50 p-5 shadow-xl sm:p-7">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-600/20">
                <CalendarClock className="h-6 w-6 text-cyan-300" />
              </div>
              <div>
                <h2 className="text-xl text-cyan-100">Iniciar turno</h2>
                <p className="text-sm text-cyan-300/60">
                  El turno continúa aunque cierres sesión.
                </p>
              </div>
            </div>
            <label htmlFor="promoter-schedule" className="mb-2 block text-sm text-cyan-200">
              Horario asignado
            </label>
            <select
              id="promoter-schedule"
              value={selectedSchedule}
              onChange={(event) => setSelectedSchedule(event.target.value)}
              className="mb-4 min-h-12 w-full rounded-lg border border-cyan-400/30 bg-black/60 px-3 text-white"
            >
              {[
                "08:00-16:00",
                "08:30-16:00",
                "16:00-23:00",
                "09:30-21:30",
                "16:00-00:00",
                "13:00-20:30",
                "Fuera de horario",
              ].map((schedule) => (
                <option key={schedule} value={schedule}>
                  {schedule.replace("-", "–")}
                </option>
              ))}
            </select>
            <p className="mb-4 text-xs leading-relaxed text-cyan-300/60">
              Se guardarán por separado este horario y la hora real en que inicias. Cerrar sesión no cierra el turno.
            </p>
            <button
              type="button"
              onClick={() => void handleStartShift()}
              disabled={isStartingShift}
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-cyan-700 px-4 font-semibold text-white hover:bg-cyan-600 disabled:cursor-wait disabled:opacity-70"
            >
              <CalendarClock className="h-5 w-5" />
              {isStartingShift ? "Iniciando turno..." : "Iniciar turno ahora"}
            </button>
            {awards.length > 0 && (
              <button
                type="button"
                onClick={() => setShowPaperAwards(true)}
                className="mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-amber-400/30 text-amber-200"
              >
                <ListChecks className="h-4 w-4" />
                Continuar pasando premios a la hoja
              </button>
            )}
          </section>
        ) : (
        <div className="grid min-w-0 grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-2">
          {/* BLOQUE 1: Mis Bases Recibidas */}
          <div className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-emerald-950/20 to-black/50 border border-emerald-400/20 rounded-2xl overflow-hidden shadow-xl">
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-emerald-400/40 to-transparent" />

            <div className="p-4 sm:p-6">
              <div className="mb-4 flex items-center justify-between gap-2 sm:mb-6">
                <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-emerald-400/30 bg-emerald-600/20">
                    <TrendingUp className="w-6 h-6 text-emerald-400" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-base tracking-wide text-emerald-100 sm:text-2xl">
                      💰 Mis Bases Recibidas
                    </h2>
                    <p className="text-xs text-emerald-300/50 sm:text-sm">
                      Dinero que me ha entregado la cajera
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    aria-label="Ver todas las bases recibidas"
                    onClick={() => setShowPaperBases(true)}
                    className="flex h-11 w-11 items-center justify-center rounded-lg border border-emerald-400/30 bg-emerald-600/10 text-emerald-200 transition-colors hover:bg-emerald-600/20"
                  >
                    <Eye className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Registrar base recibida"
                    onClick={() => {
                      setEditingBase(null);
                      setShowAddBaseModal(true);
                    }}
                    className="flex h-11 w-11 items-center justify-center rounded-lg border border-emerald-400/30 bg-emerald-600/10 text-emerald-200 transition-colors hover:bg-emerald-600/20 sm:h-auto sm:w-auto sm:gap-2 sm:px-4 sm:py-2"
                  >
                    <Plus className="h-4 w-4" />
                    <span className="sr-only sm:not-sr-only sm:text-sm">
                      Añadir base
                    </span>
                  </button>
                </div>
              </div>

              {/* Tabla de bases */}
              <div className="hidden sm:block bg-black/40 rounded-lg border border-emerald-400/20 overflow-hidden mb-4">
                <table className="w-full">
                  <thead className="bg-emerald-600/10">
                    <tr className="border-b border-emerald-400/20">
                      <th className="px-4 py-3 text-left text-emerald-300/60 text-xs uppercase tracking-wider">
                        Hora
                      </th>
                      <th className="px-4 py-3 text-right text-emerald-300/60 text-xs uppercase tracking-wider">
                        Dinero Recibido
                      </th>
                      <th className="px-4 py-3 text-center text-emerald-300/60 text-xs uppercase tracking-wider">
                        Estado
                      </th>
                      <th className="px-4 py-3 text-center text-emerald-300/60 text-xs uppercase tracking-wider">
                        Acciones
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {bases.map((base) => (
                      <tr
                        key={base.id}
                        className="border-b border-emerald-400/10 hover:bg-emerald-400/5 transition-colors"
                      >
                        <td className="px-4 py-3 text-emerald-200">
                          {base.time}
                        </td>
                        <td className="px-4 py-3 text-right text-emerald-400 font-mono text-lg">
                          {formatCOP(base.amount)}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className="inline-flex items-center gap-1 px-3 py-1 bg-emerald-600/20 rounded-full border border-emerald-400/30 text-emerald-300 text-xs">
                            <CheckCircle className="w-3 h-3" />
                            Firmada
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <button
                            onClick={() => handleEditBase(base)}
                            className="p-2 bg-emerald-600/20 hover:bg-emerald-600/40 border border-emerald-400/30 rounded-lg transition-all"
                          >
                            <Edit2 className="w-4 h-4 text-emerald-400" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="mb-4 space-y-2 sm:hidden">
                {bases.map((base) => (
                  <div
                    key={base.id}
                    className="flex items-center justify-between gap-3 rounded-lg border border-emerald-400/20 bg-black/40 p-3"
                  >
                    <div className="min-w-0">
                      <p className="text-xs text-emerald-300/60">
                        {base.time} · Firmada
                      </p>
                      <p className="truncate font-mono text-lg text-emerald-300">
                        {formatCOP(base.amount)}
                      </p>
                    </div>
                    <button
                      aria-label={`Editar base de ${formatCOP(base.amount)}`}
                      onClick={() => handleEditBase(base)}
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-emerald-400/30 bg-emerald-600/20"
                    >
                      <Edit2 className="h-4 w-4 text-emerald-400" />
                    </button>
                  </div>
                ))}
                {bases.length === 0 && (
                  <p className="rounded-lg border border-emerald-400/20 bg-black/30 p-4 text-center text-sm text-emerald-300/60">
                    Aún no tienes bases registradas.
                  </p>
                )}
              </div>

              {/* Total con animación */}
              <div className="bg-gradient-to-r from-emerald-600/20 to-emerald-700/20 p-5 rounded-lg border border-emerald-400/30">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-emerald-300/80 text-sm">
                    Total de dinero recibido:
                  </span>
                  <span className="text-xl sm:text-3xl text-emerald-400 font-mono font-bold">
                    {formatCOP(totalBases)}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-emerald-400/60 text-xs">
                  <TrendingUp className="w-3 h-3" />
                  <span>
                    {bases.length}{" "}
                    {bases.length === 1 ? "base recibida" : "bases recibidas"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* BLOQUE 2: Registro de Premios Pagados */}
          <div className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-purple-950/20 to-black/50 border border-purple-400/20 rounded-2xl overflow-hidden shadow-xl">
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-purple-400/40 to-transparent" />

            <div className="p-4 sm:p-6">
              <div className="mb-4 flex items-center justify-between gap-2 sm:mb-6">
                <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-purple-400/30 bg-purple-600/20">
                    <AwardIcon className="w-6 h-6 text-purple-400" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-base tracking-wide text-purple-100 sm:text-2xl">
                      🎁 Premios Pagados
                    </h2>
                    <p className="text-xs text-purple-300/50 sm:text-sm">
                      Dinero que he entregado a clientes
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    aria-label="Ver todos los premios pagados"
                    onClick={() => setShowPaperAwards(true)}
                    className="flex h-11 w-11 items-center justify-center rounded-lg border border-amber-400/30 bg-amber-600/10 text-amber-200 transition-colors hover:bg-amber-600/20"
                  >
                    <Eye className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Registrar premio pagado"
                    onClick={() => {
                      setEditingAward(null);
                      setShowRegisterAwardModal(true);
                    }}
                    className="flex h-11 w-11 items-center justify-center rounded-lg border border-purple-400/30 bg-purple-600/10 text-purple-200 transition-colors hover:bg-purple-600/20 sm:h-auto sm:w-auto sm:gap-2 sm:px-4 sm:py-2"
                  >
                    <Plus className="h-4 w-4" />
                    <span className="sr-only sm:not-sr-only sm:text-sm">
                      Registrar premio
                    </span>
                  </button>
                </div>
              </div>

              {/* Tabla de premios */}
              <div className="hidden sm:block bg-black/40 rounded-lg border border-purple-400/20 overflow-hidden mb-4 max-h-80 overflow-y-auto">
                <table className="w-full">
                  <thead className="sticky top-0 bg-purple-600/10 backdrop-blur-sm">
                    <tr className="border-b border-purple-400/20">
                      <th className="px-4 py-3 text-left text-purple-300/60 text-xs uppercase tracking-wider">
                        Hora
                      </th>
                      <th className="px-4 py-3 text-left text-purple-300/60 text-xs uppercase tracking-wider">
                        Máquina
                      </th>
                      <th className="px-4 py-3 text-right text-purple-300/60 text-xs uppercase tracking-wider">
                        Premio Pagado
                      </th>
                      <th className="px-4 py-3 text-center text-purple-300/60 text-xs uppercase tracking-wider">
                        Acciones
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {awards.map((award) => (
                      <tr
                        key={award.id}
                        className="border-b border-purple-400/10 hover:bg-purple-400/5 transition-colors"
                      >
                        <td className="px-4 py-3 text-purple-200">
                          {award.time}
                        </td>
                        <td className="px-4 py-3 text-purple-200">
                          Máquina #{award.machine}
                        </td>
                        <td className="px-4 py-3 text-right text-purple-400 font-mono text-lg">
                          {formatCOP(award.amount)}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <button
                            onClick={() => handleEditAward(award)}
                            className="p-2 bg-purple-600/20 hover:bg-purple-600/40 border border-purple-400/30 rounded-lg transition-all"
                          >
                            <Edit2 className="w-4 h-4 text-purple-400" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="mb-4 max-h-80 space-y-2 overflow-y-auto sm:hidden">
                {awards.map((award) => (
                  <div
                    key={award.id}
                    className="flex items-center justify-between gap-3 rounded-lg border border-purple-400/20 bg-black/40 p-3"
                  >
                    <div className="min-w-0">
                      <p className="text-xs text-purple-300/60">
                        {award.time} · Máquina #{award.machine}
                      </p>
                      <p className="truncate font-mono text-lg text-purple-300">
                        {formatCOP(award.amount)}
                      </p>
                    </div>
                    <button
                      aria-label={`Editar premio de máquina ${award.machine}`}
                      onClick={() => handleEditAward(award)}
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-purple-400/30 bg-purple-600/20"
                    >
                      <Edit2 className="h-4 w-4 text-purple-400" />
                    </button>
                  </div>
                ))}
                {awards.length === 0 && (
                  <p className="rounded-lg border border-purple-400/20 bg-black/30 p-4 text-center text-sm text-purple-300/60">
                    Aún no has registrado premios.
                  </p>
                )}
              </div>

              {/* Total */}
              <div className="bg-gradient-to-r from-purple-600/20 to-purple-700/20 p-4 rounded-lg border border-purple-400/30">
                <div className="flex items-center justify-between">
                  <span className="text-purple-300/80 text-sm">
                    Total de premios registrados:
                  </span>
                  <span className="text-2xl text-purple-400 font-mono font-bold">
                    {formatCOP(totalAwards)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* BLOQUE 3: Mi Dinero en Canguro */}
          <div className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-blue-950/20 to-black/50 border border-blue-400/20 rounded-2xl overflow-hidden shadow-xl">
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-blue-400/40 to-transparent" />

            <div className="p-4 sm:p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-blue-600/20 rounded-xl flex items-center justify-center border border-blue-400/30">
                  <Wallet className="w-6 h-6 text-blue-400" />
                </div>
                <div>
                  <h2 className="text-lg sm:text-2xl text-blue-100 tracking-wide">
                    👝 Mi Dinero en Canguro
                  </h2>
                  <p className="text-blue-300/50 text-sm">
                    Efectivo que tengo ahora mismo
                  </p>
                </div>
              </div>

              {/* Cálculo automático */}
              <div className="space-y-4 mb-6">
                <div className="bg-black/40 p-4 rounded-lg border border-blue-400/20">
                  <p className="text-blue-300/80 text-sm mb-3">
                    📊 Cálculo automático (lo que deberías tener):
                  </p>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-blue-300/60 text-sm">
                      💰 Dinero recibido (bases)
                    </span>
                    <span className="text-blue-400 font-mono text-lg">
                      {formatCOP(totalBases)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-blue-300/60 text-sm">
                      🎁 Efectivo entregado a clientes
                    </span>
                    <span className="text-blue-400 font-mono text-lg">
                      - {formatCOP(paidAwards)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-amber-300/70 text-sm">
                      🪙 Puchitos que debes separar para ti
                    </span>
                    <span className="text-amber-300 font-mono text-lg">
                      - {formatCOP(retainedAmount)}
                    </span>
                  </div>
                  <div className="h-px bg-blue-400/20 my-3" />
                  <div className="flex items-center justify-between">
                    <span className="text-blue-300/80 font-medium">
                      = Debes entregar después de separar puchitos
                    </span>
                    <span
                      className={`text-3xl font-mono font-bold ${isPositive ? "text-blue-400" : "text-red-400"}`}
                    >
                      {formatCOP(expectedMoney)}
                    </span>
                  </div>
                </div>

                {/* Dinero real en canguro */}
                <div className="bg-black/40 p-4 rounded-lg border border-blue-400/20">
                  <label className="block text-blue-300/80 text-sm mb-3">
                    👝 ¿Cuánto dinero tienes REALMENTE en tu canguro?
                  </label>
                  <p className="text-blue-400/60 text-xs mb-3">
                    Cuenta todo el efectivo, incluidos los puchitos. El cuadre los separa automáticamente.
                  </p>
                  <input
                    type="number"
                    min="0"
                    value={manualCashAmount}
                    onChange={(e) => {
                      const value = e.target.value;
                      if (value === "" || parseInt(value) >= 0) {
                        setManualCashAmount(value);
                      }
                    }}
                    placeholder="Escribe el dinero que contaste"
                    className="w-full px-4 py-3 bg-black/60 border border-blue-400/30 rounded-lg text-white text-xl font-mono placeholder:text-gray-600 focus:outline-none focus:border-blue-400/60 transition-all"
                  />
                  {manualCashAmount && parseFloat(manualCashAmount) >= 0 && (
                    <p className="text-blue-400/60 text-sm mt-2">
                      Tienes: {formatCOP(parseFloat(manualCashAmount))}
                    </p>
                  )}
                </div>
              </div>

              {/* Indicador de estado */}
              {manualCashAmount ? (
                <div
                  className={`p-5 rounded-lg border-2 ${
                    isCashBalanced
                      ? "bg-emerald-600/10 border-emerald-400/30"
                      : cashDifference > 0
                        ? "bg-yellow-600/10 border-yellow-400/30"
                        : "bg-red-600/10 border-red-400/30"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {isCashBalanced ? (
                      <CheckCircle className="w-8 h-8 text-emerald-400" />
                    ) : (
                      <AlertCircle className="w-8 h-8 text-yellow-400" />
                    )}
                    <div className="flex-1">
                      <p
                        className={`text-lg font-medium mb-1 ${
                          isCashBalanced
                            ? "text-emerald-300"
                            : cashDifference > 0
                              ? "text-yellow-300"
                              : "text-red-300"
                        }`}
                      >
                        {isCashBalanced
                          ? "✓ Perfecto, tu canguro cuadra exacto"
                          : cashDifference > 0
                            ? "⚠️ Tienes dinero de más en el canguro"
                            : "⚠️ Te falta dinero en el canguro"}
                      </p>
                      <p
                        className={`text-sm ${
                          isCashBalanced
                            ? "text-emerald-400/60"
                            : cashDifference > 0
                              ? "text-yellow-400/60"
                              : "text-red-400/60"
                        }`}
                      >
                        {isCashBalanced
                          ? "El dinero físico coincide con lo que deberías tener"
                          : `Diferencia: ${formatCOP(Math.abs(cashDifference))} ${cashDifference > 0 ? "sobrante" : "faltante"}`}
                      </p>
                    </div>
                    {!isCashBalanced && (
                      <div className="text-right">
                        <p
                          className={`text-3xl font-mono ${cashDifference > 0 ? "text-yellow-400" : "text-red-400"}`}
                        >
                          {cashDifference > 0 ? "+" : ""}
                          {formatCOP(Math.abs(cashDifference))}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div
                  className={`p-5 rounded-lg border-2 ${isPositive ? "bg-blue-600/10 border-blue-400/30" : "bg-red-600/10 border-red-400/30"}`}
                >
                  <div className="flex items-center gap-3">
                    {isPositive ? (
                      <CheckCircle className="w-8 h-8 text-blue-400" />
                    ) : (
                      <AlertCircle className="w-8 h-8 text-red-400" />
                    )}
                    <div>
                      <p
                        className={`text-lg font-medium ${isPositive ? "text-blue-300" : "text-red-300"}`}
                      >
                        {isPositive
                          ? "💡 Cuenta el dinero de tu canguro"
                          : "⚠️ Alerta: Pagaste más de lo que recibiste"}
                      </p>
                      <p
                        className={`text-sm ${isPositive ? "text-blue-400/60" : "text-red-400/60"}`}
                      >
                        {isPositive
                          ? "Escribe cuánto dinero físico tienes para verificar que todo cuadre"
                          : "Contacta a la cajera, puede que falte registrar una base"}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* BLOQUE 4: Cuadre de Turno con Cajera */}
          <div className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-fuchsia-950/20 to-black/50 border border-fuchsia-400/20 rounded-2xl overflow-hidden shadow-xl">
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-fuchsia-400/40 to-transparent" />

            <div className="p-4 sm:p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-fuchsia-600/20 rounded-xl flex items-center justify-center border border-fuchsia-400/30">
                  <Calculator className="w-6 h-6 text-fuchsia-400" />
                </div>
                <div>
                  <h2 className="text-lg sm:text-2xl text-fuchsia-100 tracking-wide">
                    📊 Cuadre de Turno
                  </h2>
                  <p className="text-fuchsia-300/50 text-sm">
                    Cerrar turno y entregar dinero a la cajera
                  </p>
                </div>
              </div>

              {/* Información del cuadre */}
              <div className="bg-black/40 p-5 rounded-lg border border-fuchsia-400/20 mb-6">
                <h3 className="text-fuchsia-200 mb-4">
                  💡 ¿Cuánto dinero debo devolver?
                </h3>

                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-emerald-600/10 rounded border border-emerald-400/20">
                    <span className="text-emerald-300/80">
                      💰 Dinero que recibí
                    </span>
                    <span className="text-emerald-400 font-mono text-lg">
                      {formatCOP(totalBases)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-purple-600/10 rounded border border-purple-400/20">
                    <span className="text-purple-300/80">
                      🎁 Efectivo entregado a clientes
                    </span>
                    <span className="text-purple-400 font-mono text-lg">
                      {formatCOP(paidAwards)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-amber-600/10 rounded border border-amber-400/20">
                    <span className="text-amber-200/80">
                      🪙 Puchitos para el promotor (separar)
                    </span>
                    <span className="text-amber-300 font-mono text-lg">
                      {formatCOP(retainedAmount)}
                    </span>
                  </div>

                  <div className="h-px bg-fuchsia-400/20" />

                  <div className="flex items-center justify-between p-4 bg-gradient-to-r from-fuchsia-600/20 to-fuchsia-700/20 rounded-lg border border-fuchsia-400/30">
                    <span className="text-fuchsia-300 font-medium">
                      ↩️ Entregar a la cajera después de separar puchitos
                    </span>
                    <span className="text-3xl text-fuchsia-400 font-mono font-bold">
                      {formatCOP(expectedMoney)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Botón de cerrar turno */}
              <button
                onClick={() => setShowCloseShiftModal(true)}
                className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-gradient-to-r from-fuchsia-600/80 to-fuchsia-700/80 hover:from-fuchsia-600 hover:to-fuchsia-700 text-white rounded-lg shadow-lg shadow-fuchsia-500/20 hover:shadow-fuchsia-500/40 transition-all duration-300 text-lg"
              >
                <FileCheck className="w-6 h-6" />
                <span className="tracking-wide font-medium">
                  Cerrar Turno y Entregar Dinero
                </span>
              </button>

              <p className="text-fuchsia-400/60 text-xs text-center mt-3">
                Al cerrar el turno deberás firmar digitalmente la entrega del
                dinero
              </p>
            </div>
          </div>

          {/* BLOQUE 5: Control de Contadores de Máquinas - SOLO VISIBLE PARA JEFE DE SALA */}
          {userRole === "jefe-de-sala" && (
            <div className="relative backdrop-blur-xl bg-gradient-to-br from-black/50 via-cyan-950/20 to-black/50 border border-cyan-400/20 rounded-2xl overflow-hidden shadow-xl lg:col-span-2">
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-400/40 to-transparent" />

              <div className="p-4 sm:p-6">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-cyan-600/20 rounded-xl flex items-center justify-center border border-cyan-400/30">
                      <Activity className="w-6 h-6 text-cyan-400" />
                    </div>
                    <div>
                      <h2 className="text-lg sm:text-2xl text-cyan-100 tracking-wide">
                        🎰 Control de Contadores de Máquinas
                      </h2>
                      <p className="text-cyan-300/50 text-sm">
                        Exclusivo para Jefe de Sala
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setEditingCounter(null);
                      setShowRegisterCounterModal(true);
                    }}
                    className="hidden sm:flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-cyan-600/80 to-cyan-700/80 hover:from-cyan-600 hover:to-cyan-700 text-white rounded-lg shadow-lg shadow-cyan-500/20 hover:shadow-cyan-500/40 transition-all duration-300"
                  >
                    <Plus className="w-5 h-5" />
                    <span className="tracking-wide">Registrar Contador</span>
                  </button>
                  <button
                    type="button"
                    aria-label="Registrar contador"
                    onClick={() => {
                      setEditingCounter(null);
                      setShowRegisterCounterModal(true);
                    }}
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-cyan-400/30 bg-cyan-600/20 text-cyan-200 sm:hidden"
                  >
                    <Plus className="h-5 w-5" />
                  </button>
                </div>

                {/* Indicadores superiores */}
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="bg-black/40 p-4 rounded-lg border border-cyan-400/20">
                    <p className="text-cyan-300/60 text-xs mb-1">
                      Máquinas Registradas
                    </p>
                    <p className="text-xl sm:text-3xl text-cyan-400 font-mono">
                      {machineCounters.length}/30
                    </p>
                  </div>
                  <div className="bg-black/40 p-4 rounded-lg border border-cyan-400/20">
                    <p className="text-cyan-300/60 text-xs mb-1">
                      Hora de Última Lectura
                    </p>
                    <p className="text-xl sm:text-3xl text-cyan-400 font-mono">
                      {getLastReadingTime()}
                    </p>
                  </div>
                </div>

                {/* Tabla de contadores */}
                <div className="hidden sm:block bg-black/40 rounded-lg border border-cyan-400/20 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-cyan-600/10">
                        <tr className="border-b border-cyan-400/20">
                          <th className="px-4 py-3 text-left text-cyan-300/60 text-xs uppercase tracking-wider">
                            Máquina
                          </th>
                          <th className="px-4 py-3 text-left text-cyan-300/60 text-xs uppercase tracking-wider">
                            Hora
                          </th>
                          <th className="px-4 py-3 text-right text-cyan-300/60 text-xs uppercase tracking-wider">
                            Total IN
                          </th>
                          <th className="px-4 py-3 text-right text-cyan-300/60 text-xs uppercase tracking-wider">
                            Total OUT
                          </th>
                          <th className="px-4 py-3 text-left text-cyan-300/60 text-xs uppercase tracking-wider">
                            Observación
                          </th>
                          <th className="px-4 py-3 text-center text-cyan-300/60 text-xs uppercase tracking-wider">
                            Editar
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {sortedCounters.length === 0 ? (
                          <tr>
                            <td
                              colSpan={6}
                              className="px-4 py-8 text-center text-cyan-400/40"
                            >
                              No hay contadores registrados. Haz clic en
                              "Registrar Contador" para comenzar.
                            </td>
                          </tr>
                        ) : (
                          sortedCounters.map((counter) => {
                            const profit = counter.totalIn - counter.totalOut;
                            const isProfitable = profit > 0;

                            return (
                              <tr
                                key={counter.id}
                                className="border-b border-cyan-400/10 hover:bg-cyan-400/5 transition-colors"
                              >
                                <td className="px-4 py-3">
                                  <span className="inline-flex items-center justify-center w-10 h-10 bg-cyan-600/20 rounded-lg border border-cyan-400/30 text-cyan-300 font-bold">
                                    #{counter.machineNumber}
                                  </span>
                                </td>
                                <td className="px-4 py-3 text-cyan-200">
                                  {counter.time}
                                </td>
                                <td className="px-4 py-3 text-right">
                                  <span className="text-emerald-400 font-mono text-lg">
                                    {formatCOP(counter.totalIn)}
                                  </span>
                                </td>
                                <td className="px-4 py-3 text-right">
                                  <span className="text-purple-400 font-mono text-lg">
                                    {formatCOP(counter.totalOut)}
                                  </span>
                                </td>
                                <td className="px-4 py-3">
                                  {counter.observation ? (
                                    <span className="text-cyan-200 text-sm">
                                      {counter.observation}
                                    </span>
                                  ) : (
                                    <span className="text-cyan-400/30 text-sm italic">
                                      Sin observación
                                    </span>
                                  )}
                                </td>
                                <td className="px-4 py-3 text-center">
                                  <button
                                    onClick={() => handleEditCounter(counter)}
                                    className="p-2 bg-cyan-600/20 hover:bg-cyan-600/40 border border-cyan-400/30 rounded-lg transition-all"
                                  >
                                    <Edit2 className="w-4 h-4 text-cyan-400" />
                                  </button>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
                <div className="space-y-2 sm:hidden">
                  {sortedCounters.map((counter) => {
                    const profit = counter.totalIn - counter.totalOut;
                    return (
                      <div
                        key={counter.id}
                        className="rounded-lg border border-cyan-400/20 bg-black/40 p-3"
                      >
                        <div className="mb-2 flex items-center justify-between">
                          <span className="font-bold text-cyan-200">
                            Máquina #{counter.machineNumber}
                          </span>
                          <button
                            aria-label={`Editar contador máquina ${counter.machineNumber}`}
                            onClick={() => handleEditCounter(counter)}
                            className="flex h-11 w-11 items-center justify-center rounded-lg border border-cyan-400/30 bg-cyan-600/20"
                          >
                            <Edit2 className="h-4 w-4 text-cyan-400" />
                          </button>
                        </div>
                        <p className="mb-2 text-xs text-cyan-300/60">
                          Lectura {counter.time}
                        </p>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <p className="text-emerald-300">
                            IN: {formatCOP(counter.totalIn)}
                          </p>
                          <p className="text-purple-300">
                            OUT: {formatCOP(counter.totalOut)}
                          </p>
                          <p className="col-span-2 text-cyan-200">
                            Neto: {formatCOP(profit)}
                          </p>
                        </div>
                        {counter.observation && (
                          <p className="mt-2 break-words text-xs text-cyan-200/70">
                            {counter.observation}
                          </p>
                        )}
                      </div>
                    );
                  })}
                  {sortedCounters.length === 0 && (
                    <p className="rounded-lg border border-cyan-400/20 bg-black/30 p-4 text-center text-sm text-cyan-300/60">
                      No hay contadores registrados.
                    </p>
                  )}
                </div>

                {/* Totales */}
                {machineCounters.length > 0 && (
                  <div className="mt-4 grid grid-cols-1 gap-3 sm:mt-6 sm:grid-cols-3 sm:gap-4">
                    <div className="bg-gradient-to-r from-emerald-600/20 to-emerald-700/20 p-4 rounded-lg border border-emerald-400/30">
                      <p className="text-emerald-300/60 text-xs mb-1">
                        Total IN
                      </p>
                      <p className="text-2xl text-emerald-400 font-mono">
                        {formatCOP(
                          sortedCounters.reduce((sum, c) => sum + c.totalIn, 0),
                        )}
                      </p>
                    </div>
                    <div className="bg-gradient-to-r from-purple-600/20 to-purple-700/20 p-4 rounded-lg border border-purple-400/30">
                      <p className="text-purple-300/60 text-xs mb-1">
                        Total OUT
                      </p>
                      <p className="text-2xl text-purple-400 font-mono">
                        {formatCOP(
                          sortedCounters.reduce(
                            (sum, c) => sum + c.totalOut,
                            0,
                          ),
                        )}
                      </p>
                    </div>
                    <div className="bg-gradient-to-r from-cyan-600/20 to-cyan-700/20 p-4 rounded-lg border border-cyan-400/30">
                      <p className="text-cyan-300/60 text-xs mb-1">
                        Beneficio Neto
                      </p>
                      <p className="text-2xl text-cyan-400 font-mono">
                        {formatCOP(
                          sortedCounters.reduce(
                            (sum, c) => sum + (c.totalIn - c.totalOut),
                            0,
                          ),
                        )}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
        )}
      </main>

      {/* Modales */}
      {showRegisterAwardModal && (
        <RegisterAwardModal
          onClose={() => {
            setShowRegisterAwardModal(false);
            setEditingAward(null);
          }}
          onRegister={handleRegisterAward}
          editingAward={editingAward}
        />
      )}

      {showCloseShiftModal && (
        <CloseShiftModal
          totalBases={totalBases}
          totalAwards={totalAwards}
          paidAwards={paidAwards}
          retainedAmount={retainedAmount}
          shouldReturn={expectedMoney}
          onConfirmClosing={handleConfirmClosing}
          onClose={() => setShowCloseShiftModal(false)}
        />
      )}

      {showAddBaseModal && (
        <AddBaseModal
          onClose={() => {
            setShowAddBaseModal(false);
            setEditingBase(null);
          }}
          onAdd={handleAddBase}
          editingBase={editingBase}
        />
      )}

      {/* Register Counter Modal */}
      {showRegisterCounterModal && (
        <RegisterCounterModal
          onClose={() => {
            setShowRegisterCounterModal(false);
            setEditingCounter(null);
          }}
          onRegister={handleRegisterCounter}
          editingCounter={editingCounter}
        />
      )}
      {showPaperAwards && (
        <AwardPaperListModal
          awards={awards}
          onClose={() => setShowPaperAwards(false)}
          onToggle={handlePaperCheck}
          onAdd={() => {
            setShowPaperAwards(false);
            setEditingAward(null);
            setShowRegisterAwardModal(true);
          }}
        />
      )}
      {showPaperBases && (
        <BasePaperListModal
          bases={bases}
          onClose={() => setShowPaperBases(false)}
          onAdd={() => {
            setShowPaperBases(false);
            setEditingBase(null);
            setShowAddBaseModal(true);
          }}
        />
      )}
    </div>
  );
}

function AwardPaperListModal({
  awards,
  onClose,
  onToggle,
  onAdd,
}: {
  awards: Award[];
  onClose: () => void;
  onToggle: (awardId: number, checked: boolean) => Promise<void>;
  onAdd: () => void;
}) {
  const copiedCount = awards.filter((award) => award.paperChecked).length;
  const sortedAwards = [...awards].sort((a, b) => a.id - b.id);

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/80 p-0 backdrop-blur-sm sm:items-center sm:p-4">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="paper-awards-title"
        className="flex max-h-[calc(100dvh-env(safe-area-inset-top)-env(safe-area-inset-bottom))] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl border border-amber-400/30 bg-zinc-950 sm:rounded-2xl"
      >
        <header className="flex items-start justify-between gap-3 border-b border-amber-400/20 p-4 sm:p-5">
          <div className="min-w-0">
            <h2 id="paper-awards-title" className="text-xl text-amber-100">
              Pasar premios a la hoja física
            </h2>
            <p className="mt-1 text-sm text-amber-200/60">
              Hora · número de máquina · valor del premio
            </p>
            <p className="mt-2 text-xs text-amber-300">
              {copiedCount} de {awards.length} pasados ·{" "}
              {formatCOP(
                awards.reduce((sum, award) => sum + award.amount, 0),
              )}
            </p>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-emerald-400 transition-all"
                style={{
                  width: `${awards.length ? (copiedCount / awards.length) * 100 : 0}%`,
                }}
              />
            </div>
          </div>
          <button
            type="button"
            aria-label="Cerrar lista de premios"
            onClick={onClose}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-amber-400/20 text-amber-200"
          >
            <X className="h-5 w-5" />
          </button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto p-3 sm:p-5">
          {awards.length === 0 ? (
            <p className="rounded-xl border border-amber-400/15 p-5 text-center text-sm text-amber-100/60">
              Todavía no hay premios registrados en este turno.
            </p>
          ) : (
            <div className="overflow-hidden rounded-xl border border-amber-400/20">
              <table className="w-full table-fixed border-collapse text-left">
                <thead className="sticky top-0 z-10 bg-amber-950">
                  <tr>
                    <th className="w-[21%] border-b border-r border-amber-400/20 px-1.5 py-3 text-xs font-semibold text-amber-200 sm:px-3">
                      Hora
                    </th>
                    <th className="w-[25%] border-b border-r border-amber-400/20 px-1.5 py-3 text-xs font-semibold text-amber-200 sm:px-3">
                      Nº máquina
                    </th>
                    <th className="w-[36%] border-b border-r border-amber-400/20 px-1.5 py-3 text-right text-xs font-semibold text-amber-200 sm:px-3">
                      Valor premio
                    </th>
                    <th className="w-[18%] border-b border-amber-400/20 px-1 py-3 text-center text-xs font-semibold text-amber-200">
                      Hoja
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {sortedAwards.map((award) => {
                    const checked = Boolean(award.paperChecked);
                    return (
                      <tr
                        key={award.id}
                        className={
                          checked
                            ? "bg-emerald-950/50 text-emerald-100"
                            : "bg-black/40 text-amber-50"
                        }
                      >
                        <td className="border-b border-r border-amber-400/10 px-1.5 py-3 font-mono text-xs sm:px-3 sm:text-sm">
                          {award.time}
                        </td>
                        <td className="border-b border-r border-amber-400/10 px-1.5 py-3 font-mono text-xs sm:px-3 sm:text-sm">
                          #{award.machine}
                        </td>
                        <td className="border-b border-r border-amber-400/10 px-1.5 py-3 text-right font-mono text-xs font-semibold sm:px-3 sm:text-sm">
                          {formatCOP(award.amount)}
                        </td>
                        <td className="border-b border-amber-400/10 px-1 py-1 text-center">
                          <button
                            type="button"
                            aria-label={
                              checked
                                ? `Premio de máquina ${award.machine} ya pasado a la hoja; desmarcar`
                                : `Marcar premio de máquina ${award.machine} como pasado a la hoja`
                            }
                            aria-pressed={checked}
                            onClick={() =>
                              void onToggle(award.id, !checked)
                            }
                            className={`inline-flex h-10 w-10 items-center justify-center rounded-lg border transition-colors ${
                              checked
                                ? "border-emerald-400/50 bg-emerald-600/30 text-emerald-200"
                                : "border-amber-400/30 bg-amber-600/10 text-amber-200"
                            }`}
                          >
                            {checked ? (
                              <CheckCircle className="h-5 w-5" />
                            ) : (
                              <ClipboardCheck className="h-5 w-5" />
                            )}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
        <footer className="border-t border-amber-400/20 p-3 pb-[calc(.75rem+env(safe-area-inset-bottom))] sm:p-4">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onAdd}
              className="min-h-11 flex-1 rounded-lg border border-amber-400/30 bg-amber-600/10 px-3 text-sm font-medium text-amber-100 hover:bg-amber-600/20"
            >
              + Registrar premio
            </button>
            <button
              type="button"
              onClick={onClose}
              className="min-h-11 flex-1 rounded-lg bg-amber-700 px-3 text-sm font-medium text-white hover:bg-amber-600"
            >
              Listo
            </button>
          </div>
        </footer>
      </section>
    </div>
  );
}

function BasePaperListModal({
  bases,
  onClose,
  onAdd,
}: {
  bases: Base[];
  onClose: () => void;
  onAdd: () => void;
}) {
  const sortedBases = [...bases].sort((a, b) => a.id - b.id);
  const total = bases.reduce((sum, base) => sum + base.amount, 0);

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/80 p-0 backdrop-blur-sm sm:items-center sm:p-4">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="paper-bases-title"
        className="flex max-h-[calc(100dvh-env(safe-area-inset-top)-env(safe-area-inset-bottom))] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl border border-emerald-400/30 bg-zinc-950 sm:rounded-2xl"
      >
        <header className="flex items-start justify-between gap-3 border-b border-emerald-400/20 p-4 sm:p-5">
          <div className="min-w-0">
            <h2 id="paper-bases-title" className="text-xl text-emerald-100">
              Bases recibidas
            </h2>
            <p className="mt-1 text-sm text-emerald-200/60">
              Hora · valor de la base · confirmación de firma
            </p>
            <p className="mt-2 text-sm text-emerald-300">
              {bases.length} {bases.length === 1 ? "base" : "bases"} · Total{" "}
              {formatCOP(total)}
            </p>
          </div>
          <button
            type="button"
            aria-label="Cerrar lista de bases"
            onClick={onClose}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-emerald-400/20 text-emerald-200"
          >
            <X className="h-5 w-5" />
          </button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto p-3 sm:p-5">
          {sortedBases.length === 0 ? (
            <p className="rounded-xl border border-emerald-400/15 p-5 text-center text-sm text-emerald-100/60">
              Todavía no hay bases registradas en este turno.
            </p>
          ) : (
            <div className="overflow-hidden rounded-xl border border-emerald-400/20">
              <table className="w-full table-fixed border-collapse text-left">
                <thead className="sticky top-0 z-10 bg-emerald-950">
                  <tr>
                    <th className="w-[24%] border-b border-r border-emerald-400/20 px-2 py-3 text-xs font-semibold text-emerald-200 sm:px-3">
                      Hora
                    </th>
                    <th className="w-[50%] border-b border-r border-emerald-400/20 px-2 py-3 text-right text-xs font-semibold text-emerald-200 sm:px-3">
                      Valor base
                    </th>
                    <th className="w-[26%] border-b border-emerald-400/20 px-1 py-3 text-center text-xs font-semibold text-emerald-200">
                      Firmada
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {sortedBases.map((base) => {
                    const isSigned = Boolean(base.accepted);
                    return (
                      <tr
                        key={base.id}
                        className={
                          isSigned
                            ? "bg-emerald-950/40 text-emerald-100"
                            : "bg-black/40 text-white/70"
                        }
                      >
                        <td className="border-b border-r border-emerald-400/10 px-2 py-3 font-mono text-xs sm:px-3 sm:text-sm">
                          {base.time}
                        </td>
                        <td className="border-b border-r border-emerald-400/10 px-2 py-3 text-right font-mono text-sm font-semibold sm:px-3 sm:text-base">
                          {formatCOP(base.amount)}
                        </td>
                        <td className="border-b border-emerald-400/10 px-1 py-3 text-center">
                          <span
                            className={`inline-flex items-center gap-1 text-[10px] font-medium sm:text-xs ${
                              isSigned ? "text-emerald-300" : "text-amber-200"
                            }`}
                          >
                            {isSigned ? (
                              <CheckCircle className="h-4 w-4 shrink-0" />
                            ) : (
                              <AlertCircle className="h-4 w-4 shrink-0" />
                            )}
                            {isSigned ? "Firmada" : "Pendiente"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
        <footer className="border-t border-emerald-400/20 p-3 pb-[calc(.75rem+env(safe-area-inset-bottom))] sm:p-4">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onAdd}
              className="min-h-11 flex-1 rounded-lg border border-emerald-400/30 bg-emerald-600/10 px-3 text-sm font-medium text-emerald-100 hover:bg-emerald-600/20"
            >
              + Registrar base
            </button>
            <button
              type="button"
              onClick={onClose}
              className="min-h-11 flex-1 rounded-lg bg-emerald-700 px-3 text-sm font-medium text-white hover:bg-emerald-600"
            >
              Listo
            </button>
          </div>
        </footer>
      </section>
    </div>
  );
}

// Modal para registrar/editar contador
function RegisterCounterModal({
  onClose,
  onRegister,
  editingCounter,
}: {
  onClose: () => void;
  onRegister: (
    machineNumber: number,
    totalIn: number,
    totalOut: number,
    observation: string,
  ) => Promise<boolean>;
  editingCounter: MachineCounter | null;
}) {
  const [machineNumber, setMachineNumber] = useState(
    editingCounter?.machineNumber.toString() || "",
  );
  const [totalIn, setTotalIn] = useState(
    editingCounter?.totalIn.toString() || "",
  );
  const [totalOut, setTotalOut] = useState(
    editingCounter?.totalOut.toString() || "",
  );
  const [observation, setObservation] = useState(
    editingCounter?.observation || "",
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleSubmit = async () => {
    const machine = parseInt(machineNumber);
    const inValue = parseFloat(totalIn);
    const outValue = parseFloat(totalOut);

    if (machine > 0 && inValue >= 0 && outValue >= 0) {
      setIsSubmitting(true);
      setSubmitError(null);
      try {
        const saved = await onRegister(machine, inValue, outValue, observation);
        if (saved) onClose();
        else setSubmitError("No se guardó el contador. Revisa la conexión e inténtalo otra vez.");
      } catch (err) {
        setSubmitError(err instanceof Error ? err.message : "No se pudo guardar el contador");
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const isValid =
    machineNumber &&
    parseInt(machineNumber) > 0 &&
    totalIn &&
    parseFloat(totalIn) >= 0 &&
    totalOut &&
    parseFloat(totalOut) >= 0;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-2 sm:p-6">
      <div className="relative w-full max-w-md max-h-[calc(100dvh-16px)] overflow-y-auto bg-gradient-to-br from-black/90 via-cyan-950/40 to-black/90 border border-cyan-400/30 rounded-2xl shadow-2xl">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-400/40 to-transparent" />

        <div className="p-4 sm:p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl text-cyan-100 tracking-wide">
                {editingCounter ? "Editar Contador" : "Registrar Contador"}
              </h2>
              <p className="text-cyan-300/50 text-sm">Control de máquinas</p>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 bg-red-600/20 hover:bg-red-600/40 border border-red-400/30 rounded-lg flex items-center justify-center transition-all"
            >
              <X className="w-4 h-4 text-red-400" />
            </button>
          </div>

          <div className="space-y-4">
            {/* Número de máquina */}
            <div>
              <label className="block text-cyan-300/60 text-sm mb-2">
                Número de Máquina *
              </label>
              <input
                type="number"
                min="1"
                inputMode="numeric"
                value={machineNumber}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === "" || parseInt(val) > 0) {
                    setMachineNumber(val);
                  }
                }}
                placeholder="Ej: 15"
                className="w-full px-4 py-3 bg-black/60 border border-cyan-400/30 rounded-lg text-white placeholder:text-gray-600 focus:outline-none focus:border-cyan-400/60 transition-all"
              />
            </div>

            {/* Total IN */}
            <div>
              <label className="block text-cyan-300/60 text-sm mb-2">
                Total IN *
              </label>
              <input
                type="number"
                min="0"
                inputMode="numeric"
                value={totalIn}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === "" || parseFloat(val) >= 0) {
                    setTotalIn(val);
                  }
                }}
                placeholder="0"
                className="w-full px-4 py-3 bg-black/60 border border-cyan-400/30 rounded-lg text-white placeholder:text-gray-600 focus:outline-none focus:border-cyan-400/60 transition-all"
              />
              {totalIn && parseFloat(totalIn) >= 0 && (
                <p className="text-emerald-400/60 text-xs mt-1">
                  {formatCOP(parseFloat(totalIn))}
                </p>
              )}
            </div>

            {/* Total OUT */}
            <div>
              <label className="block text-cyan-300/60 text-sm mb-2">
                Total OUT *
              </label>
              <input
                type="number"
                min="0"
                inputMode="numeric"
                value={totalOut}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === "" || parseFloat(val) >= 0) {
                    setTotalOut(val);
                  }
                }}
                placeholder="0"
                className="w-full px-4 py-3 bg-black/60 border border-cyan-400/30 rounded-lg text-white placeholder:text-gray-600 focus:outline-none focus:border-cyan-400/60 transition-all"
              />
              {totalOut && parseFloat(totalOut) >= 0 && (
                <p className="text-purple-400/60 text-xs mt-1">
                  {formatCOP(parseFloat(totalOut))}
                </p>
              )}
            </div>

            {/* Beneficio calculado */}
            {totalIn &&
              totalOut &&
              parseFloat(totalIn) >= 0 &&
              parseFloat(totalOut) >= 0 && (
                <div className="bg-cyan-600/10 p-3 rounded-lg border border-cyan-400/20">
                  <p className="text-cyan-300/60 text-xs mb-1">
                    Beneficio Neto
                  </p>
                  <p className="text-2xl text-cyan-400 font-mono">
                    {formatCOP(parseFloat(totalIn) - parseFloat(totalOut))}
                  </p>
                </div>
              )}

            {/* Observación opcional */}
            <div>
              <label className="block text-cyan-300/60 text-sm mb-2">
                Observación (opcional)
              </label>
              <textarea
                value={observation}
                onChange={(e) => setObservation(e.target.value)}
                placeholder="Ej: Máquina con buen rendimiento"
                className="w-full px-4 py-3 bg-black/60 border border-cyan-400/30 rounded-lg text-white placeholder:text-gray-600 focus:outline-none focus:border-cyan-400/60 transition-all resize-none"
                rows={3}
              />
            </div>
          </div>

          {submitError && (
            <p role="alert" className="mt-4 rounded-lg bg-red-900/40 p-3 text-sm text-red-200">
              {submitError}
            </p>
          )}

          <div className="flex gap-3 mt-6">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-3 bg-black/60 hover:bg-black/80 border border-cyan-400/20 hover:border-cyan-400/40 text-cyan-200 rounded-lg transition-all"
            >
              Cancelar
            </button>
            <button
              onClick={handleSubmit}
              disabled={!isValid || isSubmitting}
              className="flex-1 px-4 py-3 bg-gradient-to-r from-cyan-600/80 to-cyan-700/80 hover:from-cyan-600 hover:to-cyan-700 disabled:from-gray-600/40 disabled:to-gray-700/40 disabled:cursor-not-allowed text-white rounded-lg transition-all flex items-center justify-center gap-2"
            >
              <CheckCircle className="w-5 h-5" />
              {isSubmitting
                ? "Guardando..."
                : editingCounter
                  ? "Actualizar"
                  : "Registrar"}
            </button>
          </div>

          <p className="text-cyan-400/40 text-xs text-center mt-4">
            * La hora se registrará automáticamente
          </p>
        </div>
      </div>
    </div>
  );
}
