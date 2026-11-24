import { createHmac } from "node:crypto";
import { getShopeeConfig, ShopeeConfig } from "./config";
import {
  ShopeeIdempotency,
  ShopeeOrder,
  ShopeeProduct,
  ShopeeShipment,
  ShopeeStock,
  ShopeeWebhookEvent,
} from "./types";

export type ShopeeErrorCode =
  | "NOT_CONFIGURED"
  | "AUTHENTICATION"
  | "AUTHORIZATION"
  | "RATE_LIMITED"
  | "VALIDATION"
  | "NOT_FOUND"
  | "NETWORK"
  | "PROVIDER";

export class ShopeeError extends Error {
  constructor(
    readonly code: ShopeeErrorCode,
    message: string,
    readonly status = 0,
    readonly retryAfter?: number,
  ) {
    super(message);
    this.name = "ShopeeError";
  }
}

export interface ShopeeClient {
  createProduct(product: ShopeeProduct, idempotency: ShopeeIdempotency): Promise<ShopeeProduct>;
  getStock(itemId: string): Promise<ShopeeStock>;
  getOrder(orderSn: string): Promise<ShopeeOrder>;
  getShipment(orderSn: string): Promise<ShopeeShipment>;
}

export interface ShopeeClientOptions {
  readonly config?: ShopeeConfig;
  readonly fetch?: typeof globalThis.fetch;
  readonly baseUrl?: string;
  readonly clock?: () => number;
  readonly maxRetries?: number;
}

export class UnconfiguredShopeeClient implements ShopeeClient {
  private fail(): ShopeeError {
    return new ShopeeError("NOT_CONFIGURED", "Shopee is not configured; no request was made.");
  }
  createProduct(_product: ShopeeProduct, _idempotency: ShopeeIdempotency) {
    return Promise.reject(this.fail());
  }
  getStock(_itemId: string) {
    return Promise.reject(this.fail());
  }
  getOrder(_orderSn: string) {
    return Promise.reject(this.fail());
  }
  getShipment(_orderSn: string) {
    return Promise.reject(this.fail());
  }
}

export class ShopeeHttpClient implements ShopeeClient {
  private readonly config: ShopeeConfig;
  private readonly fetcher: typeof globalThis.fetch;
  private readonly baseUrl: string;
  private readonly clock: () => number;
  private readonly maxRetries: number;

  constructor(options: ShopeeClientOptions = {}) {
    this.config = options.config ?? getShopeeConfig();
    this.fetcher = options.fetch ?? globalThis.fetch;
    this.baseUrl = options.baseUrl ?? "https://partner.shopeemobile.com";
    this.clock = options.clock ?? (() => Math.floor(Date.now() / 1000));
    this.maxRetries = Math.max(0, Math.floor(options.maxRetries ?? 2));
    if (
      !this.config.partnerId ||
      !this.config.partnerKey ||
      !this.config.shopId ||
      !this.config.accessToken
    ) {
      throw new ShopeeError("NOT_CONFIGURED", "Shopee credentials are not configured.");
    }
  }

  private async request<T>(path: string, body: Record<string, unknown> = {}): Promise<T> {
    const timestamp = this.clock();
    const partnerId = this.config.partnerId;
    const shopId = this.config.shopId;
    const token = this.config.accessToken;
    const sign = createHmac("sha256", this.config.partnerKey)
      .update(`${partnerId}${path}${timestamp}${token}${shopId}`)
      .digest("hex");
    const url =
      `${this.baseUrl}${path}?partner_id=${encodeURIComponent(partnerId)}` +
      `&timestamp=${timestamp}&sign=${sign}&shop_id=${encodeURIComponent(shopId)}` +
      `&access_token=${encodeURIComponent(token)}`;

    let response: Response | undefined;
    for (let attempt = 0; attempt <= this.maxRetries; attempt += 1) {
      try {
        response = await this.fetcher(url, {
          method: "POST",
          headers: { Accept: "application/json", "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
      } catch {
        if (attempt === this.maxRetries) {
          throw new ShopeeError("NETWORK", "Shopee request failed before receiving a response.");
        }
        await new Promise((resolve) => setTimeout(resolve, 100 * 2 ** attempt));
        continue;
      }
      if (response.ok || (response.status < 500 && response.status !== 429) || attempt === this.maxRetries) break;
      const retryAfter = Number(response.headers.get("retry-after"));
      await new Promise((resolve) => setTimeout(resolve, Number.isFinite(retryAfter) ? retryAfter * 1000 : 100 * 2 ** attempt));
    }
    if (!response) throw new ShopeeError("NETWORK", "Shopee request failed before receiving a response.");

    if (!response.ok) {
      const code: ShopeeErrorCode =
        response.status === 401
          ? "AUTHENTICATION"
          : response.status === 403
            ? "AUTHORIZATION"
            : response.status === 404
              ? "NOT_FOUND"
              : response.status === 429
                ? "RATE_LIMITED"
                : response.status < 500
                  ? "VALIDATION"
                  : "PROVIDER";
      const retryAfter = Number(response.headers.get("retry-after"));
      throw new ShopeeError(
        code,
        `Shopee request failed (${response.status}).`,
        response.status,
        Number.isFinite(retryAfter) ? retryAfter : undefined,
      );
    }

    const data = (await response.json()) as {
      error?: string;
      message?: string;
      response?: T;
    };
    if (data.error) {
      throw new ShopeeError("PROVIDER", data.message ?? data.error);
    }
    return data.response ?? (data as T);
  }

  createProduct(product: ShopeeProduct, idempotency: ShopeeIdempotency) {
    return this.request<ShopeeProduct>(
      "/api/v2/product/add_item",
      { ...(product as unknown as Record<string, unknown>), request_id: idempotency.key },
    );
  }
  getStock(itemId: string) {
    return this.request<ShopeeStock>("/api/v2/product/get_stock_info", {
      item_id: Number(itemId),
    });
  }
  getOrder(orderSn: string) {
    return this.request<ShopeeOrder>("/api/v2/order/get_order_detail", { order_sn: orderSn });
  }
  getShipment(orderSn: string) {
    return this.request<ShopeeShipment>("/api/v2/logistics/get_tracking_number", {
      order_sn: orderSn,
    });
  }
}

export function createShopeeClient(options: ShopeeClientOptions = {}): ShopeeClient {
  const config = options.config ?? getShopeeConfig();
  return config.partnerId && config.partnerKey && config.shopId && config.accessToken
    ? new ShopeeHttpClient({ ...options, config })
    : new UnconfiguredShopeeClient();
}

export function parseShopeeWebhook(payload: unknown): ShopeeWebhookEvent | null {
  if (!payload || typeof payload !== "object") return null;
  const raw = payload as Record<string, unknown>;
  if (typeof raw.code !== "number") return null;
  return {
    code: raw.code,
    shopId: typeof raw.shop_id === "string" ? raw.shop_id : "",
    itemId: typeof raw.item_id === "string" ? raw.item_id : "",
    orderSn: typeof raw.order_sn === "string" ? raw.order_sn : "",
    timestamp: typeof raw.timestamp === "number" ? raw.timestamp : 0,
    raw,
  };
}
