import { hashPassword, getAuthenticatedUser, hasRole } from "@/lib/auth";
import { recordAdminAudit } from "@/lib/admin-audit";
import { db } from "@/lib/db";
import { ContractError, failure, isRecord, readJson, success } from "@/lib/contracts/http";

async function actor(request: Request) {
  const user = await getAuthenticatedUser(request);
  return user && hasRole(user.role, ["ADMIN", "OPERATOR"]) ? user : null;
}

function text(value: unknown, field: string): string {
  if (typeof value !== "string" || !value.trim()) throw new ContractError("BAD_REQUEST", `${field} is required.`);
  return value.trim();
}

export async function GET(request: Request) {
  try {
    if (!(await actor(request))) return failure(401, "UNAUTHORIZED", "Administrator authentication required.");
    const customers = await db.customer.findMany({ orderBy: { createdAt: "desc" }, include: { user: true, _count: { select: { orders: true } } } });
    return success({ customers: customers.map((customer) => ({ id: customer.id, name: customer.name, email: customer.email, phone: customer.phone, isActive: customer.isActive, orderCount: customer._count.orders })) });
  } catch {
    return failure(503, "SERVICE_UNAVAILABLE", "Customer persistence is unavailable.");
  }
}

export async function POST(request: Request) {
  try {
    const admin = await actor(request);
    if (!admin) return failure(401, "UNAUTHORIZED", "Administrator authentication required.");
    const body = await readJson(request);
    if (!isRecord(body)) throw new ContractError("BAD_REQUEST", "Customer body must be an object.");
    const email = text(body.email, "email").toLowerCase();
    const name = text(body.name, "name");
    const phone = typeof body.phone === "string" && body.phone.trim() ? body.phone.trim() : null;
    const password = typeof body.password === "string" && body.password.length >= 8 ? body.password : undefined;
    const created = await db.$transaction(async (tx) => {
      const user = await tx.user.create({ data: { email, name, passwordHash: password ? hashPassword(password) : null } });
      return tx.customer.create({ data: { userId: user.id, name, email, phone } });
    });
    await recordAdminAudit({ actorId: admin.id, action: "CREATE", entityType: "Customer", entityId: created.id });
    return Response.json({ data: { id: created.id, name: created.name, email: created.email, phone: created.phone, isActive: created.isActive, orderCount: 0 }, requestId: crypto.randomUUID() }, { status: 201 });
  } catch (error) {
    if (error instanceof ContractError) return failure(400, error.code, error.message, error.details);
    return failure(503, "SERVICE_UNAVAILABLE", "Customer persistence is unavailable.");
  }
}
