import { createHmac, timingSafeEqual, randomBytes } from 'node:crypto';
import { readContent, publishContent, uploadImage, getLocalPhoto, storageReady, Conflict } from '../server/storage.js';
import { validateDraft } from '../server/validation.js';
import { reserveShortcutAttempt } from '../server/shortcut-rate-limit.js';
import proxyEditor from '../server/editor-proxy.js';

const cookie = 'stem_editor';
const attempts = new Map();
const duration = 8 * 60 * 60;
const pinDuration = 5 * 60;
const configured = () => Boolean(process.env.EDITOR_PASSCODE && /^[0-9]{4}$/.test(process.env.EDITOR_SHORTCUT_PIN || '') && process.env.EDITOR_SESSION_SECRET?.length >= 32 && storageReady());
const safeEqual = (a, b) => {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && timingSafeEqual(x, y);
};
const signature = value => createHmac('sha256', process.env.EDITOR_SESSION_SECRET).update(value).digest('base64url');
// A single cookie carries either a short-lived PIN challenge or a full session.
// The signed purpose prevents a PIN-only or pre-upgrade cookie from authorizing edits.
function hasSession(req, purpose) {
  if (!configured()) return false;
  const token = (req.headers.cookie || '').split(';').map(x => x.trim()).find(x => x.startsWith(cookie + '='))?.slice(cookie.length + 1);
  if (!token) return false;
  const [stage, expiry, nonce, sig, ...rest] = token.split('.');
  return stage === purpose && !rest.length && !!nonce && !!sig && Number(expiry) > Date.now() && safeEqual(sig, signature(stage + '.' + expiry + '.' + nonce));
}
const authorized = req => hasSession(req, 'auth-v2');
const pinVerified = req => hasSession(req, 'pin-v2');
function issueSession(res, purpose, seconds) {
  const value = purpose + '.' + (Date.now() + seconds * 1000) + '.' + randomBytes(24).toString('base64url');
  setCookie(res, value + '.' + signature(value), seconds);
}
function setCookie(res, token, age) {
  res.setHeader('Set-Cookie', cookie + '=' + token + '; Max-Age=' + age + '; Path=/api/editor; HttpOnly; SameSite=Strict' + (process.env.NODE_ENV === 'production' ? '; Secure' : ''));
}
function originAllowed(req) {
  const host = req.headers.host;
  try { const origin = new URL(req.headers.origin); return origin.host === host && ['http:', 'https:'].includes(origin.protocol); }
  catch { return false; }
}
function send(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}
async function bodyOf(req) {
  if (req.body !== undefined) {
    const raw = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
    if (Buffer.byteLength(raw) > 3_100_000) throw new Error('Request too large.');
    return JSON.parse(raw);
  }
  let size = 0; const chunks = [];
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 3_100_000) throw new Error('Request too large.');
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}
export default async function handler(req, res) {
  // Unconfigured public Vercel deployments delegate to the separately hosted API.
  // Local development and self-hosted servers remain isolated.
  if ((process.env.VERCEL === '1' || process.env.VERCEL_ENV) &&
      process.env.VERCEL_PROJECT_ID !== 'prj_j7UwGhE9ueZaNaPZp2YOUfZwds0F' &&
      !storageReady() && !process.env.EDITOR_PASSCODE) return proxyEditor(req, res);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  try {
    const url = new URL(req.url, 'http://localhost');
    if (req.method === 'GET') {
      if (url.searchParams.has('photo')) {
        const bytes = await getLocalPhoto(url.searchParams.get('photo'));
        if (!bytes) return send(res, 404, { error: 'Photo not found.' });
        res.setHeader('Content-Type', 'image/jpeg');
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        return res.end(bytes);
      }
      if (url.searchParams.has('session')) return send(res, 200, { authenticated: authorized(req), pinVerified: pinVerified(req), configured: configured() });
      return send(res, 200, (await readContent()).content);
    }
    if (req.method !== 'POST') return send(res, 405, { error: 'Method not allowed.' });
    if (!originAllowed(req) || !req.headers['content-type']?.startsWith('application/json')) return send(res, 403, { error: 'Request must originate from this website.' });
    const data = await bodyOf(req);
    if (data.action === 'verify_pin' || data.action === 'login') {
      const first = data.action === 'verify_pin';
      if (!configured()) return send(res, 503, { error: 'Editor storage or secrets are not configured on this host.' });
      if (!first && !pinVerified(req)) return send(res, 428, { error: 'Verify the first PIN before entering the editor password.' });
      const stage = first ? 'pin' : 'password';
      const expected = first ? process.env.EDITOR_SHORTCUT_PIN : process.env.EDITOR_PASSCODE;
      const now = Date.now(), ip = String(req.headers['x-vercel-forwarded-for'] || req.socket?.remoteAddress || 'unknown').slice(0, 100);
      for (const [key, value] of attempts) if (value.until <= now) attempts.delete(key);
      const limitKey = stage + ':' + ip;
      const limit = attempts.get(limitKey) || { count: 0, until: now + 15 * 60_000 };
      if (limit.count >= 5 || !(await reserveShortcutAttempt(stage))) return send(res, 429, { error: 'Too many attempts. Try again in 15 minutes.' });
      if (typeof data.passcode !== 'string' || !safeEqual(data.passcode, expected)) {
        attempts.set(limitKey, { ...limit, count: limit.count + 1 });
        return send(res, 401, { error: first ? 'Incorrect PIN.' : 'Incorrect editor password.' });
      }
      attempts.delete(limitKey);
      if (first) {
        issueSession(res, 'pin-v2', pinDuration);
        return send(res, 200, { authenticated: false, pinVerified: true });
      }
      issueSession(res, 'auth-v2', duration);
      return send(res, 200, { authenticated: true, pinVerified: false });
    }
    if (data.action === 'logout') {
      setCookie(res, '', 0);
      return send(res, 200, { authenticated: false });
    }
    if (!authorized(req)) return send(res, 401, { error: 'Editor session expired. Sign in again.' });
    if (data.action === 'upload') {
      if (typeof data.image !== 'string' || !/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(data.image)) return send(res, 400, { error: 'Upload a valid JPEG photo.' });
      return send(res, 200, { url: await uploadImage(Buffer.from(data.image.split(',')[1], 'base64')) });
    }
    if (data.action === 'publish') {
      if (!Number.isInteger(data.revision) || data.revision < 0 || !validateDraft(data.draft)) return send(res, 400, { error: 'Invalid content. Check your text and photo fields.' });
      const { text, images, collections } = data.draft;
      return send(res, 200, await publishContent({ text, images, collections }, data.revision));
    }
    return send(res, 400, { error: 'Unknown action.' });
  } catch (e) {
    if (e instanceof Conflict) return send(res, 409, { error: 'Another editor has published changes. Reload the published version before editing again.' });
    console.error('Editor request failed:', e.name);
    return send(res, 500, { error: 'The content service could not complete this request. Please try again.' });
  }
}
