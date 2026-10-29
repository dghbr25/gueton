import { createHash } from "node:crypto";
import { createMercadoLivreClient } from "@/lib/commerce/mercadolivre";
import { createShopeeClient } from "@/lib/commerce/shopee";
import { db } from "@/lib/db";
import { ContractError, failure, isRecord, readJson, success } from "@/lib/contracts/http";
import { integrationFailure, parseChannel, requireIntegrationOperator } from "@/lib/contracts/integrations";

type PublishRequest = { productId: string; title: string; description: string; price: number; currency: "BRL"; quantity: number; categoryId: string; images?: string[]; attributes?: Record<string, string> };

function parsePublish(value: unknown): PublishRequest {
  if (!isRecord(value) || typeof value.productId !== "string" || typeof value.title !== "string" || typeof value.description !== "string" || typeof value.price !== "number" || value.currency !== "BRL" || typeof value.quantity !== "number" || typeof value.categoryId !== "string") {
    throw new ContractError("BAD_REQUEST", "productId, title, description, price, currency, quantity and categoryId are required.");
  }
  if (!value.productId.trim() || !value.title.trim() || !value.description.trim() || value.price <= 0 || !Number.isInteger(value.quantity) || value.quantity < 0 || !value.categoryId.trim()) {
    throw new ContractError("BAD_REQUEST", "Product publish fields have invalid values.");
  }
  const images = value.images === undefined ? undefined : Array.isArray(value.images) && value.images.every((image) => typeof image === "string") ? value.images : undefined;
  if (value.images !== undefined && !images) throw new ContractError("BAD_REQUEST", "images must be an array of strings.");
  return { productId: value.productId.trim(), title: value.title.trim(), description: value.description.trim(), price: value.price, currency: "BRL", quantity: value.quantity, categoryId: value.categoryId.trim(), ...(images ? { images } : {}), ...(isRecord(value.attributes) ? { attributes: Object.fromEntries(Object.entries(value.attributes).filter((entry): entry is [string, string] => typeof entry[1] === "string")) } : {}) };
}

export async function POST(request: Request, context: { params: Promise<{ channel: string }> }) {
  const idempotencyKey = request.headers.get("Idempotency-Key")?.trim();
  if (!idempotencyKey || idempotencyKey.length > 200) return failure(400, "BAD_REQUEST", "Idempotency-Key header is required.");
  try {
    const auth = await requireIntegrationOperator(request);
    if ("response" in auth) return auth.response;
    const { channel } = await context.params;
    const parsedChannel = parseChannel(channel);
    if (!parsedChannel) return failure(400, "BAD_REQUEST", "Unsupported integration channel.");
    const body = parsePublish(await readJson(request));
    const requestHash = createHash("sha256").update(JSON.stringify(body)).digest("hex");
    const scope = `integration:${parsedChannel}:publish-product`;
    const existing = await db.idempotencyRecord.findUnique({ where: { scope_key: { scope, key: idempotencyKey } } });
    if (existing) {
      if (existing.requestHash !== requestHash) return failure(409, "CONFLICT", "Idempotency-Key was already used with a different request.");
      return Response.json({ data: existing.responseJson, requestId: crypto.randomUUID() }, { status: existing.statusCode });
    }
    let externalItemId: string;
    if (parsedChannel === "mercado-livre") {
      const listing = await createMercadoLivreClient().createListing({ id: body.productId, title: body.title, categoryId: body.categoryId, price: body.price, currencyId: "BRL", availableQuantity: body.quantity, attributes: Object.entries(body.attributes ?? {}).map(([id, valueName]) => ({ id, name: id, valueId: valueName, valueName })), status: "active" }, { key: idempotencyKey });
      externalItemId = listing.id;
    } else {
      const product = await createShopeeClient().createProduct({ itemId: body.productId, categoryId: Number(body.categoryId), name: body.title, description: body.description, price: body.price, stock: body.quantity, status: "NORMAL", variations: [], images: body.images ?? [] }, { key: idempotencyKey });
      externalItemId = product.itemId;
    }
    const result = { channel: parsedChannel, externalItemId, status: "published" as const, syncedAt: new Date().toISOString() };
    await db.idempotencyRecord.create({ data: { scope, key: idempotencyKey, requestHash, statusCode: 200, responseJson: result, expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) } });
    return success(result);
  } catch (error) {
    if (error instanceof ContractError) return failure(400, error.code, error.message, error.details);
    return integrationFailure(error);
  }
}
