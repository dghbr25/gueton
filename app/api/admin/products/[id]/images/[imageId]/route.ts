import { unlink } from "node:fs/promises";
import path from "node:path";
import { getAuthenticatedUser, hasRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { failure, success } from "@/lib/contracts/http";
import { recordAdminAudit } from "@/lib/admin-audit";

export async function DELETE(request: Request, context: { params: Promise<{ id: string; imageId: string }> }) {
  try {
    const actor = await getAuthenticatedUser(request);
    if (!actor || !hasRole(actor.role, ["ADMIN", "OPERATOR"])) {
      return failure(401, "UNAUTHORIZED", "Administrator authentication required.");
    }

    const { id, imageId } = await context.params;
    const image = await db.productImage.findFirst({ where: { id: imageId, productId: id } });
    if (!image) return failure(404, "NOT_FOUND", "Product image not found.");

    await db.$transaction(async (transaction) => {
      await transaction.productImage.delete({ where: { id: image.id } });
      const remaining = await transaction.productImage.findMany({
        where: { productId: id },
        orderBy: { sortOrder: "asc" },
        select: { id: true },
      });
      await transaction.productImage.updateMany({
        where: { productId: id },
        data: { isPrimary: false },
      });
      if (remaining[0]) {
        await transaction.productImage.update({
          where: { id: remaining[0].id },
          data: { isPrimary: true, sortOrder: 0 },
        });
      }
      await transaction.productImage.updateMany({
        where: { productId: id, id: { not: remaining[0]?.id } },
        data: { sortOrder: { increment: 0 } },
      });
    });

    if (image.url.startsWith("/uploads/products/")) {
      const fileName = path.basename(image.url);
      await unlink(path.join(process.cwd(), "public", "uploads", "products", fileName)).catch((error: NodeJS.ErrnoException) => {
        if (error.code !== "ENOENT") throw error;
      });
    }
    await recordAdminAudit({ actorId: actor.id, action: "DELETE_IMAGE", entityType: "ProductImage", entityId: image.id });
    return success({ id: image.id });
  } catch {
    return failure(503, "SERVICE_UNAVAILABLE", "Product image removal is unavailable.");
  }
}
