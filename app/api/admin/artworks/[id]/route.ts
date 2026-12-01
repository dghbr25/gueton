import { getAuthenticatedUser, hasRole } from "@/lib/auth";
import { recordAdminAudit } from "@/lib/admin-audit";
import { db } from "@/lib/db";
import { ContractError, failure, isRecord, readJson, success } from "@/lib/contracts/http";

const statuses = ["UPLOADED", "UNDER_REVIEW", "APPROVED", "REJECTED"] as const;

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const actor = await getAuthenticatedUser(request);
    if (!actor || !hasRole(actor.role, ["ADMIN", "OPERATOR"])) return failure(401, "UNAUTHORIZED", "Administrator authentication required.");
    const { id } = await context.params;
    const body = await readJson(request);
    if (!isRecord(body) || typeof body.status !== "string" || !statuses.includes(body.status as (typeof statuses)[number])) {
      throw new ContractError("BAD_REQUEST", "A valid artwork status is required.");
    }
    const data = body.status === "APPROVED"
      ? { status: "APPROVED" as const, approvedById: actor.id, approvedAt: new Date() }
      : { status: body.status as (typeof statuses)[number], approvedById: null, approvedAt: null };
    const file = await db.customizationFile.update({ where: { id }, data });
    await recordAdminAudit({
      actorId: actor.id,
      action: "UPDATE_ARTWORK_STATUS",
      entityType: "CustomizationFile",
      entityId: file.id,
      metadata: { status: file.status, version: file.version },
    });
    return success({ id: file.id, status: file.status, approvedAt: file.approvedAt?.toISOString() ?? null });
  } catch (error) {
    if (error instanceof ContractError) return failure(400, error.code, error.message, error.details);
    return failure(503, "SERVICE_UNAVAILABLE", "Artwork status could not be updated.");
  }
}
