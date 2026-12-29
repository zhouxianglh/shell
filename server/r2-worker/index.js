// shell site R2 gateway: serves only the public MyWeb prefixes with hotlink protection.
const ALLOWED_HOSTS = new Set(['www.zhouxianglh.bond', 'zhouxianglh.bond']);
const ALLOWED_PREFIXES = ['MyWeb/text/', 'MyWeb/audio/', 'MyWeb/software/'];
const MIME_BY_EXT = {
  pdf: 'application/pdf',
  md: 'text/markdown; charset=utf-8',
  m4a: 'audio/mp4',
  mp3: 'audio/mpeg',
  apk: 'application/vnd.android.package-archive',
  zip: 'application/zip',
  exe: 'application/vnd.microsoft.portable-executable',
};

function textResponse(message, status) {
  return new Response(message, {
    status,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'no-store',
    },
  });
}

function isHotlinkAllowed(request) {
  const secFetchSite = (request.headers.get('sec-fetch-site') || '').toLowerCase();
  if (secFetchSite === 'cross-site') return false;
  if (secFetchSite === 'same-origin' || secFetchSite === 'none') return true;

  const origin = request.headers.get('origin');
  if (origin) {
    try {
      const u = new URL(origin);
      if (u.protocol !== 'https:' || !ALLOWED_HOSTS.has(u.hostname)) return false;
    } catch {
      return false;
    }
  }

  const referer = request.headers.get('referer');
  if (!referer) return true; // direct URL / bookmark / curl, same policy as the old Nginx rule
  try {
    const u = new URL(referer);
    return u.protocol === 'https:' && ALLOWED_HOSTS.has(u.hostname);
  } catch {
    return false;
  }
}

function mimeFor(key) {
  const base = key.slice(key.lastIndexOf('/') + 1);
  const dot = base.lastIndexOf('.');
  const ext = dot >= 0 ? base.slice(dot + 1).toLowerCase() : '';
  return MIME_BY_EXT[ext] || 'application/octet-stream';
}

function parseRange(header, size) {
  if (!header) return null;
  if (!header.toLowerCase().startsWith('bytes=')) return { invalid: true };
  const spec = header.slice(6).split(',')[0].trim();
  if (!spec.includes('-')) return { invalid: true };
  const idx = spec.indexOf('-');
  const left = spec.slice(0, idx).trim();
  const right = spec.slice(idx + 1).trim();
  let start;
  let end;
  if (left === '') {
    const suffix = Number(right);
    if (!Number.isInteger(suffix) || suffix <= 0) return { invalid: true };
    start = Math.max(0, size - suffix);
    end = size - 1;
  } else {
    start = Number(left);
    end = right === '' ? size - 1 : Number(right);
    if (!Number.isInteger(start) || !Number.isInteger(end)) return { invalid: true };
    if (start < 0 || start >= size || end < start) return { invalid: true };
    end = Math.min(end, size - 1);
  }
  return { start, end, offset: start, length: end - start + 1 };
}

function objectHeaders(key, meta, extra) {
  const filename = key.slice(key.lastIndexOf('/') + 1);
  const isSoftware = key.startsWith('MyWeb/software/');
  const headers = new Headers({
    'Content-Type': mimeFor(key),
    'Accept-Ranges': 'bytes',
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': isSoftware
      ? 'public, max-age=31536000, immutable'
      : 'public, max-age=604800',
    'Content-Disposition': (isSoftware ? 'attachment' : 'inline') + "; filename*=UTF-8''" + encodeURIComponent(filename),
    'ETag': '"' + String(meta.etag || '').replace(/"/g, '') + '"',
  });
  if (meta.uploaded) headers.set('Last-Modified', new Date(meta.uploaded).toUTCString());
  if (extra) {
    for (const [k, v] of Object.entries(extra)) headers.set(k, v);
  }
  return headers;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return textResponse('Method Not Allowed', 405);
    }
    if (!isHotlinkAllowed(request)) {
      return textResponse('Hotlink forbidden', 403);
    }
    if (!url.pathname.startsWith('/r2/')) {
      return textResponse('Not Found', 404);
    }

    let rel;
    try {
      rel = decodeURIComponent(url.pathname.slice(4));
    } catch {
      return textResponse('Bad Request', 400);
    }
    if (!rel || rel.includes('\0') || rel.includes('\\')) {
      return textResponse('Bad Request', 400);
    }
    const segments = rel.split('/');
    if (segments.some((s) => s === '' || s === '.' || s === '..')) {
      return textResponse('Bad Request', 400);
    }
    const key = 'MyWeb/' + rel;
    if (!ALLOWED_PREFIXES.some((p) => key.startsWith(p))) {
      return textResponse('Not Found', 404);
    }

    const rangeHeader = request.headers.get('range');
    const cache = caches.default;
    const cacheKey = new Request(url.origin + url.pathname, { method: 'GET' });

    try {
      if (request.method === 'GET' && !rangeHeader) {
        const cached = await cache.match(cacheKey);
        if (cached) return cached;

        const obj = await env.BUCKET.get(key);
        if (!obj) return textResponse('Not Found', 404);
        const headers = objectHeaders(key, obj);
        headers.set('Content-Length', String(obj.size));
        const response = new Response(obj.body, { status: 200, headers });
        ctx.waitUntil(cache.put(cacheKey, response.clone()));
        return response;
      }

      const meta = await env.BUCKET.head(key);
      if (!meta) return textResponse('Not Found', 404);

      if (request.method === 'HEAD') {
        const headers = objectHeaders(key, meta);
        headers.set('Content-Length', String(meta.size));
        return new Response(null, { status: 200, headers });
      }

      const range = parseRange(rangeHeader, meta.size);
      if (range && range.invalid) {
        return new Response(null, {
          status: 416,
          headers: {
            'Content-Range': 'bytes */' + meta.size,
            'Accept-Ranges': 'bytes',
            'Cache-Control': 'no-store',
          },
        });
      }
      if (!range) {
        const obj = await env.BUCKET.get(key);
        if (!obj) return textResponse('Not Found', 404);
        const headers = objectHeaders(key, obj);
        headers.set('Content-Length', String(obj.size));
        return new Response(obj.body, { status: 200, headers });
      }

      const obj = await env.BUCKET.get(key, {
        range: { offset: range.offset, length: range.length },
      });
      if (!obj) return textResponse('Not Found', 404);
      const headers = objectHeaders(key, meta, {
        'Content-Range': 'bytes ' + range.start + '-' + range.end + '/' + meta.size,
        'Content-Length': String(range.length),
      });
      return new Response(obj.body, { status: 206, headers });
    } catch (err) {
      console.error('R2 gateway error', err && err.stack ? err.stack : err);
      return textResponse('Internal Server Error', 500);
    }
  },
};