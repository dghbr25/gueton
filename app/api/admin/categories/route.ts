import { getAuthenticatedUser, hasRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { ContractError, failure, isRecord, readJson, success } from "@/lib/contracts/http";
import { recordAdminAudit } from "@/lib/admin-audit";

function slugify(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

async function actor(request: Request) {
  const user = await getAuthenticatedUser(request);
  return user && hasRole(user.role, ["ADMIN", "OPERATOR"]) ? user : null;
}

export async function GET(request: Request) {
  if (!(await actor(request))) return failure(401, "UNAUTHORIZED", "Administrator authentication required.");
  const categories = await db.category.findMany({ where: { isActive: true }, orderBy: { name: "asc" }, select: { id: true, name: true, slug: true } });
  return success({ categories });
}

export async function POST(request: Request) {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user || user.role !== "ADMIN") return failure(401, "UNAUTHORIZED", "Administrator authentication required.");
    const body = await readJson(request);
    if (!isRecord(body) || typeof body.name !== "string" || !body.name.trim()) throw new ContractError("BAD_REQUEST", "name is required.");
    const name = body.name.trim();
    const category = await db.category.create({ data: { name, slug: slugify(name) } });
    await recordAdminAudit({ actorId: user.id, action: "CREATE", entityType: "Category", entityId: category.id });
    return Response.json({ data: category, requestId: crypto.randomUUID() }, { status: 201 });
  } catch (error) {
    if (error instanceof ContractError) return failure(400, error.code, error.message, error.details);
    return failure(503, "SERVICE_UNAVAILABLE", "Category persistence is unavailable.");
  }
}
