# ERA Gate

Dasturiy mahsulotlar sotadigan sayt: 3D mahsulotlar karuseli, katalog, buyurtma formasi va admin panel. Telefon, planshet va kompyuterga moslashadi.

![Saytning qisqacha ko‘rinishi: karusel, mahsulot oynasi, buyurtma formasi va katalog](docs/demo.gif)

[Videoni sifatliroq ko‘rish (MP4, 18 soniya)](docs/demo.mp4)

## Ishga tushirish

Oldin ikkita dastur o‘rnatilgan bo‘lishi kerak:

- [Git](https://git-scm.com/downloads)
- [Node.js](https://nodejs.org/) 20 yoki yangiroq versiya (sayt Node 20 da sinalgan; mos versiyalar: 20, 22, 23, 24)

So‘ng terminalda buyruqlarni ketma-ket bajaring.

**1. Loyihani GitHub’dan yuklab oling**

```sh
git clone https://github.com/Yasmina1602/3D-animated-website.git
cd 3D-animated-website
```

**2. Kutubxonalarni o‘rnating**

```sh
npm install
```

**3. Admin parolini yarating**

```sh
npm run admin
```

Parol ekranda bir marta chiqadi, uni saqlab qo‘ying. Unutilsa, shu buyruq yangisini yaratadi.

**4. Serverni ishga tushiring**

```sh
npm start
```

**5. Brauzerda oching**

- Sayt: http://localhost:3000/
- Admin panel: http://localhost:3000/admin/

Serverni to‘xtatish uchun terminalda `Ctrl + C` ni bosing.

### Muammo chiqsa

| Muammo | Yechim |
|---|---|
| PowerShell `npm.ps1 cannot be loaded` deydi | `npm` o‘rniga `npm.cmd` yozing: `npm.cmd install`, `npm.cmd start` |
| `EADDRINUSE`: 3000-port band | Boshqa port bering. PowerShell: `$env:PORT=3001; npm.cmd start`. Mac/Linux: `PORT=3001 npm start` |
| Mahsulotlar ko‘rinmaydi | `index.html` ni ikki marta bosib ochmang, saytni `npm start` orqali oching |

### Yangilash

```sh
git pull
npm install
npm start
```

## Sozlamalar

Muhit o‘zgaruvchilari, hammasi ixtiyoriy:

| Nomi | Standart qiymat | Vazifasi |
|---|---|---|
| `PORT` | `3000` | Server porti |
| `HOST` | `127.0.0.1` | `0.0.0.0` qilinsa, sayt shu tarmoqdagi telefonlarda ham ochiladi |
| `DATA_DIR` | `data/` | Baza va yuklangan rasmlar papkasi |
| `TRUST_PROXY` | yo‘q | nginx yoki hosting proksisi ortida `1` qiling: buyurtma cheklovi va HTTPS cookie to‘g‘ri ishlaydi |

## Ma’lumotlar

`data/` papkasida baza (mijozlar ismi va telefoni) va yuklangan rasmlar turadi. U GitHub’ga yuklanmaydi: **zaxira nusxasini o‘zingiz oling** va hech qayerga ochiq joylamang.

Yangi baza birinchi ishga tushishda `server/seed-products.js` dagi mahsulotlar bilan to‘ladi. Keyin mahsulotlar admin panelda tahrirlanadi.

## Dasturchilar uchun

Sayt oddiy HTML, CSS va JavaScript modullarida yozilgan, yig‘ish (build) bosqichi yo‘q. Server: Node.js, Express, SQLite.

```
index.html            sahifa matni va tuzilishi
css/, js/             sayt uslublari va modullari (boshlanishi js/main.js)
admin/                admin panel
assets/               shrift, belgi va mahsulot rasmlari
docs/                 video va eski hujjatlar
server/
  index.js, app.js    ishga tushirish; sahifalar, ochiq va admin API
  db.js, auth.js      baza tuzilishi; parol va sessiyalar
  validate.js         kiritilgan ma’lumotni tekshirish
  app.test.js         API testlari
```

- **Test:** `npm test` API ni vaqtinchalik bazada tekshiradi.
- **CSS yoki JS o‘zgarsa:** `index.html` dagi barcha `?v=` raqamini oshiring, aks holda brauzer eski faylni ko‘rsatadi. Yangi JS modulini import map’ga ham qo‘shing.
- **Mahsulot taqdimoti:** katta oynadagi taqdimot matni va rasmlari `js/config/case-studies.js` da. Mahsulotga u bazadagi `case_study` ustuni orqali bog‘lanadi.
- **Moslashuv:** 1024px gacha yoki tik ekranda sahifa bitta ustunga o‘tadi. Shart ikki joyda, `stacked.css` va `CONFIG.stackedQuery` da, bir xil bo‘lishi kerak.
- **Hosting:** server faqat kerakli papkalarni ochadi. Statik hostingga butun loyihani ko‘chirmang.

`design_prompt.md`, `Coding_Workflow_Prompt.md` va `docs/` dagi matnlar saytning eski (Reelmark) versiyasiga tegishli.
