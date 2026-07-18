import { getChatGPTUser } from "../../../../chatgpt-auth";
import { getReceipt } from "../../../../../db/bookings";

export async function GET(_request: Request, context: { params: Promise<{ key: string }> }) {
  if (!await getChatGPTUser()) return new Response("Não autorizado", { status: 401 });
  const { key } = await context.params;
  const object = await getReceipt(key);
  if (!object) return new Response("Comprovante não encontrado", { status: 404 });
  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set("cache-control", "private, no-store");
  return new Response(object.body, { headers });
}
