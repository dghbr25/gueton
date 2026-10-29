import { createMercadoLivreClient } from "@/lib/commerce/mercadolivre";
import { createShopeeClient } from "@/lib/commerce/shopee";
import { failure, success } from "@/lib/contracts/http";
import { integrationFailure, parseChannel, requireIntegrationOperator } from "@/lib/contracts/integrations";

export async function GET(request: Request, context: { params: Promise<{ channel: string; externalOrderId: string }> }) {
  try {
    const auth = await requireIntegrationOperator(request);
    if ("response" in auth) return auth.response;
    const { channel, externalOrderId } = await context.params;
    const parsedChannel = parseChannel(channel);
    if (!parsedChannel || !externalOrderId.trim()) return failure(400, "BAD_REQUEST", "Unsupported channel or empty external order id.");
    if (parsedChannel === "mercado-livre") {
      const order = await createMercadoLivreClient().getOrder(externalOrderId);
      return success({ channel: parsedChannel, externalOrderId: order.id, status: order.status, totalAmount: order.totalAmount, currency: order.currencyId });
    }
    const order = await createShopeeClient().getOrder(externalOrderId);
    return success({ channel: parsedChannel, externalOrderId: order.orderId, status: order.orderStatus, totalAmount: order.totalAmount, currency: order.currency });
  } catch (error) {
    return integrationFailure(error);
  }
}
