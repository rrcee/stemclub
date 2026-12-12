import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { mkdtemp, rm, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { randomBytes, createHmac } from 'node:crypto';
import handler from '../api/editor.js';
import { defaults, emptyContent } from '../src/editor/collections.js';
import { validateDraft } from '../server/validation.js';
import { reserveBlobAttempt } from '../server/shortcut-rate-limit.js';

test('collection schema preserves all original content and rejects unsafe image URLs', () => {
  assert.equal(validateDraft({ ...emptyContent(), collections: defaults }), true);
  assert.equal(validateDraft({ ...emptyContent(), images: { 'brand:club-logo': 'javascript:alert(1)' } }), false);
  assert.equal(validateDraft({ ...emptyContent(), collections: { projects: [{ id: 'bad', title: 'invalid' }] } }), false);
  assert.equal(validateDraft({ ...emptyContent(), collections: { recentEvents: [{ id: 'abc', title:'Test', category:'Workshop', date:'not a date', location:'Lab', description:'', photos:[] }] } }), false);
});

test('distributed login budget is atomic even with stale listing results', async () => {
  const claimed = new Set();
  const blob = {
    list: async () => ({blobs: []}),
    put: async (path, value, options) => {
      assert.equal(options.allowOverwrite, false);
      assert.equal(options.ttlDays, 1);
      if (claimed.has(path)) throw new Error('Blob already exists');
      claimed.add(path);
    }
  };
  const results = await Promise.all(Array.from({length: 15}, () => reserveBlobAttempt('pin', 100, blob)));
  assert.equal(results.filter(Boolean).length, 10);
  assert.equal(await reserveBlobAttempt('password', 100, blob), true);
  assert.equal(await reserveBlobAttempt('pin', 101, blob), true);
});

test('login, upload, publish, public read, concurrency and logout', async () => {
  process.env.CMS_DATA_DIR = await mkdtemp(join(tmpdir(), 'stem-editor-test-'));
  process.env.EDITOR_PASSCODE = 'test-only-passcode';
  process.env.EDITOR_SHORTCUT_PIN = '1234';
  process.env.EDITOR_SESSION_SECRET = randomBytes(32).toString('hex');
  delete process.env.BLOB_READ_WRITE_TOKEN; delete process.env.BLOB_STORE_ID;
  const server = createServer(handler);
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const origin = 'http://127.0.0.1:' + server.address().port;
  const url = origin + '/api/editor';
  let cookie = '';
  const post = (body, auth = true, requestOrigin = origin) => fetch(url, { method: 'POST', headers: { 'Content-Type':'application/json', Origin: requestOrigin, ...(auth && cookie ? {Cookie:cookie} : {}) }, body: JSON.stringify(body) });
  try {
    const session = (c = cookie) => fetch(url+'?session=1', {headers: c ? {Cookie:c} : {}}).then(r=>r.json());
    assert.equal((await session()).authenticated, false);
    assert.equal((await post({ action:'login', passcode:process.env.EDITOR_PASSCODE }, false)).status, 428);
    assert.equal((await post({ action:'login_shortcut', passcode:process.env.EDITOR_SHORTCUT_PIN }, false)).status, 401);
    assert.equal((await post({ action:'verify_pin', passcode:process.env.EDITOR_SHORTCUT_PIN }, false, 'https://other.example')).status, 403);
    assert.equal((await post({ action:'verify_pin', passcode:'9876' }, false)).status, 401);
    const pin = await post({ action:'verify_pin', passcode:process.env.EDITOR_SHORTCUT_PIN }, false);
    assert.equal(pin.status, 200);
    assert.deepEqual(await pin.json(), { authenticated:false, pinVerified:true });
    cookie = pin.headers.get('set-cookie').split(';')[0];
    assert.match(pin.headers.get('set-cookie'), /HttpOnly/);
    assert.match(pin.headers.get('set-cookie'), /Max-Age=300/);
    assert.deepEqual(await session(), { authenticated:false, pinVerified:true, configured:true });
    assert.equal((await post({ action:'publish', revision:0, draft:emptyContent() })).status, 401);
    assert.equal((await post({ action:'upload', image:'data:image/jpeg;base64,YWJj' })).status, 401);
    assert.equal((await session(cookie.replace('pin-v2','auth-v2'))).authenticated, false);
    const pinCookie = cookie;
    const sign = value => createHmac('sha256',process.env.EDITOR_SESSION_SECRET).update(value).digest('base64url');
    const oldValue = (Date.now()+60000)+'.old-nonce';
    assert.equal((await session('stem_editor='+oldValue+'.'+sign(oldValue))).authenticated, false);
    const expiredValue = 'pin-v2.'+(Date.now()-1000)+'.expired-nonce';
    cookie = 'stem_editor='+expiredValue+'.'+sign(expiredValue);
    assert.equal((await post({ action:'login', passcode:process.env.EDITOR_PASSCODE })).status, 428);
    cookie=pinCookie;
    assert.equal((await post({action:'login',passcode:'incorrect'})).status, 401);
    const login = await post({ action:'login', passcode:process.env.EDITOR_PASSCODE });
    assert.equal(login.status, 200);
    assert.equal((await login.json()).authenticated,true);
    const setCookie = login.headers.get('set-cookie');
    assert.match(setCookie, /HttpOnly/);
    assert.match(setCookie, /SameSite=Strict/);
    cookie = setCookie.split(';')[0];
    assert.equal((await (await fetch(url+'?session=1', { headers:{Cookie:cookie} })).json()).authenticated, true);
    const whatsPublic = await (await fetch(url)).json();
    assert.deepEqual(whatsPublic, emptyContent());
    assert.equal((await post({ action:'publish', revision:0, draft:emptyContent() }, false)).status, 401);
    assert.equal((await post({ action:'upload', image:'data:image/jpeg;base64,YWJj' })).status, 500);
    // A real JPEG from the existing school banner.
    const bytes = await readFile(new URL('../public/assets/home-greets-public-school.image.banner-home.Woblo.jpg', import.meta.url));
    const uploaded = await post({ action:'upload', image:'data:image/jpeg;base64,' + bytes.toString('base64') });
    assert.equal(uploaded.status, 200);
    const { url: photo } = await uploaded.json();
    const draft = { ...emptyContent(), text: { 'events:title':'Test events' }, collections: { recentEvents: [{ id:'test-event', title:'Example event', category:'Workshop', date:'2026-12-12', location:'School Lab', description:'Testing publication', photos:[photo] }] } };
    assert.equal((await post({ action:'publish', revision:0, draft })).status, 200);
    const published = await (await fetch(url)).json();
    assert.equal(published.text['events:title'], 'Test events');
    assert.equal(published.collections.recentEvents[0].photos[0], photo);
    assert.equal(published.revision, 1);
    const image = await fetch(origin+photo);
    assert.equal(image.status, 200);
    assert.deepEqual(Buffer.from(await image.arrayBuffer()), bytes);
    assert.equal((await post({ action:'publish', revision:0, draft })).status, 409);
    assert.equal((await post({ action:'publish', revision:1, draft }, true, 'https://other.example')).status, 403);
    const logout=await post({action:'logout'});
    assert.match(logout.headers.get('set-cookie'), /Max-Age=0/);
    assert.deepEqual(JSON.parse(await readFile(join(process.env.CMS_DATA_DIR,'content.json'), 'utf8')), published);
  } finally {
    await new Promise(resolve => server.close(resolve));
    await rm(process.env.CMS_DATA_DIR, { recursive:true,force:true });
  }
});
