export type MercadoLivreListingStatus = "active" | "paused" | "closed" | "under_review";
export interface MercadoLivreAttribute { readonly id: string; readonly name?: string; readonly valueId?: string; readonly valueName?: string; }
export interface MercadoLivreCategory { readonly id: string; readonly name: string; readonly pathFromRoot?: readonly MercadoLivreCategory[]; }
export interface MercadoLivreListing { readonly id?: string; readonly title: string; readonly categoryId: string; readonly price: number; readonly currencyId: "BRL"; readonly availableQuantity: number; readonly attributes?: readonly MercadoLivreAttribute[]; readonly status?: MercadoLivreListingStatus; }
export interface MercadoLivreStock { readonly itemId: string; readonly availableQuantity: number; readonly soldQuantity?: number; }
export interface MercadoLivreOrder { readonly id: string; readonly status: string; readonly dateCreated: string; readonly totalAmount: number; readonly currencyId: string; readonly buyerId?: string; readonly itemIds: readonly string[]; }
export interface MercadoLivreShipment { readonly id: string; readonly status: string; readonly trackingNumber?: string; readonly logisticType?: string; }
export interface MercadoLivreNotification { readonly resource: string; readonly userId: string; readonly topic: string; readonly applicationId?: string; readonly receivedAt?: string; }
export interface MercadoLivreIdempotency { readonly key: string; }
