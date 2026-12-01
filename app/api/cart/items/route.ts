import { getAuthenticatedUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { ContractError, failure, isRecord, readJson, success } from "@/lib/contracts/http";
import { getProduct } from "@/lib/products";
import { parseCustomizationFields, resolveCustomization } from "@/lib/product-customization";

type CartInput = { variantId?: string; cartItemId?: string; quantity: number; customization?: unknown };

function parseItem(value: unknown): CartInput {
  if (!isRecord(value) || typeof value.quantity !== "number") {
    throw new ContractError("BAD_REQUEST", "quantity is required.");
  }
  if (!Number.isInteger(value.quantity) || value.quantity < 1 || value.quantity > 99) {
    throw new ContractError("BAD_REQUEST", "quantity must be an integer between 1 and 99.");
  }
  const variantId = typeof value.variantId === "string" ? value.variantId.trim() : "";
  const cartItemId = typeof value.cartItemId === "string" ? value.cartItemId.trim() : "";
  if (!variantId && !cartItemId) throw new ContractError("BAD_REQUEST", "variantId or cartItemId is required.");
  return {
    ...(variantId ? { variantId } : {}),
    ...(cartItemId ? { cartItemId } : {}),
    quantity: value.quantity,
    ...(value.customization === undefined ? {} : { customization: value.customization }),
  };
}

function serializeCart(cart: {
  id: string;
  items: Array<{
    id: string;
    variantId: string;
    quantity: number;
    customization: unknown;
    priceAdjustment: unknown;
    variant: { name: string; price: unknown; product: { name: string } };
  }>;
}) {
  return {
    cartId: cart.id,
    items: cart.items.map((entry) => ({
      cartItemId: entry.id,
      variantId: entry.variantId,
      quantity: entry.quantity,
      name: entry.variant.product.name,
      variantName: entry.variant.name,
      unitPrice: Number(entry.variant.price) + Number(entry.priceAdjustment),
      customization: entry.customization,
    })),
  };
}

const cartInclude = { items: { include: { variant: { include: { product: true, inventory: true } } } } } as const;

export async function PUT(request: Request) {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user?.customer) return failure(401, "UNAUTHORIZED", "A customer session is required.");
    const item = parseItem(await readJson(request));
    const activeCart = await db.cart.findUnique({
      where: { customerId_status: { customerId: user.customer.id, status: "ACTIVE" } },
      include: cartInclude,
    });

    if (item.cartItemId) {
      const current = activeCart?.items.find((entry) => entry.id === item.cartItemId);
      if (!current) return failure(404, "NOT_FOUND", "Cart item not found.");
      const available = (current.variant.inventory?.quantity ?? 0) - (current.variant.inventory?.reserved ?? 0);
      if (available < item.quantity) return failure(409, "CONFLICT", "Insufficient stock for this product.");
      const cart = await db.cart.update({
        where: { id: activeCart!.id },
        data: { items: { update: { where: { id: current.id }, data: { quantity: item.quantity } } } },
        include: cartInclude,
      });
      return success(serializeCart(cart));
    }

    const variant = await db.productVariant.findFirst({
      where: { id: item.variantId, isActive: true, product: { status: "ACTIVE" } },
      include: { inventory: true, product: true },
    });
    if (!variant) return failure(404, "NOT_FOUND", "Product variant not found.");
    if (!variant.inventory) return failure(409, "CONFLICT", "Product variant is not available for sale.");
    if (variant.inventory.quantity - variant.inventory.reserved < item.quantity) {
      return failure(409, "CONFLICT", "Insufficient stock for this product.");
    }

    let resolved;
    try {
      const fields = parseCustomizationFields(variant.product.customizationOptions ?? getProduct(variant.product.slug)?.customizationOptions ?? []);
      resolved = resolveCustomization(fields, item.customization ?? {});
    } catch (error) {
      return failure(400, "BAD_REQUEST", error instanceof Error ? error.message : "Product customization is invalid.");
    }
    const customization = { ...resolved };
    const existing = activeCart?.items.find((entry) => {
      if (entry.variantId !== variant.id) return false;
      const storedValues = isRecord(entry.customization) && isRecord(entry.customization.values) ? entry.customization.values : {};
      return JSON.stringify(storedValues) === JSON.stringify(resolved.values);
    });
    const itemData = {
      quantity: item.quantity,
      customization,
      priceAdjustment: resolved.priceAdjustmentInCents / 100,
    };
    const cart = activeCart
      ? await db.cart.update({
          where: { id: activeCart.id },
          data: existing
            ? { items: { update: { where: { id: existing.id }, data: itemData } } }
            : { items: { create: { variantId: variant.id, ...itemData } } },
          include: cartInclude,
        })
      : await db.cart.create({
          data: { customerId: user.customer.id, items: { create: { variantId: variant.id, ...itemData } } },
          include: cartInclude,
        });
    return success(serializeCart(cart));
  } catch (error) {
    if (error instanceof ContractError) return failure(400, error.code, error.message, error.details);
    return failure(503, "SERVICE_UNAVAILABLE", "Cart persistence is unavailable.");
  }
}

export async function GET(request: Request) {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user?.customer) return failure(401, "UNAUTHORIZED", "A customer session is required.");
    const cart = await db.cart.findUnique({
      where: { customerId_status: { customerId: user.customer.id, status: "ACTIVE" } },
      include: cartInclude,
    });
    return success(cart ? serializeCart(cart) : { cartId: null, items: [] });
  } catch {
    return failure(503, "SERVICE_UNAVAILABLE", "Cart persistence is unavailable.");
  }
}

export async function DELETE(request: Request) {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user?.customer) return failure(401, "UNAUTHORIZED", "A customer session is required.");
    const body = await readJson(request);
    if (!isRecord(body)) throw new ContractError("BAD_REQUEST", "Cart item identifier is required.");
    const cartItemId = typeof body.cartItemId === "string" ? body.cartItemId.trim() : "";
    const variantId = typeof body.variantId === "string" ? body.variantId.trim() : "";
    if (!cartItemId && !variantId) throw new ContractError("BAD_REQUEST", "cartItemId or variantId is required.");
    const cart = await db.cart.findUnique({ where: { customerId_status: { customerId: user.customer.id, status: "ACTIVE" } } });
    if (!cart) return success({ cartId: null, removed: false });
    const item = await db.cartItem.findFirst({
      where: { cartId: cart.id, ...(cartItemId ? { id: cartItemId } : { variantId }) },
    });
    if (!item) return success({ cartId: cart.id, removed: false });
    await db.cartItem.delete({ where: { id: item.id } });
    return success({ cartId: cart.id, removed: true });
  } catch (error) {
    if (error instanceof ContractError) return failure(400, error.code, error.message, error.details);
    return failure(503, "SERVICE_UNAVAILABLE", "Cart persistence is unavailable.");
  }
}
