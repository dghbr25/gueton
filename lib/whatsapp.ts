import { createHash, timingSafeEqual } from "node:crypto";

export type WhatsAppStatus = { state: "connecting" | "qr" | "connected" | "disconnected"; qr: string | null; updatedAt: string };
type OutboxItem = { to: string; text: string };

const globalState = globalThis as unknown as {
  whatsapp?: { status: WhatsAppStatus; outbox: OutboxItem[] };
};

const state = globalState.whatsapp ?? {
  status: { state: "disconnected" as const, qr: null, updatedAt: new Date(0).toISOString() },
  outbox: [],
};
if (!globalState.whatsapp) globalState.whatsapp = state;

export function getWhatsAppStatus(): WhatsAppStatus {
  return state.status;
}

export function updateWhatsAppStatus(status: WhatsAppStatus["state"], qr: string | null = null) {
  state.status = { state: status, qr, updatedAt: new Date().toISOString() };
}

export function enqueueWhatsAppMessage(to: string, text: string) {
  state.outbox.push({ to: to.replace(/\D/g, ""), text });
}

export function consumeWhatsAppOutbox(): OutboxItem[] {
  return state.outbox.splice(0, state.outbox.length);
}

export function isWhatsAppSecretValid(request: Request): boolean {
  const expected = process.env.BAILEYS_STATUS_SECRET;
  if (!expected) return process.env.NODE_ENV !== "production";
  const actual = request.headers.get("x-baileys-secret") ?? "";
  const expectedHash = createHash("sha256").update(expected).digest();
  const actualHash = createHash("sha256").update(actual).digest();
  return timingSafeEqual(expectedHash, actualHash);
}

export function buildWhatsAppReply(from: string, input: string): string {
  const text = input.trim().toLowerCase();
  const site = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  if (["1", "catalogo", "catálogo", "produtos"].includes(text)) {
    return `Confira nossos produtos e personalizações: ${site}/produtos\n\nSe quiser, me diga o nome do produto que você procura.`;
  }
  if (["2", "pedido", "pedidos", "rastrear"].includes(text)) {
    return "Para consultar um pedido, envie o número do pedido. Se ainda não comprou, responda 1 para ver o catálogo.";
  }
  if (["3", "atendente", "suporte", "humano"].includes(text)) {
    return "Vou encaminhar seu contato para nossa equipe. Conte brevemente como podemos ajudar.";
  }
  return `Olá! Sou o atendimento da Gueton. Como posso ajudar?\n\n1 - Ver catálogo\n2 - Consultar pedido\n3 - Falar com atendente\n\nSeu contato (${from}) será usado apenas para este atendimento.`;
}
