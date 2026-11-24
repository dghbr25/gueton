import { getAuthenticatedUser, hasRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { failure, success } from "@/lib/contracts/http";

export async function GET(request: Request) {
  const user = await getAuthenticatedUser(request);
  if (!user || !hasRole(user.role, ["ADMIN", "OPERATOR"])) return failure(401, "UNAUTHORIZED", "Administrator authentication required.");
  try {
    const [pendingJobs, failedJobs, pendingWebhooks, pendingNotifications] = await Promise.all([
      db.syncJob.count({ where: { status: { in: ["PENDING", "RUNNING"] } } }),
      db.syncJob.count({ where: { status: "FAILED" } }),
      db.webhookEvent.count({ where: { status: { in: ["RECEIVED", "PROCESSING"] } } }),
      db.notificationEvent.count({ where: { status: "PENDING" } }),
    ]);
    return success({ syncJobs: { pending: pendingJobs, failed: failedJobs }, webhooks: { pending: pendingWebhooks }, notifications: { pending: pendingNotifications } });
  } catch {
    return failure(503, "SERVICE_UNAVAILABLE", "Metrics are temporarily unavailable.");
  }
}
