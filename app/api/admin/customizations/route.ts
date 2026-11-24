import { getAuthenticatedUser, hasRole } from "@/lib/auth";
import { recordAdminAudit } from "@/lib/admin-audit";
import { db } from "@/lib/db";
import { ContractError, failure, isRecord, readJson, success } from "@/lib/contracts/http";

const statuses = ["UNDER_REVIEW", "APPROVED", "REJECTED"] as const;
export async function GET(request: Request) {
  const actor = await getAuthenticatedUser(request);
  if (!actor || !hasRole(actor.role, ["ADMIN", "OPERATOR"])) return failure(401, "UNAUTHORIZED", "Administrator authentication required.");
  const files = await db.customizationFile.findMany({ orderBy: { createdAt: "desc" }, take: 100, include: { order: { select: { publicNumber: true, customer: { select: { name: true, email: true } } } }, approvedBy: { select: { name: true, email: true } }, rejectedBy: { select: { name: true, email: true } } } });
  return success({ files });
}

export async function PATCH(request: Request) {
  const actor = await getAuthenticatedUser(request);
  if (!actor || !hasRole(actor.role, ["ADMIN", "OPERATOR"])) return failure(401, "UNAUTHORIZED", "Administrator authentication required.");
  try {
    const body = await readJson(request);
    if (!isRecord(body) || typeof body.id !== "string" || typeof body.status !== "string" || !statuses.includes(body.status as typeof statuses[number])) throw new ContractError("BAD_REQUEST", "A valid file and review status are required.");
    const status = body.status as typeof statuses[number];
    const file = await db.customizationFile.update({ where: { id: body.id }, data: { status, approvedById: status === "APPROVED" ? actor.id : null, approvedAt: status === "APPROVED" ? new Date() : null, rejectedById: status === "REJECTED" ? actor.id : null, rejectedAt: status === "REJECTED" ? new Date() : null, reviewNote: typeof body.note === "string" ? body.note.slice(0, 1000) : null } });
    await recordAdminAudit({ actorId: actor.id, action: `CUSTOMIZATION_${status}`, entityType: "CustomizationFile", entityId: file.id });
    return success({ file });
  } catch (error) {
    if (error instanceof ContractError) return failure(400, error.code, error.message);
    return failure(503, "SERVICE_UNAVAILABLE", "File review is unavailable.");
  }
}
