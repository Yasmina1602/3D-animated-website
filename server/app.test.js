import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { createApp } from './app.js';
import { setPassword } from './auth.js';
import { openDatabase } from './db.js';

let db, server, base, dir, cookie;

before(async () => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'era-gate-'));
  db = openDatabase(dir);
  server = createApp({ db, dataDir: dir }).listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(() => {
  server.closeAllConnections();
  server.close();
  db.close();
  fs.rmSync(dir, { recursive: true, force: true });
});

async function call(method, url, body, headers = {}) {
  const raw = Buffer.isBuffer(body);
  const res = await fetch(base + url, {
    method,
    headers: { ...(body && !raw && { 'Content-Type': 'application/json' }), ...(cookie && { Cookie: cookie }), ...headers },
    body: raw ? body : body && JSON.stringify(body),
  });
  const type = res.headers.get('content-type') || '';
  return { status: res.status, body: type.includes('json') ? await res.json() : await res.text(), headers: res.headers };
}

const order = { productId: 1, name: 'Sinov Mijoz', phone: '+998 90 123 45 67', comment: 'Salom' };

test('serves the site but not private files', async () => {
  for (const url of ['/', '/css/layout.css', '/js/main.js', '/assets/images/products/savdo-crm.webp', '/admin/']) {
    assert.equal((await call('GET', url)).status, 200, url);
  }
  for (const url of [
    '/images/products/Davomat%20boshqaruvi.png', '/images/new_text.jpeg', '/data/era-gate.db', '/server/auth.js',
    '/package.json', '/.git/config', '/css/..%2fpackage.json', '/assets/%2e%2e/package.json', '/uploads/..%2fera-gate.db',
  ]) {
    assert.ok((await call('GET', url)).status >= 400, url);
  }
});

test('products are public and seeded', async () => {
  const { body } = await call('GET', '/api/products');
  assert.equal(body.length, 12);
  assert.ok(Array.isArray(body[0].features));
  assert.deepEqual(body.slice(0, 4).map((p) => p.caseStudy), ['davomat', 'korxona', 'inventarizatsiya', 'buxgalteriya']);
  assert.ok(body.every((p) => p.shortName && p.tagline && p.icon), 'every seeded product has a card label');
});

test('admin API is closed without login', async () => {
  for (const [method, url] of [
    ['GET', '/api/admin/orders'], ['PATCH', '/api/admin/orders/1'], ['DELETE', '/api/admin/orders/1'],
    ['GET', '/api/admin/products'], ['POST', '/api/admin/products'], ['PUT', '/api/admin/products/1'],
    ['DELETE', '/api/admin/products/1'], ['POST', '/api/admin/images'], ['POST', '/api/admin/password'],
    ['GET', '/api/admin/contact'], ['PUT', '/api/admin/contact'],
  ]) {
    assert.equal((await call(method, url)).status, 401, `${method} ${url}`);
  }
});

test('login needs a password to exist and to match', async () => {
  assert.equal((await call('POST', '/api/admin/login', { password: 'x' })).status, 409);
  await setPassword(db, 'togri-parol-1');
  assert.equal((await call('POST', '/api/admin/login', { password: 'xato' })).status, 401);
  assert.equal((await call('POST', '/api/admin/login', {})).status, 401);
  const ok = await call('POST', '/api/admin/login', { password: 'togri-parol-1' });
  assert.equal(ok.status, 200);
  assert.match(ok.headers.get('set-cookie'), /HttpOnly; SameSite=Strict/);
  cookie = ok.headers.get('set-cookie').split(';')[0];
});

test('orders are validated, stored and managed', async () => {
  for (const bad of [{ name: '' }, { phone: '12' }, { phone: 'abcdefghijk' }, { productId: 999 }, { productId: '1' }, { website: 'spam' }]) {
    assert.equal((await call('POST', '/api/orders', { ...order, ...bad })).status, 400, JSON.stringify(bad));
  }
  const { status, body } = await call('POST', '/api/orders', order);
  assert.equal(status, 201);

  assert.equal((await call('PATCH', `/api/admin/orders/${body.id}`, { status: 'boshqa' })).status, 400);
  assert.equal((await call('PATCH', `/api/admin/orders/${body.id}`, { status: 'done' })).status, 200);
  const [saved] = (await call('GET', '/api/admin/orders')).body;
  assert.equal(saved.status, 'done');
  assert.equal(saved.product_name, 'Savdo CRM');
  assert.equal(saved.phone, order.phone);

  // IT service requests: a known key only, stored under the service name
  const { productId, ...person } = order;
  assert.equal((await call('POST', '/api/orders', { ...person, service: 'nope' })).status, 400);
  assert.equal((await call('POST', '/api/orders', { ...person, service: 'telegram-bot' })).status, 201);
  const [request] = (await call('GET', '/api/admin/orders')).body;
  assert.equal(request.product_name, 'Xizmat: Telegram bot yaratish');
  assert.equal(request.product_id, null);
});

test('products can be added, hidden and deleted; old orders stay', async () => {
  const webp = fs.readFileSync(new URL('../assets/images/products/savdo-crm.webp', import.meta.url));
  assert.equal((await call('POST', '/api/admin/images', Buffer.from('<svg onload=alert(1)>'), { 'Content-Type': 'image/svg+xml' })).status, 400);
  assert.equal((await call('POST', '/api/admin/images', Buffer.alloc(6 * 1024 * 1024), { 'Content-Type': 'image/png' })).status, 413);
  const { image } = (await call('POST', '/api/admin/images', webp, { 'Content-Type': 'image/webp' })).body;
  assert.equal((await call('GET', image)).status, 200);

  const product = { name: 'Yangi', category: 'Savdo', description: 'Tavsif', features: ['a', ' '], price: '', image, position: 0, shortName: 'Yangi', icon: 'box' };
  assert.equal((await call('POST', '/api/admin/products', { ...product, image: '/../x.png' })).status, 400);
  assert.equal((await call('POST', '/api/admin/products', { ...product, icon: 'nope' })).status, 400);
  const created = (await call('POST', '/api/admin/products', product)).body;
  assert.deepEqual(created.features, ['a']);
  assert.equal(created.shortName, 'Yangi');
  assert.equal((await call('GET', '/api/products')).body[4].name, 'Yangi');

  await call('PUT', `/api/admin/products/${created.id}`, { ...product, active: false });
  assert.equal((await call('GET', '/api/products')).body.length, 12);
  assert.equal((await call('POST', '/api/orders', { ...order, productId: created.id })).status, 400);

  assert.equal((await call('DELETE', `/api/admin/products/${created.id}`)).status, 200);
  assert.equal((await call('GET', image)).status, 404);

  await call('DELETE', '/api/admin/products/1');
  const orders = (await call('GET', '/api/admin/orders')).body;
  assert.ok(orders.some((o) => o.product_name === 'Savdo CRM' && o.product_id === null), 'the order keeps the deleted product name');
});

test('contact links are empty at first and set in the admin panel', async () => {
  assert.deepEqual((await call('GET', '/api/contact')).body, { telegram: '', instagram: '', phone: '' });
  assert.equal((await call('PUT', '/api/admin/contact', { telegram: 'ab' })).status, 400);
  const saved = await call('PUT', '/api/admin/contact', { telegram: 'https://t.me/eragate_uz', instagram: '@era.gate', phone: '+998 90 123 45 67' });
  assert.equal(saved.status, 200);
  assert.deepEqual((await call('GET', '/api/contact')).body, { telegram: 'eragate_uz', instagram: 'era.gate', phone: '+998 90 123 45 67' });
  await call('PUT', '/api/admin/contact', { telegram: '', instagram: 'era.gate', phone: '' });
  assert.equal((await call('GET', '/api/contact')).body.telegram, '');
});

test('order spam and password guessing are limited', async () => {
  const codes = [];
  for (let i = 0; i < 6; i++) codes.push((await call('POST', '/api/orders', { ...order, productId: 2 })).status);
  assert.equal(codes.at(-1), 429);
  let last;
  for (let i = 0; i < 12; i++) last = (await call('POST', '/api/admin/login', { password: 'xato' })).status;
  assert.equal(last, 429);
});

test('logout ends the session', async () => {
  assert.equal((await call('POST', '/api/admin/logout')).status, 200);
  assert.equal((await call('GET', '/api/admin/orders')).status, 401);
});
