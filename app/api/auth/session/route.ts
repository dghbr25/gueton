import { getAuthenticatedUser } from "@/lib/auth";
import { failure, success } from "@/lib/contracts/http";

export async function GET(request: Request) {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user) return failure(401, "UNAUTHORIZED", "Authentication required.");
    return success({ id: user.id, email: user.email, name: user.name, role: user.role, customerId: user.customer?.id ?? null });
  } catch {
    return failure(503, "SERVICE_UNAVAILABLE", "Authentication persistence is unavailable.");
  }
}
