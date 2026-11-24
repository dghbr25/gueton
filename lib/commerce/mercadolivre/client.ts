import { getMercadoLivreConfig, MercadoLivreOAuthConfig } from "./config";
import {
  MercadoLivreIdempotency,
  MercadoLivreListing,
  MercadoLivreNotification,
  MercadoLivreOrder,
  MercadoLivreShipment,
  MercadoLivreStock,
} from "./types";

export type MercadoLivreErrorCode =
  | "NOT_CONFIGURED"
  | "AUTHENTICATION"
  | "AUTHORIZATION"
  | "RATE_LIMITED"
  | "VALIDATION"
  | "NOT_FOUND"
  | "NETWORK"
  | "PROVIDER";

export class MercadoLivreError extends Error {
  constructor(
    readonly code: MercadoLivreErrorCode,
    message: string,
    readonly status = 0,
  ) {
    super(message);
    this.name = "MercadoLivreError";
  }
}

export interface MercadoLivreClient {
  createListing(
    listing: MercadoLivreListing,
    idempotency: MercadoLivreIdempotency,
  ): Promise<MercadoLivreListing>;
  getStock(itemId: string): Promise<MercadoLivreStock>;
  getOrder(orderId: string): Promise<MercadoLivreOrder>;
  getShipment(shipmentId: string): Promise<MercadoLivreShipment>;
}

export interface MercadoLivreClientOptions {
  readonly config?: MercadoLivreOAuthConfig;
  readonly fetch?: typeof globalThis.fetch;
  readonly baseUrl?: string;
  /** Retries are opt-in so a caller can choose its queue/backoff policy. */
  readonly maxRetries?: number;
}

export class UnconfiguredMercadoLivreClient implements MercadoLivreClient {
  private fail(): MercadoLivreError {
    return new MercadoLivreError(
      "NOT_CONFIGURED",
      "Mercado Livre is not configured; no request was made.",
    );
  }

  createListing(
    _listing: MercadoLivreListing,
    _idempotency: MercadoLivreIdempotency,
  ): Promise<MercadoLivreListing> {
    return Promise.reject(this.fail());
  }
  getStock(_itemId: string): Promise<MercadoLivreStock> {
    return Promise.reject(this.fail());
  }
  getOrder(_orderId: string): Promise<MercadoLivreOrder> {
    return Promise.reject(this.fail());
  }
  getShipment(_shipmentId: string): Promise<MercadoLivreShipment> {
    return Promise.reject(this.fail());
  }
}

export class MercadoLivreHttpClient implements MercadoLivreClient {
  private readonly fetcher: typeof globalThis.fetch;
  private readonly config: MercadoLivreOAuthConfig;
  private readonly baseUrl: string;
  private readonly maxRetries: number;

  constructor(options: MercadoLivreClientOptions = {}) {
    this.config = options.config ?? getMercadoLivreConfig();
    this.fetcher = options.fetch ?? globalThis.fetch;
    this.baseUrl = options.baseUrl ?? "https://api.mercadolibre.com";
    this.maxRetries = Math.max(0, Math.floor(options.maxRetries ?? 0));
    if (!this.config.accessToken) {
      throw new MercadoLivreError(
        "NOT_CONFIGURED",
        "Mercado Livre access token is not configured.",
      );
    }
  }

  private async request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const headers = new Headers(init.headers);
    headers.set("Authorization", `Bearer ${this.config.accessToken}`);
    headers.set("Accept", "application/json");
    if (init.body) headers.set("Content-Type", "application/json");

    let response: Response | undefined;
    for (let attempt = 0; attempt <= this.maxRetries; attempt += 1) {
      try {
        response = await this.fetcher(`${this.baseUrl}${path}`, { ...init, headers });
      } catch {
        if (attempt === this.maxRetries) {
          throw new MercadoLivreError("NETWORK", "Mercado Livre request failed before receiving a response.");
        }
        await new Promise((resolve) => setTimeout(resolve, 100 * 2 ** attempt));
        continue;
      }
      if (response.ok || response.status !== 429 || attempt === this.maxRetries) break;
      const retryAfter = Number(response.headers.get("retry-after"));
      await new Promise((resolve) => setTimeout(resolve, Number.isFinite(retryAfter) ? retryAfter * 1000 : 100 * 2 ** attempt));
    }
    if (!response) throw new MercadoLivreError("NETWORK", "Mercado Livre request failed before receiving a response.");

    if (!response.ok) {
      const code: MercadoLivreErrorCode =
        response.status === 401
          ? "AUTHENTICATION"
          : response.status === 403
            ? "AUTHORIZATION"
            : response.status === 404
              ? "NOT_FOUND"
              : response.status === 429
                ? "RATE_LIMITED"
                : response.status >= 400 && response.status < 500
                  ? "VALIDATION"
                  : "PROVIDER";
      throw new MercadoLivreError(
        code,
        `Mercado Livre request failed (${response.status}).`,
        response.status,
      );
    }
    return response.json() as Promise<T>;
  }

  createListing(listing: MercadoLivreListing, idempotency: MercadoLivreIdempotency) {
    return this.request<MercadoLivreListing>("/items", {
      method: "POST",
      headers: { "X-Idempotency-Key": idempotency.key },
      body: JSON.stringify(listing),
    });
  }
  getStock(itemId: string) {
    return this.request<MercadoLivreStock>(`/items/${encodeURIComponent(itemId)}`);
  }
  getOrder(orderId: string) {
    return this.request<MercadoLivreOrder>(`/orders/${encodeURIComponent(orderId)}`);
  }
  getShipment(shipmentId: string) {
    return this.request<MercadoLivreShipment>(`/shipments/${encodeURIComponent(shipmentId)}`);
  }
}

export function createMercadoLivreClient(
  options: MercadoLivreClientOptions = {},
): MercadoLivreClient {
  const config = options.config ?? getMercadoLivreConfig();
  return config.accessToken
    ? new MercadoLivreHttpClient({ ...options, config })
    : new UnconfiguredMercadoLivreClient();
}

export function parseMercadoLivreNotification(
  payload: unknown,
): MercadoLivreNotification | null {
  if (!payload || typeof payload !== "object") return null;
  const value = payload as Record<string, unknown>;
  if (
    typeof value.resource !== "string" ||
    typeof value.user_id !== "string" ||
    typeof value.topic !== "string"
  ) {
    return null;
  }
  return {
    resource: value.resource,
    userId: value.user_id,
    topic: value.topic,
    applicationId: typeof value.application_id === "string" ? value.application_id : "",
    receivedAt: new Date().toISOString(),
  };
}
