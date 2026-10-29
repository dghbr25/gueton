import { failure } from "@/lib/contracts/http";
import { hasRole, getAuthenticatedUser } from "@/lib/auth";

export type IntegrationChannel = "mercado-livre" | "shopee";

export function parseChannel(value: string): IntegrationChannel | null {
  return value === "mercado-livre" || value === "shopee" ? value : null;
}

export async function requireIntegrationOperator(request: Request) {
  const user = await getAuthenticatedUser(request);
  if (!user) return { response: failure(401, "UNAUTHORIZED", "Administrator authentication required.") };
  if (!hasRole(user.role, ["ADMIN", "OPERATOR"])) return { response: failure(403, "FORBIDDEN", "Operator access is required.") };
  return { user };
}

export function integrationFailure(error: unknown): Response {
  const code = error && typeof error === "object" && "code" in error ? String(error.code) : "PROVIDER";
  const status = error && typeof error === "object" && "status" in error && typeof error.status === "number" ? error.status : 0;
  if (code === "NOT_CONFIGURED") return failure(503, "SERVICE_UNAVAILABLE", "Integration credentials are not configured.");
  if (code === "RATE_LIMITED") return failure(503, "SERVICE_UNAVAILABLE", "Provider rate limit reached.");
  if (code === "NOT_FOUND") return failure(404, "NOT_FOUND", "External resource was not found.");
  if (code === "VALIDATION") return failure(400, "BAD_REQUEST", "Provider rejected the request.");
  return failure(status === 401 ? 401 : status === 403 ? 403 : 502, status === 401 ? "UNAUTHORIZED" : status === 403 ? "FORBIDDEN" : "SERVICE_UNAVAILABLE", "Marketplace provider request failed.");
}
