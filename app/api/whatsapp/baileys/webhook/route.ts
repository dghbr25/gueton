import { buildWhatsAppReply, enqueueWhatsAppMessage, isWhatsAppSecretValid } from "@/lib/whatsapp";

export async function POST(request: Request) {
  if (!isWhatsAppSecretValid(request)) return Response.json({ error: "UNAUTHORIZED" }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (!body || typeof body.from !== "string" || typeof body.text !== "string") {
    return Response.json({ error: "INVALID_MESSAGE" }, { status: 400 });
  }
  enqueueWhatsAppMessage(body.from, buildWhatsAppReply(body.from, body.text));
  return Response.json({ ok: true });
}
