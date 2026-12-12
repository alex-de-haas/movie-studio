import { createHostySessionResponse } from '@hosty-sdk/app/session/server';
import { createHostyUiResponse } from '@hosty-sdk/app/ui/server';
import { SAVE_CONTRACT } from '../src/persistence/saveContract.ts';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openDatabase } from './database.mjs';
import { createAuth } from './auth.mjs';

export function createStudioServer({ dataDir, staticDir = 'dist', env = process.env, requestFetch } = {}) {
  const auth = createAuth(env, requestFetch);
  if (auth.managed && !dataDir && !env.HOSTY_APP_DATA_DIR) throw new Error('HOSTY_APP_DATA_DIR is required for Hosty execution.');
  const database = openDatabase(dataDir || env.HOSTY_APP_DATA_DIR || resolve('.data'));
  const root = resolve(staticDir);
  const server = createServer(async (req, res) => {

    const json = (status, body) => { res.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' }); res.end(JSON.stringify(body)); };
    try {
      const url = new URL(req.url, 'http://localhost');
      if (url.pathname === '/health') return json(200, { status: 'ok', saveContract: SAVE_CONTRACT });
      if (url.pathname.startsWith('/api/')) {
        if (!['GET', 'POST', 'PUT'].includes(req.method)) return json(405, { error: 'Method not allowed.' });
        const isUi = auth.managed && url.pathname.startsWith('/api/hosty/ui/');
        const isExchange = auth.managed && url.pathname === '/api/auth/app-code';
        if (req.method !== 'GET') {
          if (isExchange || isUi) {
            let origin;
            try { origin = new URL(req.headers.origin); } catch { return json(403, { error: 'Origin required.' }); }
            if (origin.host !== req.headers.host || !['https:', 'http:'].includes(origin.protocol) ||
                origin.origin !== req.headers.origin || req.headers['sec-fetch-site'] === 'cross-site' ||
                req.headers['content-type']?.split(';')[0].trim() !== 'application/json') {
              return json(403, { error: 'Same-origin JSON required.' });
            }
          } else {
            // Custom header and same-origin requests prevent cookie-authenticated CSRF.
            if (req.headers['x-studio-request'] !== '1' || !req.headers['content-type']?.startsWith('application/json')) return json(403, { error: 'Invalid request origin or content type.' });
            if (req.headers['sec-fetch-site'] === 'cross-site') return json(403, { error: 'Cross-site writes are not allowed.' });
          }
        }
        let body;
        if (req.method !== 'GET') {
          let length = 0; const chunks = [];
          for await (const chunk of req) { length += chunk.length; if (length > 16 * 1024 * 1024) throw Object.assign(new Error('Save exceeds 16 MB.'), { status: 413 }); chunks.push(chunk); }
          try { body = JSON.parse(Buffer.concat(chunks).toString()); } catch { return json(400, { error: 'Invalid JSON.' }); }
        }
        if (isExchange && req.method === 'POST') return json(200, await auth.exchange(body, req, res));
        if (auth.managed && (isUi || (url.pathname === '/api/hosty/session' && req.method === 'GET'))) {
          const token = auth.credential(req);
          const session = await auth.session(token);
          const result = isUi
            ? await createHostyUiResponse(new Request(url, { method: req.method, headers: req.headers,
                body: body === undefined ? undefined : JSON.stringify(body) }), { session, token }, auth.options)
            : await createHostySessionResponse(session, await auth.recovery(), { ...auth.options, signal: AbortSignal.timeout(2500) });
          res.writeHead(result.status, Object.fromEntries(result.headers));
          return res.end(Buffer.from(await result.arrayBuffer()));
        }
        const owner = await auth.owner(req);
        if (auth.managed && req.method === 'PUT' && body?.ownerId !== owner) {
          return json(409, { error: 'The signed-in player changed. Export your changes before reloading.' });
        }
        if (url.pathname === '/api/workspace' && req.method === 'GET') return json(200, { ...database.read(owner), ...(auth.managed ? { ownerId: owner } : {}), saveContract: SAVE_CONTRACT });
        if (url.pathname === '/api/workspace' && req.method === 'PUT') {
          if (body?.saveContract !== SAVE_CONTRACT) return json(409, { code: 'SAVE_CONTRACT_MISMATCH', error: 'The interface and save server are different versions. Export unsaved changes before updating and reloading the game.' });
          if (!Number.isSafeInteger(body?.revision) || body.revision < 0 || typeof body.mutationId !== 'string' || !/^[\w-]{1,100}$/.test(body.mutationId)) return json(400, { error: 'Invalid save revision.' });
          return json(200, database.save(owner, body.revision, body.workspace, body.mutationId));
        }
        return json(404, { error: 'Unknown API endpoint.' });
      }
      if (req.method !== 'GET' && req.method !== 'HEAD') return json(405, { error: 'Method not allowed.' });
      let path = resolve(root, `.${decodeURIComponent(url.pathname)}`);
      if (path !== root && !path.startsWith(root + sep)) return json(404, { error: 'Not found.' });
      if (!extname(path)) path = resolve(root, 'index.html');
      let content = await readFile(path);
      if (auth.managed && path === resolve(root, 'index.html')) {
        content = content.toString().replace('<head>', '<head><meta name="hosty-managed" content="true">');
      }
      const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.woff2': 'font/woff2' };
      res.writeHead(200, { 'content-type': types[extname(path)] || 'application/octet-stream', 'cache-control': extname(path) === '.html' ? 'no-cache' : 'public, max-age=3600', 'referrer-policy': 'no-referrer', 'x-content-type-options': 'nosniff' });
      res.end(req.method === 'HEAD' ? undefined : content);
    } catch (error) {
      const status = error.name === 'ZodError' ? 400 : error.code === 'ENOENT' ? 404 : error.status || 500;
      json(status, { ...(['SAVE_SCHEMA_MISMATCH', 'SAVE_CONTRACT_MISMATCH'].includes(error.code) ? { code: error.code } : {}), error: status === 400 ? 'Invalid or incompatible save data.' : status === 500 ? 'Could not save or load application data. Retry without closing the game.' : error.message, ...(status === 401 ? { code: error.code } : {}) });
    }
  });
  server.on('close', () => database.close());
  return server;
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const server = createStudioServer();
  const port = Number(process.env.PORT || process.env.HOSTY_PORT_HTTP || 4173);
  server.listen(port, process.env.HOST || '127.0.0.1', () => console.log(`Movie Studio listening on port ${port}`));
  for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => server.close());
}
