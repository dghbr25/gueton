import { getAuthenticatedUser, hasRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { failure, success } from "@/lib/contracts/http";

const DAY = 24 * 60 * 60 * 1000;

export async function GET(request: Request) {
  const user = await getAuthenticatedUser(request);
  if (!user || !hasRole(user.role, ["ADMIN", "OPERATOR"])) {
    return failure(401, "UNAUTHORIZED", "Administrator authentication required.");
  }
  try {
    const url = new URL(request.url);
    const parsedDays = Number(url.searchParams.get("days") ?? "30");
    const days = Number.isInteger(parsedDays) ? Math.min(366, Math.max(1, parsedDays)) : 30;
    const since = new Date(Date.now() - days * DAY);
    const [orders, revenue, inventory, production, syncJobs, webhooks, notifications, audits] = await Promise.all([
      db.order.groupBy({ by: ["status"], where: { createdAt: { gte: since } }, _count: { _all: true } }),
      db.order.aggregate({ where: { createdAt: { gte: since }, status: { notIn: ["CANCELLED", "REFUNDED"] } }, _sum: { total: true } }),
      db.inventory.aggregate({ _sum: { quantity: true, reserved: true }, _count: { _all: true } }),
      db.productionWorkflow.groupBy({ by: ["status"], where: { updatedAt: { gte: since } }, _count: { _all: true } }),
      db.syncJob.groupBy({ by: ["status"], where: { createdAt: { gte: since } }, _count: { _all: true } }),
      db.webhookEvent.groupBy({ by: ["status"], where: { createdAt: { gte: since } }, _count: { _all: true } }),
      db.notificationEvent.groupBy({ by: ["status"], where: { createdAt: { gte: since } }, _count: { _all: true } }),
      db.adminAuditLog.count({ where: { createdAt: { gte: since } } }),
    ]);
    return success({
      period: { days, since: since.toISOString() },
      sales: { orders: orders.reduce((n, row) => n + row._count._all, 0), revenue: Number(revenue._sum.total ?? 0) },
      orders: Object.fromEntries(orders.map((row) => [row.status, row._count._all])),
      inventory: { variants: inventory._count._all, quantity: inventory._sum.quantity ?? 0, reserved: inventory._sum.reserved ?? 0 },
      production: Object.fromEntries(production.map((row) => [row.status, row._count._all])),
      integrations: {
        syncJobs: Object.fromEntries(syncJobs.map((row) => [row.status, row._count._all])),
        webhooks: Object.fromEntries(webhooks.map((row) => [row.status, row._count._all])),
        notifications: Object.fromEntries(notifications.map((row) => [row.status, row._count._all])),
        auditEntries: audits,
      },
    });
  } catch {
    return failure(503, "SERVICE_UNAVAILABLE", "Report data is temporarily unavailable.");
  }
}
