import { db } from "@/lib/db";
import { getAuthenticatedUser, hasRole } from "@/lib/auth";
import { ContractError, failure, isRecord, readJson, success } from "@/lib/contracts/http";
import { quoteFromContract, readShippingAddress } from "@/lib/shipping";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getAuthenticatedUser(request); const { id } = await params;
    if (!user) return failure(401, "UNAUTHORIZED", "Authentication required.");
    const order = await db.order.findUnique({ where: { id }, include: { customer: true, shipments: true } });
    if (!order || (user.role === "CUSTOMER" && order.customer.userId !== user.id)) return failure(404, "NOT_FOUND", "Order not found.");
    const body = await readJson(request);
    if (!isRecord(body)) throw new ContractError("BAD_REQUEST", "Request body is required.");
    const address = readShippingAddress(body.shippingAddress);
    const contract = await db.shippingContract.findFirst({ where: { isActive: true } });
    if (!contract) throw new ContractError("NOT_CONFIGURED", "No active shipping contract is configured.");
    const quote = quoteFromContract(contract.configuration, 7);
    const shipment = await db.shipment.create({ data: { orderId: id, service: contract.name, carrier: contract.provider, shippingCost: quote.price, estimatedDays: quote.estimatedDays, shippingAddress: address, status: "PENDING" } });
    return success(shipment);
  } catch (error) {
    if (error instanceof ContractError) return failure(error.code === "NOT_CONFIGURED" ? 503 : 400, error.code, error.message);
    return failure(503, "SERVICE_UNAVAILABLE", "Shipping persistence is unavailable.");
  }
}
