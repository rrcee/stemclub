import { get, put, BlobPreconditionFailedError } from '@vercel/blob';

// Both password steps need limits shared across serverless instances.
// The Blob contains only an anonymous global counter, never PINs or IP addresses.
const paths = { pin: 'stem-editor/shortcut-attempts-v1.json', password: 'stem-editor/password-attempts-v2.json' };
const maxAttempts = 10;
const windowMs = 15 * 60_000;
const local = {};

function nextCounter(previous, now) {
  return previous?.until > now ? { until: previous.until, count: previous.count + 1 } : { until: now + windowMs, count: 1 };
}

export async function reserveShortcutAttempt(stage = 'pin') {
  const path = paths[stage];
  if (!path) throw new Error('Invalid authentication stage.');
  if (!process.env.BLOB_READ_WRITE_TOKEN && !process.env.BLOB_STORE_ID) {
    local[stage] = nextCounter(local[stage], Date.now());
    return local[stage].count <= maxAttempts;
  }
  for (let retry = 0; retry < 4; retry++) {
    const result = await get(path, { access: 'public', useCache: false });
    if (result && result.statusCode !== 200) throw new Error('Login limit storage unavailable.');
    const previous = result ? await new Response(result.stream).json() : null;
    const next = nextCounter(previous, Date.now());
    if (next.count > maxAttempts) return false;
    try {
      await put(path, JSON.stringify(next), {
        access: 'public', contentType: 'application/json', addRandomSuffix: false,
        ...(result?.blob.etag ? { ifMatch: result.blob.etag } : { allowOverwrite: false }),
        cacheControlMaxAge: 60
      });
      return true;
    } catch (error) {
      if (!(error instanceof BlobPreconditionFailedError) && !/already exists/i.test(error.message)) throw error;
      await new Promise(resolve => setTimeout(resolve, 150 * (retry + 1)));
    }
  }
  // Fail closed if competing requests have exhausted the atomic update retries.
  return false;
}
