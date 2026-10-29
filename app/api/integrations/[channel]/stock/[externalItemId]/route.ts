import { createMercadoLivreClient } from "@/lib/commerce/mercadolivre";
import { createShopeeClient } from "@/lib/commerce/shopee";
import { failure, success } from "@/lib/contracts/http";
import { integrationFailure, parseChannel, requireIntegrationOperator } from "@/lib/contracts/integrations";

export async function GET(request: Request, context: { params: Promise<{ channel: string; externalItemId: string }> }) {
  try {
    const auth = await requireIntegrationOperator(request);
    if ("response" in auth) return auth.response;
    const { channel, externalItemId } = await context.params;
    const parsedChannel = parseChannel(channel);
    if (!parsedChannel || !externalItemId.trim()) return failure(400, "BAD_REQUEST", "Unsupported channel or empty external item id.");
    if (parsedChannel === "mercado-livre") {
      const stock = await createMercadoLivreClient().getStock(externalItemId);
      return success({ channel: parsedChannel, externalItemId: stock.itemId, availableQuantity: stock.availableQuantity, reservedQuantity: 0, syncedAt: new Date().toISOString() });
    }
    const stock = await createShopeeClient().getStock(externalItemId);
    return success({ channel: parsedChannel, externalItemId, availableQuantity: stock.stock, reservedQuantity: stock.reservedStock, syncedAt: new Date().toISOString() });
  } catch (error) {
    return integrationFailure(error);
  }
}
