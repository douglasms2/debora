import { getAdminUser } from "../../../chatgpt-auth";
import { listInventory, saveInventory } from "../../../../db/bookings";

export async function GET() {
  if (!await getAdminUser()) return Response.json({ error: "Não autorizado" }, { status: 401 });
  return Response.json({ inventory: await listInventory() });
}

export async function POST(request: Request) {
  if (!await getAdminUser()) return Response.json({ error: "Não autorizado" }, { status: 401 });
  const body = await request.json();
  if (!String(body.name || "").trim()) return Response.json({ error: "Informe o produto." }, { status: 400 });
  await saveInventory({
    id: String(body.id || crypto.randomUUID()),
    name: String(body.name).trim(),
    category: String(body.category || "Geral").trim(),
    quantity: Math.max(0, Number(body.quantity) || 0),
    minimum_quantity: Math.max(0, Number(body.minimum_quantity) || 0),
    unit: String(body.unit || "un.").trim(),
    unit_cost_cents: Math.max(0, Number(body.unit_cost_cents) || 0),
  });
  return Response.json({ ok: true });
}
