import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { getAuthenticatedUser, hasRole } from "@/lib/auth";
import { failure, success } from "@/lib/contracts/http";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const allowedTypes = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
  ["image/gif", "gif"],
]);

export async function POST(request: Request) {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user || !hasRole(user.role, ["ADMIN", "OPERATOR"])) {
      return failure(401, "UNAUTHORIZED", "Administrator authentication required.");
    }

    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) return failure(400, "BAD_REQUEST", "An image file is required.");
    const extension = allowedTypes.get(file.type);
    if (!extension) return failure(400, "BAD_REQUEST", "Only JPEG, PNG, WebP or GIF images are allowed.");
    if (file.size === 0 || file.size > MAX_FILE_SIZE) {
      return failure(400, "BAD_REQUEST", "Image size must be between 1 byte and 5 MB.");
    }

    const directory = path.join(process.cwd(), "public", "uploads", "products");
    await mkdir(directory, { recursive: true });
    const fileName = `${randomUUID()}.${extension}`;
    await writeFile(path.join(directory, fileName), Buffer.from(await file.arrayBuffer()), { flag: "wx" });

    return success({ url: `/uploads/products/${fileName}`, fileName: file.name, size: file.size });
  } catch {
    return failure(503, "SERVICE_UNAVAILABLE", "Product image upload is unavailable.");
  }
}
