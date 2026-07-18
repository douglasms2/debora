import { createBooking } from "../../../db/bookings";

const allowedTimes = new Set(["07:30", "14:30", "16:30"]);

export async function POST(request: Request) {
  try {
    const form = await request.formData();
    const receipt = form.get("receipt");
    const date = String(form.get("date") || "");
    const time = String(form.get("time") || "");
    const name = String(form.get("name") || "").trim();
    const phone = String(form.get("phone") || "").trim();
    if (!(receipt instanceof File) || receipt.size === 0 || receipt.size > 8_000_000) return Response.json({ error: "Anexe um comprovante de até 8 MB." }, { status: 400 });
    if (!name || !phone || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !allowedTimes.has(time)) return Response.json({ error: "Revise os dados do agendamento." }, { status: 400 });
    const weekday = new Date(`${date}T12:00:00`).getDay();
    if (weekday === 0) return Response.json({ error: "Não há atendimento aos domingos." }, { status: 400 });
    const id = await createBooking({
      customer_name: name, phone, service_id: String(form.get("serviceId") || ""),
      service_name: String(form.get("serviceName") || ""), booking_date: date,
      booking_time: time, receipt_key: "", receipt_name: receipt.name,
      notes: String(form.get("notes") || "").trim() || null,
    }, receipt);
    return Response.json({ id }, { status: 201 });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Não foi possível reservar." }, { status: 409 });
  }
}

