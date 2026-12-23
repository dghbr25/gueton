import { getWhatsAppStatus, isWhatsAppSecretValid, updateWhatsAppStatus } from "@/lib/whatsapp";

export async function GET(request: Request) {
  if (!isWhatsAppSecretValid(request)) return Response.json({ error: "UNAUTHORIZED" }, { status: 401 });
  return Response.json(getWhatsAppStatus());
}

export async function POST(request: Request) {
  if (!isWhatsAppSecretValid(request)) return Response.json({ error: "UNAUTHORIZED" }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (!body || !["connecting", "qr", "connected", "disconnected"].includes(body.state)) {
    return Response.json({ error: "INVALID_STATUS" }, { status: 400 });
  }
  updateWhatsAppStatus(body.state, typeof body.qr === "string" ? body.qr : null);
  return Response.json({ ok: true });
}
