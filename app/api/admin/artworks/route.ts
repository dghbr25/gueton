import { getAuthenticatedUser, hasRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { failure, success } from "@/lib/contracts/http";

export async function GET(request: Request) {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user || !hasRole(user.role, ["ADMIN", "OPERATOR"])) return failure(401, "UNAUTHORIZED", "Administrator authentication required.");
    const files = await db.customizationFile.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
      include: {
        order: { include: { customer: true } },
        orderItem: true,
        uploadedBy: true,
        approvedBy: true,
      },
    });
    return success(files.map((file) => ({
      id: file.id,
      orderId: file.orderId,
      orderNumber: file.order.publicNumber,
      customerName: file.order.customer.name,
      productName: file.orderItem?.productName ?? "Item do pedido",
      customization: file.orderItem?.customization ?? null,
      fileName: file.fileName,
      url: file.url,
      version: file.version,
      status: file.status,
      uploadedAt: file.createdAt.toISOString(),
      uploadedBy: file.uploadedBy?.name ?? null,
      approvedBy: file.approvedBy?.name ?? null,
      approvedAt: file.approvedAt?.toISOString() ?? null,
    })));
  } catch {
    return failure(503, "SERVICE_UNAVAILABLE", "Artwork records are unavailable.");
  }
}
