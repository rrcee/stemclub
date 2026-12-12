// The public website retains its original Vercel project and domain; the
// editor's server-side secrets and storage live on the club's separate API.
export const EDITOR_BACKEND = 'https://stem-club-editor-api.vercel.app/api/editor';
const maxSize = 3_100_000;
const send = (res, status, error) => {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.end(JSON.stringify({ error }));
};
export default async function proxyEditor(req, res, backend = EDITOR_BACKEND) {
  if (!['GET','POST'].includes(req.method)) return send(res,405,'Method not allowed.');
  const url = new URL(req.url, 'http://localhost');
  const endpoint = new URL(backend);
  for (const key of ['session','photo']) {
    if (url.searchParams.has(key)) endpoint.searchParams.set(key, url.searchParams.get(key));
  }
  const headers = { Accept:'application/json' };
  const cookie = String(req.headers.cookie || '').split(';').map(part => part.trim()).find(part => part.startsWith('stem_editor='));
  if (cookie) headers.Cookie = cookie;
  let body;
  if (req.method === 'POST') {
    let validOrigin = false;
    try {
      const origin = new URL(req.headers.origin);
      validOrigin = origin.host === req.headers.host && ['https:','http:'].includes(origin.protocol);
    } catch {}
    if (!validOrigin || !req.headers['content-type']?.startsWith('application/json')) return send(res,403,'Request must originate from this website.');
    headers['Content-Type'] = 'application/json';
    headers.Origin = endpoint.origin;
    if (req.body !== undefined) body = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
    else {
      const chunks = []; let size = 0;
      for await (const chunk of req) {
        size += chunk.length;
        if (size > maxSize) return send(res,413,'Request too large.');
        chunks.push(chunk);
      }
      body = Buffer.concat(chunks).toString('utf8');
    }
    if (Buffer.byteLength(body) > maxSize) return send(res,413,'Request too large.');
  }
  try {
    const result = await fetch(endpoint, { method:req.method,headers,body,cache:'no-store',redirect:'error',signal:AbortSignal.timeout(25_000) });
    const bytes = Buffer.from(await result.arrayBuffer());
    res.statusCode = result.status;
    res.setHeader('Content-Type',result.headers.get('content-type') || 'application/json; charset=utf-8');
    res.setHeader('Cache-Control',result.headers.get('cache-control') || 'no-store');
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('X-Robots-Tag','noindex, nofollow');
    const setCookie = result.headers.get('set-cookie');
    if (setCookie) res.setHeader('Set-Cookie',setCookie);
    return res.end(bytes);
  } catch {
    return send(res,502,'The editor service is temporarily unavailable. Please try again.');
  }
}
