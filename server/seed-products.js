/* First products, written to the database once when it is created.
 * After that, products are edited in the admin panel, not here.
 */

export const SEED_PRODUCTS = [
  {
    id: 'savdo-crm',
    name: 'Savdo CRM',
    category: 'Savdo',
    description: 'Mijozlar, bitimlar va qo‘ng‘iroqlarni bitta oynada boshqarish tizimi.',
    features: ['Savdo voronkasi', 'Mijozlar bazasi', 'Vazifa va eslatmalar'],
  },
  {
    id: 'davomat-tizimi',
    name: 'Davomat Tizimi',
    category: 'Kadrlar',
    description: 'Face ID terminali orqali xodimlar davomatini kuzatish va boshqarish paneli.',
    features: ['Face ID terminali bilan ishlash', 'Kelish va ketish qaydlari', 'Davomat hisobotlari'],
  },
  {
    id: 'savdo-tahlili',
    name: 'Savdo tahlili',
    category: 'Tahlil',
    description: 'Tushum, savdo kanallari va reja bajarilishini ko‘rsatuvchi tahlil paneli.',
    features: ['Tushum dinamikasi', 'Kanallar bo‘yicha taqqoslash', 'Reja nazorati'],
  },
  {
    id: 'mehnat-hr',
    name: 'Mehnat HR',
    category: 'Kadrlar',
    description: 'Xodimlar uchun shaxsiy kabinet: vazifalar, hujjatlar, reyting va ta’tillar.',
    features: ['Xodimning shaxsiy kabineti', 'Ball reytingi', 'Ta’til va arizalar'],
  },
  {
    id: 'hujjat-aylanishi',
    name: 'Hujjat aylanishi',
    category: 'Korporativ',
    description: 'Kiruvchi va chiquvchi hujjatlarni tasdiqlash hamda kuzatish tizimi.',
    features: ['Kiruvchi va chiquvchi hujjatlar', 'Tasdiqlash bosqichlari', 'Holatni kuzatish'],
  },
  {
    id: 'klinika-crm',
    name: 'Klinika CRM',
    category: 'Tibbiyot',
    description: 'Klinika xodimlari, qabullar, vazifalar va davomatni boshqarish tizimi.',
    features: ['Xodim va bo‘limlar', 'Vazifalar nazorati', 'Davomat va statistika'],
  },
  {
    id: 'ombor-taminot',
    name: 'Ombor va ta’minot',
    category: 'Logistika',
    description: 'Ombordagi qoldiq, kirim va chiqimni aniq hisobga olish dasturi.',
    features: ['Qoldiqlar nazorati', 'Kirim va chiqim', 'Javonlar bo‘yicha hisob'],
  },
  {
    id: 'erp-moliya',
    name: 'ERP va moliya',
    category: 'Moliya',
    description: 'Daromad, xarajat va to‘lovlarni birlashtirgan korporativ boshqaruv tizimi.',
    features: ['Pul oqimi', 'To‘lovlar jadvali', 'Moliyaviy hisobotlar'],
  },
  {
    id: 'mobil-boshqaruv',
    name: 'Mobil boshqaruv',
    category: 'Mobil ilova',
    description: 'Biznes ko‘rsatkichlarini telefondan kuzatib borish uchun ilova.',
    features: ['Kunlik savdo ko‘rsatkichi', 'Buyurtma bildirishnomalari', 'Haftalik o‘sish grafigi'],
  },
  {
    id: 'loyiha-boshqaruvi',
    name: 'Loyiha boshqaruvi',
    category: 'Korporativ',
    description: 'Jamoa vazifalarini bosqichlar bo‘yicha rejalash va kuzatish doskasi.',
    features: ['Vazifalar doskasi', 'Muddat va mas’ullar', 'Bosqichlar bo‘yicha kuzatuv'],
  },
].map((p) => ({ ...p, image: `/assets/images/products/${p.id}.webp` }));

/** Added by database versions 2 and 3, also to databases that already exist. */
export const INVENTORY_PRODUCT = {
  name: 'IT inventarizatsiya',
  category: 'Korporativ',
  description: 'Kompyuter va boshqa texnikani hisobga olish: kimda, qayerda va qachon berilganini kuzatish tizimi.',
  features: ['Interaktiv ofis xaritasi', 'QR kod orqali qidirish', 'Excel hisobotlari', 'Harakatlar tarixi'],
  image: '/assets/images/products/inventarizatsiya.webp',
  position: 0, // first
  caseStudy: 'inventarizatsiya', // key in js/config/case-studies.js
};

export const ACCOUNTING_PRODUCT = {
  name: 'Buxgalteriya boshqaruvi',
  category: 'Moliya',
  description: 'Buxgalteriya firmasi uchun tizim: mijozlar, soliq muddatlari, fakturalar, 1C nazorati va jamoa ishi.',
  features: ['Buxgalter kalendari', 'Didox fakturalari', '1C va oborotka nazorati', 'Topshiriqlar va jamoa chati'],
  image: '/assets/images/products/buxgalteriya.webp',
  position: 0,
  caseStudy: 'buxgalteriya',
};

/** Card labels (short name, one-line note, icon) filled in by database version 4, matched by product name. */
export const CARD_LABELS = {
  'IT inventarizatsiya': ['Inventar', 'Texnika kimda va qayerda turibdi', 'laptop'],
  'Buxgalteriya boshqaruvi': ['Buxgalteriya', 'Soliq muddatlari, faktura va mijozlar', 'calculator'],
  'Savdo CRM': ['CRM', 'Mijozlar va bitimlar', 'users'],
  'Davomat Tizimi': ['Davomat', 'Face ID bilan kelib-ketish', 'face'],
  'Savdo tahlili': ['Tahlil', 'Tushum va reja grafiklari', 'chart'],
  'Mehnat HR': ['HR kabinet', 'Xodimning shaxsiy kabineti', 'id'],
  'Hujjat aylanishi': ['Hujjatlar', 'Imzo va tasdiqlash', 'document'],
  'Klinika CRM': ['Klinika', 'Qabullar va shifokorlar', 'medical'],
  'Ombor va ta’minot': ['Ombor', 'Qoldiq, kirim va chiqim', 'box'],
  'ERP va moliya': ['ERP', 'Daromad, xarajat, to‘lovlar', 'wallet'],
  'Mobil boshqaruv': ['Mobil', 'Ko‘rsatkichlar telefoningizda', 'phone'],
  'Loyiha boshqaruvi': ['Loyihalar', 'Vazifalar doskasi', 'kanban'],
};

/** Longer catalogue descriptions, written by database version 5 only where the old text is unchanged. */
export const LONG_DESCRIPTIONS = {
  'IT inventarizatsiya': 'Kompyuter, printer va boshqa texnikani hisobga olish tizimi. Har bir jihozga QR kod beriladi: kimda, qaysi xonada va qachon berilgani bir zumda ko‘rinadi. Ofis xaritasi, telefon orqali skanerlash, Excel hisobotlari va har bir jihozning to‘liq tarixi bor.',
  'Buxgalteriya boshqaruvi': 'Buxgalteriya firmasi uchun yagona tizim: mijozlar bazasi, soliq muddatlari kalendari, Didox fakturalari va 1C nazorati. Telegram xabarlari, topshiriqlar, jamoa chati va statistika ham shu yerda. Har bir xodimning samaradorligi va mijozlar qarzi har kuni ko‘rinib turadi.',
  'Savdo CRM': 'Mijozlar, bitimlar va qo‘ng‘iroqlarni bitta oynada boshqarish tizimi. Savdo voronkasi har bir bitim qaysi bosqichda turganini ko‘rsatadi. Vazifa va eslatmalar menejerga birorta mijozni unutmaslikka yordam beradi, rahbar esa savdo rejasini kuzatib boradi.',
  'Davomat Tizimi': 'Face ID terminali orqali xodimlar davomatini kuzatish va boshqarish paneli. Kim qachon kelgani va ketgani o‘zi yoziladi, kechikishlar alohida ajratiladi. Sababli kelmaganlar, ta’tildagilar va oylik tabel bir sahifada, hisobot bir tugma bilan tayyor.',
  'Savdo tahlili': 'Tushum, savdo kanallari va reja bajarilishini ko‘rsatuvchi tahlil paneli. Kunlik, haftalik va oylik dinamika grafiklarda ko‘rinadi. Kanallar bir-biri bilan taqqoslanadi, reja ortda qolsa bu darhol bilinadi.',
  'Mehnat HR': 'Xodimlar uchun shaxsiy kabinet: vazifalar, hujjatlar, reyting va ta’tillar. Har bir xodim o‘z ballini, sertifikatlarini va kunlik blankasini ko‘radi. Arizalar va ta’til so‘rovlari HR bo‘limiga qog‘ozsiz yuboriladi.',
  'Hujjat aylanishi': 'Kiruvchi va chiquvchi hujjatlarni tasdiqlash hamda kuzatish tizimi. Har bir hujjat qaysi bosqichda va kimda turgani ko‘rinadi. Tasdiqlash yo‘nalishlari oldindan sozlanadi, muddati o‘tayotgan hujjatlar haqida eslatma keladi.',
  'Klinika CRM': 'Klinika xodimlari, qabullar, vazifalar va davomatni boshqarish tizimi. Shifokorlar jadvali va bemorlar qabuli bitta kalendarda. Bo‘limlar bo‘yicha statistika rahbarga klinika ishini bir qarashda ko‘rsatadi.',
  'Ombor va ta’minot': 'Ombordagi qoldiq, kirim va chiqimni aniq hisobga olish dasturi. Har bir mahsulot qaysi javonda turgani va qancha qolgani ko‘rinadi. Qoldiq kamayganda ogohlantirish keladi, ta’minotchilarga buyurtma vaqtida beriladi.',
  'ERP va moliya': 'Daromad, xarajat va to‘lovlarni birlashtirgan korporativ boshqaruv tizimi. Pul oqimi va to‘lovlar jadvali har kuni yangilanadi. Moliyaviy hisobotlar bo‘limlar va loyihalar kesimida bir zumda tayyorlanadi.',
  'Mobil boshqaruv': 'Biznes ko‘rsatkichlarini telefondan kuzatib borish uchun ilova. Kunlik savdo, yangi buyurtmalar va haftalik o‘sish grafigi doim yoningizda. Muhim voqealar haqida bildirishnoma darhol telefoningizga keladi.',
  'Loyiha boshqaruvi': 'Jamoa vazifalarini bosqichlar bo‘yicha rejalash va kuzatish doskasi. Har bir vazifaning muddati, mas’uli va holati bir qarashda ko‘rinadi. Kechikayotgan ishlar ajratib ko‘rsatiladi, rahbar loyiha qanchalik oldinga siljiganini kuzatadi.',
};

/** Database version 6: the "Mehnat HR" card becomes the company-management presentation, if it is still unchanged. */
export const COMPANY_PRODUCT = {
  oldName: 'Mehnat HR',
  name: 'Korxona boshqaruvi',
  description: 'Korxona va HR bo‘limi uchun portal: xodimlar, davomat, vazifalar, kunlik blankalar va tashkiliy tuzilma. Telegram bot orqali kelgan nomzodlar, rasmiy hujjatlar va bilim testlari ham shu yerda. Har bir xodim o‘z kabinetida reytingi va vazifalarini ko‘radi.',
  features: ['Xodim kabineti va reyting', 'Face ID davomat', 'Nomzodlar va hujjatlar', 'Bilim testi va hisobotlar'],
  image: '/assets/images/products/korxona.webp',
  shortName: 'HR portal',
  tagline: 'Xodimlar, davomat va vazifalar',
  position: 0,
  caseStudy: 'korxona',
};

/** Database version 7: the "Davomat Tizimi" card becomes the Hikvision attendance presentation, if it is still unchanged. */
export const ATTENDANCE_PRODUCT = {
  oldName: 'Davomat Tizimi',
  name: 'Hikvision davomat',
  description: 'Rasmiy Hikvision dasturini o‘rnatib, Face ID terminalini sozlab beramiz: xodimlar yuzi bilan kelib-ketadi, vaqt o‘zi yoziladi. Oylik hisobot Excelga bir tugma bilan tushadi. Qo‘shimcha Telegram bot orqali rahbar kunlik hisobotni oladi, davomatni to‘g‘rilaydi va adminlarni boshqaradi.',
  features: ['Hikvision o‘rnatish va sozlash', 'Face ID kelish-ketish', 'Telegram bot hisobotlari', 'Admin va filiallar'],
  image: '/assets/images/products/davomat.webp',
  shortName: 'Davomat',
  tagline: 'Face ID va Telegram bot',
  position: 0,
  caseStudy: 'davomat',
};
