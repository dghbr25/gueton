import { consumeWhatsAppOutbox, isWhatsAppSecretValid } from "@/lib/whatsapp";

export async function GET(request: Request) {
  if (!isWhatsAppSecretValid(request)) return Response.json({ error: "UNAUTHORIZED" }, { status: 401 });
  return Response.json(consumeWhatsAppOutbox());
}
