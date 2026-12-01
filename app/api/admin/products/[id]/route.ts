import { getAuthenticatedUser, hasRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { failure, success } from "@/lib/contracts/http";
import { ContractError, isRecord, readJson } from "@/lib/contracts/http";
import { recordAdminAudit } from "@/lib/admin-audit";
import { parseCustomizationFields } from "@/lib/product-customization";

async function requireOperator(request: Request) {
  const user = await getAuthenticatedUser(request);
  return user && hasRole(user.role, ["ADMIN", "OPERATOR"]);
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    if (!(await requireOperator(request))) return failure(401, "UNAUTHORIZED", "Administrator authentication required.");
    const { id } = await context.params;
    const product = await db.product.update({ where: { id }, data: { status: "DISCONTINUED" } });
    const actor = await getAuthenticatedUser(request);
    if (actor) await recordAdminAudit({ actorId: actor.id, action: "DISCONTINUE", entityType: "Product", entityId: id });
    return success({ id: product.id, status: product.status });
  } catch (error) {
    if (error instanceof ContractError) return failure(400, error.code, error.message, error.details);
    return failure(503, "SERVICE_UNAVAILABLE", "Product persistence is unavailable.");
  }
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const actor = await getAuthenticatedUser(request);
    if (!actor || !hasRole(actor.role, ["ADMIN", "OPERATOR"])) return failure(401, "UNAUTHORIZED", "Administrator authentication required.");
    const { id } = await context.params;
    const body = await readJson(request);
    if (!isRecord(body)) throw new ContractError("BAD_REQUEST", "Product update must be an object.");
    const data: { name?: string; description?: string; category?: string; status?: "ACTIVE" | "INACTIVE" | "DISCONTINUED"; productionDays?: number; isCustomizable?: boolean; customizationOptions?: object[] } = {};
    for (const field of ["name", "description", "category"] as const) {
      if (body[field] !== undefined) {
        if (typeof body[field] !== "string" || !body[field].trim()) throw new ContractError("BAD_REQUEST", `${field} must be a non-empty string.`);
        data[field] = body[field].trim();
      }
    }
    if (body.status !== undefined && (body.status !== "ACTIVE" && body.status !== "INACTIVE" && body.status !== "DISCONTINUED")) throw new ContractError("BAD_REQUEST", "status must be ACTIVE, INACTIVE, or DISCONTINUED.");
    if (body.status !== undefined) data.status = body.status;
    if (body.customizationOptions !== undefined) {
      try {
        const customizationOptions = parseCustomizationFields(body.customizationOptions);
        data.customizationOptions = customizationOptions;
        data.isCustomizable = customizationOptions.length > 0;
      } catch (error) {
        throw new ContractError("BAD_REQUEST", error instanceof Error ? error.message : "customizationOptions is invalid.");
      }
    }
    if (body.productionDays !== undefined) {
      if (typeof body.productionDays !== "number" || !Number.isInteger(body.productionDays) || body.productionDays < 0) throw new ContractError("BAD_REQUEST", "productionDays must be a non-negative integer.");
      data.productionDays = body.productionDays;
    }

    const variantUpdates: { price?: number; quantity?: number } = {};
    if (body.priceInCents !== undefined) {
      if (typeof body.priceInCents !== "number" || !Number.isFinite(body.priceInCents) || body.priceInCents < 0) throw new ContractError("BAD_REQUEST", "priceInCents must be a non-negative number.");
      variantUpdates.price = Number((body.priceInCents / 100).toFixed(2));
    }
    if (body.quantity !== undefined) {
      if (typeof body.quantity !== "number" || !Number.isInteger(body.quantity) || body.quantity < 0) throw new ContractError("BAD_REQUEST", "quantity must be a non-negative integer.");
      variantUpdates.quantity = body.quantity;
    }

    const product = await db.product.update({ where: { id }, data });

    if (Object.keys(variantUpdates).length > 0 || body.quantity !== undefined) {
      const variant = await db.productVariant.findFirst({ where: { productId: id }, orderBy: { createdAt: "asc" } });
      if (!variant) throw new ContractError("BAD_REQUEST", "Product has no variants to update.");

      if (variantUpdates.price !== undefined) {
        await db.productVariant.update({ where: { id: variant.id }, data: { price: variantUpdates.price } });
      }

      if (body.quantity !== undefined) {
        const inventory = await db.inventory.upsert({
          where: { variantId: variant.id },
          create: { variantId: variant.id, quantity: variantUpdates.quantity ?? 0 },
          update: { quantity: variantUpdates.quantity ?? 0 },
        });
        await recordAdminAudit({ actorId: actor.id, action: "UPDATE_INVENTORY", entityType: "ProductVariant", entityId: variant.id, metadata: { quantity: inventory.quantity } });
      }
    }

    await recordAdminAudit({ actorId: actor.id, action: "UPDATE", entityType: "Product", entityId: id, metadata: { fields: Object.keys(data).concat(body.quantity !== undefined ? ["quantity"] : []).concat(body.priceInCents !== undefined ? ["priceInCents"] : []).join(",") } });
    return success({ id: product.id, slug: product.slug, name: product.name, status: product.status });
  } catch (error) {
    if (error instanceof ContractError) return failure(400, error.code, error.message, error.details);
    return failure(503, "SERVICE_UNAVAILABLE", "Product persistence is unavailable.");
  }
}
