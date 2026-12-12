import { isValidCodeVerifier } from '@hosty-sdk/app/app-code';
import { readAppContinuity } from '@hosty-sdk/app/continuity';

const cookieName = 'movie_studio_identity';
const failure = (status, message, code) => Object.assign(new Error(message), { status, code });
const unavailable = () => failure(503, 'Hosty is temporarily unavailable. Retry without closing your game.');
const expired = () => failure(401, 'Open the application through Hosty to sign in.', 'app_session_expired');

function credential(req) {
  const bearer = /^Bearer\s+(\S+)$/i.exec(req.headers.authorization || '');
  if (bearer) return bearer[1];
  const raw = req.headers.cookie?.split(';').map(value => value.trim())
    .find(value => value.startsWith(cookieName + '='))?.slice(cookieName.length + 1);
  try { return raw ? decodeURIComponent(raw) : null; } catch { return null; }
}

export function createAuth(env = process.env, requestFetch = fetch) {
  const managed = Boolean(env.HOSTY_APP_ID || env.HOSTY_CORE_ORIGIN || env.HOSTY_APP_SERVICE_TOKEN ||
    env.HOSTY_CORE_PUBLIC_ORIGIN || env.MOVIE_STUDIO_REQUIRE_HOSTY === '1');
  const appId = 'com.haas.movie-studio';
  const options = { appId, coreOrigin: env.HOSTY_CORE_ORIGIN, serviceToken: env.HOSTY_APP_SERVICE_TOKEN };

  async function core(path, body) {
    if (env.HOSTY_APP_ID !== appId || !options.coreOrigin || !options.serviceToken) {
      throw failure(503, 'Hosty identity configuration is missing or incorrect.');
    }
    const post = body !== undefined;
    let response;
    try {
      response = await requestFetch(new URL('/api/auth/apps/' + path, options.coreOrigin), {
        method: post ? 'POST' : 'GET', redirect: 'error', cache: 'no-store',
        headers: post ? { 'content-type': 'application/json', authorization: 'Bearer ' + options.serviceToken } : { accept: 'application/json' },
        body: JSON.stringify(body), signal: AbortSignal.timeout(2500)
      });
    } catch { throw unavailable(); }
    const result = await response.json().catch(() => null);
    if (response.status === 401) {
      if (result?.code === 'reauth_required' || result?.error?.code === 'reauth_required') {
        throw failure(401, 'Sign in again to continue.', 'reauth_required');
      }
      throw expired();
    }
    if (response.status === 403) throw failure(403, 'Access to this application was denied.');
    if (!response.ok || !result || typeof result !== 'object') throw unavailable();
    return result;
  }

  async function protocol() {
    if ((await core('protocol')).version !== 2) throw unavailable();
    return 2;
  }

  async function validate(token) {
    if (!token) throw expired();
    const identity = await core('revalidate', { accessToken: token });
    if (identity.active === false) throw expired();
    if (identity.active !== true || typeof identity.userId !== 'string' || !identity.userId.trim() || !identity.appId) throw unavailable();
    if (identity.appId !== appId) throw failure(403, 'Identity belongs to a different application.');
    return { userId: identity.userId, hostRole: identity.hostRole ?? null,
      activeUntil: identity.activeUntil ?? null, activityRequired: identity.activityRequired === true,
      continuity: readAppContinuity(identity.continuity) };
  }

  return {
    managed, options, credential,
    async recovery() {
      return { appId, corePublicOrigin: env.HOSTY_CORE_PUBLIC_ORIGIN || null, appAuthProtocol: await protocol() };
    },
    async session(token) {
      if (!token) return { status: 'not-present' };
      try { return { status: 'active', identity: await validate(token) }; }
      catch (error) {
        return { status: error.status === 403 ? 'forbidden' : error.status === 401 ? 'expired' : 'unavailable',
          error: { status: error.status || 503, code: error.code || 'app_session_revalidation_failed', message: error.message } };
      }
    },
    async exchange(body, req, res) {
      if (!managed || typeof body?.code !== 'string' || !body.code.trim() || !isValidCodeVerifier(body.codeVerifier)) {
        throw failure(400, 'A sign-in code and proof are required.');
      }
      await protocol();
      const { accessToken, expiresInSeconds } = await core('token', { code: body.code, codeVerifier: body.codeVerifier });
      if (typeof accessToken !== 'string' || !accessToken || !Number.isFinite(expiresInSeconds) || expiresInSeconds < 1) throw unavailable();
      const identity = await validate(accessToken);
      const secure = req.headers['x-forwarded-proto']?.split(',')[0].trim() === 'https' || Boolean(req.socket.encrypted);
      res.setHeader('Set-Cookie', cookieName + '=' + encodeURIComponent(accessToken) +
        '; Path=/; HttpOnly; Max-Age=' + Math.floor(expiresInSeconds) + '; SameSite=' + (secure ? 'None; Secure' : 'Lax'));
      return { accessToken, expiresInSeconds, activeUntil: identity.activeUntil, continuity: identity.continuity };
    },
    async owner(req) {
      if (!managed) return 'local';
      const identity = await validate(credential(req));
      if (identity.activityRequired && !(Date.parse(identity.activeUntil) > Date.now())) {
        throw failure(401, 'Sign in again to continue.', 'reauth_required');
      }
      return identity.userId;
    }
  };
}
