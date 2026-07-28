"use client";

import { FormEvent, useMemo, useState } from "react";
import type { BookingRecord, BookingStatus, InventoryRecord } from "../../db/bookings";

type View = "dashboard" | "agenda" | "estoque";
type Filter = BookingStatus | "all";

const emptyBooking = {
  customer_name: "", phone: "", service_name: "", booking_date: "",
  booking_time: "14:30", price: "", cost: "", notes: "", status: "confirmed" as BookingStatus,
};
const emptyProduct = {
  id: "", name: "", category: "Gel e esmaltes", quantity: "", minimum: "",
  unit: "un.", unitCost: "",
};

const money = (cents: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(cents / 100);
const toCents = (value: string) => Math.round(Number(value.replace(",", ".")) * 100) || 0;
const fromCents = (value: number) => String((value / 100).toFixed(2)).replace(".", ",");
const todayIso = () => new Date().toISOString().slice(0, 10);

function formatDate(value: string) {
  return new Intl.DateTimeFormat("pt-BR", { weekday: "short", day: "2-digit", month: "short" })
    .format(new Date(`${value}T12:00:00`));
}

function calendarUrl(booking: BookingRecord) {
  const date = booking.booking_date.replaceAll("-", "");
  const startTime = booking.booking_time.replace(":", "");
  const [hour, minute] = booking.booking_time.split(":").map(Number);
  const endHour = String(Math.min(hour + 2, 23)).padStart(2, "0");
  return `https://calendar.google.com/calendar/render?${new URLSearchParams({
    action: "TEMPLATE", text: `${booking.service_name} — ${booking.customer_name}`,
    dates: `${date}T${startTime}00/${date}T${endHour}${String(minute).padStart(2, "0")}00`,
    details: `WhatsApp: ${booking.phone}\nValor: ${money(booking.price_cents)}\nID: ${booking.id}`,
    location: "Nail&Design Studio, Jataí-GO",
  })}`;
}

export function AgendaClient({
  initialBookings, initialInventory,
}: {
  initialBookings: BookingRecord[];
  initialInventory: InventoryRecord[];
}) {
  const [bookings, setBookings] = useState(initialBookings);
  const [inventory, setInventory] = useState(initialInventory);
  const [view, setView] = useState<View>("dashboard");
  const [filter, setFilter] = useState<Filter>("all");
  const [bookingForm, setBookingForm] = useState(emptyBooking);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [productForm, setProductForm] = useState(emptyProduct);
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [showProductForm, setShowProductForm] = useState(false);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const currentMonth = todayIso().slice(0, 7);
  const monthConfirmed = bookings.filter((b) => b.status === "confirmed" && b.booking_date.startsWith(currentMonth));
  const revenue = monthConfirmed.reduce((sum, b) => sum + b.price_cents, 0);
  const costs = monthConfirmed.reduce((sum, b) => sum + b.cost_cents, 0);
  const profit = revenue - costs;
  const pending = bookings.filter((b) => b.status === "pending").length;
  const lowStock = inventory.filter((p) => p.quantity <= p.minimum_quantity);
  const upcoming = bookings
    .filter((b) => b.status !== "cancelled" && b.booking_date >= todayIso())
    .sort((a, b) => `${a.booking_date}${a.booking_time}`.localeCompare(`${b.booking_date}${b.booking_time}`))
    .slice(0, 5);
  const visible = useMemo(
    () => bookings.filter((b) => filter === "all" || b.status === filter)
      .sort((a, b) => `${b.booking_date}${b.booking_time}`.localeCompare(`${a.booking_date}${a.booking_time}`)),
    [bookings, filter],
  );

  async function refresh() {
    const [bookingsResponse, inventoryResponse] = await Promise.all([
      fetch("/api/admin/bookings"), fetch("/api/admin/inventory"),
    ]);
    if (bookingsResponse.ok) setBookings((await bookingsResponse.json()).bookings);
    if (inventoryResponse.ok) setInventory((await inventoryResponse.json()).inventory);
  }

  function openNewBooking() {
    setEditingId(null);
    setBookingForm({ ...emptyBooking, booking_date: todayIso() });
    setShowBookingForm(true);
  }

  function openEditBooking(booking: BookingRecord) {
    setEditingId(booking.id);
    setBookingForm({
      customer_name: booking.customer_name, phone: booking.phone,
      service_name: booking.service_name, booking_date: booking.booking_date,
      booking_time: booking.booking_time, price: fromCents(booking.price_cents),
      cost: fromCents(booking.cost_cents), notes: booking.notes || "", status: booking.status,
    });
    setShowBookingForm(true);
  }

  async function saveBooking(event: FormEvent) {
    event.preventDefault();
    setSaving(true); setMessage("");
    const payload = {
      ...(editingId ? { id: editingId } : {}),
      customer_name: bookingForm.customer_name, phone: bookingForm.phone,
      service_name: bookingForm.service_name, booking_date: bookingForm.booking_date,
      booking_time: bookingForm.booking_time, price_cents: toCents(bookingForm.price),
      cost_cents: toCents(bookingForm.cost), notes: bookingForm.notes, status: bookingForm.status,
    };
    const response = await fetch("/api/admin/bookings", {
      method: editingId ? "PATCH" : "POST",
      headers: { "content-type": "application/json" }, body: JSON.stringify(payload),
    });
    const result = await response.json();
    setSaving(false);
    if (!response.ok) return setMessage(result.error || "Não foi possível salvar.");
    await refresh();
    setShowBookingForm(false);
    setMessage(editingId ? "Agendamento atualizado." : "Agendamento criado.");
  }

  async function changeStatus(booking: BookingRecord, status: BookingStatus) {
    const response = await fetch("/api/admin/bookings", {
      method: "PATCH", headers: { "content-type": "application/json" },
      body: JSON.stringify({ id: booking.id, status }),
    });
    if (response.ok) {
      setBookings((items) => items.map((item) => item.id === booking.id ? { ...item, status } : item));
      setMessage(status === "confirmed" ? "Atendimento confirmado." : "Status atualizado.");
    }
  }

  function openProduct(product?: InventoryRecord) {
    setProductForm(product ? {
      id: product.id, name: product.name, category: product.category,
      quantity: String(product.quantity), minimum: String(product.minimum_quantity),
      unit: product.unit, unitCost: fromCents(product.unit_cost_cents),
    } : emptyProduct);
    setShowProductForm(true);
  }

  async function saveProduct(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    const response = await fetch("/api/admin/inventory", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({
        id: productForm.id || undefined, name: productForm.name, category: productForm.category,
        quantity: Number(productForm.quantity), minimum_quantity: Number(productForm.minimum),
        unit: productForm.unit, unit_cost_cents: toCents(productForm.unitCost),
      }),
    });
    setSaving(false);
    if (!response.ok) return setMessage((await response.json()).error || "Não foi possível salvar.");
    await refresh(); setShowProductForm(false); setMessage("Estoque atualizado.");
  }

  return (
    <section className="business-shell">
      <aside className="business-menu" aria-label="Menu do painel">
        <button className={view === "dashboard" ? "active" : ""} onClick={() => setView("dashboard")}><span>◫</span> Visão geral</button>
        <button className={view === "agenda" ? "active" : ""} onClick={() => setView("agenda")}><span>▣</span> Agendamentos {pending > 0 && <b>{pending}</b>}</button>
        <button className={view === "estoque" ? "active" : ""} onClick={() => setView("estoque")}><span>◇</span> Estoque {lowStock.length > 0 && <b>{lowStock.length}</b>}</button>
      </aside>

      <div className="business-content">
        {message && <p className="agenda-message" role="status">{message}<button onClick={() => setMessage("")}>×</button></p>}

        {view === "dashboard" && <>
          <div className="view-title"><div><p className="eyebrow">Este mês</p><h2>Visão geral</h2><p>O essencial para tomar decisões com tranquilidade.</p></div><button className="primary-action" onClick={openNewBooking}>+ Novo agendamento</button></div>
          <div className="metric-grid">
            <article className="metric-card featured"><span>Lucro estimado</span><strong>{money(profit)}</strong><small>Faturamento menos custos informados</small></article>
            <article className="metric-card"><span>Faturamento</span><strong>{money(revenue)}</strong><small>{monthConfirmed.length} atendimento(s) confirmado(s)</small></article>
            <article className="metric-card"><span>Atendimentos</span><strong>{monthConfirmed.length}</strong><small>{pending} aguardando confirmação</small></article>
            <article className={`metric-card ${lowStock.length ? "attention" : ""}`}><span>Estoque baixo</span><strong>{lowStock.length}</strong><small>{lowStock.length ? "Itens para repor" : "Tudo em ordem"}</small></article>
          </div>
          <div className="dashboard-grid">
            <article className="panel-card"><header><div><h3>Próximos atendimentos</h3><p>Sua agenda mais próxima</p></div><button onClick={() => setView("agenda")}>Ver agenda</button></header>
              {upcoming.length === 0 ? <p className="empty-line">Nenhum atendimento futuro.</p> : upcoming.map((b) =>
                <button className="upcoming-row" key={b.id} onClick={() => openEditBooking(b)}>
                  <time><b>{new Date(`${b.booking_date}T12:00:00`).getDate()}</b>{new Intl.DateTimeFormat("pt-BR", { month: "short" }).format(new Date(`${b.booking_date}T12:00:00`))}</time>
                  <span><strong>{b.customer_name}</strong><small>{b.service_name}</small></span><em>{b.booking_time}</em>
                </button>)}
            </article>
            <article className="panel-card"><header><div><h3>Atenção necessária</h3><p>Pendências do negócio</p></div></header>
              <button className="attention-row" onClick={() => { setView("agenda"); setFilter("pending"); }}><span className="dot amber"></span><span><strong>{pending} agendamento(s)</strong><small>aguardando confirmação</small></span><b>→</b></button>
              <button className="attention-row" onClick={() => setView("estoque")}><span className="dot red"></span><span><strong>{lowStock.length} produto(s)</strong><small>no mínimo ou abaixo dele</small></span><b>→</b></button>
            </article>
          </div>
        </>}

        {view === "agenda" && <>
          <div className="view-title"><div><p className="eyebrow">Clientes e horários</p><h2>Agendamentos</h2><p>Crie, edite e acompanhe cada atendimento.</p></div><button className="primary-action" onClick={openNewBooking}>+ Novo agendamento</button></div>
          <div className="agenda-toolbar"><div className="agenda-filters">{(["all", "pending", "confirmed", "cancelled"] as Filter[]).map((value) =>
            <button key={value} className={filter === value ? "active" : ""} onClick={() => setFilter(value)}>
              {value === "all" ? "Todos" : value === "pending" ? "Aguardando" : value === "confirmed" ? "Confirmados" : "Cancelados"}
            </button>)}</div><strong>{visible.length} atendimento(s)</strong></div>
          <div className="booking-list">{visible.map((booking) =>
            <article className="appointment-row" key={booking.id}>
              <div className="appointment-date"><strong>{formatDate(booking.booking_date)}</strong><span>{booking.booking_time}</span></div>
              <div><h3>{booking.customer_name}</h3><p>{booking.service_name}</p></div>
              <div className="appointment-value"><strong>{money(booking.price_cents)}</strong><small>lucro {money(booking.price_cents - booking.cost_cents)}</small></div>
              <small className={`status-${booking.status}`}>{booking.status === "pending" ? "Aguardando" : booking.status === "confirmed" ? "Confirmado" : "Cancelado"}</small>
              <div className="row-actions"><button onClick={() => openEditBooking(booking)}>Editar</button>{booking.status === "pending" && <button onClick={() => changeStatus(booking, "confirmed")}>Confirmar</button>}<a href={calendarUrl(booking)} target="_blank" rel="noreferrer">Agenda</a></div>
            </article>)}
            {visible.length === 0 && <div className="agenda-empty">Nenhum agendamento nesta lista.</div>}
          </div>
        </>}

        {view === "estoque" && <>
          <div className="view-title"><div><p className="eyebrow">Produtos e materiais</p><h2>Estoque</h2><p>Saiba o que está acabando antes de precisar.</p></div><button className="primary-action" onClick={() => openProduct()}>+ Novo produto</button></div>
          <div className="stock-summary"><span><strong>{inventory.length}</strong> produtos cadastrados</span><span><strong>{lowStock.length}</strong> precisam de reposição</span><span><strong>{money(inventory.reduce((s, p) => s + p.quantity * p.unit_cost_cents, 0))}</strong> investidos em estoque</span></div>
          <div className="stock-table"><div className="stock-head"><span>Produto</span><span>Quantidade</span><span>Mínimo</span><span>Custo unitário</span><span>Status</span><span></span></div>
            {inventory.map((product) => <button className="stock-row" key={product.id} onClick={() => openProduct(product)}>
              <span><strong>{product.name}</strong><small>{product.category}</small></span><span>{product.quantity} {product.unit}</span><span>{product.minimum_quantity} {product.unit}</span><span>{money(product.unit_cost_cents)}</span><span className={product.quantity <= product.minimum_quantity ? "stock-low" : "stock-ok"}>{product.quantity <= product.minimum_quantity ? "Repor" : "Em dia"}</span><span>Editar →</span>
            </button>)}
            {inventory.length === 0 && <div className="agenda-empty">Cadastre seu primeiro produto para receber alertas de reposição.</div>}
          </div>
        </>}
      </div>

      {showBookingForm && <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Agendamento"><form className="business-modal" onSubmit={saveBooking}>
        <header><div><p className="eyebrow">{editingId ? "Editar" : "Cadastrar"}</p><h2>{editingId ? "Editar agendamento" : "Novo agendamento"}</h2></div><button type="button" onClick={() => setShowBookingForm(false)}>×</button></header>
        <div className="form-two"><label>Cliente<input required value={bookingForm.customer_name} onChange={(e) => setBookingForm({ ...bookingForm, customer_name: e.target.value })}/></label><label>WhatsApp<input value={bookingForm.phone} onChange={(e) => setBookingForm({ ...bookingForm, phone: e.target.value })}/></label></div>
        <label>Serviço<input required value={bookingForm.service_name} onChange={(e) => setBookingForm({ ...bookingForm, service_name: e.target.value })}/></label>
        <div className="form-two"><label>Data<input required type="date" value={bookingForm.booking_date} onChange={(e) => setBookingForm({ ...bookingForm, booking_date: e.target.value })}/></label><label>Horário<input required type="time" value={bookingForm.booking_time} onChange={(e) => setBookingForm({ ...bookingForm, booking_time: e.target.value })}/></label></div>
        <div className="form-two"><label>Valor cobrado (R$)<input inputMode="decimal" value={bookingForm.price} onChange={(e) => setBookingForm({ ...bookingForm, price: e.target.value })}/></label><label>Custo de materiais (R$)<input inputMode="decimal" value={bookingForm.cost} onChange={(e) => setBookingForm({ ...bookingForm, cost: e.target.value })}/></label></div>
        <label>Status<select value={bookingForm.status} onChange={(e) => setBookingForm({ ...bookingForm, status: e.target.value as BookingStatus })}><option value="pending">Aguardando</option><option value="confirmed">Confirmado</option><option value="cancelled">Cancelado</option></select></label>
        <label>Observações<textarea value={bookingForm.notes} onChange={(e) => setBookingForm({ ...bookingForm, notes: e.target.value })}/></label>
        <footer><button type="button" onClick={() => setShowBookingForm(false)}>Cancelar</button><button className="primary-action" disabled={saving}>{saving ? "Salvando..." : "Salvar agendamento"}</button></footer>
      </form></div>}

      {showProductForm && <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Produto"><form className="business-modal compact" onSubmit={saveProduct}>
        <header><div><p className="eyebrow">Estoque</p><h2>{productForm.id ? "Editar produto" : "Novo produto"}</h2></div><button type="button" onClick={() => setShowProductForm(false)}>×</button></header>
        <label>Produto<input required value={productForm.name} onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}/></label>
        <div className="form-two"><label>Categoria<input value={productForm.category} onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}/></label><label>Unidade<input value={productForm.unit} onChange={(e) => setProductForm({ ...productForm, unit: e.target.value })}/></label></div>
        <div className="form-two"><label>Quantidade atual<input type="number" step="0.1" required value={productForm.quantity} onChange={(e) => setProductForm({ ...productForm, quantity: e.target.value })}/></label><label>Estoque mínimo<input type="number" step="0.1" required value={productForm.minimum} onChange={(e) => setProductForm({ ...productForm, minimum: e.target.value })}/></label></div>
        <label>Custo por unidade (R$)<input inputMode="decimal" value={productForm.unitCost} onChange={(e) => setProductForm({ ...productForm, unitCost: e.target.value })}/></label>
        <footer><button type="button" onClick={() => setShowProductForm(false)}>Cancelar</button><button className="primary-action" disabled={saving}>{saving ? "Salvando..." : "Salvar produto"}</button></footer>
      </form></div>}
    </section>
  );
}
