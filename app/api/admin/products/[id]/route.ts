import { getAuthenticatedUser, hasRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { failure, success } from "@/lib/contracts/http";

async function requireOperator(request: Request) {
  const user = await getAuthenticatedUser(request);
  return user && hasRole(user.role, ["ADMIN", "OPERATOR"]);
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    if (!(await requireOperator(request))) return failure(401, "UNAUTHORIZED", "Administrator authentication required.");
    const { id } = await context.params;
    const product = await db.product.update({ where: { id }, data: { status: "DISCONTINUED" } });
    return success({ id: product.id, status: product.status });
  } catch {
    return failure(503, "SERVICE_UNAVAILABLE", "Product persistence is unavailable.");
  }
}
