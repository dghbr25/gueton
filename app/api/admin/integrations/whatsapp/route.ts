import { getAuthenticatedUser, hasRole } from "@/lib/auth";
import { failure, success } from "@/lib/contracts/http";
import { getWhatsAppStatus } from "@/lib/whatsapp";

export async function GET(request: Request) {
  const user = await getAuthenticatedUser(request);
  if (!user || !hasRole(user.role, ["ADMIN", "OPERATOR"])) return failure(401, "UNAUTHORIZED", "Administrator authentication required.");
  const status = getWhatsAppStatus();
  return success({ provider: "baileys", ...status, configured: Boolean(process.env.BAILEYS_STATUS_SECRET), publicNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? null });
}
