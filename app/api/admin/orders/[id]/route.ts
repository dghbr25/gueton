import { getAuthenticatedUser, hasRole } from "@/lib/auth";
import { recordAdminAudit } from "@/lib/admin-audit";
import { db } from "@/lib/db";
import { ContractError, failure, isRecord, readJson, success } from "@/lib/contracts/http";

const statuses = ["PENDING", "PAYMENT_CONFIRMED", "IN_PRODUCTION", "READY_TO_SHIP", "SHIPPED", "DELIVERED", "CANCELLED", "REFUNDED"] as const;

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const actor = await getAuthenticatedUser(request);
    if (!actor || !hasRole(actor.role, ["ADMIN", "OPERATOR"])) return failure(401, "UNAUTHORIZED", "Administrator authentication required.");
    const { id } = await context.params;
    const body = await readJson(request);
    if (!isRecord(body) || typeof body.status !== "string" || !statuses.includes(body.status as (typeof statuses)[number])) throw new ContractError("BAD_REQUEST", "A valid order status is required.");
    const order = await db.order.update({ where: { id }, data: { status: body.status as (typeof statuses)[number] } });
    await recordAdminAudit({ actorId: actor.id, action: "UPDATE_STATUS", entityType: "Order", entityId: id, metadata: { status: order.status } });
    return success({ id: order.id, publicNumber: order.publicNumber, status: order.status });
  } catch (error) {
    if (error instanceof ContractError) return failure(400, error.code, error.message, error.details);
    return failure(503, "SERVICE_UNAVAILABLE", "Order persistence is unavailable.");
  }
}
