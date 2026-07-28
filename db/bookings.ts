import { env } from "cloudflare:workers";

export type BookingStatus = "pending" | "confirmed" | "cancelled";

export type BookingRecord = {
  id: string;
  customer_name: string;
  phone: string;
  service_id: string;
  service_name: string;
  booking_date: string;
  booking_time: string;
  deposit_cents: number;
  price_cents: number;
  cost_cents: number;
  payment_status: string;
  status: BookingStatus;
  receipt_key: string;
  receipt_name: string;
  notes: string | null;
  created_at: string;
  confirmed_at: string | null;
};

export type InventoryRecord = {
  id: string;
  name: string;
  category: string;
  quantity: number;
  minimum_quantity: number;
  unit: string;
  unit_cost_cents: number;
  updated_at: string;
};

const servicePrices: Record<string, number> = {
  fibra: 17000,
  "fibra-decorada": 19000,
  "blindagem-gel": 11000,
  "gel-alongamento": 5000,
  banho: 12000,
};

async function ensureSchema() {
  if (!env.DB) throw new Error("Agenda indisponível: banco de dados não configurado.");
  await env.DB.batch([
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS bookings (
      id TEXT PRIMARY KEY, customer_name TEXT NOT NULL, phone TEXT NOT NULL,
      service_id TEXT NOT NULL, service_name TEXT NOT NULL, booking_date TEXT NOT NULL,
      booking_time TEXT NOT NULL, deposit_cents INTEGER NOT NULL DEFAULT 5000,
      payment_status TEXT NOT NULL DEFAULT 'receipt_uploaded',
      booking_status TEXT NOT NULL DEFAULT 'pending', receipt_key TEXT NOT NULL DEFAULT '',
      receipt_name TEXT NOT NULL DEFAULT '', notes TEXT, created_at TEXT NOT NULL, confirmed_at TEXT,
      price_cents INTEGER NOT NULL DEFAULT 0, cost_cents INTEGER NOT NULL DEFAULT 0
    )`),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS inventory (
      id TEXT PRIMARY KEY, name TEXT NOT NULL, category TEXT NOT NULL DEFAULT 'Geral',
      quantity REAL NOT NULL DEFAULT 0, minimum_quantity REAL NOT NULL DEFAULT 0,
      unit TEXT NOT NULL DEFAULT 'un.', unit_cost_cents INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL
    )`),
    env.DB.prepare("DROP INDEX IF EXISTS bookings_date_time_unique"),
    env.DB.prepare("CREATE UNIQUE INDEX IF NOT EXISTS bookings_active_slot_unique ON bookings (booking_date, booking_time) WHERE booking_status IN ('pending','confirmed')"),
  ]);
  for (const statement of [
    "ALTER TABLE bookings ADD COLUMN price_cents INTEGER NOT NULL DEFAULT 0",
    "ALTER TABLE bookings ADD COLUMN cost_cents INTEGER NOT NULL DEFAULT 0",
  ]) {
    try { await env.DB.prepare(statement).run(); } catch { /* column already exists */ }
  }
}

export async function blockedSlots(date: string) {
  await ensureSchema();
  const result = await env.DB.prepare("SELECT booking_time FROM bookings WHERE booking_date = ? AND booking_status IN ('pending','confirmed')")
    .bind(date).all<{ booking_time: string }>();
  return result.results.map((row) => row.booking_time);
}

export async function createBooking(
  input: Omit<BookingRecord, "id" | "created_at" | "confirmed_at" | "status" | "payment_status" | "deposit_cents" | "price_cents" | "cost_cents">,
  receipt: File,
) {
  await ensureSchema();
  if (!env.RECEIPTS) throw new Error("Armazenamento de comprovantes não configurado.");
  const id = crypto.randomUUID();
  const extension = receipt.name.split(".").pop()?.replace(/[^a-zA-Z0-9]/g, "") || "bin";
  const receiptKey = `${id}.${extension}`;
  await env.RECEIPTS.put(receiptKey, await receipt.arrayBuffer(), { httpMetadata: { contentType: receipt.type || "application/octet-stream" } });
  try {
    await env.DB.prepare(`INSERT INTO bookings (
      id, customer_name, phone, service_id, service_name, booking_date, booking_time,
      deposit_cents, price_cents, cost_cents, payment_status, booking_status,
      receipt_key, receipt_name, notes, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, 5000, ?, 0, 'receipt_uploaded', 'pending', ?, ?, ?, ?)`).bind(
      id, input.customer_name, input.phone, input.service_id, input.service_name,
      input.booking_date, input.booking_time, servicePrices[input.service_id] ?? 0,
      receiptKey, receipt.name, input.notes, new Date().toISOString(),
    ).run();
  } catch {
    await env.RECEIPTS.delete(receiptKey);
    throw new Error("Este horário acabou de ser reservado. Escolha outro horário.");
  }
  return id;
}

export async function createAdminBooking(input: {
  customer_name: string; phone: string; service_name: string; booking_date: string;
  booking_time: string; price_cents: number; cost_cents: number; notes?: string | null; status?: BookingStatus;
}) {
  await ensureSchema();
  const id = crypto.randomUUID();
  await env.DB.prepare(`INSERT INTO bookings (
    id, customer_name, phone, service_id, service_name, booking_date, booking_time,
    deposit_cents, price_cents, cost_cents, payment_status, booking_status,
    receipt_key, receipt_name, notes, created_at, confirmed_at
  ) VALUES (?, ?, ?, 'manual', ?, ?, ?, 0, ?, ?, 'manual', ?, '', '', ?, ?, ?)`).bind(
    id, input.customer_name, input.phone, input.service_name, input.booking_date, input.booking_time,
    input.price_cents, input.cost_cents, input.status ?? "confirmed", input.notes ?? null,
    new Date().toISOString(), (input.status ?? "confirmed") === "confirmed" ? new Date().toISOString() : null,
  ).run();
  return id;
}

export async function listBookings() {
  await ensureSchema();
  const result = await env.DB.prepare(`SELECT
    id, customer_name, phone, service_id, service_name, booking_date, booking_time,
    deposit_cents, price_cents, cost_cents, payment_status,
    booking_status AS status, receipt_key, receipt_name, notes, created_at, confirmed_at
    FROM bookings ORDER BY booking_date ASC, booking_time ASC`).all<BookingRecord>();
  return result.results;
}

export async function updateBooking(id: string, input: Partial<Pick<BookingRecord,
  "customer_name" | "phone" | "service_name" | "booking_date" | "booking_time" |
  "price_cents" | "cost_cents" | "notes" | "status">>) {
  await ensureSchema();
  const current = await env.DB.prepare("SELECT * FROM bookings WHERE id = ?").bind(id).first<Record<string, unknown>>();
  if (!current) throw new Error("Agendamento não encontrado.");
  const value = (key: string) => input[key as keyof typeof input] ?? current[key];
  await env.DB.prepare(`UPDATE bookings SET customer_name=?, phone=?, service_name=?,
    booking_date=?, booking_time=?, price_cents=?, cost_cents=?, notes=?,
    booking_status=?, confirmed_at=? WHERE id=?`).bind(
    value("customer_name"), value("phone"), value("service_name"), value("booking_date"),
    value("booking_time"), value("price_cents"), value("cost_cents"), value("notes"),
    value("status"), value("status") === "confirmed" ? (current.confirmed_at ?? new Date().toISOString()) : null, id,
  ).run();
}

export async function setBookingStatus(id: string, status: BookingStatus) {
  return updateBooking(id, { status });
}

export async function listInventory() {
  await ensureSchema();
  const result = await env.DB.prepare("SELECT * FROM inventory ORDER BY name").all<InventoryRecord>();
  return result.results;
}

export async function saveInventory(input: Omit<InventoryRecord, "updated_at">) {
  await ensureSchema();
  await env.DB.prepare(`INSERT INTO inventory
    (id,name,category,quantity,minimum_quantity,unit,unit_cost_cents,updated_at)
    VALUES (?,?,?,?,?,?,?,?)
    ON CONFLICT(id) DO UPDATE SET name=excluded.name,category=excluded.category,
    quantity=excluded.quantity,minimum_quantity=excluded.minimum_quantity,
    unit=excluded.unit,unit_cost_cents=excluded.unit_cost_cents,updated_at=excluded.updated_at`).bind(
    input.id || crypto.randomUUID(), input.name, input.category, input.quantity,
    input.minimum_quantity, input.unit, input.unit_cost_cents, new Date().toISOString(),
  ).run();
}

export async function getReceipt(key: string) {
  if (!env.RECEIPTS) return null;
  return env.RECEIPTS.get(key);
}
