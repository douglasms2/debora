import { chatGPTSignOutPath, requireAdminUser } from "../chatgpt-auth";
import { listBookings, listInventory } from "../../db/bookings";
import { AgendaClient } from "./AgendaClient";
import Link from "next/link";
import "./agenda.css";

export const dynamic = "force-dynamic";

export default async function AgendaPage() {
  const user = await requireAdminUser("/agenda");
  const [bookings, inventory] = await Promise.all([listBookings(), listInventory()]);

  return (
    <main className="agenda-page">
      <header className="agenda-header">
        <div>
          <p className="eyebrow">Painel reservado</p>
          <h1>Meu negócio</h1>
          <p>Olá, {user.displayName}. Sua agenda, resultados e estoque em um só lugar.</p>
        </div>
        <nav aria-label="Ações da agenda">
          <Link href="/">Voltar ao site</Link>
          <a href={chatGPTSignOutPath("/")}>Sair</a>
        </nav>
      </header>
      <AgendaClient initialBookings={bookings} initialInventory={inventory} />
    </main>
  );
}
