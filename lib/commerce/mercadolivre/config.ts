export interface MercadoLivreOAuthConfig {
  readonly clientId: string;
  readonly clientSecret: string;
  readonly redirectUri: string;
  readonly accessToken: string;
  readonly refreshToken: string;
  readonly userId: string;
}

export interface MercadoLivreConfigStatus { readonly configured: boolean; readonly missing: readonly string[]; }

export function getMercadoLivreConfig(env: NodeJS.ProcessEnv = process.env): MercadoLivreOAuthConfig {
  return {
    clientId: value(env.ML_CLIENT_ID),
    clientSecret: value(env.ML_CLIENT_SECRET),
    redirectUri: value(env.ML_REDIRECT_URI),
    accessToken: value(env.ML_ACCESS_TOKEN),
    refreshToken: value(env.ML_REFRESH_TOKEN),
    userId: value(env.ML_USER_ID),
  };
}

export function validateMercadoLivreConfig(env: NodeJS.ProcessEnv = process.env): MercadoLivreConfigStatus {
  const config = getMercadoLivreConfig(env);
  const missing = ["ML_CLIENT_ID", "ML_CLIENT_SECRET", "ML_REDIRECT_URI"].filter(
    (key) => !value(env[key]),
  );
  return { configured: Boolean(config.clientId && config.clientSecret && config.redirectUri), missing };
}

function value(input: string | undefined): string {
  return input?.trim() ?? "";
}
