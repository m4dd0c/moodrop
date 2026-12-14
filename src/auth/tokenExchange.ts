/**
 * The ONLY place that uses the Pinterest app secret (risk R1).
 * Before public release, move these two calls behind a stateless serverless
 * function and delete the secret from the client.
 */
const TOKEN_URL = 'https://api.pinterest.com/v5/oauth/token';
const CLIENT_ID = process.env.EXPO_PUBLIC_PINTEREST_APP_ID ?? '';
const CLIENT_SECRET = process.env.EXPO_PUBLIC_PINTEREST_APP_SECRET ?? '';
/** When set, the secret lives on the proxy (server/token-proxy.ts) and never ships in the app. */
export const TOKEN_PROXY_URL = process.env.EXPO_PUBLIC_TOKEN_PROXY_URL ?? '';

export type Tokens = {
  accessToken: string;
  refreshToken: string | null;
  accessExpiresAt: number;
  refreshExpiresAt: number | null;
};

export class AuthError extends Error {
  constructor(message: string, readonly kind: 'config' | 'denied' | 'expired' | 'network') {
    super(message);
  }
}

async function post(params: Record<string, string>): Promise<Tokens> {
  if (!TOKEN_PROXY_URL && (!CLIENT_ID || !CLIENT_SECRET)) {
    throw new AuthError('Pinterest app credentials are missing. Add them to .env.local.', 'config');
  }
  let res: Response;
  try {
    res = TOKEN_PROXY_URL
      ? await fetch(TOKEN_PROXY_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(params),
        })
      : await fetch(TOKEN_URL, {
          method: 'POST',
          headers: {
            Authorization: `Basic ${btoa(`${CLIENT_ID}:${CLIENT_SECRET}`)}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: new URLSearchParams(params).toString(),
        });
  } catch {
    throw new AuthError("Couldn't reach Pinterest. Check your connection.", 'network');
  }
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const kind = res.status === 400 || res.status === 401 ? 'expired' : 'denied';
    throw new AuthError(json.message ?? `Pinterest refused the request (${res.status}).`, kind);
  }
  const now = Date.now();
  return {
    accessToken: json.access_token,
    refreshToken: json.refresh_token ?? null,
    accessExpiresAt: now + (json.expires_in ?? 0) * 1000,
    refreshExpiresAt: json.refresh_token_expires_in ? now + json.refresh_token_expires_in * 1000 : null,
  };
}

// TODO(verify): `continuous_refresh` against the live API reference.
export const exchangeCode = (code: string, redirectUri: string) =>
  post({ grant_type: 'authorization_code', code, redirect_uri: redirectUri, continuous_refresh: 'true' });

export const refreshTokens = (refreshToken: string) =>
  post({ grant_type: 'refresh_token', refresh_token: refreshToken, continuous_refresh: 'true' });
