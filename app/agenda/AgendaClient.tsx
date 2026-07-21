"use client";

import { useMemo, useState } from "react";
import type { BookingRecord } from "../../db/bookings";

type Filter = "pending" | "confirmed" | "cancelled" | "all";

function formatDate(value: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    weekday: "short",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(`${value}T12:00:00`));
}

function calendarUrl(booking: BookingRecord) {
  const date = booking.booking_date.replaceAll("-", "");
  const startTime = booking.booking_time.replace(":", "");
  const [hour, minute] = booking.booking_time.split(":").map(Number);
  const endHour = String(Math.min(hour + 2, 23)).padStart(2, "0");
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: `${booking.service_name} — ${booking.customer_name}`,
    dates: `${date}T${startTime}00/${date}T${endHour}${String(minute).padStart(2, "0")}00`,
    details: `WhatsApp: ${booking.phone}\nSinal recebido: R$ 50,00\nID: ${booking.id}`,
    location: "Nail&Design Studio, Jataí-GO",
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function AgendaClient({ initialBookings }: { initialBookings: BookingRecord[] }) {
  const [bookings, setBookings] = useState(initialBookings);
  const [filter, setFilter] = useState<Filter>("pending");
  const [updating, setUpdating] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  const visible = useMemo(
    () => bookings.filter((booking) => filter === "all" || booking.status === filter),
    [bookings, filter],
  );

  async function updateStatus(id: string, status: "confirmed" | "cancelled") {
    setUpdating(id);
    setMessage("");
    try {
      const response = await fetch("/api/admin/bookings", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      if (!response.ok) throw new Error("Não foi possível atualizar.");
      setBookings((current) => current.map((booking) => (booking.id === id ? { ...booking, status } : booking)));
      setMessage(status === "confirmed" ? "Agendamento confirmado." : "Agendamento cancelado e horário liberado.");
      return true;
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Não foi possível atualizar.");
      return false;
    } finally {
      setUpdating(null);
    }
  }

  async function confirmAndOpenCalendar(booking: BookingRecord) {
    const calendarWindow = window.open("about:blank", "_blank");
    const confirmed = await updateStatus(booking.id, "confirmed");
    if (confirmed && calendarWindow) {
      calendarWindow.opener = null;
      calendarWindow.location.href = calendarUrl(booking);
      setMessage("Agendamento confirmado. Revise o evento aberto no Google Agenda e toque em Salvar.");
    } else {
      calendarWindow?.close();
      if (confirmed) setMessage("Agendamento confirmado. Use o botão Adicionar ao Google Agenda para incluir o evento.");
    }
  }

  return (
    <section className="agenda-board">
      <div className="agenda-toolbar">
        <div className="agenda-filters" aria-label="Filtrar agenda">
          {(["pending", "confirmed", "cancelled", "all"] as Filter[]).map((value) => (
            <button key={value} className={filter === value ? "active" : ""} onClick={() => setFilter(value)}>
              {value === "pending" ? "Aguardando" : value === "confirmed" ? "Confirmados" : value === "cancelled" ? "Cancelados" : "Todos"}
            </button>
          ))}
        </div>
        <strong>{visible.length} atendimento(s)</strong>
      </div>

      {message && <p className="agenda-message" role="status">{message}</p>}
      {visible.length === 0 && <div className="agenda-empty">Nenhum agendamento nesta lista.</div>}

      <div className="agenda-grid">
        {visible.map((booking) => (
          <article className="booking-card" key={booking.id}>
            <div className="booking-card-top">
              <div>
                <span>{formatDate(booking.booking_date)}</span>
                <strong>{booking.booking_time}</strong>
              </div>
              <small className={`status-${booking.status}`}>
                {booking.status === "pending" ? "Aguardando confirmação" : booking.status === "confirmed" ? "Confirmado" : "Cancelado"}
              </small>
            </div>
            <h2>{booking.customer_name}</h2>
            <p>{booking.service_name}</p>
            <p><a href={`https://wa.me/55${booking.phone.replace(/\D/g, "")}`} target="_blank" rel="noreferrer">WhatsApp: {booking.phone}</a></p>
            <p className="deposit-line">Sinal: R$ 50,00 · descontado do valor final</p>
            <div className="booking-actions">
              <a href={`/api/admin/receipt/${encodeURIComponent(booking.receipt_key)}`} target="_blank">Ver comprovante</a>
              {booking.status === "pending" && (
                <button disabled={updating === booking.id} onClick={() => confirmAndOpenCalendar(booking)}>Confirmar e abrir Google Agenda</button>
              )}
              {booking.status === "confirmed" && <a href={calendarUrl(booking)} target="_blank" rel="noreferrer">Adicionar ao Google Agenda</a>}
              {booking.status !== "cancelled" && (
                <button className="danger" disabled={updating === booking.id} onClick={() => updateStatus(booking.id, "cancelled")}>Cancelar</button>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
