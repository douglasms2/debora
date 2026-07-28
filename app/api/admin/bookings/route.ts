import { getAdminUser } from "../../../chatgpt-auth";
import { createAdminBooking, listBookings, updateBooking } from "../../../../db/bookings";

async function authorized() {
  return Boolean(await getAdminUser());
}

export async function GET() {
  if (!await authorized()) return Response.json({ error: "Não autorizado" }, { status: 401 });
  return Response.json({ bookings: await listBookings() });
}

export async function POST(request: Request) {
  if (!await authorized()) return Response.json({ error: "Não autorizado" }, { status: 401 });
  try {
    const body = await request.json();
    if (!body.customer_name || !body.service_name || !body.booking_date || !body.booking_time) {
      return Response.json({ error: "Preencha cliente, serviço, data e horário." }, { status: 400 });
    }
    const id = await createAdminBooking({
      customer_name: String(body.customer_name).trim(),
      phone: String(body.phone || "").trim(),
      service_name: String(body.service_name).trim(),
      booking_date: String(body.booking_date),
      booking_time: String(body.booking_time),
      price_cents: Math.max(0, Number(body.price_cents) || 0),
      cost_cents: Math.max(0, Number(body.cost_cents) || 0),
      notes: String(body.notes || "").trim() || null,
      status: body.status === "pending" || body.status === "cancelled" ? body.status : "confirmed",
    });
    return Response.json({ id }, { status: 201 });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Não foi possível criar." }, { status: 409 });
  }
}

export async function PATCH(request: Request) {
  if (!await authorized()) return Response.json({ error: "Não autorizado" }, { status: 401 });
  try {
    const body = await request.json();
    if (!body.id) return Response.json({ error: "Agendamento inválido." }, { status: 400 });
    await updateBooking(String(body.id), body);
    return Response.json({ ok: true });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Não foi possível atualizar." }, { status: 409 });
  }
}
