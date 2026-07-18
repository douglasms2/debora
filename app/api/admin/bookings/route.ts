import { getChatGPTUser } from "../../../chatgpt-auth";
import { listBookings, setBookingStatus } from "../../../../db/bookings";

export async function GET() {
  if (!await getChatGPTUser()) return Response.json({ error: "Não autorizado" }, { status: 401 });
  return Response.json({ bookings: await listBookings() });
}

export async function PATCH(request: Request) {
  if (!await getChatGPTUser()) return Response.json({ error: "Não autorizado" }, { status: 401 });
  const body = await request.json() as { id?: string; status?: "confirmed" | "cancelled" };
  if (!body.id || !body.status || !["confirmed", "cancelled"].includes(body.status)) return Response.json({ error: "Dados inválidos" }, { status: 400 });
  await setBookingStatus(body.id, body.status);
  return Response.json({ ok: true });
}

