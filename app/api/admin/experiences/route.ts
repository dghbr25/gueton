import { getAuthenticatedUser, hasRole } from "@/lib/auth";
import { failure, success } from "@/lib/contracts/http";
import { listExperiences } from "@/lib/experiences";

export async function GET(request: Request) {
  const user = await getAuthenticatedUser(request);
  if (!user || !hasRole(user.role, ["ADMIN", "OPERATOR"])) return failure(401, "UNAUTHORIZED", "Administrator authentication required.");
  return success({ experiences: await listExperiences() });
}
