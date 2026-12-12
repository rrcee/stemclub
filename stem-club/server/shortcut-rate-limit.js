import { list, put, BlobPreconditionFailedError } from '@vercel/blob';

// Shared, bounded login attempts. Each attempt claims one immutable slot
// in a 15-minute time window. Atomic create-only writes avoid any stale
// CDN cache/ETag reads, and no PIN, password or client IP is stored.
const maxAttempts = 10;
const windowMs = 15 * 60_000;
const local = {};
const stages = new Set(['pin', 'password']);

export async function reserveBlobAttempt(stage, window, blob = { list, put }) {
  const prefix = 'stem-editor/login-budget-v3/' + stage + '/' + window + '/';
  const { blobs } = await blob.list({ prefix, limit: maxAttempts });
  const occupied = new Set(blobs.map(item => item.pathname));
  for (let slot = 0; slot < maxAttempts; slot++) {
    const path = prefix + slot;
    if (occupied.has(path)) continue;
    try {
      await blob.put(path, '1', {
        access: 'public', contentType: 'text/plain', addRandomSuffix: false,
        allowOverwrite: false, cacheControlMaxAge: 60, ttlDays: 1
      });
      return true;
    } catch (error) {
      // List results can lag, but a create-only write is atomic.
      if (!(error instanceof BlobPreconditionFailedError) && !/already exists/i.test(error.message)) throw error;
    }
  }
  return false;
}

export async function reserveShortcutAttempt(stage = 'pin') {
  if (!stages.has(stage)) throw new Error('Invalid authentication stage.');
  const window = Math.floor(Date.now() / windowMs);
  if (!process.env.BLOB_READ_WRITE_TOKEN && !process.env.BLOB_STORE_ID) {
    const previous = local[stage];
    const count = previous?.window === window ? previous.count + 1 : 1;
    local[stage] = { window, count };
    return count <= maxAttempts;
  }
  return reserveBlobAttempt(stage, window);
}
