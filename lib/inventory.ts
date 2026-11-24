import { Prisma } from "@prisma/client";

type Tx = Prisma.TransactionClient;

/** Applies an inventory movement and its counter atomically. Every operation is idempotent. */
export async function applyInventoryMovement(tx: Tx, input: {
  inventoryId: string; type: "SALE" | "RESERVATION" | "RELEASE" | "RETURN";
  quantity: number; idempotencyKey: string; reference?: string; reason?: string;
}) {
  if (!Number.isInteger(input.quantity) || input.quantity <= 0) throw new Error("INVALID_QUANTITY");
  try {
    const existing = await tx.inventoryMovement.findUnique({ where: { idempotencyKey: input.idempotencyKey } });
    if (existing) return existing;
    const inventory = await tx.inventory.findUnique({ where: { id: input.inventoryId } });
    if (!inventory) throw new Error("INVENTORY_NOT_FOUND");
    const data = input.type === "RESERVATION"
      ? { quantity: { increment: 0 }, reserved: { increment: input.quantity } }
      : input.type === "RELEASE"
        ? { quantity: { increment: 0 }, reserved: { decrement: input.quantity } }
        : input.type === "SALE"
          ? { quantity: { decrement: input.quantity }, reserved: { decrement: input.quantity } }
          : { quantity: { increment: input.quantity }, reserved: { increment: 0 } };
    const where = input.type === "RESERVATION"
      ? { id: input.inventoryId, quantity: { gte: inventory.reserved + input.quantity } }
      : input.type === "RELEASE" || input.type === "SALE"
        ? { id: input.inventoryId, reserved: { gte: input.quantity }, ...(input.type === "SALE" ? { quantity: { gte: input.quantity } } : {}) }
        : { id: input.inventoryId };
    const updated = await tx.inventory.updateMany({ where, data });
    if (updated.count !== 1) throw new Error("INSUFFICIENT_STOCK");
    return tx.inventoryMovement.create({ data: { inventoryId: input.inventoryId, type: input.type, quantity: input.quantity, reference: input.reference, reason: input.reason, idempotencyKey: input.idempotencyKey } });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return tx.inventoryMovement.findUniqueOrThrow({ where: { idempotencyKey: input.idempotencyKey } });
    }
    throw error;
  }
}

export async function releaseOrderReservation(tx: Tx, orderId: string, reason = "reservation expired") {
  const items = await tx.orderItem.findMany({ where: { orderId }, include: { variant: { include: { inventory: true } } } });
  for (const item of items) if (item.variant?.inventory) {
    await applyInventoryMovement(tx, { inventoryId: item.variant.inventory.id, type: "RELEASE", quantity: item.quantity, reference: orderId, reason, idempotencyKey: `order:${orderId}:release:${item.id}` });
  }
}
