import { getAuthenticatedUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { ContractError, failure, isRecord, readJson, success } from "@/lib/contracts/http";

function parseItem(value: unknown): { variantId: string; quantity: number } {
  if (!isRecord(value) || typeof value.variantId !== "string" || typeof value.quantity !== "number") {
    throw new ContractError("BAD_REQUEST", "variantId and quantity are required.");
  }
  if (!value.variantId.trim() || !Number.isInteger(value.quantity) || value.quantity < 1 || value.quantity > 99) {
    throw new ContractError("BAD_REQUEST", "quantity must be an integer between 1 and 99.");
  }
  return { variantId: value.variantId.trim(), quantity: value.quantity };
}

export async function PUT(request: Request) {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user?.customer) return failure(401, "UNAUTHORIZED", "A customer session is required.");
    const item = parseItem(await readJson(request));
    const variant = await db.productVariant.findFirst({ where: { id: item.variantId, isActive: true } });
    if (!variant) return failure(404, "NOT_FOUND", "Product variant not found.");
    const activeCart = await db.cart.findUnique({ where: { customerId_status: { customerId: user.customer.id, status: "ACTIVE" } } });
    const cart = activeCart
      ? await db.cart.update({
          where: { id: activeCart.id },
          data: { items: { upsert: { where: { cartId_variantId: { cartId: activeCart.id, variantId: item.variantId } }, create: item, update: { quantity: item.quantity } } } },
          include: { items: { include: { variant: { include: { product: true } } } } },
        })
      : await db.cart.create({
          data: { customerId: user.customer.id, items: { create: item } },
          include: { items: { include: { variant: { include: { product: true } } } } },
        });
    return success({ cartId: cart.id, items: cart.items.map((entry) => ({ variantId: entry.variantId, quantity: entry.quantity, name: entry.variant.product.name, variantName: entry.variant.name, unitPrice: Number(entry.variant.price) })) });
  } catch (error) {
    if (error instanceof ContractError) return failure(400, error.code, error.message, error.details);
    return failure(503, "SERVICE_UNAVAILABLE", "Cart persistence is unavailable.");
  }
}

export async function GET(request: Request) {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user?.customer) return failure(401, "UNAUTHORIZED", "A customer session is required.");
    const cart = await db.cart.findFirst({ where: { customerId: user.customer.id, status: "ACTIVE" }, include: { items: { include: { variant: { include: { product: true } } } } } });
    return success({ cartId: cart?.id ?? null, items: cart?.items.map((entry) => ({ variantId: entry.variantId, quantity: entry.quantity, name: entry.variant.product.name, variantName: entry.variant.name, unitPrice: Number(entry.variant.price) })) ?? [] });
  } catch {
    return failure(503, "SERVICE_UNAVAILABLE", "Cart persistence is unavailable.");
  }
}
