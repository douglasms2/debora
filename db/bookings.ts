import { env } from "cloudflare:workers";

export type BookingRecord = {
  id: string; customer_name: string; phone: string; service_id: string; service_name: string;
  booking_date: string; booking_time: string; deposit_cents: number; payment_status: string;
  booking_status: string; receipt_key: string; receipt_name: string; notes: string | null;
  created_at: string; confirmed_at: string | null;
};

async function ensureSchema() {
  if (!env.DB) throw new Error("Agenda indisponível: banco de dados não configurado.");
  await env.DB.batch([
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS bookings (
      id TEXT PRIMARY KEY, customer_name TEXT NOT NULL, phone TEXT NOT NULL,
      service_id TEXT NOT NULL, service_name TEXT NOT NULL, booking_date TEXT NOT NULL,
      booking_time TEXT NOT NULL, deposit_cents INTEGER NOT NULL DEFAULT 5000,
      payment_status TEXT NOT NULL DEFAULT 'receipt_uploaded',
      booking_status TEXT NOT NULL DEFAULT 'pending', receipt_key TEXT NOT NULL,
      receipt_name TEXT NOT NULL, notes TEXT, created_at TEXT NOT NULL, confirmed_at TEXT
    )`),
    env.DB.prepare("CREATE UNIQUE INDEX IF NOT EXISTS bookings_date_time_unique ON bookings (booking_date, booking_time)"),
  ]);
}

export async function blockedSlots(date: string) {
  await ensureSchema();
  const result = await env.DB.prepare("SELECT booking_time FROM bookings WHERE booking_date = ? AND booking_status IN ('pending','confirmed')").bind(date).all<{ booking_time: string }>();
  return result.results.map((row) => row.booking_time);
}

export async function createBooking(input: Omit<BookingRecord, "id" | "created_at" | "confirmed_at" | "booking_status" | "payment_status" | "deposit_cents">, receipt: File) {
  await ensureSchema();
  if (!env.RECEIPTS) throw new Error("Armazenamento de comprovantes não configurado.");
  const id = crypto.randomUUID();
  const extension = receipt.name.split(".").pop()?.replace(/[^a-zA-Z0-9]/g, "") || "bin";
  const receiptKey = `${id}.${extension}`;
  await env.RECEIPTS.put(receiptKey, await receipt.arrayBuffer(), { httpMetadata: { contentType: receipt.type || "application/octet-stream" } });
  try {
    await env.DB.prepare(`INSERT INTO bookings (
      id, customer_name, phone, service_id, service_name, booking_date, booking_time,
      deposit_cents, payment_status, booking_status, receipt_key, receipt_name, notes, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, 5000, 'receipt_uploaded', 'pending', ?, ?, ?, ?)`).bind(
      id, input.customer_name, input.phone, input.service_id, input.service_name,
      input.booking_date, input.booking_time, receiptKey, receipt.name, input.notes, new Date().toISOString(),
    ).run();
  } catch {
    await env.RECEIPTS.delete(receiptKey);
    throw new Error("Este horário acabou de ser reservado. Escolha outro horário.");
  }
  return id;
}

export async function listBookings() {
  await ensureSchema();
  const result = await env.DB.prepare("SELECT * FROM bookings ORDER BY booking_date ASC, booking_time ASC").all<BookingRecord>();
  return result.results;
}

export async function setBookingStatus(id: string, status: "confirmed" | "cancelled") {
  await ensureSchema();
  if (status === "cancelled") {
    const row = await env.DB.prepare("SELECT receipt_key FROM bookings WHERE id = ?").bind(id).first<{ receipt_key: string }>();
    if (row?.receipt_key && env.RECEIPTS) await env.RECEIPTS.delete(row.receipt_key);
    await env.DB.prepare("DELETE FROM bookings WHERE id = ?").bind(id).run();
    return;
  }
  await env.DB.prepare("UPDATE bookings SET booking_status = 'confirmed', confirmed_at = ? WHERE id = ?").bind(new Date().toISOString(), id).run();
}

export async function getReceipt(key: string) {
  if (!env.RECEIPTS) return null;
  return env.RECEIPTS.get(key);
}
