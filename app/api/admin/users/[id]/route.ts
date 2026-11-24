import { getAuthenticatedUser, hashPassword } from "@/lib/auth";
import { recordAdminAudit } from "@/lib/admin-audit";
import { db } from "@/lib/db";
import { ContractError, failure, isRecord, readJson, success } from "@/lib/contracts/http";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const actor = await getAuthenticatedUser(request);
    if (!actor || actor.role !== "ADMIN") return failure(403, "FORBIDDEN", "Only administrators can edit users.");
    const body = await readJson(request);
    if (!isRecord(body)) throw new ContractError("BAD_REQUEST", "User update must be an object.");
    const data: { name?: string; email?: string; role?: "ADMIN" | "OPERATOR"; passwordHash?: string } = {};
    if (body.name !== undefined) { if (typeof body.name !== "string" || !body.name.trim()) throw new ContractError("BAD_REQUEST", "name must be non-empty."); data.name = body.name.trim(); }
    if (body.email !== undefined) { if (typeof body.email !== "string" || !body.email.includes("@")) throw new ContractError("BAD_REQUEST", "email must be valid."); data.email = body.email.trim().toLowerCase(); }
    if (body.role !== undefined) { if (body.role !== "ADMIN" && body.role !== "OPERATOR") throw new ContractError("BAD_REQUEST", "role is invalid."); data.role = body.role; }
    if (body.password !== undefined) { if (typeof body.password !== "string" || body.password.length < 8) throw new ContractError("BAD_REQUEST", "password must contain at least 8 characters."); data.passwordHash = hashPassword(body.password); }
    if (Object.keys(data).length === 0) throw new ContractError("BAD_REQUEST", "At least one field is required.");
    if (actor.id === (await context.params).id && data.role === "OPERATOR") throw new ContractError("BAD_REQUEST", "You cannot remove your own administrator role.");
    const user = await db.user.update({ where: { id: (await context.params).id }, data, select: { id: true, email: true, name: true, role: true } });
    await recordAdminAudit({ actorId: actor.id, action: "UPDATE", entityType: "User", entityId: user.id, metadata: { fields: Object.keys(data).filter((key) => key !== "passwordHash").join(",") } });
    return success(user);
  } catch (error) {
    if (error instanceof ContractError) return failure(400, error.code, error.message);
    return failure(503, "SERVICE_UNAVAILABLE", "User persistence is unavailable.");
  }
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const actor = await getAuthenticatedUser(request);
    const id = (await context.params).id;
    if (!actor || actor.role !== "ADMIN") return failure(403, "FORBIDDEN", "Only administrators can deactivate users.");
    if (actor.id === id) return failure(400, "BAD_REQUEST", "You cannot deactivate your own account.");
    await db.user.update({ where: { id }, data: { passwordHash: null } });
    await db.session.deleteMany({ where: { userId: id } });
    await recordAdminAudit({ actorId: actor.id, action: "DEACTIVATE", entityType: "User", entityId: id });
    return success({ id, isActive: false });
  } catch { return failure(503, "SERVICE_UNAVAILABLE", "User persistence is unavailable."); }
}
