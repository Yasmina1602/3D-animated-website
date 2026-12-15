/* npm run admin — create the admin password, or replace a forgotten one */

import { randomBytes } from 'node:crypto';
import { DATA_DIR } from './paths.js';
import { openDatabase } from './db.js';
import { setPassword } from './auth.js';

const password = randomBytes(12).toString('base64url');
const db = openDatabase(DATA_DIR);
await setPassword(db, password);
db.close();

console.log(`\nAdmin paroli: ${password}\n`);
console.log('Uni saqlab qo‘ying, qayta ko‘rsatilmaydi. Admin panelda o‘zgartirish mumkin.\n');
