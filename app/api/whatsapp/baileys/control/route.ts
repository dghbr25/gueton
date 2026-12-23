import { isWhatsAppSecretValid } from "@/lib/whatsapp";

let pendingCommand: "start" | null = null;

export async function GET(request: Request) {
  if (!isWhatsAppSecretValid(request)) return Response.json({ error: "UNAUTHORIZED" }, { status: 401 });
  const command = pendingCommand;
  pendingCommand = null;
  return Response.json({ command });
}

export async function POST(request: Request) {
  if (!isWhatsAppSecretValid(request)) return Response.json({ error: "UNAUTHORIZED" }, { status: 401 });
  pendingCommand = "start";
  return Response.json({ ok: true });
}
