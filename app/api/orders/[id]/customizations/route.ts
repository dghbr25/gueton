import { getAuthenticatedUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { ContractError, failure, isRecord, readJson, success } from "@/lib/contracts/http";

function validUrl(value: unknown): value is string {
  if (typeof value !== "string" || value.length > 2048) return false;
  try { const url = new URL(value); return url.protocol === "https:" || url.protocol === "http:"; } catch { return false; }
}

async function ownedOrder(id: string, userId: string) {
  return db.order.findFirst({ where: { id, customer: { userId } }, select: { id: true } });
}

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getAuthenticatedUser(request);
  if (!user?.customer) return failure(401, "UNAUTHORIZED", "Customer authentication required.");
  const { id } = await context.params;
  if (!(await ownedOrder(id, user.id))) return failure(404, "NOT_FOUND", "Order not found.");
  const files = await db.customizationFile.findMany({ where: { orderId: id }, orderBy: [{ version: "desc" }, { createdAt: "desc" }], select: { id: true, version: true, url: true, fileName: true, status: true, approvedAt: true, rejectedAt: true, reviewNote: true, createdAt: true } });
  return success({ files });
}

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getAuthenticatedUser(request);
  if (!user?.customer) return failure(401, "UNAUTHORIZED", "Customer authentication required.");
  const { id } = await context.params;
  if (!(await ownedOrder(id, user.id))) return failure(404, "NOT_FOUND", "Order not found.");
  try {
    const body = await readJson(request);
    if (!isRecord(body) || !validUrl(body.url) || typeof body.fileName !== "string" || !body.fileName.trim() || body.fileName.length > 255) throw new ContractError("BAD_REQUEST", "A valid file URL and name are required.");
    const latest = await db.customizationFile.findFirst({ where: { orderId: id }, orderBy: { version: "desc" }, select: { version: true } });
    const file = await db.customizationFile.create({ data: { orderId: id, uploadedById: user.id, version: (latest?.version ?? 0) + 1, url: body.url, fileName: body.fileName.trim().replace(/[\\/\u0000-\u001f]/g, "_") } });
    return success({ file },);
  } catch (error) {
    if (error instanceof ContractError) return failure(400, error.code, error.message);
    return failure(503, "SERVICE_UNAVAILABLE", "File registration is unavailable.");
  }
}
