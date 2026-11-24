import { db } from "@/lib/db";
import { getAuthenticatedUser, hasRole } from "@/lib/auth";
import { ContractError, failure, isRecord, readJson, success } from "@/lib/contracts/http";
export async function GET(request: Request) { const user = await getAuthenticatedUser(request); if (!user || !hasRole(user.role, ["ADMIN", "OPERATOR"])) return failure(401, "UNAUTHORIZED", "Administrator authentication required."); return success({ items: await db.shipment.findMany({ include: { order: true, trackingEvents: { orderBy: { occurredAt: "desc" } } }, orderBy: { updatedAt: "desc" } }) }); }
export async function PATCH(request: Request) {
  try {
    const user = await getAuthenticatedUser(request); if (!user || !hasRole(user.role, ["ADMIN", "OPERATOR"])) return failure(401, "UNAUTHORIZED", "Administrator authentication required.");
    const body = await readJson(request); if (!isRecord(body) || typeof body.shipmentId !== "string" || typeof body.status !== "string") throw new ContractError("BAD_REQUEST", "shipmentId and status are required.");
    const statuses = ["PENDING","LABEL_CREATED","SHIPPED","IN_TRANSIT","DELIVERED","RETURNED"] as const; if (!statuses.includes(body.status as typeof statuses[number])) throw new ContractError("BAD_REQUEST", "Invalid shipment status.");
    const shipment = await db.shipment.update({ where: { id: body.shipmentId }, data: { status: body.status as typeof statuses[number], trackingCode: typeof body.trackingCode === "string" ? body.trackingCode.trim() : undefined, trackingUrl: typeof body.trackingUrl === "string" ? body.trackingUrl.trim() : undefined, trackingEvents: { create: { status: body.status as typeof statuses[number], description: typeof body.description === "string" ? body.description.trim() : null } } }, include: { trackingEvents: true } });
    return success(shipment);
  } catch (error) { if (error instanceof ContractError) return failure(400, error.code, error.message); return failure(503, "SERVICE_UNAVAILABLE", "Shipment persistence is unavailable."); }
}
