/* Start the site: npm start */

import { createApp } from './app.js';
import { hasPassword } from './auth.js';
import { openDatabase } from './db.js';
import { DATA_DIR } from './paths.js';

const port = Number(process.env.PORT) || 3000;
const host = process.env.HOST || '127.0.0.1'; // HOST=0.0.0.0 opens the site to the local network

const db = openDatabase(DATA_DIR);
const app = createApp({ db, dataDir: DATA_DIR });

app.listen(port, host, (error) => {
  if (error) {
    console.error(error.code === 'EADDRINUSE' ? `${port}-port band. Boshqasini tanlang: PORT=3001` : error);
    process.exit(1);
  }
  console.log(`Sayt:        http://localhost:${port}/`);
  console.log(`Admin panel: http://localhost:${port}/admin/`);
  if (!hasPassword(db)) console.log('Admin paroli hali yo‘q. Yaratish uchun: npm run admin');
});
