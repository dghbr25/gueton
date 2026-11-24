import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { getAuthenticatedUser, hasRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { failure, success } from "@/lib/contracts/http";
import { recordAdminAudit } from "@/lib/admin-audit";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const allowedTypes = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
  ["image/gif", "gif"],
]);

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const actor = await getAuthenticatedUser(request);
    if (!actor || !hasRole(actor.role, ["ADMIN", "OPERATOR"])) {
      return failure(401, "UNAUTHORIZED", "Administrator authentication required.");
    }

    const { id } = await context.params;
    const product = await db.product.findUnique({ where: { id }, select: { id: true, name: true } });
    if (!product) return failure(404, "NOT_FOUND", "Product not found.");

    const formData = await request.formData();
    const files = formData.getAll("files").filter((value): value is File => value instanceof File);
    const singleFile = formData.get("file");
    if (singleFile instanceof File) files.push(singleFile);
    if (!files.length) return failure(400, "BAD_REQUEST", "At least one image file is required.");
    if (files.length > 10) return failure(400, "BAD_REQUEST", "A maximum of 10 images can be uploaded at once.");

    const directory = path.join(process.cwd(), "public", "uploads", "products");
    await mkdir(directory, { recursive: true });
    const currentCount = await db.productImage.count({ where: { productId: id } });
    const images: Array<{ url: string; fileName: string }> = [];
    for (const file of files) {
      const extension = allowedTypes.get(file.type);
      if (!extension) return failure(400, "BAD_REQUEST", "Only JPEG, PNG, WebP or GIF images are allowed.");
      if (file.size === 0 || file.size > MAX_FILE_SIZE) return failure(400, "BAD_REQUEST", "Each image must be between 1 byte and 5 MB.");
      const fileName = `${randomUUID()}.${extension}`;
      await writeFile(path.join(directory, fileName), Buffer.from(await file.arrayBuffer()), { flag: "wx" });
      images.push({ url: `/uploads/products/${fileName}`, fileName: file.name });
    }

    const created = await db.productImage.createMany({
      data: images.map((image, index) => ({
        productId: id,
        url: image.url,
        altText: product.name,
        sortOrder: currentCount + index,
        isPrimary: currentCount === 0 && index === 0,
      })),
    });
    await recordAdminAudit({ actorId: actor.id, action: "UPLOAD_IMAGES", entityType: "Product", entityId: id, metadata: { count: created.count } });
    return success({ productId: id, images, count: created.count });
  } catch {
    return failure(503, "SERVICE_UNAVAILABLE", "Product image upload is unavailable.");
  }
}
