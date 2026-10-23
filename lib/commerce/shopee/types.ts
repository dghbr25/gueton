export interface ShopeeVariation { readonly variationId?: string; readonly name: string; readonly sku?: string; readonly price?: number; readonly stock?: number; readonly options?: readonly string[]; }
export interface ShopeeProduct { readonly itemId?: string; readonly categoryId: number; readonly name: string; readonly description?: string; readonly price?: number; readonly stock?: number; readonly status?: string; readonly variations?: readonly ShopeeVariation[]; readonly images?: readonly string[]; }
export interface ShopeeStock { readonly itemId: string; readonly stock: number; readonly reservedStock?: number; readonly variations?: readonly ShopeeVariation[]; }
export interface ShopeeOrderItem { readonly itemId: string; readonly modelId?: string; readonly modelQuantity: number; readonly modelPrice?: number; }
export interface ShopeeOrder { readonly orderId: string; readonly orderStatus: string; readonly createTime: number; readonly updateTime?: number; readonly items: readonly ShopeeOrderItem[]; readonly currency?: string; readonly totalAmount?: number; }
export interface ShopeeShipment { readonly orderId: string; readonly trackingNumber?: string; readonly shippingCarrier?: string; readonly shipmentStatus?: string; }
export interface ShopeeWebhookEvent { readonly code: number; readonly shopId?: string; readonly itemId?: string; readonly orderSn?: string; readonly timestamp?: number; readonly raw: Readonly<Record<string, unknown>>; }
export interface ShopeeIdempotency { readonly key: string; }
