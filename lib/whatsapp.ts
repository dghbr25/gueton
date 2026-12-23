import { createHash, timingSafeEqual } from "node:crypto";

export type WhatsAppStatus = { state: "connecting" | "qr" | "connected" | "disconnected"; qr: string | null; updatedAt: string };
type OutboxItem = { to: string; text: string };
type ConversationStage = "menu" | "name" | "phone" | "address" | "order" | "doubt" | "human";
type WhatsAppState = { status: WhatsAppStatus; outbox: OutboxItem[]; conversations: Map<string, ConversationStage> };

const globalState = globalThis as unknown as {
  whatsapp?: WhatsAppState;
};

const state: WhatsAppState = globalState.whatsapp ?? {
  status: { state: "disconnected" as const, qr: null, updatedAt: new Date(0).toISOString() },
  outbox: [],
  conversations: new Map(),
};
if (!state.conversations) state.conversations = new Map();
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
  const site = process.env.NEXT_PUBLIC_APP_URL ?? "https://ateliegueton.com.br";
  const conversations = state.conversations;
  const stage = conversations.get(from) ?? "menu";

  if (["oi", "olá", "ola", "bom dia", "boa tarde", "boa noite", "menu", "início", "inicio"].includes(text)) {
    conversations.set(from, "menu");
    return "✨ Olá! Seja bem-vindo(a) à Gueton! 🛍️\n\nPosso ajudar com produtos, pedidos e entregas. 😊\n\n1️⃣ Fazer cadastro\n2️⃣ Ver produtos\n3️⃣ Consultar pedido em aberto\n4️⃣ Tirar uma dúvida\n5️⃣ Falar com atendente";
  }
  if (stage === "name") {
    conversations.set(from, "phone");
    return "Perfeito! 😊 Agora informe seu telefone com DDD 📱.";
  }
  if (stage === "phone") {
    conversations.set(from, "address");
    return "Telefone registrado ✅\n\nEnvie o endereço completo para entrega 📦 (rua, número, bairro, cidade e CEP) ou compartilhe sua localização 📍 pelo WhatsApp.";
  }
  if (stage === "address") {
    conversations.set(from, "menu");
    return "Cadastro concluído com sucesso! 🎉 Seus dados foram recebidos.\n\nPosso ajudar com mais alguma coisa? 😊\n2️⃣ Ver produtos\n3️⃣ Consultar pedido\n4️⃣ Tirar uma dúvida\n5️⃣ Falar com atendente";
  }
  if (stage === "order") {
    conversations.set(from, "menu");
    return `🔎 Vou consultar o pedido ${input.trim()} e nossa equipe retornará com a atualização. Se preferir, responda 5️⃣ para falar com um atendente.`;
  }
  if (stage === "doubt") {
    conversations.set(from, "menu");
    return "Recebi sua dúvida 💬 Nossa equipe vai analisar e responder por aqui. Se for urgente, responda 5️⃣ para falar com um atendente.";
  }
  if (stage === "human") {
    return "Seu atendimento foi encaminhado para nossa equipe. Em breve alguém falará com você por aqui.";
  }
  if (["1", "cadastro", "cadastrar"].includes(text)) {
    conversations.set(from, "name");
    return "Vamos fazer seu cadastro básico. Qual é o seu nome completo?";
  }
  if (["2", "catalogo", "catálogo", "produtos"].includes(text)) {
    return `Confira nossos produtos e personalizações: ${site}/produtos\n\nSe quiser, me diga o nome do produto que você procura.`;
  }
  if (["3", "pedido", "pedidos", "rastrear"].includes(text)) {
    conversations.set(from, "order");
    return "Informe o número do pedido que deseja consultar.";
  }
  if (["4", "duvida", "dúvida", "duvidas", "dúvidas"].includes(text)) {
    conversations.set(from, "doubt");
    return "Descreva sua dúvida e nossa equipe responderá por aqui.";
  }
  if (["5", "atendente", "suporte", "humano"].includes(text)) {
    conversations.set(from, "human");
    return "👩‍💼 Vou encaminhar seu contato para nossa equipe. Conte brevemente como podemos ajudar.";
  }
  conversations.set(from, "menu");
  return "Não consegui identificar a opção. 🤔\n\nResponda com um número:\n1️⃣ Fazer cadastro\n2️⃣ Ver produtos\n3️⃣ Consultar pedido em aberto\n4️⃣ Tirar uma dúvida\n5️⃣ Falar com atendente";
}
