import { getAuthenticatedUser, hasRole, hashPassword } from "@/lib/auth";
import { recordAdminAudit } from "@/lib/admin-audit";
import { db } from "@/lib/db";
import { ContractError, failure, isRecord, readJson, success } from "@/lib/contracts/http";

async function admin(request: Request) {
  const user = await getAuthenticatedUser(request);
  return user && hasRole(user.role, ["ADMIN", "OPERATOR"]) ? user : null;
}

function requiredString(value: unknown, field: string) {
  if (typeof value !== "string" || !value.trim()) throw new ContractError("BAD_REQUEST", `${field} is required.`);
  return value.trim();
}

export async function GET(request: Request) {
  try {
    if (!(await admin(request))) return failure(401, "UNAUTHORIZED", "Administrator authentication required.");
    const users = await db.user.findMany({ orderBy: { createdAt: "desc" }, select: { id: true, email: true, name: true, role: true, createdAt: true } });
    return success(users);
  } catch { return failure(503, "SERVICE_UNAVAILABLE", "User persistence is unavailable."); }
}

export async function POST(request: Request) {
  try {
    const actor = await admin(request);
    if (!actor || actor.role !== "ADMIN") return failure(403, "FORBIDDEN", "Only administrators can create users.");
    const body = await readJson(request);
    if (!isRecord(body)) throw new ContractError("BAD_REQUEST", "User body must be an object.");
    const email = requiredString(body.email, "email").toLowerCase();
    const name = requiredString(body.name, "name");
    const password = requiredString(body.password, "password");
    if (password.length < 8 || !email.includes("@")) throw new ContractError("BAD_REQUEST", "Valid email and password of at least 8 characters are required.");
    const role = body.role === "ADMIN" || body.role === "OPERATOR" ? body.role : "OPERATOR";
    const created = await db.user.create({ data: { email, name, role, passwordHash: hashPassword(password) }, select: { id: true, email: true, name: true, role: true, createdAt: true } });
    await recordAdminAudit({ actorId: actor.id, action: "CREATE", entityType: "User", entityId: created.id, metadata: { role } });
    return success(created);
  } catch (error) {
    if (error instanceof ContractError) return failure(400, error.code, error.message);
    return failure(409, "CONFLICT", "Email is already in use.");
  }
}
