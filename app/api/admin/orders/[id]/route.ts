import { getAuthenticatedUser, hasRole } from "@/lib/auth";
import { recordAdminAudit } from "@/lib/admin-audit";
import { db } from "@/lib/db";
import { ContractError, failure, isRecord, readJson, success } from "@/lib/contracts/http";
import { releaseOrderReservation } from "@/lib/inventory";

const orderStatuses = ["PENDING", "PAYMENT_CONFIRMED", "IN_PRODUCTION", "READY_TO_SHIP", "SHIPPED", "DELIVERED", "CANCELLED", "REFUNDED"] as const;
const productionStatuses = ["RECEIVED", "WAITING_INFORMATION", "ART_REVIEW", "WAITING_APPROVAL", "IN_PRODUCTION", "READY_FOR_SHIPMENT", "COMPLETED"] as const;
const transitions: Record<string, readonly string[]> = {
  PENDING: ["PAYMENT_CONFIRMED", "CANCELLED"], PAYMENT_CONFIRMED: ["IN_PRODUCTION", "CANCELLED"],
  IN_PRODUCTION: ["READY_TO_SHIP", "CANCELLED"], READY_TO_SHIP: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["DELIVERED"], DELIVERED: [], CANCELLED: ["REFUNDED"], REFUNDED: [],
};

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const actor = await getAuthenticatedUser(request);
  if (!actor || !hasRole(actor.role, ["ADMIN", "OPERATOR"])) return failure(401, "UNAUTHORIZED", "Administrator authentication required.");
  const { id } = await context.params;
  try {
    const order = await db.order.findUnique({ where: { id }, include: { customer: true, items: true, payments: true, workflows: { orderBy: { updatedAt: "desc" } }, statusHistory: { orderBy: { createdAt: "desc" }, include: { actor: { select: { name: true, email: true } } } } } });
    if (!order) return failure(404, "NOT_FOUND", "Order not found.");
    return success({ order });
  } catch { return failure(503, "SERVICE_UNAVAILABLE", "Order persistence is unavailable."); }
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const actor = await getAuthenticatedUser(request);
  if (!actor || !hasRole(actor.role, ["ADMIN", "OPERATOR"])) return failure(401, "UNAUTHORIZED", "Administrator authentication required.");
  try {
    const { id } = await context.params;
    const body = await readJson(request);
    if (!isRecord(body)) throw new ContractError("BAD_REQUEST", "Request body is invalid.");
    const current = await db.order.findUnique({ where: { id }, include: { workflows: { orderBy: { updatedAt: "desc" }, take: 1 } } });
    if (!current) return failure(404, "NOT_FOUND", "Order not found.");
    if (typeof body.status === "string") {
      if (!orderStatuses.includes(body.status as typeof orderStatuses[number]) || !transitions[current.status].includes(body.status)) throw new ContractError("BAD_REQUEST", "This order status transition is not allowed.");
      const order = await db.$transaction(async (tx) => {
        const updated = await tx.order.update({ where: { id }, data: { status: body.status as typeof orderStatuses[number] } });
        if (body.status === "CANCELLED" || body.status === "REFUNDED") await releaseOrderReservation(tx, id, `order ${body.status.toLowerCase()}`);
        await tx.orderStatusHistory.create({ data: { orderId: id, from: current.status, to: updated.status, reason: typeof body.reason === "string" ? body.reason.slice(0, 500) : null, actorId: actor.id } });
        return updated;
      });
      await recordAdminAudit({ actorId: actor.id, action: "UPDATE_STATUS", entityType: "Order", entityId: id, metadata: { from: current.status, to: order.status } });
      return success({ id, status: order.status });
    }
    if (typeof body.productionStatus !== "string" || !productionStatuses.includes(body.productionStatus as typeof productionStatuses[number])) throw new ContractError("BAD_REQUEST", "A valid order status or production status is required.");
    const workflow = await db.productionWorkflow.upsert({ where: { id: current.workflows[0]?.id ?? "" }, create: { orderId: id, status: body.productionStatus as typeof productionStatuses[number], notes: typeof body.notes === "string" ? body.notes.slice(0, 1000) : null, updatedById: actor.id }, update: { status: body.productionStatus as typeof productionStatuses[number], notes: typeof body.notes === "string" ? body.notes.slice(0, 1000) : null, updatedById: actor.id } });
    await recordAdminAudit({ actorId: actor.id, action: "UPDATE_PRODUCTION", entityType: "Order", entityId: id, metadata: { status: workflow.status } });
    return success({ id, productionStatus: workflow.status });
  } catch (error) {
    if (error instanceof ContractError) return failure(400, error.code, error.message);
    return failure(503, "SERVICE_UNAVAILABLE", "Order persistence is unavailable.");
  }
}
