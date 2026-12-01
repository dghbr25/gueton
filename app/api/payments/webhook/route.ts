import { createHmac, timingSafeEqual } from "node:crypto";
import { db } from "@/lib/db";
import { failure } from "@/lib/contracts/http";
import { applyInventoryMovement, releaseOrderReservation } from "@/lib/inventory";

function validSignature(raw: string, provided: string | null, secret: string) {
  if (!provided) return false;
  const expected = createHmac("sha256", secret).update(raw).digest("hex");
  const a = Buffer.from(provided.replace(/^sha256=/, ""), "hex");
  const b = Buffer.from(expected, "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}

type PaymentEvent = { id: string; paymentId: string; status: "AUTHORIZED" | "PAID" | "FAILED" | "REFUNDED" };
const paymentStatuses: PaymentEvent["status"][] = ["AUTHORIZED", "PAID", "FAILED", "REFUNDED"];
function isPaymentEvent(value: unknown): value is PaymentEvent {
  if (!value || typeof value !== "object") return false;
  const event = value as Record<string, unknown>;
  return typeof event.id === "string" && typeof event.paymentId === "string" && typeof event.status === "string" && paymentStatuses.includes(event.status as PaymentEvent["status"]);
}

export async function POST(request: Request) {
  const secret = process.env.PAYMENT_WEBHOOK_SECRET?.trim();
  if (!secret) return failure(503, "NOT_CONFIGURED", "Webhook de pagamento não configurado.");
  const raw = await request.text();
  if (!validSignature(raw, request.headers.get("x-payment-signature"), secret)) return failure(401, "UNAUTHORIZED", "Assinatura inválida.");
  let event: unknown;
  try { event = JSON.parse(raw); } catch { return failure(400, "BAD_REQUEST", "JSON inválido."); }
  if (!isPaymentEvent(event)) return failure(400, "BAD_REQUEST", "Evento inválido.");
  const e = event;
  const scope = "payment:webhook";
  const result = await db.$transaction(async (tx) => {
    const seen = await tx.idempotencyRecord.findUnique({ where: { scope_key: { scope, key: e.id } } });
    if (seen) return seen.responseJson;
    const payment = await tx.payment.findFirst({ where: { gatewayId: e.paymentId } });
    if (!payment) throw new Error("NOT_FOUND");
    const orderStatus = e.status === "PAID" || e.status === "AUTHORIZED" ? "PAYMENT_CONFIRMED" : e.status === "REFUNDED" ? "REFUNDED" : undefined;
    const order = await tx.order.findUnique({ where: { id: payment.orderId }, include: { items: { include: { variant: { include: { inventory: true } } } } } });
    if (!order) throw new Error("NOT_FOUND");
    if (e.status === "PAID") for (const item of order.items) if (item.variant?.inventory) {
      await applyInventoryMovement(tx, { inventoryId: item.variant.inventory.id, type: "SALE", quantity: item.quantity, reference: order.id, idempotencyKey: `order:${order.id}:sale:${item.id}` });
    }
    if (e.status === "FAILED" || e.status === "REFUNDED") await releaseOrderReservation(tx, order.id, e.status.toLowerCase());
    await tx.payment.update({ where: { id: payment.id }, data: { status: e.status, paidAt: e.status === "PAID" ? new Date() : undefined } });
    if (orderStatus) await tx.order.update({ where: { id: payment.orderId }, data: { status: orderStatus } });
    const response = { data: { received: true }, requestId: crypto.randomUUID() };
    await tx.idempotencyRecord.create({ data: { scope, key: e.id, requestHash: e.id, statusCode: 200, responseJson: response, expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000) } });
    return response;
  }).catch((error) => error?.message === "NOT_FOUND" ? null : Promise.reject(error));
  if (!result) return failure(404, "NOT_FOUND", "Pagamento não encontrado.");
  return Response.json(result);
}
