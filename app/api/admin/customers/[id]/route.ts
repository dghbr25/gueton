import { getAuthenticatedUser, hasRole } from "@/lib/auth";
import { recordAdminAudit } from "@/lib/admin-audit";
import { db } from "@/lib/db";
import { ContractError, failure, isRecord, readJson, success } from "@/lib/contracts/http";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const actor = await getAuthenticatedUser(request);
    if (!actor || !hasRole(actor.role, ["ADMIN", "OPERATOR"])) return failure(401, "UNAUTHORIZED", "Administrator authentication required.");
    const { id } = await context.params;
    const body = await readJson(request);
    if (!isRecord(body)) throw new ContractError("BAD_REQUEST", "Customer update must be an object.");
    const data: { name?: string; email?: string; phone?: string | null; isActive?: boolean } = {};
    if (body.name !== undefined) { if (typeof body.name !== "string" || !body.name.trim()) throw new ContractError("BAD_REQUEST", "name must be a non-empty string."); data.name = body.name.trim(); }
    if (body.email !== undefined) { if (typeof body.email !== "string" || !body.email.includes("@")) throw new ContractError("BAD_REQUEST", "email must be valid."); data.email = body.email.trim().toLowerCase(); }
    if (body.phone !== undefined) { if (body.phone !== null && typeof body.phone !== "string") throw new ContractError("BAD_REQUEST", "phone must be a string or null."); data.phone = typeof body.phone === "string" ? body.phone.trim() : null; }
    if (body.isActive !== undefined) { if (typeof body.isActive !== "boolean") throw new ContractError("BAD_REQUEST", "isActive must be boolean."); data.isActive = body.isActive; }
    const customer = await db.customer.update({ where: { id }, data, include: { user: true } });
    if (customer.userId) await db.user.update({ where: { id: customer.userId }, data: { name: customer.name, email: customer.email } });
    await recordAdminAudit({ actorId: actor.id, action: "UPDATE", entityType: "Customer", entityId: id, metadata: { fields: Object.keys(data).join(",") } });
    return success({ id: customer.id, name: customer.name, email: customer.email, phone: customer.phone, isActive: customer.isActive });
  } catch (error) {
    if (error instanceof ContractError) return failure(400, error.code, error.message, error.details);
    return failure(503, "SERVICE_UNAVAILABLE", "Customer persistence is unavailable.");
  }
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const actor = await getAuthenticatedUser(request);
    if (!actor || actor.role !== "ADMIN") return failure(401, "UNAUTHORIZED", "Administrator authentication required.");
    const { id } = await context.params;
    const customer = await db.customer.update({ where: { id }, data: { isActive: false } });
    await recordAdminAudit({ actorId: actor.id, action: "DEACTIVATE", entityType: "Customer", entityId: id });
    return success({ id: customer.id, isActive: customer.isActive });
  } catch {
    return failure(503, "SERVICE_UNAVAILABLE", "Customer persistence is unavailable.");
  }
}
