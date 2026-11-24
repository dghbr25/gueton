import { NotificationStatus, Prisma } from "@prisma/client";
import { db } from "@/lib/db";

export const notificationTypes = [
  "ORDER_CREATED", "PAYMENT", "ART_APPROVED", "PRODUCTION", "SHIPPED",
  "DELIVERED", "SYNC_FAILED",
] as const;
export type NotificationType = typeof notificationTypes[number];

export async function enqueueNotification(input: {
  type: NotificationType;
  orderId?: string;
  customerId?: string;
  payload?: Prisma.InputJsonValue;
}) {
  const event = await db.notificationEvent.create({ data: {
    type: input.type, orderId: input.orderId, customerId: input.customerId,
    payload: input.payload ?? {},
  }});
  // The transaction has already committed: dispatch can never delay or roll back it.
  setImmediate(() => void processNotification(event.id));
  return event;
}

export async function processNotification(id: string) {
  const provider = process.env.NOTIFICATION_PROVIDER?.trim();
  const claimed = await db.notificationEvent.updateMany({
    where: { id, status: { in: [NotificationStatus.PENDING, NotificationStatus.FAILED] } },
    data: { status: NotificationStatus.PROCESSING, attempts: { increment: 1 }, errorMessage: null },
  });
  if (!claimed.count) return;
  if (!provider) {
    await db.notificationEvent.update({ where: { id }, data: { status: NotificationStatus.FAILED, errorMessage: "NOT_CONFIGURED: notification provider is not configured" } });
    return;
  }
  try {
    if (provider !== "console") throw new Error(`Unsupported notification provider: ${provider}`);
    await db.notificationEvent.update({ where: { id }, data: { status: NotificationStatus.SENT, processedAt: new Date() } });
  } catch (error) {
    await db.notificationEvent.update({ where: { id }, data: { status: NotificationStatus.FAILED, errorMessage: error instanceof Error ? error.message : "Notification delivery failed" } });
  }
}
