/**
 * Moodrop token proxy (Cloudflare Worker). Keeps the Pinterest app secret off the device (risk R1).
 *
 * Stateless: it forwards an OAuth code exchange or a refresh to Pinterest, adds the Basic auth
 * header, and returns Pinterest's response. It stores nothing and logs nothing.
 *
 * Deploy:
 *   cd server && npx wrangler deploy
 *   npx wrangler secret put PINTEREST_APP_ID
 *   npx wrangler secret put PINTEREST_APP_SECRET
 * Then set EXPO_PUBLIC_TOKEN_PROXY_URL to the worker URL and remove EXPO_PUBLIC_PINTEREST_APP_SECRET.
 */
export interface Env {
  PINTEREST_APP_ID: string;
  PINTEREST_APP_SECRET: string;
}

const TOKEN_URL = 'https://api.pinterest.com/v5/oauth/token';
const ALLOWED_GRANTS = new Set(['authorization_code', 'refresh_token']);
const ALLOWED_FIELDS = ['grant_type', 'code', 'redirect_uri', 'refresh_token', 'continuous_refresh'];

const json = (body: unknown, status: number) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method !== 'POST') return json({ message: 'Method not allowed' }, 405);

    let input: Record<string, unknown>;
    try {
      input = await request.json();
    } catch {
      return json({ message: 'Invalid JSON' }, 400);
    }
    if (typeof input.grant_type !== 'string' || !ALLOWED_GRANTS.has(input.grant_type)) {
      return json({ message: 'Unsupported grant_type' }, 400);
    }

    const form = new URLSearchParams();
    for (const key of ALLOWED_FIELDS) {
      const v = input[key];
      if (typeof v === 'string') form.set(key, v);
    }

    const upstream = await fetch(TOKEN_URL, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${btoa(`${env.PINTEREST_APP_ID}:${env.PINTEREST_APP_SECRET}`)}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: form.toString(),
    });
    return new Response(await upstream.text(), {
      status: upstream.status,
      headers: { 'Content-Type': 'application/json' },
    });
  },
};
