import { chatGPTSignOutPath, requireChatGPTUser } from "../chatgpt-auth";
import { listBookings } from "../../db/bookings";
import { AgendaClient } from "./AgendaClient";
import Link from "next/link";
import "./agenda.css";

export const dynamic = "force-dynamic";

export default async function AgendaPage() {
  const user = await requireChatGPTUser("/agenda");
  const bookings = await listBookings();

  return (
    <main className="agenda-page">
      <header className="agenda-header">
        <div>
          <p className="eyebrow">Painel reservado</p>
          <h1>Agenda da Débora</h1>
          <p>Olá, {user.displayName}. Confira os comprovantes e confirme os atendimentos.</p>
        </div>
        <nav aria-label="Ações da agenda">
          <Link href="/">Voltar ao site</Link>
          <a href={chatGPTSignOutPath("/")}>Sair</a>
        </nav>
      </header>
      <AgendaClient initialBookings={bookings} />
    </main>
  );
}
