import { getAuthenticatedUser, hasRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { ContractError, failure, readJson, success } from "@/lib/contracts/http";
import { parseProductInput } from "@/lib/contracts/products";
import { recordAdminAudit } from "@/lib/admin-audit";

async function requireOperator(request: Request) {
  const user = await getAuthenticatedUser(request);
  return user && hasRole(user.role, ["ADMIN", "OPERATOR"]);
}

export async function GET(request: Request) {
  try {
    if (!(await requireOperator(request))) return failure(401, "UNAUTHORIZED", "Administrator authentication required.");
    const products = await db.product.findMany({ orderBy: { createdAt: "desc" }, include: { variants: { include: { inventory: true } }, images: { orderBy: { sortOrder: "asc" } } } });
    return success(products.map((product) => ({ id: product.id, slug: product.slug, name: product.name, description: product.description, category: product.category, section: product.section, status: product.status, isCustomizable: product.isCustomizable, customizationOptions: product.customizationOptions, productionDays: product.productionDays, images: product.images, variants: product.variants.map((variant) => ({ id: variant.id, sku: variant.sku, name: variant.name, priceInCents: Math.round(Number(variant.price) * 100), quantity: variant.inventory?.quantity ?? 0, reserved: variant.inventory?.reserved ?? 0 })) })));
  } catch {
    return failure(503, "SERVICE_UNAVAILABLE", "Product persistence is unavailable.");
  }
}

export async function POST(request: Request) {
  try {
    if (!(await requireOperator(request))) return failure(401, "UNAUTHORIZED", "Administrator authentication required.");
    const input = parseProductInput(await readJson(request));
    const category = await db.category.findUnique({ where: { id: input.categoryId } });
    if (!category?.isActive) throw new ContractError("BAD_REQUEST", "A valid active category is required.");
     const created = await db.product.create({ data: { slug: input.slug, name: input.name, description: input.description, category: category.name, categoryId: category.id, section: input.section, status: "ACTIVE", isCustomizable: Boolean(input.customizationOptions?.length), customizationOptions: input.customizationOptions, productionDays: input.productionDays, images: { create: input.imageUrls.map((url, index) => ({ url, altText: input.name, sortOrder: index, isPrimary: index === 0 })) }, variants: { create: { sku: input.sku, name: "Padrão", price: input.priceInCents / 100, inventory: { create: { quantity: input.quantity } } } } }, include: { variants: { include: { inventory: true } }, images: true } });
    const actor = await getAuthenticatedUser(request);
    if (actor) await recordAdminAudit({ actorId: actor.id, action: "CREATE", entityType: "Product", entityId: created.id, metadata: { slug: created.slug } });
    return Response.json({ data: { id: created.id, slug: created.slug, name: created.name, variantId: created.variants[0].id }, requestId: crypto.randomUUID() }, { status: 201 });
  } catch (error) {
    if (error instanceof ContractError) return failure(400, error.code, error.message, error.details);
    if (typeof error === "object" && error !== null && (error as { code?: string }).code === "P2002") {
      const target = String((error as { meta?: { target?: unknown } }).meta?.target ?? "");
      return failure(409, "CONFLICT", target.includes("sku") ? "Já existe um produto com este SKU." : "Já existe um produto com este slug. Use outro slug.");
    }
    return failure(503, "SERVICE_UNAVAILABLE", "Product persistence is unavailable.");
  }
}
