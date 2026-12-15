# ERA Gate

Site that sells ERA Gate's software products: 3D product carousel, catalogue, order form and admin panel. Text is in Uzbek.

- **Site:** plain HTML, CSS and JavaScript (ES modules), no build step
- **Server:** Node.js 20+, Express, SQLite (`better-sqlite3`, pinned to a version with ready-made Node 20 binaries)

## Run

```sh
npm install
npm run admin   # creates the admin password and prints it once; run again if it is forgotten
npm start
```

- Site: http://localhost:3000/
- Admin panel: http://localhost:3000/admin/

The site needs this server. `python -m http.server` no longer shows products.

`npm test` checks the API on a temporary database.

| Variable | Default | Meaning |
|---|---|---|
| `PORT` | `3000` | |
| `HOST` | `127.0.0.1` | `0.0.0.0` opens the site to phones on the same network |
| `DATA_DIR` | `data/` | database and uploaded images |
| `TRUST_PROXY` | not set | set to `1` behind nginx or a hosting proxy, so order limits and HTTPS cookies work |

## Data

`data/` holds the database (customer names and phone numbers) and uploaded images. It is not in git: **back it up**, and never publish it.

`server/seed-products.js` fills a new database once. After that, edit products in the admin panel.

The server only serves `index.html`, `css/`, `js/`, `assets/`, `admin/` and uploaded images. `images/` holds design references, including old screenshots with private data; do not copy it to a static host.

## After changing CSS or JS

Raise the `?v=` number everywhere in `index.html` (styles, import map and `main.js`). A new JS module also needs a line in the import map.

## Structure

```
index.html            page text and markup
css/, js/             site styles and modules (js/main.js is the entry)
admin/                admin panel
server/
  index.js, app.js    start-up; pages, public and admin API
  db.js, auth.js      SQLite schema; password and sessions
  validate.js         input checks
  app.test.js         API tests
```

## Layouts

- **Desktop / laptop:** the hero fits the window (`--u = min(width/1440, height/1020)`, never below 0.66).
- **≤ 1024px wide or portrait:** one centred column with a menu button. The query is in both `stacked.css` and `CONFIG.stackedQuery`; keep them the same.

`design_prompt.md`, `Coding_Workflow_Prompt.md` and `docs/` describe the earlier Reelmark version.
