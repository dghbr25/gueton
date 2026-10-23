/** Contracts for freight quotes. This module deliberately makes no network calls. */
export type ShippingQuoteStatus = "quoted" | "unavailable";
export interface Address { readonly postalCode: string; readonly state: string; readonly city: string; readonly country: "BR"; }
export interface ShippingQuoteRequest { readonly originPostalCode: string; readonly destination: Address; readonly weightInGrams: number; readonly lengthInCm: number; readonly widthInCm: number; readonly heightInCm: number; }
export interface ShippingQuote { readonly providerQuoteId?: string; readonly serviceCode?: string; readonly serviceName?: string; readonly amountInCents?: number; readonly deliveryDays?: number; readonly status: ShippingQuoteStatus; readonly error?: { readonly code: string; readonly message: string }; }
export interface ShippingProvider { quote(request: ShippingQuoteRequest): Promise<ShippingQuote[]>; }
export class ShippingProviderNotConfiguredError extends Error {
  readonly code = "SHIPPING_PROVIDER_NOT_CONFIGURED";
  constructor() { super("Shipping provider is not configured for this environment."); }
}
export class UnconfiguredShippingProvider implements ShippingProvider {
  async quote(request: ShippingQuoteRequest): Promise<ShippingQuote[]> {
    void request;
    return [{ status: "unavailable", error: { code: "SHIPPING_PROVIDER_NOT_CONFIGURED", message: new ShippingProviderNotConfiguredError().message } }];
  }
}



