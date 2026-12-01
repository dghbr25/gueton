import { createHash, randomBytes } from "node:crypto";
import { Prisma } from "@prisma/client";
import { getAuthenticatedUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { ContractError, failure, isRecord, readJson } from "@/lib/contracts/http";
import { enqueueNotification } from "@/lib/notifications";

type CheckoutItem = { variantId: string; quantity: number; cartItemId?: string };

function parseCheckout(value: unknown): { items: CheckoutItem[]; addressId: string; cartId?: string } {
  if (!isRecord(value) || !Array.isArray(value.items) || value.items.length === 0 || value.items.length > 50) {
    throw new ContractError("BAD_REQUEST", "items must contain between 1 and 50 entries.");
  }
  const items = value.items.map((item) => {
    if (!isRecord(item) || typeof item.variantId !== "string" || typeof item.quantity !== "number" || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 99) {
      throw new ContractError("BAD_REQUEST", "Each item requires a valid variantId and quantity.");
    }
    return {
      variantId: item.variantId.trim(),
      quantity: item.quantity,
      ...(typeof item.cartItemId === "string" && item.cartItemId.trim() ? { cartItemId: item.cartItemId.trim() } : {}),
    };
  });
  if (new Set(items.map((item) => item.cartItemId ?? item.variantId)).size !== items.length) throw new ContractError("BAD_REQUEST", "Each cart item may appear only once.");
  if (items.some((item) => item.cartItemId === undefined) && new Set(items.map((item) => item.variantId)).size !== items.length) {
    throw new ContractError("BAD_REQUEST", "Each variant may appear only once unless cart item identifiers are provided.");
  }
  if (value.shippingTotalInCents !== undefined) throw new ContractError("BAD_REQUEST", "shippingTotalInCents is calculated by the server.");
  if (typeof value.addressId !== "string" || !value.addressId.trim()) throw new ContractError("BAD_REQUEST", "addressId is required for checkout.");
  return { items, addressId: value.addressId.trim(), ...(typeof value.cartId === "string" && value.cartId.trim() ? { cartId: value.cartId.trim() } : {}) };
}

function getServerShippingTotalInCents(): number {
  const configured = process.env.SHIPPING_FLAT_RATE_IN_CENTS?.trim();
  if (!configured) return 0;
  const value = Number(configured);
  if (!Number.isInteger(value) || value < 0) throw new ContractError("SERVICE_UNAVAILABLE", "Server shipping configuration is invalid.");
  return value;
}

export async function POST(request: Request) {
  const idempotencyKey = request.headers.get("Idempotency-Key")?.trim();
  if (!idempotencyKey || idempotencyKey.length > 200) return failure(400, "BAD_REQUEST", "Idempotency-Key header is required.");
  let reservationCreated = false;
  try {
    const user = await getAuthenticatedUser(request);
    if (!user?.customer) return failure(401, "UNAUTHORIZED", "A customer session is required.");
    const body = parseCheckout(await readJson(request));
    const shippingTotalInCents = getServerShippingTotalInCents();
    const requestHash = createHash("sha256").update(JSON.stringify(body)).digest("hex");
    const existing = await db.idempotencyRecord.findUnique({ where: { scope_key: { scope: "checkout:create-order", key: idempotencyKey } } });
    if (existing) {
      if (existing.requestHash !== requestHash) return failure(409, "CONFLICT", "Idempotency-Key was already used with a different request.");
      if (existing.statusCode === 0) return failure(409, "CONFLICT", "An order with this Idempotency-Key is already being created.");
      return Response.json({ data: existing.responseJson, requestId: crypto.randomUUID() }, { status: existing.statusCode });
    }
    try {
      await db.idempotencyRecord.create({
        data: {
          scope: "checkout:create-order",
          key: idempotencyKey,
          requestHash,
          statusCode: 0,
          responseJson: {},
          expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
        },
      });
      reservationCreated = true;
    } catch (error) {
      if (!(error instanceof Prisma.PrismaClientKnownRequestError) || error.code !== "P2002") throw error;
      const concurrent = await db.idempotencyRecord.findUnique({ where: { scope_key: { scope: "checkout:create-order", key: idempotencyKey } } });
      if (!concurrent || concurrent.requestHash !== requestHash) return failure(409, "CONFLICT", "Idempotency-Key was already used with a different request.");
      if (concurrent.statusCode === 0) return failure(409, "CONFLICT", "An order with this Idempotency-Key is already being created.");
      return Response.json({ data: concurrent.responseJson, requestId: crypto.randomUUID() }, { status: concurrent.statusCode });
    }
    const result = await db.$transaction(async (tx) => {
      const address = await tx.address.findFirst({ where: { id: body.addressId, customerId: user.customer!.id } });
      if (!address) throw new ContractError("NOT_FOUND", "Address does not belong to the authenticated customer.");
      const cart = body.cartId
        ? await tx.cart.findFirst({
            where: { id: body.cartId, customerId: user.customer!.id, status: "ACTIVE" },
            include: { items: { include: { variant: { include: { product: true, inventory: true } } } } },
          })
        : null;
      if (body.cartId && !cart) throw new ContractError("CONFLICT", "Cart does not belong to the authenticated customer or is no longer active.");
      if (cart && cart.items.length !== body.items.length) throw new ContractError("CONFLICT", "Checkout items do not match the active cart.");

      const variants = cart
        ? cart.items
            .filter((item) => item.variant.isActive && item.variant.product.status === "ACTIVE")
            .map((item) => item.variant)
        : await tx.productVariant.findMany({
            where: { id: { in: body.items.map((item) => item.variantId) }, isActive: true, product: { status: "ACTIVE" } },
            include: { product: true, inventory: true },
          });
      if (variants.length !== body.items.length) throw new ContractError("NOT_FOUND", "One or more product variants were not found.");
      const cartItemsById = new Map(cart?.items.map((item) => [item.id, item]) ?? []);
      const cartItemsByVariantId = new Map(cart?.items.map((item) => [item.variantId, item]) ?? []);
      const byId = new Map(variants.map((variant) => [variant.id, variant]));
      let subtotalInCents = 0;
      const orderItems: Prisma.OrderItemUncheckedCreateWithoutOrderInput[] = [];
      for (const item of body.items) {
        const cartItem = item.cartItemId ? cartItemsById.get(item.cartItemId) : cartItemsByVariantId.get(item.variantId);
        if (cart && (!cartItem || cartItem.variantId !== item.variantId || cartItem.quantity !== item.quantity)) {
          throw new ContractError("CONFLICT", "Checkout item no longer matches the active cart.");
        }
        const variant = byId.get(item.variantId);
        if (!variant?.inventory) throw new ContractError("CONFLICT", `Variant ${item.variantId} has no inventory record.`);
        const available = variant.inventory.quantity - variant.inventory.reserved;
        if (available < item.quantity) throw new ContractError("CONFLICT", `Insufficient stock for ${variant.product.name}.`);
        const unitPriceInCents = Math.round(Number(variant.price) * 100) + Math.round(Number(cartItem?.priceAdjustment ?? 0) * 100);
        const totalInCents = unitPriceInCents * item.quantity;
        subtotalInCents += totalInCents;
        const customization = cartItem?.customization;
        orderItems.push({
          productId: variant.productId,
          variantId: variant.id,
          productName: variant.product.name,
          sku: variant.sku,
          quantity: item.quantity,
          unitPrice: unitPriceInCents / 100,
          total: totalInCents / 100,
          ...(customization === null || customization === undefined ? {} : { customization }),
        });
      }
      const totalInCents = subtotalInCents + shippingTotalInCents;
      const order = await tx.order.create({ data: { publicNumber: `GUE-${Date.now()}-${randomBytes(3).toString("hex").toUpperCase()}`, customerId: user.customer!.id, addressId: body.addressId, cartId: body.cartId, reservationExpiresAt: new Date(Date.now() + 30 * 60 * 1000), subtotal: subtotalInCents / 100, shippingTotal: shippingTotalInCents / 100, total: totalInCents / 100, items: { create: orderItems }, payments: { create: { method: "OTHER", amount: totalInCents / 100 } }, workflows: { create: { status: "RECEIVED" } }, statusHistory: { create: { to: "PENDING", reason: "Pedido criado" } } } });
      for (const item of body.items) {
        const variant = byId.get(item.variantId)!;
        const updated = await tx.inventory.updateMany({ where: { id: variant.inventory!.id, reserved: { lte: variant.inventory!.quantity - item.quantity } }, data: { reserved: { increment: item.quantity } } });
        if (updated.count !== 1) throw new ContractError("CONFLICT", `Stock changed while creating the order for ${variant.product.name}.`);
        await tx.inventoryMovement.create({ data: { inventoryId: variant.inventory!.id, type: "RESERVATION", quantity: item.quantity, reference: order.id, idempotencyKey: `${idempotencyKey}:reservation:${item.cartItemId ?? variant.id}:${variant.id}` } });
      }
      if (body.cartId) await tx.cart.update({ where: { id: body.cartId }, data: { status: "CONVERTED" } });
      return { orderId: order.id, publicNumber: order.publicNumber, status: order.status, subtotalInCents, shippingTotalInCents, totalInCents };
    });
    await db.idempotencyRecord.update({
      where: { scope_key: { scope: "checkout:create-order", key: idempotencyKey } },
      data: { statusCode: 201, responseJson: result },
    });
    reservationCreated = false;
    await enqueueNotification({ type: "ORDER_CREATED", orderId: result.orderId, customerId: user.customer!.id, payload: { publicNumber: result.publicNumber, totalInCents: result.totalInCents } }).catch(() => undefined);
    return Response.json({ data: result, requestId: crypto.randomUUID() }, { status: 201 });
  } catch (error) {
    if (reservationCreated) {
      try {
        await db.idempotencyRecord.deleteMany({ where: { scope: "checkout:create-order", key: idempotencyKey } });
      } catch {
        console.error("Failed to release checkout idempotency reservation.");
      }
    }
    if (error instanceof ContractError) return failure(error.code === "NOT_FOUND" ? 404 : error.code === "CONFLICT" ? 409 : error.code === "SERVICE_UNAVAILABLE" ? 503 : 400, error.code, error.message, error.details);
    return failure(503, "SERVICE_UNAVAILABLE", "Checkout persistence is unavailable.");
  }
}
