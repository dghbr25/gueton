export interface IntegrationConfig { readonly paymentGatewayConfigured: boolean; readonly shippingProviderConfigured: boolean; }

/** Reads presence only; never returns or logs secret values. */
export function validateIntegrationConfig(env: NodeJS.ProcessEnv = process.env): IntegrationConfig {
  return {
    paymentGatewayConfigured: isConfigured(env.PAYMENT_GATEWAY_PROVIDER, env.PAYMENT_GATEWAY_API_KEY),
    shippingProviderConfigured: isConfigured(env.SHIPPING_PROVIDER, env.SHIPPING_PROVIDER_API_KEY),
  };
}
function isConfigured(provider: string | undefined, credential: string | undefined): boolean {
  return Boolean(provider?.trim() && credential?.trim());
}
