import { buildWhatsAppReply, enqueueWhatsAppMessage, isWhatsAppSecretValid } from "@/lib/whatsapp";
import { db } from "@/lib/db";

export async function POST(request: Request) {
  if (!isWhatsAppSecretValid(request)) return Response.json({ error: "UNAUTHORIZED" }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (!body || typeof body.from !== "string" || (typeof body.text !== "string" && body.type !== "location")) {
    return Response.json({ error: "INVALID_MESSAGE" }, { status: 400 });
  }
  const text = typeof body.text === "string" ? body.text : "localização compartilhada";
  const content = body.type === "location" ? JSON.stringify(body.content ?? {}) : text;
  const contact = await db.whatsAppContact.upsert({
    where: { waId: body.from },
    update: body.type === "location" && body.content
      ? { latitude: Number(body.content.lat), longitude: Number(body.content.lng) }
      : {},
    create: { waId: body.from },
  });
  await db.whatsAppMessage.create({ data: { contactId: contact.id, direction: "INBOUND", type: body.type ?? "text", content } });
  enqueueWhatsAppMessage(body.from, buildWhatsAppReply(body.from, text));
  return Response.json({ ok: true });
}
