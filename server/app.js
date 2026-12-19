/* Express app: public site, public API (/api), admin API (/api/admin) */

import { randomBytes } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import express from 'express';
import { MIN_PASSWORD, checkPassword, endSession, hasPassword, requireAdmin, setPassword, startSession } from './auth.js';
import { ROOT } from './paths.js';
import { serviceTitle } from '../js/config/services.js';
import { CONTACT_KEYS, STATUSES, imageType, parseContact, parseOrder, parseProduct } from './validate.js';

const MAX_IMAGE = '5mb';

/** Allow `max` hits per IP address in each time window. */
function rateLimit(max, windowMs) {
  const hits = new Map();
  return {
    blocked(ip) {
      const entry = hits.get(ip);
      return Boolean(entry && entry.until > Date.now() && entry.count >= max);
    },
    hit(ip) {
      const now = Date.now();
      if (hits.size > 5000) for (const [key, e] of hits) if (e.until <= now) hits.delete(key);
      const entry = hits.get(ip);
      if (entry && entry.until > now) entry.count += 1;
      else hits.set(ip, { count: 1, until: now + windowMs });
    },
  };
}

const toProduct = ({ features, active, case_study: caseStudy, short_name: shortName, ...row }) => ({
  ...row,
  caseStudy,
  shortName,
  features: JSON.parse(features),
  active: Boolean(active),
});

export function createApp({ db, dataDir }) {
  const uploads = path.join(dataDir, 'uploads');
  const app = express();
  app.disable('x-powered-by');
  // Behind nginx or a hosting proxy set TRUST_PROXY=1, so IP limits and HTTPS cookies work.
  if (process.env.TRUST_PROXY) app.set('trust proxy', Number(process.env.TRUST_PROXY) || 1);

  app.use((req, res, next) => {
    res.set({
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
    });
    next();
  });

  /* ---------- Files. Only what the site needs; nothing else is reachable. ---------- */

  // no-cache = browsers re-check each file, so updates show up at once
  const fileOptions = { cacheControl: false, setHeaders: (res) => res.set('Cache-Control', 'no-cache') };
  app.get('/', (req, res) => res.sendFile(path.join(ROOT, 'index.html'), { cacheControl: false, headers: { 'Cache-Control': 'no-cache' } }));
  for (const dir of ['css', 'js', 'assets']) app.use(`/${dir}`, express.static(path.join(ROOT, dir), fileOptions));
  app.use('/uploads', express.static(uploads, { maxAge: '1y', immutable: true, index: false }));
  app.use(
    '/admin',
    (req, res, next) => {
      res.set(
        'Content-Security-Policy',
        "default-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' blob:; base-uri 'none'; form-action 'self'; frame-ancestors 'none'"
      );
      next();
    },
    express.static(path.join(ROOT, 'admin'), fileOptions)
  );

  /* ---------- Public API ---------- */

  const api = express.Router();
  app.use('/api', (req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  }, api);
  const json = express.json({ limit: '50kb' });

  api.get('/products', (req, res) => {
    const rows = db.prepare('SELECT * FROM products WHERE active = 1 ORDER BY position, id').all();
    res.json(rows.map(toProduct).map(({ active, position, ...product }) => product));
  });

  const readContact = () => {
    const rows = db.prepare(`SELECT key, value FROM settings WHERE key IN (${CONTACT_KEYS.map(() => '?').join(',')})`).all(...CONTACT_KEYS);
    return Object.fromEntries(CONTACT_KEYS.map((key) => [key, rows.find((r) => r.key === key)?.value ?? '']));
  };

  api.get('/contact', (req, res) => res.json(readContact()));

  const orderLimit = rateLimit(5, 10 * 60 * 1000);
  api.post('/orders', json, (req, res) => {
    const { value, error } = parseOrder(req.body);
    if (error) return res.status(400).json({ error });
    // "website" is a hidden field people never see; only bots fill it in.
    if (req.body.website) return res.status(400).json({ error: 'Buyurtma qabul qilinmadi.' });
    if (orderLimit.blocked(req.ip)) {
      return res.status(429).json({ error: 'Juda ko‘p buyurtma yuborildi. 10 daqiqadan keyin urinib ko‘ring.' });
    }

    const product = value.service
      ? { id: null, name: `Xizmat: ${serviceTitle(value.service)}` }
      : db.prepare('SELECT id, name FROM products WHERE id = ? AND active = 1').get(value.productId);
    if (!product) return res.status(400).json({ error: 'Bu mahsulot topilmadi. Sahifani yangilang.' });

    orderLimit.hit(req.ip);
    const { lastInsertRowid } = db
      .prepare('INSERT INTO orders (product_id, product_name, name, phone, comment) VALUES (?, ?, ?, ?, ?)')
      .run(product.id, product.name, value.name, value.phone, value.comment);
    res.status(201).json({ id: Number(lastInsertRowid) });
  });

  /* ---------- Admin: login ---------- */

  const loginLimit = rateLimit(10, 15 * 60 * 1000);
  api.post('/admin/login', json, async (req, res) => {
    if (!hasPassword(db)) {
      return res.status(409).json({ error: 'Admin paroli hali yaratilmagan. Serverda “npm run admin” buyrug‘ini ishga tushiring.' });
    }
    if (loginLimit.blocked(req.ip)) {
      return res.status(429).json({ error: 'Urinishlar ko‘payib ketdi. 15 daqiqadan keyin qayta kiring.' });
    }
    loginLimit.hit(req.ip);
    if (!(await checkPassword(db, req.body?.password))) return res.status(401).json({ error: 'Parol noto‘g‘ri.' });
    startSession(db, req, res);
    res.json({ ok: true });
  });

  const admin = express.Router();
  api.use('/admin', requireAdmin(db), admin);

  admin.post('/logout', (req, res) => {
    endSession(db, req, res);
    res.json({ ok: true });
  });

  admin.post('/password', json, async (req, res) => {
    const { current, next } = req.body ?? {};
    if (loginLimit.blocked(req.ip)) return res.status(429).json({ error: 'Urinishlar ko‘payib ketdi. Keyinroq qayta urining.' });
    if (typeof next !== 'string' || next.length < MIN_PASSWORD || next.length > 200) {
      return res.status(400).json({ error: `Yangi parol kamida ${MIN_PASSWORD} ta belgidan iborat bo‘lsin.` });
    }
    loginLimit.hit(req.ip);
    if (!(await checkPassword(db, current))) return res.status(400).json({ error: 'Joriy parol noto‘g‘ri.' });
    await setPassword(db, next);
    startSession(db, req, res);
    res.json({ ok: true });
  });

  /* ---------- Admin: contact links ---------- */

  admin.get('/contact', (req, res) => res.json(readContact()));

  admin.put('/contact', json, (req, res) => {
    const { value, error } = parseContact(req.body);
    if (error) return res.status(400).json({ error });
    const save = db.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value');
    db.transaction(() => CONTACT_KEYS.forEach((key) => save.run(key, value[key])))();
    res.json(value);
  });

  /* ---------- Admin: orders ---------- */

  admin.get('/orders', (req, res) => {
    res.json(db.prepare('SELECT * FROM orders ORDER BY id DESC').all());
  });

  admin.patch('/orders/:id', json, (req, res) => {
    const status = req.body?.status;
    if (!STATUSES.includes(status)) return res.status(400).json({ error: 'Holat noto‘g‘ri.' });
    const { changes } = db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, req.params.id);
    if (!changes) return res.status(404).json({ error: 'Buyurtma topilmadi.' });
    res.json({ ok: true });
  });

  admin.delete('/orders/:id', (req, res) => {
    const { changes } = db.prepare('DELETE FROM orders WHERE id = ?').run(req.params.id);
    if (!changes) return res.status(404).json({ error: 'Buyurtma topilmadi.' });
    res.json({ ok: true });
  });

  /* ---------- Admin: products ---------- */

  const findProduct = db.prepare('SELECT * FROM products WHERE id = ?');

  /** Delete an uploaded image once no product uses it. */
  async function removeUnusedImage(image) {
    if (!image.startsWith('/uploads/') || db.prepare('SELECT 1 FROM products WHERE image = ?').get(image)) return;
    await fs.rm(path.join(uploads, path.basename(image)), { force: true });
  }

  admin.get('/products', (req, res) => {
    res.json(db.prepare('SELECT * FROM products ORDER BY position, id').all().map(toProduct));
  });

  admin.post('/products', json, (req, res) => {
    const { value, error } = parseProduct(req.body);
    if (error) return res.status(400).json({ error });
    const { lastInsertRowid } = db
      .prepare(
        `INSERT INTO products (name, category, description, features, price, image, position, active, short_name, tagline, icon)
         VALUES (@name, @category, @description, @features, @price, @image, @position, @active, @shortName, @tagline, @icon)`
      )
      .run(value);
    res.status(201).json(toProduct(findProduct.get(lastInsertRowid)));
  });

  admin.put('/products/:id', json, async (req, res) => {
    const before = findProduct.get(req.params.id);
    if (!before) return res.status(404).json({ error: 'Mahsulot topilmadi.' });
    const { value, error } = parseProduct(req.body);
    if (error) return res.status(400).json({ error });
    db.prepare(
      `UPDATE products SET name = @name, category = @category, description = @description, features = @features,
       price = @price, image = @image, position = @position, active = @active,
       short_name = @shortName, tagline = @tagline, icon = @icon WHERE id = @id`
    ).run({ ...value, id: before.id });
    await removeUnusedImage(before.image);
    res.json(toProduct(findProduct.get(before.id)));
  });

  admin.delete('/products/:id', async (req, res) => {
    const before = findProduct.get(req.params.id);
    if (!before) return res.status(404).json({ error: 'Mahsulot topilmadi.' });
    db.prepare('DELETE FROM products WHERE id = ?').run(before.id);
    await removeUnusedImage(before.image);
    res.json({ ok: true });
  });

  admin.post('/images', express.raw({ type: 'image/*', limit: MAX_IMAGE }), async (req, res) => {
    const extension = Buffer.isBuffer(req.body) && imageType(req.body);
    if (!extension) return res.status(400).json({ error: 'Faqat WebP, PNG yoki JPEG rasm yuklang.' });
    const file = `${randomBytes(12).toString('hex')}.${extension}`;
    await fs.writeFile(path.join(uploads, file), req.body);
    res.status(201).json({ image: `/uploads/${file}` });
  });

  /* ---------- Errors ---------- */

  api.use((req, res) => res.status(404).json({ error: 'Topilmadi.' }));
  app.use((req, res) => res.status(404).type('text').send('Sahifa topilmadi.'));

  app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    const status = error.status >= 400 && error.status < 500 ? error.status : 500;
    if (status === 500) console.error(error);
    const message =
      status === 413 ? 'Fayl juda katta. Eng ko‘pi 5 MB.' : status === 500 ? 'Serverda xatolik yuz berdi.' : 'So‘rov noto‘g‘ri.';
    res.status(status).json({ error: message });
  });

  return app;
}
