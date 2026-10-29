import { createMercadoLivreClient, MercadoLivreHttpClient } from '@/lib/commerce/mercadolivre';
import { createShopeeClient, ShopeeHttpClient } from '@/lib/commerce/shopee';

describe('marketplace clients', () => {
  it('returns explicit NOT_CONFIGURED failures without credentials', async () => {
    await expect(createMercadoLivreClient({}).getStock('sku')).rejects.toMatchObject({ code: 'NOT_CONFIGURED' });
    await expect(createShopeeClient({}).getStock('sku')).rejects.toMatchObject({ code: 'NOT_CONFIGURED' });
  });

  it('sends Mercado Livre requests with bearer auth and idempotency', async () => {
    let requestedUrl = "";
    let requestedInit: RequestInit | undefined;
    const fetcher: typeof fetch = async (input, init) => {
      requestedUrl = String(input);
      requestedInit = init;
      return new Response(JSON.stringify({ itemId: "ML-1", availableQuantity: 3, soldQuantity: 1 }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    };
    const client = new MercadoLivreHttpClient({
      config: {
        clientId: "client",
        clientSecret: "secret",
        redirectUri: "https://example.test/callback",
        accessToken: "access-token",
        refreshToken: "",
        userId: "user",
      },
      fetch: fetcher,
      baseUrl: "https://ml.example.test",
    });

    await client.createListing({
      id: "",
      title: "Caderno Gueton",
      categoryId: "CAT-1",
      price: 59.9,
      currencyId: "BRL",
      availableQuantity: 3,
      attributes: [],
      status: "active",
    }, { key: "product:gueton-1" });

    expect(requestedUrl).toBe("https://ml.example.test/items");
    const headers = new Headers(requestedInit?.headers);
    expect(headers.get("Authorization")).toBe("Bearer access-token");
    expect(headers.get("X-Idempotency-Key")).toBe("product:gueton-1");
    expect(JSON.parse(String(requestedInit?.body))).toMatchObject({ title: "Caderno Gueton" });
  });

  it('signs Shopee requests and unwraps the provider response', async () => {
    let requestedUrl = "";
    const fetcher: typeof fetch = async (input) => {
      requestedUrl = String(input);
      return new Response(JSON.stringify({
        response: { itemId: "SH-1", stock: 7, reservedStock: 1, variations: [] },
      }), { status: 200, headers: { "Content-Type": "application/json" } });
    };
    const client = new ShopeeHttpClient({
      config: {
        partnerId: "partner",
        partnerKey: "partner-key",
        shopId: "shop",
        accessToken: "access-token",
        redirectUri: "",
      },
      fetch: fetcher,
      baseUrl: "https://shopee.example.test",
      clock: () => 1_700_000_000,
    });

    const stock = await client.getStock("123");

    expect(stock).toMatchObject({ itemId: "SH-1", stock: 7 });
    expect(requestedUrl).toContain("https://shopee.example.test/api/v2/product/get_stock_info?");
    expect(requestedUrl).toContain("partner_id=partner");
    expect(requestedUrl).toContain("shop_id=shop");
    expect(requestedUrl).toContain("timestamp=1700000000");
    expect(requestedUrl).toContain("sign=");
  });
});
