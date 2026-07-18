import { blockedSlots } from "../../../db/bookings";

export async function GET(request: Request) {
  const date = new URL(request.url).searchParams.get("date") || "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return Response.json({ error: "Data inválida" }, { status: 400 });
  try { return Response.json({ blocked: await blockedSlots(date) }); }
  catch { return Response.json({ blocked: [] }); }
}

