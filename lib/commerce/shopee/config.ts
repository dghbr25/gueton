export interface ShopeeConfig { readonly partnerId: string; readonly partnerKey: string; readonly shopId: string; readonly accessToken: string; readonly redirectUri: string; }
export interface ShopeeConfigStatus { readonly configured: boolean; readonly missing: readonly string[]; }
export function getShopeeConfig(env: NodeJS.ProcessEnv = process.env): ShopeeConfig {
  return {
    partnerId: value(env.SHOPEE_PARTNER_ID),
    partnerKey: value(env.SHOPEE_PARTNER_KEY),
    shopId: value(env.SHOPEE_SHOP_ID),
    accessToken: value(env.SHOPEE_ACCESS_TOKEN),
    redirectUri: value(env.SHOPEE_REDIRECT_URI),
  };
}
export function validateShopeeConfig(env: NodeJS.ProcessEnv = process.env): ShopeeConfigStatus {
  const keys = ["SHOPEE_PARTNER_ID", "SHOPEE_PARTNER_KEY", "SHOPEE_SHOP_ID", "SHOPEE_ACCESS_TOKEN"];
  return { configured: keys.every((key) => Boolean(value(env[key]))), missing: keys.filter((key) => !value(env[key])) };
}
function value(input: string | undefined): string {
  return input?.trim() ?? "";
}
