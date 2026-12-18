/* Product presentations, keyed by the product's case_study column.
 * Steps are shown in this order. `ratio` is the visible part of a tall screenshot;
 * the rest opens with the "To‘liq ko‘rish" button.
 */

const dir = '/assets/images/products/inventarizatsiya-web';
const bux = '/assets/images/products/buxgalteriya-web';
const korx = '/assets/images/products/korxona-web';
const dav = '/assets/images/products/davomat-web';

export const CASE_STUDIES = {
  inventarizatsiya: {
    cover: '/assets/images/products/inventarizatsiya-wide.webp',
    badge: ['XXI - ASR', 'IT aktivlar nazorati'],
    title: 'IT inventarizatsiya va aktivlar nazorati tizimi',
    subtitle: 'Dasturiy mahsulotning barcha imkoniyatlari va sahifalari',
    hero: { src: `${dir}/bosh-sahifa.webp`, width: 1348, height: 644 },
    icon: 'qr',
    steps: [
      {
        title: 'Bosh sahifa va analitika',
        text: 'Jami, biriktirilgan va ombordagi qurilmalar soni, turlar bo‘yicha taqsimot va so‘nggi harakatlar bitta sahifada.',
        image: { src: `${dir}/bosh-sahifa.webp`, width: 1348, height: 644 },
      },
      {
        title: 'Interaktiv ofis xaritasi',
        text: 'Har bir bo‘limning stol va jihozlari xaritada. Stolni bossangiz, u yerdagi xodim va unga biriktirilgan qurilmalar chiqadi.',
        image: { src: `${dir}/xarita.webp`, width: 781, height: 1450, ratio: 781 / 860 },
        detail: { src: `${dir}/stol.webp`, width: 660, height: 594, alt: 'Stol 1: xodim va unga biriktirilgan qurilmalar ro‘yxati' },
      },
      {
        title: 'Xaritaga stol va jihoz qo‘shish',
        text: '“+ Stol” tugmasi xaritaga yangi stol qo‘shadi: uni sudrab joyiga qo‘yasiz va burchagidan tortib o‘lchamini moslaysiz. Televizor, shkaf, eshik, konditsioner kabi jihozlar ham shu tarzda qo‘shiladi.',
        image: { src: `${dir}/jihoz-qoshish.webp`, width: 786, height: 603 },
        detail: { src: `${dir}/stol-qoshish.webp`, width: 470, height: 346, alt: 'Xaritaga qo‘shilgan yangi Stol 16' },
      },
      {
        title: 'Stolni tahrirlash',
        text: 'Stolni bossangiz, tahrirlash oynasi ochiladi: nomi, turi, shakli, xaritadagi joyi va o‘lchami shu yerda o‘zgartiriladi. Pastdagi “Xodimlar” tugmasi stolga xodim biriktirishga o‘tkazadi.',
        image: { src: `${dir}/stol-tahrirlash.webp`, width: 690, height: 620 },
      },
      {
        title: 'Stolga xodim biriktirish',
        text: 'Har bir stolda joylar bor. Bo‘sh joyda “+ Xodim qo‘shish”ni bosib, ro‘yxatdan xodimni tanlaysiz. Boshqa stolda o‘tirgan xodim tanlansa, u o‘sha stoldan avtomatik olinadi.',
        image: { src: `${dir}/xodim-biriktirish.webp`, width: 1014, height: 794 },
      },
      {
        title: 'QR skanerlash va mobil nazorat',
        text: 'Qurilmadagi QR kodni kamera bilan o‘qing yoki inventar raqamini qo‘lda kiriting.',
        image: { src: `${dir}/qr-skaner.webp`, width: 781, height: 865 },
        phone: { src: `${dir}/qr-telefon.webp`, width: 400, height: 865, alt: 'QR skanerlash sahifasi telefonda' },
      },
      {
        title: 'Hisobotlar va Excel yuklash',
        text: 'Qurilmalar, xodimlar va harakatlar hisoboti Excel faylida. QR yorliqlarni ham shu yerdan chop etasiz.',
        image: { src: `${dir}/hisobotlar.webp`, width: 781, height: 839 },
      },
      {
        title: 'Harakatlar tarixi va audit',
        text: 'Qaysi qurilma kimdan kimga o‘tgani yozib boriladi. Ro‘yxatdan qidirish va uni Excelga yuklash mumkin.',
        image: { src: `${dir}/tarix.webp`, width: 781, height: 648 },
      },
    ],
  },
  buxgalteriya: {
    cover: '/assets/images/products/buxgalteriya-wide.webp',
    badge: ['21-ASR', 'Buxgalteriya xizmati'],
    title: 'Buxgalteriya boshqaruvi tizimi',
    subtitle: 'Mijozlar, soliq hisobotlari, fakturalar va jamoa ishi bitta tizimda',
    hero: { src: `${bux}/dashboard.webp`, width: 1372, height: 1040 },
    icon: 'chart',
    steps: [
      {
        title: 'Bosh sahifa va analitika',
        text: 'Mijozlar, hisobotlar, oborotka, to‘lov va qarzlar bo‘yicha umumiy holat. Haftalik reyting va jamoa lentasi ham shu yerda.',
        image: { src: `${bux}/dashboard.webp`, width: 1372, height: 1040 },
      },
      {
        title: 'Telegram xabarlari',
        text: 'Mijozlar Telegram’da yozgan xabarlar tizimga tushadi. Javob berilmaguncha xabar belgilangan holda turadi.',
        image: { src: `${bux}/telegram.webp`, width: 929, height: 648 },
      },
      {
        title: 'Buxgalter kalendari',
        text: 'Soliq muddatlari, xatlar, kameral tekshiruvlar va vazifalar bitta kalendarda. Muddati o‘tganlari alohida ajratiladi.',
        image: { src: `${bux}/kalendar.webp`, width: 1124, height: 890 },
      },
      {
        title: 'Elektron fakturalar',
        text: 'Didox’dan kelgan va yuborilgan hujjatlar har 5 daqiqada o‘zi yangilanadi. Imzo kutayotganlari darhol ko‘rinadi.',
        image: { src: `${bux}/fakturalar.webp`, width: 1136, height: 1016 },
      },
      {
        title: '1C nazorati va oborotka',
        text: 'Har bir mijozning oborotkasi va kirim-chiqim fakturalari 1C ga kiritilgani nazorat qilinadi.',
        image: { src: `${bux}/1c-nazorat.webp`, width: 1137, height: 767 },
      },
      {
        title: 'Topshiriqlar',
        text: 'Xodimga vazifa beriladi, muddat va mas’ul belgilanadi. Vazifa yakunlanguncha bosqichma-bosqich kuzatiladi.',
        image: { src: `${bux}/topshiriqlar.webp`, width: 1136, height: 780 },
      },
      {
        title: 'Qiymat loyihasi',
        text: 'Har bir yo‘nalishdagi mijozlar besh bosqichdan o‘tadi: ro‘yxat, baza, SMS, qo‘ng‘iroq va tahlil.',
        image: { src: `${bux}/qiymat-loyihasi.webp`, width: 1138, height: 1246, ratio: 1138 / 760 },
      },
      {
        title: 'Xodimlar',
        text: 'Har bir xodimning lavozimi, bo‘limi va asosiy vazifalari bitta kartochkada.',
        image: { src: `${bux}/xodimlar.webp`, width: 1138, height: 1109, ratio: 1138 / 720 },
      },
      {
        title: 'Jamoa chati',
        text: 'Jamoa ichidagi umumiy, guruh va shaxsiy suhbatlar. Video yig‘ilish ham shu yerdan boshlanadi.',
        image: { src: `${bux}/jamoa-chat.webp`, width: 1138, height: 568 },
      },
      {
        title: 'Statistika',
        text: 'Mijozlar dinamikasi, hisobot topshirish foizi, oylik tushum, qarzdorlik va xodimlar samaradorligi.',
        image: { src: `${bux}/statistika.webp`, width: 1140, height: 618 },
      },
      {
        title: 'Kutubxona',
        text: 'Soliq va mehnat kodekslari, qonunlar va 1C bo‘yicha video darslar. Hujjatlar lex.uz’dagi rasmiy tahririga olib boradi.',
        image: { src: `${bux}/kutubxona.webp`, width: 1140, height: 990, ratio: 1140 / 760 },
      },
      {
        title: 'Fayl konvertori va kalkulyator',
        text: 'PDF, Word, Excel va rasmlarni o‘zgartirish, soliq kalkulyatori. Fayllar tashqi xizmatga yuborilmaydi.',
        image: { src: `${bux}/fayl-konvertor.webp`, width: 1138, height: 526 },
      },
    ],
  },
  korxona: {
    badge: ['21-ASR', 'HR va korxona boshqaruvi'],
    title: 'Korxona boshqaruvi tizimi',
    subtitle: 'Xodimlar, davomat, vazifalar, nomzodlar va hujjatlar bitta HR portalda',
    hero: { src: `${korx}/bosh-sahifa.webp`, width: 1478, height: 1551 },
    icon: 'chart',
    steps: [
      {
        title: 'Xodim kabineti',
        text: 'Har bir xodimning shaxsiy sahifasi: reyting balli, staj, sertifikatlar, kunlik blanka va jamoadagi o‘rni.',
        image: { src: `${korx}/bosh-sahifa.webp`, width: 1478, height: 1551, ratio: 1478 / 950 },
      },
      {
        title: 'Vazifalar',
        text: 'Vazifa beriladi, muddat va bajaruvchi belgilanadi. Boshlanmagan, jarayondagi va bajarilgan ishlar alohida ustunlarda.',
        image: { src: `${korx}/vazifalar.webp`, width: 1470, height: 894 },
      },
      {
        title: 'Kunlik blankalar',
        text: 'Xodimlar har kuni soat 16:00 gacha blankasini to‘ldiradi. HR kim qancha bajarganini foizda ko‘radi.',
        image: { src: `${korx}/kunlik-blanka.webp`, width: 1478, height: 824 },
      },
      {
        title: 'Davomat',
        text: 'Face ID terminali ma’lumotlari o‘zi tushadi: kim keldi, kim kechikdi, kim sababli kelmadi yoki ta’tilda.',
        image: { src: `${korx}/davomat.webp`, width: 1219, height: 1197, ratio: 1219 / 860 },
      },
      {
        title: 'Xodimlar',
        text: 'Xodimlar ro‘yxati: lavozim, bo‘lim, ishga kirgan sana, staj, sertifikat va reyting ballari.',
        image: { src: `${korx}/xodimlar.webp`, width: 1478, height: 975 },
      },
      {
        title: 'Tashkiliy tuzilma',
        text: 'Kompaniya ierarxiyasi: rahbariyat, bo‘limlar, bo‘lim boshliqlari va filiallar bo‘yicha xodimlar.',
        image: { src: `${korx}/tashkiliy-tuzilma.webp`, width: 1478, height: 2136, ratio: 1478 / 1000 },
      },
      {
        title: 'Nomzodlar',
        text: 'Telegram HR bot orqali kelgan arizalar ballar bilan baholanadi. Suhbatga taklif, zaxira va ishga olish shu yerda.',
        image: { src: `${korx}/nomzodlar.webp`, width: 1478, height: 1103 },
      },
      {
        title: 'Rasmiy hujjatlar',
        text: 'Pasport, diplom, mehnat daftarchasi va boshqa hujjatlar reestri. Hujjati to‘liq bo‘lmagan xodimlar ajratib ko‘rsatiladi.',
        image: { src: `${korx}/hujjatlar.webp`, width: 1478, height: 713 },
      },
      {
        title: 'Bilim testi',
        text: 'Bo‘lim reglamentidan sun’iy intellekt test savollarini tuzadi. Testdan o‘tgan xodimga reytingda ball qo‘shiladi.',
        image: { src: `${korx}/bilim-testi.webp`, width: 1478, height: 1134, ratio: 1478 / 900 },
      },
      {
        title: 'Hisobotlar',
        text: 'Xodimlar, davomat tabeli, reyting, sertifikatlar va mehnat shartnomalari bo‘yicha Excel va PDF hisobotlar.',
        image: { src: `${korx}/hisobotlar.webp`, width: 1478, height: 1061 },
      },
      {
        title: 'Sozlamalar va kirish huquqlari',
        text: 'Foydalanuvchi akkauntlari, rollar, filiallar va bo‘limlar. Kim qachon kirgani va nima qilgani jurnalda saqlanadi.',
        image: { src: `${korx}/sozlamalar.webp`, width: 1478, height: 824 },
      },
    ],
  },
  davomat: {
    badge: ['21-ASR', 'Face ID davomat'],
    title: 'Hikvision Face ID davomat tizimi',
    subtitle: 'Rasmiy Hikvision dasturini o‘rnatib sozlaymiz, Telegram bot orqali esa telefondan boshqarasiz',
    hero: { src: `${dav}/hik-xodimlar.webp`, width: 1092, height: 776 },
    icon: 'face',
    steps: [
      {
        title: 'Hikvision dasturini o‘rnatish va vaqtni sozlash',
        text: 'Rasmiy Hikvision dasturini o‘rnatamiz va Face ID terminalini tarmoqqa ulaymiz. Qurilma vaqti Toshkent vaqt zonasi bo‘yicha NTP server orqali o‘zi to‘g‘rilanadi, shuning uchun kelish-ketish vaqti doim aniq yoziladi.',
        image: { src: `${dav}/hik-vaqt.webp`, width: 980, height: 620 },
      },
      {
        title: 'Kamera tasvirini sozlash',
        text: 'Terminal kamerasining yorug‘ligi, kontrasti va aniqligini xonaning yoritilishiga moslaymiz. Shunda xodimning yuzi tez va xatosiz taniladi.',
        image: { src: `${dav}/hik-kamera.webp`, width: 1245, height: 650 },
      },
      {
        title: 'Xodimni ro‘yxatga qo‘shish',
        text: 'Har bir xodim uchun ID raqam, ism, bo‘lim va yuz rasmi kiritiladi. Shundan keyin xodim terminal oldiga kelishi bilan tanib olinadi va kelgan vaqti yoziladi.',
        image: { src: `${dav}/hik-xodim-qoshish.webp`, width: 960, height: 952 },
      },
      {
        title: 'Xodimlar bazasi va bo‘limlar',
        text: 'Barcha xodimlar bo‘limlar bo‘yicha guruhlanadi. Har bir kartochkada yuz rasmi, karta va barmoq izi kiritilgan-kiritilmagani ko‘rinadi.',
        image: { src: `${dav}/hik-xodimlar.webp`, width: 1092, height: 776 },
      },
      {
        title: 'Oylik davomat hisoboti',
        text: 'Dastur har bir xodimning ishlagan vaqtini, kechikishlarini, erta ketishlarini va kelmagan kunlarini o‘zi hisoblaydi. Hisobot bir tugma bilan Excel faylga yuklanadi.',
        image: { src: `${dav}/hik-hisobot.webp`, width: 1046, height: 672 },
      },
      {
        title: 'Telegram bot: hammasi telefonda',
        text: 'Qo‘shimcha ravishda Telegram bot ulaymiz. Rahbar kompyuterga kirmasdan telefondan boshqaradi: kunlik va haftalik hisobot, Excel, xodimlar, davomat, adminlar va bildirishnomalar.',
        image: { src: `${dav}/tg-menyu.webp`, width: 716, height: 318 },
      },
      {
        title: 'Har kuni bugungi hisobot',
        text: 'Bitta xabarda har bir filial bo‘yicha kim nechada kelgani, kim necha daqiqa kechikkani, kim kelmagani va kim sababli kelmagani ko‘rinadi.',
        image: { src: `${dav}/tg-bugungi-hisobot.webp`, width: 692, height: 788 },
      },
      {
        title: 'Davomatni qo‘lda to‘g‘rilash',
        text: 'Filial va xodimni tanlaysiz: Face ID yozgan vaqtni ko‘rasiz, kelgan vaqtni qo‘lda kiritasiz yoki xodimni “sababli kelmadi”, “ta’tilda” deb belgilaysiz.',
        image: { src: `${dav}/tg-davomat.webp`, width: 848, height: 576 },
      },
      {
        title: 'Xodimlar va ish jadvali',
        text: 'Filiallar bo‘yicha xodimlar ro‘yxati. Har bir xodimning ishga kelish va ketish vaqtini o‘zgartirish, Excel hisobotini olish yoki boshqa filialga o‘tkazish mumkin.',
        image: { src: `${dav}/tg-xodimlar.webp`, width: 848, height: 530 },
      },
      {
        title: 'Adminlar va kirish huquqlari',
        text: 'Botga kim kirishini o‘zingiz belgilaysiz: superadmin, admin yoki faqat ko‘ruvchi. Har bir adminga qaysi filiallarni ko‘ra olishi biriktiriladi.',
        image: { src: `${dav}/tg-admin-panel.webp`, width: 848, height: 702 },
      },
    ],
  },
};
