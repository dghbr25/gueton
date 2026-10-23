export interface MercadoLivreOAuthConfig {
  readonly clientId?: string;
  readonly clientSecret?: string;
  readonly redirectUri?: string;
  readonly accessToken?: string;
  readonly refreshToken?: string;
  readonly userId?: string;
}

export interface MercadoLivreConfigStatus { readonly configured: boolean; readonly missing: readonly string[]; }

export function getMercadoLivreConfig(env: NodeJS.ProcessEnv = process.env): MercadoLivreOAuthConfig {
  return { clientId: env.ML_CLIENT_ID?.trim() || undefined, clientSecret: env.ML_CLIENT_SECRET?.trim() || undefined, redirectUri: env.ML_REDIRECT_URI?.trim() || undefined, accessToken: env.ML_ACCESS_TOKEN?.trim() || undefined, refreshToken: env.ML_REFRESH_TOKEN?.trim() || undefined, userId: env.ML_USER_ID?.trim() || undefined };
}

export function validateMercadoLivreConfig(env: NodeJS.ProcessEnv = process.env): MercadoLivreConfigStatus {
  const config = getMercadoLivreConfig(env);
  const missing = ["ML_CLIENT_ID", "ML_CLIENT_SECRET", "ML_REDIRECT_URI"].filter((key) => !env[key]?.trim());
  return { configured: Boolean(config.clientId && config.clientSecret && config.redirectUri), missing };
}
