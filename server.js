import http from 'node:http';
import zlib from 'node:zlib';
import { config } from './src/config.js';
import { sourcesPayload, trending } from './src/api.js';

function corsHeaders(req) {
  const origin = req.headers.origin;
  const allow = origin && origin === config.allowedOrigin ? origin : config.allowedOrigin;
  return {
    'access-control-allow-origin': allow,
    'access-control-allow-methods': 'GET, HEAD, OPTIONS',
    'access-control-allow-headers': 'content-type, x-api-key',
    'access-control-max-age': '86400',
    vary: 'Origin',
  };
}

function send(req, res, status, payload, extra = {}) {
  const body = Buffer.from(JSON.stringify(payload));
  const headers = {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    ...corsHeaders(req),
    ...extra,
  };
  const acceptsGzip = String(req.headers['accept-encoding'] || '').includes('gzip');
  if (acceptsGzip && body.length > 1024) {
    const gz = zlib.gzipSync(body);
    headers['content-encoding'] = 'gzip';
    headers['content-length'] = gz.length;
    res.writeHead(status, headers);
    if (req.method === 'HEAD') res.end();
    else res.end(gz);
    return;
  }
  headers['content-length'] = body.length;
  res.writeHead(status, headers);
  if (req.method === 'HEAD') res.end();
  else res.end(body);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const path = url.pathname.replace(/\/+$/, '') || '/';

  if (req.method === 'OPTIONS') {
    res.writeHead(204, corsHeaders(req));
    res.end();
    return;
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    send(req, res, 405, { success: false, error: 'Method not allowed' });
    return;
  }
  if (path === '/health') {
    send(req, res, 200, {
      status: 'ok',
      service: 'whats-trending',
      version: config.version,
      time: new Date().toISOString(),
    });
    return;
  }
  if (!path.startsWith('/api/v1/')) {
    send(req, res, 404, { success: false, error: 'Not found' });
    return;
  }
  if (config.token && req.headers['x-api-key'] !== config.token) {
    send(req, res, 401, { success: false, error: 'Unauthorized' });
    return;
  }
  if (path === '/api/v1/sources') {
    send(req, res, 200, sourcesPayload());
    return;
  }
  if (path === '/api/v1/trending') {
    const source = String(url.searchParams.get('source') || '');
    const region = String(url.searchParams.get('region') || 'US').toUpperCase();
    const limit = Math.min(config.maxItems, Math.max(1, Number(url.searchParams.get('limit') || config.maxItems)));
    try {
      const data = await trending(source, region, limit);
      send(req, res, 200, data);
    } catch (err) {
      send(req, res, err.status || 502, {
        success: false,
        source,
        region,
        error: err.message || 'Upstream error',
      });
    }
    return;
  }
  send(req, res, 404, { success: false, error: 'Not found' });
});

server.listen(config.port, () => {
  console.log(`whats-trending service on :${config.port}`);
});
