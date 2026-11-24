import { getAuthenticatedUser, hasRole } from "@/lib/auth";
import { validateShopeeConfig } from "@/lib/commerce/shopee";
import { failure, success } from "@/lib/contracts/http";

/** Returns safe configuration metadata only; credentials never leave the server. */
export async function GET(request: Request) {
  const user = await getAuthenticatedUser(request);
  if (!user || !hasRole(user.role, ["ADMIN", "OPERATOR"])) {
    return failure(401, "UNAUTHORIZED", "Administrator authentication required.");
  }
  const status = validateShopeeConfig();
  return success({ provider: "shopee", configured: status.configured, missing: status.missing });
}
