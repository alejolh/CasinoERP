import { apiRequest } from "./api";

export interface Base {
  id: number;
  amount: number;
  time: string;
  accepted?: boolean;
  signature?: string;
}

export interface Award {
  id: number;
  time: string;
  machine: number;
  amount: number;
  paidAmount?: number;
  retainedAmount?: number;
  paperChecked?: boolean;
}

export interface MachineCounter {
  id: number;
  machineNumber: number;
  previousCount?: number;
  currentCount?: number;
  totalIn?: number;
  totalOut?: number;
  observation?: string;
  time: string;
}

export interface Vale {
  type: "FALTANTE" | "SOBRANTE";
  value: number;
  observations: string;
  signature: string;
  closingSignature: string;
  date: string;
  time: string;
}

export interface PromotorClosing {
  deliveredAmount: number;
  expectedAmount: number;
  difference: number;
  closedAt: string;
  vale?: Vale;
}

export interface Promoter {
  id: number;
  userId?: number;
  username: string;
  name: string;
  status?: string;
  date?: string;
  startedAt?: string;
  endedAt?: string;
  scheduleLabel?: string;
  bases: Base[];
  awards: Award[];
  closing?: PromotorClosing;
}

export interface TurnoDetail {
  id: number;
  user: string;
  role: string;
  date: string;
  start: string;
  end: string;
  diff: number;
  totalBases: number;
  totalAwards: number;
  paidAwards?: number;
  retainedAmount?: number;
  scheduleLabel?: string;
  expectedReturn: number;
  deliveredAmount: number;
  bases: Base[];
  awards: Award[];
  vale?: Vale;
}

export interface Usuario {
  id: number;
  name: string;
  email: string;
  username: string;
  password?: string;
  role: string;
  status: "active" | "inactive";
}

export interface InventoryItem {
  id: number;
  product: string;
  category: string;
  initial: number;
  final: number;
}

export interface KitchenCount {
  nevera: Array<{ name: string; emoji: string; count: number }>;
  congelador: Array<{ name: string; emoji: string; count: number }>;
  lastUpdated?: string;
  updatedBy?: string;
}

export interface DoorkeeperLog {
  id: number;
  time: string;
  action: "IN" | "OUT";
  currentCount: number;
}

export interface Sale {
  id: number;
  product: string;
  quantity: number;
  unitPrice: number;
  total: number;
  time: string;
}

export interface CashierState {
  businessDayId: number;
  date: string;
  cashBalance: number;
  promoters: Promoter[];
}

export interface PromoterState {
  businessDayId: number;
  date: string;
  promoter: Promoter;
  machineCounters: MachineCounter[];
}

export async function fetchCashierState(): Promise<CashierState> {
  return apiRequest<CashierState>("/api/v1/cashier/state");
}

export async function createPromoter(name: string): Promise<Promoter> {
  return apiRequest<Promoter>("/api/v1/cashier/promoters", {
    method: "POST",
    body: JSON.stringify({ name }),
  });
}

export async function deliverBase(
  promoterShiftId: number,
  amount: number,
  signature: string,
): Promise<CashierState> {
  return apiRequest<CashierState>("/api/v1/cashier/deliver-base", {
    method: "POST",
    body: JSON.stringify({
      promoter_shift_id: promoterShiftId,
      amount,
      signature,
    }),
  });
}

export async function registerBonus(
  amount: number,
  description: string,
): Promise<CashierState> {
  return apiRequest<CashierState>("/api/v1/cashier/bonuses", {
    method: "POST",
    body: JSON.stringify({ amount, description }),
  });
}

export async function renamePromoter(
  shiftId: number,
  name: string,
): Promise<CashierState> {
  return apiRequest<CashierState>(`/api/v1/cashier/promoters/${shiftId}`, {
    method: "PATCH",
    body: JSON.stringify({ name }),
  });
}

export async function addAwardToPromoter(
  shiftId: number,
  machine: number,
  amount: number,
  time?: string,
): Promise<CashierState> {
  return apiRequest<CashierState>(
    `/api/v1/cashier/promoters/${shiftId}/awards`,
    {
      method: "POST",
      body: JSON.stringify({ machine, amount, time }),
    },
  );
}

export async function fetchSales(): Promise<Sale[]> {
  return apiRequest<Sale[]>("/api/v1/cashier/sales");
}

export async function createSale(
  product: string,
  quantity: number,
  unitPrice: number,
) {
  return apiRequest<{ sale: Sale; cashBalance: number }>(
    "/api/v1/cashier/sales",
    {
      method: "POST",
      body: JSON.stringify({ product, quantity, unit_price: unitPrice }),
    },
  );
}

export async function fetchTurnos(): Promise<TurnoDetail[]> {
  return apiRequest<TurnoDetail[]>("/api/v1/cashier/turnos");
}

export async function fetchPromoterState(): Promise<PromoterState> {
  return apiRequest<PromoterState>("/api/v1/promoters/state");
}

export async function startPromoterShift(scheduleLabel: string): Promise<PromoterState> {
  return apiRequest<PromoterState>("/api/v1/promoters/start", {
    method: "POST",
    body: JSON.stringify({ schedule_label: scheduleLabel }),
  });
}

export async function setAwardPaperCheck(
  awardId: number,
  checked: boolean,
): Promise<PromoterState> {
  return apiRequest<PromoterState>(`/api/v1/promoters/awards/${awardId}/paper-check`, {
    method: "PATCH",
    body: JSON.stringify({ checked }),
  });
}

export async function registerPromoterAward(
  machine: number,
  amount: number,
  time: string,
  awardId?: number,
) {
  return apiRequest<PromoterState>("/api/v1/promoters/awards", {
    method: "POST",
    body: JSON.stringify({ machine, amount, time, award_id: awardId ?? null }),
  });
}

export async function registerPromoterBase(
  amount: number,
  time: string,
  baseId?: number,
) {
  return apiRequest<PromoterState>("/api/v1/promoters/bases", {
    method: "POST",
    body: JSON.stringify({ amount, time, base_id: baseId ?? null }),
  });
}

export async function closePromoterShift(
  deliveredAmount: number,
  difference: number,
  vale?: Vale,
  closingSignature = "",
) {
  return apiRequest<PromoterState>("/api/v1/promoters/close", {
    method: "POST",
    body: JSON.stringify({
      delivered_amount: deliveredAmount,
      difference,
      closing_signature: closingSignature,
      vale: vale
        ? {
            type: vale.type,
            value: vale.value,
            observations: vale.observations,
            signature: vale.signature,
            closingSignature: vale.closingSignature,
            date: vale.date,
            time: vale.time,
          }
        : null,
    }),
  });
}

export async function saveMachineReading(
  machineNumber: number,
  totalIn: number,
  totalOut: number,
  observation: string,
) {
  return apiRequest<PromoterState>("/api/v1/promoters/machine-readings", {
    method: "POST",
    body: JSON.stringify({
      machine_number: machineNumber,
      total_in: totalIn,
      total_out: totalOut,
      observation,
    }),
  });
}

export async function fetchInventory(): Promise<InventoryItem[]> {
  return apiRequest<InventoryItem[]>("/api/v1/inventory/items");
}

export async function saveInventoryItem(
  item: InventoryItem,
): Promise<InventoryItem> {
  if (item.id && item.id > 0) {
    return apiRequest<InventoryItem>(`/api/v1/inventory/items/${item.id}`, {
      method: "PUT",
      body: JSON.stringify({
        product: item.product,
        category: item.category,
        initial: item.initial,
        final: item.final,
      }),
    });
  }
  return apiRequest<InventoryItem>("/api/v1/inventory/items", {
    method: "POST",
    body: JSON.stringify({
      product: item.product,
      category: item.category,
      initial: item.initial,
      final: item.final,
    }),
  });
}

export async function fetchKitchen(): Promise<KitchenCount> {
  return apiRequest<KitchenCount>("/api/v1/kitchen/state");
}

export async function saveKitchen(
  nevera: KitchenCount["nevera"],
  congelador: KitchenCount["congelador"],
): Promise<KitchenCount> {
  return apiRequest<KitchenCount>("/api/v1/kitchen/state", {
    method: "POST",
    body: JSON.stringify({ nevera, congelador }),
  });
}

export async function fetchDoorState(): Promise<{
  currentCount: number;
  logs: DoorkeeperLog[];
}> {
  return apiRequest("/api/v1/door/state");
}

export async function doorAction(action: "IN" | "OUT") {
  return apiRequest<{ currentCount: number; logs: DoorkeeperLog[] }>(
    "/api/v1/door/action",
    {
      method: "POST",
      body: JSON.stringify({ action }),
    },
  );
}

export async function fetchUsers(): Promise<Usuario[]> {
  return apiRequest<Usuario[]>("/api/v1/users/");
}

export async function createUser(
  user: Omit<Usuario, "id" | "status"> & { password: string },
): Promise<Usuario> {
  return apiRequest<Usuario>("/api/v1/users/", {
    method: "POST",
    body: JSON.stringify(user),
  });
}

export async function updateUser(
  userId: number,
  user: Partial<Pick<Usuario, "username" | "name" | "email" | "role">> & { password?: string },
): Promise<Usuario> {
  const body = Object.fromEntries(
    Object.entries(user).filter(([, value]) => value !== undefined && value !== ""),
  );
  return apiRequest<Usuario>(`/api/v1/users/${userId}`, {
    method: "PATCH",
    body: JSON.stringify(body),
  });
}

export async function deleteUser(
  userId: number,
): Promise<{ id: number; message: string }> {
  return apiRequest(`/api/v1/users/${userId}`, { method: "DELETE" });
}

export async function setUserStatus(
  userId: number,
  status: Usuario["status"],
): Promise<{ id: number; username: string; status: Usuario["status"]; message: string }> {
  return apiRequest(`/api/v1/users/${userId}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

export async function fetchMachineReadings(): Promise<MachineCounter[]> {
  return apiRequest<MachineCounter[]>("/api/v1/promoters/machine-readings");
}

export interface AdminMonitorState {
  businessDayId: number | null;
  date: string;
  cashBalance: number;
  promoters: Promoter[];
}

export async function fetchAdminMonitor(): Promise<AdminMonitorState> {
  return apiRequest<AdminMonitorState>("/api/v1/cashier/monitor");
}

export async function fetchAuditEvents() {
  return apiRequest("/api/v1/audit/events");
}
