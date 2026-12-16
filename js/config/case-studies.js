/* Product presentations, keyed by the product's case_study column.
 * Steps are shown in this order. `ratio` is the visible part of a tall screenshot;
 * the rest opens with the "To‘liq ko‘rish" button.
 */

const dir = '/assets/images/products/inventarizatsiya-web';

export const CASE_STUDIES = {
  inventarizatsiya: {
    cover: '/assets/images/products/inventarizatsiya-wide.webp',
    badge: ['XXI - ASR', 'IT aktivlar nazorati'],
    title: 'IT inventarizatsiya va aktivlar nazorati tizimi',
    subtitle: 'Dasturiy mahsulotning barcha imkoniyatlari va sahifalari',
    heroImage: `${dir}/bosh-sahifa.webp`,
    steps: [
      {
        title: 'Bosh sahifa va analitika',
        text: 'Jami, biriktirilgan va ombordagi qurilmalar soni, turlar bo‘yicha taqsimot va so‘nggi harakatlar bitta sahifada.',
        image: { src: `${dir}/bosh-sahifa.webp`, width: 781, height: 2293, ratio: 781 / 830 },
      },
      {
        title: 'Interaktiv ofis xaritasi',
        text: 'Har bir bo‘limning stol va jihozlari xaritada. Stolni bossangiz, u yerdagi xodim va unga biriktirilgan qurilmalar chiqadi.',
        image: { src: `${dir}/xarita.webp`, width: 781, height: 1450, ratio: 781 / 860 },
        detail: { src: `${dir}/stol.webp`, width: 660, height: 594, alt: 'Stol 1: xodim va unga biriktirilgan qurilmalar ro‘yxati' },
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
};
