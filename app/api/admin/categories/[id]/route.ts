import { getAuthenticatedUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { ContractError, failure, isRecord, readJson, success } from "@/lib/contracts/http";
import { recordAdminAudit } from "@/lib/admin-audit";

function slugify(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const actor = await getAuthenticatedUser(request);
    if (!actor || actor.role !== "ADMIN") return failure(401, "UNAUTHORIZED", "Administrator authentication required.");
    const { id } = await context.params;
    const body = await readJson(request);
    if (!isRecord(body) || typeof body.name !== "string" || !body.name.trim()) throw new ContractError("BAD_REQUEST", "name is required.");
    const name = body.name.trim();
    const category = await db.$transaction(async (tx) => {
      const current = await tx.category.findUnique({ where: { id } });
      if (!current) throw new ContractError("NOT_FOUND", "Category not found.");
      const updated = await tx.category.update({ where: { id }, data: { name, slug: slugify(name) } });
      await tx.product.updateMany({ where: { categoryId: id }, data: { category: name } });
      return updated;
    });
    await recordAdminAudit({ actorId: actor.id, action: "UPDATE", entityType: "Category", entityId: id });
    return success(category);
  } catch (error) {
    if (error instanceof ContractError) return failure(error.code === "NOT_FOUND" ? 404 : 400, error.code, error.message, error.details);
    return failure(503, "SERVICE_UNAVAILABLE", "Category persistence is unavailable.");
  }
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const actor = await getAuthenticatedUser(request);
    if (!actor || actor.role !== "ADMIN") return failure(401, "UNAUTHORIZED", "Administrator authentication required.");
    const { id } = await context.params;
    const category = await db.category.update({ where: { id }, data: { isActive: false } });
    await recordAdminAudit({ actorId: actor.id, action: "DEACTIVATE", entityType: "Category", entityId: id });
    return success({ id: category.id, isActive: category.isActive });
  } catch {
    return failure(503, "SERVICE_UNAVAILABLE", "Category persistence is unavailable.");
  }
}
