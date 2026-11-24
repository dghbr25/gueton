import { createHash } from "node:crypto";
import { PaymentMethod } from "@prisma/client";
import { getAuthenticatedUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { createPaymentGateway, readPaymentGatewayConfig } from "@/lib/commerce/payment";
import { ContractError, failure, isRecord, readJson, success } from "@/lib/contracts/http";
import { enqueueNotification } from "@/lib/notifications";

function hash(value: unknown) {
  return createHash("sha256").update(JSON.stringify(value)).digest("hex");
}

export async function POST(request: Request) {
  const user = await getAuthenticatedUser(request);
  if (!user?.customer) return failure(401, "UNAUTHORIZED", "Autenticação necessária.");
  const key = request.headers.get("idempotency-key")?.trim();
  if (!key) return failure(400, "BAD_REQUEST", "Idempotency-Key é obrigatório.");
  let body: unknown;
  try { body = await readJson(request); } catch (error) {
    return error instanceof ContractError ? failure(400, error.code, error.message) : failure(400, "BAD_REQUEST", "JSON inválido.");
  }
  if (!isRecord(body) || typeof body.orderId !== "string" || !["PIX", "CREDIT_CARD", "DEBIT_CARD", "BOLETO"].includes(String(body.method))) {
    return failure(400, "BAD_REQUEST", "orderId e method válidos são obrigatórios.");
  }
  if (!readPaymentGatewayConfig()) return failure(503, "NOT_CONFIGURED", "Gateway de pagamento não configurado.");
  const requestHash = hash(body);
  const scope = `payment:create:${user.customer.id}`;
  const existing = await db.idempotencyRecord.findUnique({ where: { scope_key: { scope, key } } });
  if (existing) {
    if (existing.requestHash !== requestHash) return failure(409, "CONFLICT", "A chave de idempotência foi reutilizada com outro pedido.");
    return Response.json(existing.responseJson, { status: existing.statusCode });
  }
  const order = await db.order.findFirst({ where: { id: body.orderId, customerId: user.customer.id } });
  if (!order) return failure(404, "NOT_FOUND", "Pedido não encontrado.");
  const gateway = createPaymentGateway();
  const result = await gateway.createPayment({ orderId: order.id, customerId: user.customer.id, amount: { currency: "BRL", valueInCents: Number(order.total) * 100 }, method: String(body.method).toLowerCase() as "pix" | "card" | "boleto" });
  const response = { data: { paymentId: result.providerPaymentId, status: result.status, orderId: order.id }, requestId: crypto.randomUUID() };
  await db.$transaction(async (tx) => {
    await tx.payment.create({ data: { orderId: order.id, method: body.method as PaymentMethod, amount: order.total, gateway: readPaymentGatewayConfig()!.provider, gatewayId: result.providerPaymentId, status: "PENDING" } });
    await tx.idempotencyRecord.create({ data: { scope, key, requestHash, statusCode: 201, responseJson: response, expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) } });
  });
  await enqueueNotification({ type: "PAYMENT", orderId: order.id, customerId: user.customer.id, payload: { paymentId: result.providerPaymentId, status: result.status } }).catch(() => undefined);
  return Response.json(response, { status: 201 });
}
