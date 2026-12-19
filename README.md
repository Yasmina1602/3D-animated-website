# ERA Gate

Dasturiy mahsulotlar va IT xizmatlar sotadigan sayt: 3D mahsulotlar karuseli, mahsulotlar katalogi va taqdimotlari, “Yechimlar” (IT xizmatlar) bo‘limi, buyurtma formasi va admin panel. Telefon, planshet va kompyuterga moslashadi.

![Saytning qisqacha ko‘rinishi: karusel, mahsulot oynasi, buyurtma formasi va katalog](docs/demo.gif)

[Videoni sifatliroq ko‘rish (MP4, 18 soniya)](docs/demo.mp4)

## Ishga tushirish (GitHub’dan yuklab olib)

### Loyiha tuzilishi

Frontend va backend bitta loyihada turadi, alohida `frontend/` papka yo‘q:

```
3D-animated-website/      ← loyihaning ildiz papkasi: barcha buyruqlar SHU YERDA bajariladi
├── index.html, css/, js/ ← frontend (sayt sahifasi)
├── admin/                ← frontend (admin panel)
├── assets/               ← rasmlar va shriftlar
├── server/               ← backend (Node.js server, baza, API)
├── data/                 ← baza, birinchi ishga tushishda o‘zi yaratiladi
└── package.json          ← buyruqlar ro‘yxati (npm start, npm run admin …)
```

Frontendni alohida ishga tushirish yoki yig‘ish (build) **shart emas**. `npm start` bilan backend server yoqiladi va u frontend sahifalarini o‘zi ochib beradi. `server/` yoki boshqa papka ichiga `cd` qilib kirmang: `package.json` ildiz papkada turadi.

### 1-qadam. Kerakli dasturlarni o‘rnating

- [Git](https://git-scm.com/downloads)
- [Node.js](https://nodejs.org/) 20 yoki yangiroq (20, 22, 23, 24 da ishlaydi)

Terminalni oching (Windows: PowerShell yoki CMD, Mac/Linux: Terminal) va tekshiring:

```sh
node -v
npm -v
git --version
```

Uchala buyruq ham versiya raqamini chiqarishi kerak, masalan `v20.18.0`.

### 2-qadam. Loyihani GitHub’dan yuklab oling

Loyiha turadigan joyga o‘ting, masalan Hujjatlar papkasiga, so‘ng yuklab oling va loyiha papkasiga kiring:

```sh
cd Documents
git clone https://github.com/Yasmina1602/3D-animated-website.git
cd 3D-animated-website
```

Shu joydan boshlab hamma buyruqlar `3D-animated-website` papkasida bajariladi.

### 3-qadam. Kutubxonalarni o‘rnating (bir marta)

```sh
npm install
```

Backend kutubxonalari (`express`, `better-sqlite3`) `node_modules/` papkasiga tushadi. Frontendga kutubxona o‘rnatilmaydi.

### 4-qadam. Admin parolini yarating (bir marta)

```sh
npm run admin
```

Parol ekranda bir marta chiqadi, uni saqlab qo‘ying. Unutilsa, shu buyruqni qayta bajaring: yangi parol chiqadi, eskisi o‘chadi.

### 5-qadam. Serverni ishga tushiring (har safar)

```sh
npm start
```

Terminalda shunday yozuv chiqadi:

```
Sayt:        http://localhost:3000/
Admin panel: http://localhost:3000/admin/
```

Terminal oynasini yopmang: u yopilsa, sayt ham to‘xtaydi. To‘xtatish uchun terminalda `Ctrl + C` ni bosing.

### 6-qadam. Brauzerda oching

- Sayt: http://localhost:3000/
- Admin panel: http://localhost:3000/admin/ (4-qadamdagi parol bilan kiring)

`index.html` faylini ikki marta bosib ochmang: mahsulotlar va formalar faqat server orqali ishlaydi.

### Keyingi safar ishga tushirish

Kompyuter qayta yoqilgandan keyin faqat shu ikkita buyruq kerak:

```sh
cd Documents/3D-animated-website
npm start
```

### Kod ustida ishlaganda

`npm start` o‘rniga:

```sh
npm run dev
```

Backend fayli (`server/`, `js/config/`) saqlanganda server o‘zi qayta ishga tushadi. Frontend fayllari (HTML, CSS, JS) uchun serverni qayta yoqish shart emas: `index.html` dagi `?v=` raqamini oshirib, brauzerni yangilang.

### Barcha buyruqlar

Hammasi loyihaning ildiz papkasida bajariladi:

| Buyruq | Vazifasi | Qachon |
|---|---|---|
| `npm install` | kutubxonalarni o‘rnatish | yuklab olgandan keyin va `git pull` dan keyin |
| `npm run admin` | admin parolini yaratish yoki tiklash | birinchi marta yoki parol unutilganda |
| `npm start` | saytni ishga tushirish (frontend + backend) | har safar |
| `npm run dev` | ishga tushirish, o‘zgarishda o‘zi qayta yoqiladi | kod yozayotganda |
| `npm test` | backend testlari | o‘zgarishdan keyin |

### Muammo chiqsa

| Muammo | Yechim |
|---|---|
| PowerShell `npm.ps1 cannot be loaded` deydi | `npm` o‘rniga `npm.cmd` yozing: `npm.cmd install`, `npm.cmd start` |
| `EADDRINUSE`: 3000-port band | Boshqa port bering. PowerShell: `$env:PORT=3001; npm.cmd start`. Mac/Linux: `PORT=3001 npm start` |
| Mahsulotlar ko‘rinmaydi | `index.html` ni ikki marta bosib ochmang, saytni `npm start` orqali oching |
| Admin paroli yo‘q yoki unutildi | `npm run admin` yangi parol yaratadi |
| O‘zgarish brauzerda ko‘rinmaydi | `index.html` dagi `?v=` raqamini oshiring yoki `Ctrl + F5` bosing |
| `better-sqlite3` o‘rnatilmayapti | Node.js ni 20, 22 yoki 24-versiyaga yangilang va `npm install` ni qayta bajaring |

### Yangilash

```sh
git pull
npm install
npm start
```

Baza tuzilishi o‘zgargan bo‘lsa, server ishga tushganda uni o‘zi yangilaydi; mavjud buyurtmalar va admin panelda tahrirlangan mahsulotlar saqlanib qoladi. Yangilashdan oldin `data/` papkasidan zaxira nusxa oling.

## Sozlamalar

Muhit o‘zgaruvchilari, hammasi ixtiyoriy:

| Nomi | Standart qiymat | Vazifasi |
|---|---|---|
| `PORT` | `3000` | Server porti |
| `HOST` | `127.0.0.1` | `0.0.0.0` qilinsa, sayt shu tarmoqdagi telefonlarda ham ochiladi |
| `DATA_DIR` | `data/` | Baza va yuklangan rasmlar papkasi |
| `TRUST_PROXY` | yo‘q | nginx yoki hosting proksisi ortida `1` qiling: buyurtma cheklovi va HTTPS cookie to‘g‘ri ishlaydi |

## Ma’lumotlar

`data/` papkasida baza (mahsulotlar, mijozlarning buyurtma va murojaatlari, ismi va telefoni) va yuklangan rasmlar turadi. U GitHub’ga yuklanmaydi: **zaxira nusxasini o‘zingiz oling** va hech qayerga ochiq joylamang.

Yangi baza birinchi ishga tushishda `server/seed-products.js` dagi mahsulotlar bilan to‘ladi. Keyin mahsulotlar admin panelda tahrirlanadi.

## Dasturchilar uchun

Sayt oddiy HTML, CSS va JavaScript modullarida yozilgan, yig‘ish (build) bosqichi yo‘q. Server: Node.js, Express, SQLite.

```
index.html            sahifa matni va tuzilishi
css/, js/             sayt uslublari va modullari (boshlanishi js/main.js)
js/config/            taqdimotlar, xizmatlar, ikonkalar
admin/                admin panel
assets/               shrift, belgi va mahsulot rasmlari
docs/                 video va eski hujjatlar
server/
  index.js, app.js    ishga tushirish; sahifalar, ochiq va admin API
  db.js, auth.js      baza tuzilishi; parol va sessiyalar
  seed-products.js    yangi bazaga yoziladigan mahsulotlar
  validate.js         kiritilgan ma’lumotni tekshirish
  app.test.js         API testlari
```

- **Test:** `npm test` API ni vaqtinchalik bazada tekshiradi.
- **CSS yoki JS o‘zgarsa:** `index.html` dagi barcha `?v=` raqamini oshiring, aks holda brauzer eski faylni ko‘rsatadi. Yangi JS modulini import map’ga ham qo‘shing.
- **Mahsulot taqdimoti:** katta oynadagi taqdimot matni va rasmlari `js/config/case-studies.js` da, rasmlar `assets/images/products/*-web/` da. Mahsulotga u bazadagi `case_study` ustuni orqali bog‘lanadi.
- **Yechimlar (IT xizmatlar):** xizmatlar ro‘yxati, matni va rasmlari `js/config/services.js` da. Shu faylga xizmat qo‘shilsa, sahifada kartochka paydo bo‘ladi, server esa unga murojaat qabul qiladi. Murojaatlar admin panelda buyurtmalar orasida “Xizmat: …” nomi bilan ko‘rinadi.
- **Narxlar (tariflar):** tarif nomlari, narxlari va imkoniyatlari `js/config/pricing.js` da. Tarifga ariza admin panelda “Xizmat: «Biznes» tarifi (yillik to‘lov)” kabi ko‘rinadi.
- **Aloqa:** Telegram, Instagram va telefon raqami admin panelning “Sozlamalar” bo‘limida o‘zgartiriladi va saytning “Biz bilan bog‘laning” bo‘limida darhol ko‘rinadi. Bo‘sh qoldirilgani saytda chiqmaydi.
- **Kartochka ikonkalari:** `js/config/product-icons.js`, sayt, admin panel va server uchun umumiy.
- **Baza o‘zgarishlari:** `server/db.js` da `user_version` bo‘yicha ketma-ket yoziladi. Yangi o‘zgarish uchun keyingi raqamli blok qo‘shing, eskilarini o‘zgartirmang.
- **Moslashuv:** 1024px gacha yoki tik ekranda sahifa bitta ustunga o‘tadi. Shart ikki joyda, `stacked.css` va `CONFIG.stackedQuery` da, bir xil bo‘lishi kerak.
- **Hosting:** server faqat kerakli papkalarni ochadi. Statik hostingga butun loyihani ko‘chirmang.

`design_prompt.md`, `Coding_Workflow_Prompt.md` va `docs/` dagi matnlar saytning eski (Reelmark) versiyasiga tegishli.
