/* SQLite database: products, orders, admin password, sessions */

import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';
import { ACCOUNTING_PRODUCT, CARD_LABELS, COMPANY_PRODUCT, ATTENDANCE_PRODUCT, INVENTORY_PRODUCT, LONG_DESCRIPTIONS, SEED_PRODUCTS } from './seed-products.js';

const SCHEMA = `
  CREATE TABLE products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    description TEXT NOT NULL,
    features TEXT NOT NULL DEFAULT '[]',
    price TEXT NOT NULL DEFAULT '',
    image TEXT NOT NULL,
    position INTEGER NOT NULL DEFAULT 0,
    active INTEGER NOT NULL DEFAULT 1
  );
  CREATE TABLE orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER REFERENCES products(id) ON DELETE SET NULL,
    product_name TEXT NOT NULL,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    comment TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'new',
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
  );
  CREATE TABLE admin (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    password_hash TEXT NOT NULL
  );
  CREATE TABLE sessions (
    token_hash TEXT PRIMARY KEY,
    expires_at INTEGER NOT NULL
  );
`;

/** Open the database in dataDir, creating and filling it on first use. */
export function openDatabase(dataDir) {
  fs.mkdirSync(path.join(dataDir, 'uploads'), { recursive: true });
  const db = new Database(path.join(dataDir, 'era-gate.db'));
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');

  if (db.pragma('user_version', { simple: true }) === 0) {
    db.transaction(() => {
      db.exec(SCHEMA);
      const insert = db.prepare(
        `INSERT INTO products (name, category, description, features, image, position)
         VALUES (@name, @category, @description, @features, @image, @position)`
      );
      SEED_PRODUCTS.forEach(({ name, category, description, features, image }, i) =>
        insert.run({ name, category, description, features: JSON.stringify(features), image, position: i + 1 })
      );
      db.pragma('user_version = 1');
    })();
  }
  if (db.pragma('user_version', { simple: true }) === 1) {
    db.transaction(() => {
      db.exec("ALTER TABLE products ADD COLUMN case_study TEXT NOT NULL DEFAULT ''");
      db.prepare(
        `INSERT INTO products (name, category, description, features, image, position, case_study)
         VALUES (@name, @category, @description, @features, @image, @position, @caseStudy)`
      ).run({ ...INVENTORY_PRODUCT, features: JSON.stringify(INVENTORY_PRODUCT.features) });
      db.pragma('user_version = 2');
    })();
  }
  if (db.pragma('user_version', { simple: true }) === 2) {
    db.transaction(() => {
      db.prepare(
        `INSERT INTO products (name, category, description, features, image, position, case_study)
         VALUES (@name, @category, @description, @features, @image, @position, @caseStudy)`
      ).run({ ...ACCOUNTING_PRODUCT, features: JSON.stringify(ACCOUNTING_PRODUCT.features) });
      db.pragma('user_version = 3');
    })();
  }
  if (db.pragma('user_version', { simple: true }) === 3) {
    db.transaction(() => {
      for (const column of ['short_name', 'tagline', 'icon']) {
        db.exec(`ALTER TABLE products ADD COLUMN ${column} TEXT NOT NULL DEFAULT ''`);
      }
      const label = db.prepare('UPDATE products SET short_name = ?, tagline = ?, icon = ? WHERE name = ?');
      for (const [name, values] of Object.entries(CARD_LABELS)) label.run(...values, name);
      db.pragma('user_version = 4');
    })();
  }
  if (db.pragma('user_version', { simple: true }) === 4) {
    db.transaction(() => {
      // Only products whose text was never edited in the admin panel
      const original = Object.fromEntries(
        [...SEED_PRODUCTS, INVENTORY_PRODUCT, ACCOUNTING_PRODUCT].map((p) => [p.name, p.description])
      );
      const write = db.prepare('UPDATE products SET description = ? WHERE name = ? AND description = ?');
      for (const [name, text] of Object.entries(LONG_DESCRIPTIONS)) write.run(text, name, original[name]);
      db.pragma('user_version = 5');
    })();
  }
  if (db.pragma('user_version', { simple: true }) === 5) {
    db.transaction(() => {
      const p = COMPANY_PRODUCT;
      db.prepare(
        `UPDATE products SET name = ?, description = ?, features = ?, image = ?, short_name = ?, tagline = ?, position = ?, case_study = ?
         WHERE name = ? AND case_study = ''`
      ).run(p.name, p.description, JSON.stringify(p.features), p.image, p.shortName, p.tagline, p.position, p.caseStudy, p.oldName);
      db.pragma('user_version = 6');
    })();
  }
  if (db.pragma('user_version', { simple: true }) === 6) {
    db.transaction(() => {
      const p = ATTENDANCE_PRODUCT;
      db.prepare(
        `UPDATE products SET name = ?, description = ?, features = ?, image = ?, short_name = ?, tagline = ?, position = ?, case_study = ?
         WHERE name = ? AND case_study = ''`
      ).run(p.name, p.description, JSON.stringify(p.features), p.image, p.shortName, p.tagline, p.position, p.caseStudy, p.oldName);
      db.pragma('user_version = 7');
    })();
  }
  if (db.pragma('user_version', { simple: true }) === 7) {
    // Site settings edited in the admin panel, e.g. contact links
    db.transaction(() => {
      db.exec('CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT NOT NULL)');
      db.pragma('user_version = 8');
    })();
  }
  return db;
}
