import { createSession, verifyPassword } from "@/lib/auth";
import { db } from "@/lib/db";
import { ContractError, failure, isRecord, readJson, success } from "@/lib/contracts/http";

function parseCredentials(value: unknown): { email: string; password: string } {
  if (!isRecord(value) || typeof value.email !== "string" || typeof value.password !== "string") {
    throw new ContractError("BAD_REQUEST", "email and password are required.");
  }
  const email = value.email.trim().toLowerCase();
  if (!email || value.password.length < 8) {
    throw new ContractError("BAD_REQUEST", "email must be valid and password must contain at least 8 characters.");
  }
  return { email, password: value.password };
}

export async function POST(request: Request) {
  try {
    const credentials = parseCredentials(await readJson(request));
    const user = await db.user.findUnique({ where: { email: credentials.email } });
    if (!user?.passwordHash || !verifyPassword(credentials.password, user.passwordHash)) {
      return failure(401, "UNAUTHORIZED", "Invalid email or password.");
    }
    const session = await createSession(user.id);
    return success({ token: session.token, expiresAt: session.expiresAt.toISOString(), user: { id: user.id, email: user.email, name: user.name, role: user.role } });
  } catch (error) {
    if (error instanceof ContractError) return failure(400, error.code, error.message, error.details);
    return failure(503, "SERVICE_UNAVAILABLE", "Authentication persistence is unavailable.");
  }
}
