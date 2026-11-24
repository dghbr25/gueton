import { readFile } from "node:fs/promises";
import path from "node:path";
import { failure } from "@/lib/contracts/http";

const contentTypes: Record<string, string> = {
  ".gif": "image/gif",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
};

export async function GET(_request: Request, context: { params: Promise<{ fileName: string }> }) {
  const { fileName } = await context.params;
  const safeFileName = path.basename(fileName);
  if (safeFileName !== fileName || !contentTypes[path.extname(safeFileName).toLowerCase()]) {
    return failure(404, "NOT_FOUND", "Image not found.");
  }

  try {
    const file = await readFile(path.join(process.cwd(), "public", "uploads", "products", safeFileName));
    return new Response(file, {
      headers: {
        "Cache-Control": "public, max-age=31536000, immutable",
        "Content-Type": contentTypes[path.extname(safeFileName).toLowerCase()],
      },
    });
  } catch {
    return failure(404, "NOT_FOUND", "Image not found.");
  }
}
