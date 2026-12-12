import { get, put, BlobPreconditionFailedError } from '@vercel/blob';
import { mkdir, readFile, writeFile, rename, open, unlink } from 'node:fs/promises';
import { resolve } from 'node:path';
import { randomUUID } from 'node:crypto';
import { emptyContent } from '../src/editor/collections.js';

const filename = 'stem-editor/content-v1.json';
const dir = () => process.env.CMS_DATA_DIR && resolve(process.env.CMS_DATA_DIR);
const blobEnabled = () => !!(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
export const storageReady = () => !!(dir() || blobEnabled());
export class Conflict extends Error {}
export async function readContent() {
  if (blobEnabled()) {
    const result = await get(filename, { access: 'public', useCache: false });
    if (!result) return { content: emptyContent(), etag: null };
    if (result.statusCode !== 200) throw new Error('Could not read published content.');
    return { content: await new Response(result.stream).json(), etag: result.blob.etag };
  }
  if (dir()) {
    try { return { content: JSON.parse(await readFile(resolve(dir(), 'content.json'), 'utf8')) }; }
    catch (e) { if (e.code !== 'ENOENT') throw e; }
  }
  return { content: emptyContent() };
}
export async function publishContent(draft, revision) {
  if (!storageReady()) throw new Error('Persistent content storage is not configured.');
  if (blobEnabled()) {
    const current = await readContent();
    if (current.content.revision !== revision) throw new Conflict();
    const content = { ...draft, revision: revision + 1 };
    try {
      await put(filename, JSON.stringify(content), {
        access: 'public', contentType: 'application/json', addRandomSuffix: false,
        ...(current.etag ? { ifMatch: current.etag } : { allowOverwrite: false }),
        cacheControlMaxAge: 60
      });
    } catch (e) {
      if (e instanceof BlobPreconditionFailedError || /already exists/i.test(e.message)) throw new Conflict();
      throw e;
    }
    return content;
  }
  await mkdir(dir(), { recursive: true });
  const lockPath = resolve(dir(), 'publish.lock');
  let lock;
  try { lock = await open(lockPath, 'wx'); }
  catch (e) { if (e.code === 'EEXIST') throw new Conflict(); throw e; }
  try {
    const { content: current } = await readContent();
    if (current.revision !== revision) throw new Conflict();
    const content = { ...draft, revision: revision + 1 };
    const tmp = resolve(dir(), randomUUID() + '.tmp');
    await writeFile(tmp, JSON.stringify(content), { mode: 0o600 });
    await rename(tmp, resolve(dir(), 'content.json'));
    return content;
  } finally { await lock.close(); await unlink(lockPath); }
}
export async function uploadImage(bytes) {
  if (!storageReady()) throw new Error('Persistent content storage is not configured.');
  // The browser re-encodes images as JPEG; verify magic bytes on the server too.
  if (bytes.length < 4 || bytes.length > 2_000_000 || bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff || bytes.at(-2) !== 0xff || bytes.at(-1) !== 0xd9) throw new Error('Invalid JPEG image or image too large.');
  const name = randomUUID() + '.jpg';
  if (blobEnabled()) {
    const blob = await put('stem-editor/photos/' + name, bytes, { access: 'public', contentType: 'image/jpeg', addRandomSuffix: false });
    return blob.url;
  }
  await mkdir(resolve(dir(), 'photos'), { recursive: true });
  await writeFile(resolve(dir(), 'photos', name), bytes, { flag: 'wx' });
  return '/api/editor?photo=' + name;
}
export async function getLocalPhoto(name) {
  if (!dir() || !/^[a-f0-9-]{36}\.jpg$/.test(name)) return null;
  try { return await readFile(resolve(dir(), 'photos', name)); }
  catch (e) { if (e.code === 'ENOENT') return null; throw e; }
}
