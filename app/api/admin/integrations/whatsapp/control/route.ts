import { getAuthenticatedUser, hasRole } from "@/lib/auth";
import { failure, success } from "@/lib/contracts/http";

export async function POST(request: Request) {
  const user = await getAuthenticatedUser(request);
  if (!user || !hasRole(user.role, ["ADMIN", "OPERATOR"])) return failure(401, "UNAUTHORIZED", "Administrator authentication required.");
  const response = await fetch(new URL("/api/whatsapp/baileys/control", request.url), { method: "POST", headers: { "x-baileys-secret": process.env.BAILEYS_STATUS_SECRET ?? "" } });
  if (!response.ok) return failure(503, "NOT_CONFIGURED", "WhatsApp bridge is not configured.");
  return success({ requested: true });
}
