import { db } from "@/lib/db";
import { getAuthenticatedUser } from "@/lib/auth";
import { failure, success } from "@/lib/contracts/http";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getAuthenticatedUser(request);
  if (!user) return failure(401, "UNAUTHORIZED", "Authentication required.");
  const { id } = await params;
  const order = await db.order.findUnique({ where: { id }, include: { customer: true, shipments: { include: { trackingEvents: { orderBy: { occurredAt: "asc" } } } } } });
  if (!order || (user.role === "CUSTOMER" && order.customer.userId !== user.id)) return failure(404, "NOT_FOUND", "Order not found.");
  return success({ items: order.shipments });
}
