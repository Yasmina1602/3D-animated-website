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

/** Added by database version 2, also to databases that already exist. */
export const INVENTORY_PRODUCT = {
  name: 'IT inventarizatsiya',
  category: 'Korporativ',
  description: 'Kompyuter va boshqa texnikani hisobga olish: kimda, qayerda va qachon berilganini kuzatish tizimi.',
  features: ['Interaktiv ofis xaritasi', 'QR kod orqali qidirish', 'Excel hisobotlari', 'Harakatlar tarixi'],
  image: '/assets/images/products/inventarizatsiya.webp',
  position: 0, // first
  caseStudy: 'inventarizatsiya', // key in js/config/case-studies.js
};
