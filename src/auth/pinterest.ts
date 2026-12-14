import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import { WallpaperEngine } from '../../modules/wallpaper-engine';
import { AuthError, exchangeCode, refreshTokens, TOKEN_PROXY_URL, Tokens } from './tokenExchange';

WebBrowser.maybeCompleteAuthSession();

const discovery = {
  authorizationEndpoint: 'https://www.pinterest.com/oauth/',
  tokenEndpoint: 'https://api.pinterest.com/v5/oauth/token',
};

// Must match the URI registered in the Pinterest developer portal EXACTLY, trailing slash included:
// the token endpoint answers 403 (code 29) for any other spelling (risk R5).
export const redirectUri = 'moodrop://oauth/';

const persist = (t: Tokens) =>
  WallpaperEngine.saveTokens(t.accessToken, t.refreshToken, t.accessExpiresAt, t.refreshExpiresAt);

/** The background worker refreshes tokens natively, so it needs a way to do that too (risk R1). */
export async function handOverCredentials(clientId: string): Promise<void> {
  if (TOKEN_PROXY_URL) await WallpaperEngine.saveTokenProxy(TOKEN_PROXY_URL);
  else await WallpaperEngine.saveClientCredentials(clientId, process.env.EXPO_PUBLIC_PINTEREST_APP_SECRET ?? '');
}

/** Resolves true when connected, false when the user cancelled. Throws AuthError otherwise. */
export async function signIn(): Promise<boolean> {
  const clientId = process.env.EXPO_PUBLIC_PINTEREST_APP_ID;
  if (!clientId) throw new AuthError('Pinterest app ID is missing.', 'config');

  const request = new AuthSession.AuthRequest({
    clientId,
    redirectUri,
    responseType: AuthSession.ResponseType.Code,
    usePKCE: false,
    // Pinterest expects comma-separated scopes, so bypass the space-joined `scopes` option.
    extraParams: { scope: 'boards:read,pins:read' },
  });
  const result = await request.promptAsync(discovery);

  if (result.type === 'cancel' || result.type === 'dismiss') return false;
  if (result.type === 'error' || result.type !== 'success') {
    throw new AuthError(result.type === 'error' ? result.params?.error_description ?? 'Access was denied.' : 'Sign-in failed.', 'denied');
  }
  await persist(await exchangeCode(result.params.code, redirectUri));
  // The background worker refreshes tokens natively, so it needs the credentials too (risk R1).
  await handOverCredentials(clientId);
  return true;
}

/** Returns a usable access token, refreshing if it's about to expire. Throws AuthError('expired') if reconnect is needed. */
export async function getAccessToken(): Promise<string> {
  const s = await WallpaperEngine.getAuthState();
  if (!s.connected || !s.accessToken) throw new AuthError('Not connected to Pinterest.', 'expired');
  if (s.accessExpiresAt - Date.now() > 60_000) return s.accessToken;
  if (!s.refreshToken) throw new AuthError('Pinterest needs you to reconnect.', 'expired');
  try {
    const t = await refreshTokens(s.refreshToken);
    await persist(t);
    return t.accessToken;
  } catch (e) {
    if (e instanceof AuthError && e.kind === 'network') throw e;
    await WallpaperEngine.clearAll();
    throw new AuthError('Pinterest needs you to reconnect. Tap to sign in again.', 'expired');
  }
}
