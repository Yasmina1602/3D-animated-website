/* SQLite database: products, orders, admin password, sessions */

import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';
import { INVENTORY_PRODUCT, SEED_PRODUCTS } from './seed-products.js';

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
  return db;
}
