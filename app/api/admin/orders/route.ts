import { getAuthenticatedUser, hasRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { failure, success } from "@/lib/contracts/http";

export async function GET(request: Request) {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user || !hasRole(user.role, ["ADMIN", "OPERATOR"])) return failure(401, "UNAUTHORIZED", "Administrator authentication required.");
    const orders = await db.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
      include: { customer: true, items: true, payments: { orderBy: { createdAt: "desc" }, take: 1 } },
    });
    return success({ orders: orders.map((order) => ({ id: order.id, publicNumber: order.publicNumber, customerName: order.customer.name, customerEmail: order.customer.email, status: order.status, totalInCents: Math.round(Number(order.total) * 100), itemCount: order.items.reduce((total, item) => total + item.quantity, 0), paymentStatus: order.payments[0]?.status ?? "PENDING", createdAt: order.createdAt.toISOString() })) });
  } catch {
    return failure(503, "SERVICE_UNAVAILABLE", "Order persistence is unavailable.");
  }
}
