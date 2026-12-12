import { get, put, BlobPreconditionFailedError } from '@vercel/blob';

// A short numeric PIN needs a limit shared across serverless instances.
// The Blob contains only an anonymous global counter, never PINs or IP addresses.
const path = 'stem-editor/shortcut-attempts-v1.json';
const maxAttempts = 10;
const windowMs = 15 * 60_000;
let local = { until: 0, count: 0 };

function nextCounter(previous, now) {
  return previous?.until > now ? { until: previous.until, count: previous.count + 1 } : { until: now + windowMs, count: 1 };
}

export async function reserveShortcutAttempt() {
  if (!process.env.BLOB_READ_WRITE_TOKEN && !process.env.BLOB_STORE_ID) {
    local = nextCounter(local, Date.now());
    return local.count <= maxAttempts;
  }
  for (let retry = 0; retry < 4; retry++) {
    const result = await get(path, { access: 'public', useCache: false });
    if (result && result.statusCode !== 200) throw new Error('PIN limit storage unavailable.');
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
