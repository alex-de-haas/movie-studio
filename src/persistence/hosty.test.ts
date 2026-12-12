import { describe, expect, it } from 'vitest';
// @ts-expect-error The API is a native Node ES module.
import { createAuth } from '../../server/auth.mjs';

const env = {
  HOSTY_APP_ID: 'com.haas.movie-studio',
  HOSTY_CORE_ORIGIN: 'https://core.test',
  HOSTY_CORE_PUBLIC_ORIGIN: 'https://public.test',
  HOSTY_APP_SERVICE_TOKEN: 'test-service'
};
const identity = { active: true, appId: env.HOSTY_APP_ID, userId: 'player' };
const proof = { code: 'one-use', codeVerifier: 'a'.repeat(43) };
const req = { headers: { authorization: 'Bearer test-grant', cookie: 'movie_studio_identity=stale' }, socket: { encrypted: true } };

describe('Hosty sign-in', () => {
  it('exchanges PKCE with service credentials, validates the grant, then sets a cookie', async () => {
    const paths: string[] = [];
    const auth = createAuth(env, async (url: URL, options: RequestInit) => {
      paths.push(url.pathname);
      expect(options.redirect).toBe('error');
      if (url.pathname.endsWith('/protocol')) return Response.json({ version: 2 });
      expect(options.headers).toMatchObject({ authorization: 'Bearer test-service' });
      if (url.pathname.endsWith('/token')) {
        expect(JSON.parse(String(options.body))).toEqual(proof);
        return Response.json({ accessToken: 'test-grant', expiresInSeconds: 100 });
      }
      expect(JSON.parse(String(options.body))).toEqual({ accessToken: 'test-grant' });
      return Response.json(identity);
    });
    let cookie = '';
    await auth.exchange(proof, req, { setHeader: (_key: string, value: string) => { cookie = value; } });
    expect(paths).toEqual(['/api/auth/apps/protocol', '/api/auth/apps/token', '/api/auth/apps/revalidate']);
    expect(cookie).toContain('HttpOnly');
    expect(cookie).toContain('Max-Age=100; SameSite=None; Secure');
    expect(await auth.owner(req)).toBe('player');
  });
  it('rejects missing proof, malformed cookies and unverifiable protocol metadata', async () => {
    const auth = createAuth(env, async () => Response.json({ version: 1 }));
    await expect(auth.exchange({ code: proof.code }, req, {})).rejects.toMatchObject({ status: 400 });
    await expect(auth.exchange(proof, req, {})).rejects.toMatchObject({ status: 503 });
    await expect(auth.owner({ headers: { cookie: 'movie_studio_identity=%ZZ' } })).rejects.toMatchObject({ status: 401 });
  });
  it('does not open a shared local save when managed credentials are missing or incomplete', async () => {
    expect(await createAuth({}).owner({ headers: {} })).toBe('local');
    await expect(createAuth({ MOVIE_STUDIO_REQUIRE_HOSTY: '1' }).owner({ headers: {} })).rejects.toMatchObject({ status: 401 });
    await expect(createAuth(env, async () => Response.json({ active: true, userId: 'player' })).owner(req)).rejects.toMatchObject({ status: 503 });
    await expect(createAuth(env, async () => Response.json({ ...identity, activityRequired: true, activeUntil: null })).owner(req)).rejects.toMatchObject({ status: 401, code: 'reauth_required' });
  });
});
