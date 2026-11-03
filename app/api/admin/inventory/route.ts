import { getAuthenticatedUser, hasRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { failure, success } from "@/lib/contracts/http";
import { ContractError, isRecord, readJson } from "@/lib/contracts/http";
import { recordAdminAudit } from "@/lib/admin-audit";

export async function GET(request: Request) {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user || !hasRole(user.role, ["ADMIN", "OPERATOR"])) return failure(401, "UNAUTHORIZED", "Administrator authentication required.");
    const variants = await db.productVariant.findMany({ where: { isActive: true, product: { status: "ACTIVE" } }, include: { product: true, inventory: true }, orderBy: { product: { name: "asc" } } });
    return success({ items: variants.map((variant) => ({ variantId: variant.id, productName: variant.product.name, sku: variant.sku, quantity: variant.inventory?.quantity ?? 0, reserved: variant.inventory?.reserved ?? 0, available: Math.max(0, (variant.inventory?.quantity ?? 0) - (variant.inventory?.reserved ?? 0)) })) });
  } catch {
    return failure(503, "SERVICE_UNAVAILABLE", "Inventory persistence is unavailable.");
  }
}

export async function POST(request: Request) {
    try {
      const user = await getAuthenticatedUser(request);
      if (!user || !hasRole(user.role, ["ADMIN", "OPERATOR"])) return failure(401, "UNAUTHORIZED", "Administrator authentication required.");
      const body = await readJson(request);
      if (!isRecord(body) || typeof body.variantId !== "string" || typeof body.quantity !== "number" || typeof body.type !== "string") {
        throw new ContractError("BAD_REQUEST", "variantId, quantity and type are required.");
      }
      const allowed = ["PURCHASE", "ADJUSTMENT", "RETURN"] as const;
      if (!allowed.includes(body.type as (typeof allowed)[number])) throw new ContractError("BAD_REQUEST", "type must be PURCHASE, ADJUSTMENT or RETURN.");
      const quantity = body.quantity as number;
      if (!Number.isInteger(quantity) || quantity <= 0) throw new ContractError("BAD_REQUEST", "quantity must be a positive integer.");
      const idempotencyKey = request.headers.get("Idempotency-Key")?.trim();
      if (!idempotencyKey || idempotencyKey.length > 200) return failure(400, "BAD_REQUEST", "Idempotency-Key header is required.");
      const result = await db.$transaction(async (tx) => {
        const variant = await tx.productVariant.findUnique({ where: { id: body.variantId as string }, include: { inventory: true } });
        if (!variant?.inventory) throw new ContractError("NOT_FOUND", "Inventory record not found.");
        const movement = await tx.inventoryMovement.create({ data: { inventoryId: variant.inventory.id, type: body.type as "PURCHASE" | "ADJUSTMENT" | "RETURN", quantity, reason: typeof body.reason === "string" ? body.reason.trim() : null, idempotencyKey } });
        const updated = await tx.inventory.update({ where: { id: variant.inventory.id }, data: { quantity: { increment: quantity } } });
        return { movementId: movement.id, variantId: variant.id, quantity: updated.quantity, reserved: updated.reserved, available: Math.max(0, updated.quantity - updated.reserved) };
      });
      await recordAdminAudit({ actorId: user.id, action: "INVENTORY_MOVEMENT", entityType: "ProductVariant", entityId: body.variantId as string, metadata: { type: body.type, quantity } });
      return success(result);
    } catch (error) {
      if (error instanceof ContractError) return failure(error.code === "NOT_FOUND" ? 404 : 400, error.code, error.message, error.details);
      if (error && typeof error === "object" && "code" in error && error.code === "P2002") return failure(409, "CONFLICT", "Idempotency-Key was already used.");
      return failure(503, "SERVICE_UNAVAILABLE", "Inventory persistence is unavailable.");
  }
}
