import { getAuthenticatedUser, hasRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { failure, success } from "@/lib/contracts/http";
import { processNotification } from "@/lib/notifications";

export async function GET(request: Request) {
  const user = await getAuthenticatedUser(request);
  if (!user || !hasRole(user.role, ["ADMIN", "OPERATOR"])) return failure(401, "UNAUTHORIZED", "Administrator authentication required.");
  const events = await db.notificationEvent.findMany({ orderBy: { createdAt: "desc" }, take: 100 });
  return success({ events });
}

export async function POST(request: Request) {
  const user = await getAuthenticatedUser(request);
  if (!user || !hasRole(user.role, ["ADMIN", "OPERATOR"])) return failure(401, "UNAUTHORIZED", "Administrator authentication required.");
  const body = await request.json().catch(() => null) as { id?: string } | null;
  if (!body?.id) return failure(400, "BAD_REQUEST", "id is required.");
  const event = await db.notificationEvent.findUnique({ where: { id: body.id } });
  if (!event) return failure(404, "NOT_FOUND", "Notification event not found.");
  await processNotification(event.id);
  return success({ event: await db.notificationEvent.findUnique({ where: { id: event.id } }) });
}
