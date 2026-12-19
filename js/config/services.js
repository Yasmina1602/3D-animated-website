/* IT services shown in the "Yechimlar" section.
 * Shared with the server (server/validate.js), which accepts a request only for a key listed here.
 * `art` is an inline illustration drawn on a 400 x 260 board, with its background as a CSS gradient.
 */

import { PLAN_REQUESTS } from './pricing.js';

const ICON = (d) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;

// The viewBox is the drawing itself (margins cut off), so it shrinks into a low picture whole.
// ids are prefixed per picture: several inline SVGs share one page.
const art = (id, body, from, to) => ({
  background: `linear-gradient(135deg, ${from}, ${to})`,
  svg: `<svg viewBox="24 10 352 248" aria-hidden="true">
  <defs><filter id="s" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="8" stdDeviation="9" flood-color="#08482D" flood-opacity=".18"/></filter></defs>
  ${body}</svg>`.replace(/id="(\w+)"/g, `id="${id}-$1"`).replace(/url\(#(\w+)\)/g, `url(#${id}-$1)`),
});

export const SERVICES = [
  {
    key: 'telegram-bot',
    title: 'Telegram bot yaratish',
    tag: 'Avtomatlashtirish',
    color: '#229ED9',
    icon: ICON('<path d="M21 4 3 11l6 2.2M21 4l-3.5 16-8.5-6.8M21 4 9 13.2V19l3.2-3.4"/>'),
    text: 'Buyurtma qabul qiladigan, hisobot yuboradigan va mijozlarga o‘zi javob beradigan botlar.',
    items: ['Buyurtma, ariza va to‘lov qabul qilish', 'Kunlik hisobot va bildirishnomalar', 'Admin panel va foydalanuvchi rollari', 'CRM, 1C va Google Sheets bilan ulash'],
    art: art('telegram-bot', `
      <g filter="url(#s)"><rect x="70" y="26" width="260" height="214" rx="18" fill="#17212b"/></g>
      <rect x="70" y="26" width="260" height="40" rx="18" fill="#22303d"/><rect x="70" y="50" width="260" height="16" fill="#22303d"/>
      <circle cx="96" cy="46" r="12" fill="#229ED9"/><path d="M90 46l9-4-2 9-3-3z" fill="#fff"/>
      <rect x="116" y="38" width="82" height="7" rx="3.5" fill="#e8eef3"/><rect x="116" y="50" width="34" height="5" rx="2.5" fill="#6f8596"/>
      <rect x="196" y="78" width="118" height="26" rx="12" fill="#2b5278"/><rect x="208" y="88" width="72" height="6" rx="3" fill="#dbe9f5"/>
      <rect x="86" y="114" width="168" height="56" rx="12" fill="#22303d"/>
      <rect x="98" y="125" width="96" height="6" rx="3" fill="#e8eef3"/><rect x="98" y="138" width="134" height="5" rx="2.5" fill="#8aa0b1"/>
      <rect x="98" y="150" width="112" height="5" rx="2.5" fill="#8aa0b1"/><circle cx="238" cy="152" r="6" fill="#4fd26b"/>
      <g fill="#2a3a49"><rect x="86" y="180" width="110" height="22" rx="7"/><rect x="204" y="180" width="110" height="22" rx="7"/>
      <rect x="86" y="208" width="110" height="22" rx="7"/><rect x="204" y="208" width="110" height="22" rx="7"/></g>
      <g fill="#cfe0ec"><rect x="112" y="188" width="58" height="6" rx="3"/><rect x="232" y="188" width="54" height="6" rx="3"/>
      <rect x="116" y="216" width="50" height="6" rx="3"/><rect x="228" y="216" width="62" height="6" rx="3"/></g>`, '#d8eefa', '#eef6e8'),
  },
  {
    key: 'web',
    title: 'Web ilovalar',
    tag: 'Dasturlash',
    color: '#08482D',
    icon: ICON('<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 9h18M7 6.5h.01M10 6.5h.01M8 13l-2 2 2 2M16 13l2 2-2 2M13 12.5l-2 5"/>'),
    text: 'Korporativ tizim, CRM va onlayn do‘konlar: kompyuter va telefonda bir xil qulay.',
    items: ['Korporativ tizim va CRM', 'Admin panel, hisobot va grafiklar', 'Onlayn do‘kon va landing sahifa', 'Server, domen va SSL sozlash'],
    art: art('web', `
      <g filter="url(#s)"><rect x="40" y="30" width="320" height="206" rx="14" fill="#fff"/></g>
      <rect x="40" y="30" width="320" height="28" rx="14" fill="#eef2ea"/><rect x="40" y="46" width="320" height="12" fill="#eef2ea"/>
      <g fill="#c9d3c4"><circle cx="58" cy="44" r="4.5"/><circle cx="72" cy="44" r="4.5"/><circle cx="86" cy="44" r="4.5"/></g>
      <rect x="140" y="39" width="120" height="10" rx="5" fill="#fff"/>
      <rect x="40" y="58" width="72" height="178" fill="#08482D"/><rect x="40" y="222" width="20" height="14" fill="#08482D"/>
      <g fill="#2f6b4e"><rect x="52" y="74" width="48" height="7" rx="3.5"/><rect x="52" y="94" width="40" height="7" rx="3.5"/><rect x="52" y="114" width="44" height="7" rx="3.5"/><rect x="52" y="134" width="36" height="7" rx="3.5"/></g>
      <rect x="50" y="70" width="54" height="15" rx="5" fill="#DAE7C7" opacity=".28"/>
      <g fill="#f3f7ee"><rect x="126" y="72" width="66" height="44" rx="8"/><rect x="200" y="72" width="66" height="44" rx="8"/><rect x="274" y="72" width="72" height="44" rx="8"/></g>
      <g fill="#08482D"><rect x="136" y="82" width="30" height="9" rx="3"/><rect x="210" y="82" width="26" height="9" rx="3"/><rect x="284" y="82" width="34" height="9" rx="3"/></g>
      <g fill="#a8b8a3"><rect x="136" y="98" width="44" height="5" rx="2.5"/><rect x="210" y="98" width="40" height="5" rx="2.5"/><rect x="284" y="98" width="48" height="5" rx="2.5"/></g>
      <rect x="126" y="126" width="220" height="96" rx="8" fill="#f3f7ee"/>
      <path d="M138 200 C 160 190, 172 160, 196 166 S 236 196, 258 170 S 300 138, 334 146" fill="none" stroke="#22c55e" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M138 200 C 160 190, 172 160, 196 166 S 236 196, 258 170 S 300 138, 334 146 V 212 H 138 Z" fill="#22c55e" opacity=".12"/>`, '#dfeccf', '#f5f8ef'),
  },
  {
    key: 'mobile',
    title: 'Mobil ilovalar',
    tag: 'Android va iOS',
    color: '#7C3AED',
    icon: ICON('<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>'),
    text: 'Mijozlar va xodimlar uchun ilovalar, bitta kodda Android va iOS uchun.',
    items: ['Android va iOS uchun bitta ilova', 'Buyurtma, to‘lov va bonus tizimi', 'Push-bildirishnomalar', 'Google Play va App Store’ga joylash'],
    art: art('mobile', `
      <g filter="url(#s)"><rect x="200" y="40" width="118" height="210" rx="22" fill="#1d1b2e"/></g>
      <rect x="207" y="48" width="104" height="194" rx="16" fill="#f7f5ff"/>
      <rect x="216" y="62" width="58" height="8" rx="4" fill="#2e2a4a"/><circle cx="298" cy="66" r="7" fill="#e6e0fb"/>
      <rect x="216" y="80" width="86" height="54" rx="10" fill="#7C3AED"/><rect x="226" y="92" width="44" height="7" rx="3.5" fill="#fff"/><rect x="226" y="106" width="60" height="5" rx="2.5" fill="#d8ccfb"/>
      <rect x="226" y="117" width="30" height="9" rx="4.5" fill="#fff" opacity=".9"/>
      <g fill="#fff" stroke="#ebe6fa"><rect x="216" y="142" width="86" height="28" rx="8"/><rect x="216" y="176" width="86" height="28" rx="8"/></g>
      <g fill="#c4b5fd"><rect x="222" y="148" width="16" height="16" rx="5"/><rect x="222" y="182" width="16" height="16" rx="5"/></g>
      <g fill="#bdb6d6"><rect x="244" y="150" width="44" height="5" rx="2.5"/><rect x="244" y="184" width="38" height="5" rx="2.5"/></g>
      <g fill="#e1dcf3"><rect x="244" y="159" width="30" height="4" rx="2"/><rect x="244" y="193" width="34" height="4" rx="2"/></g>
      <rect x="207" y="216" width="104" height="26" fill="#fff"/><g fill="#7C3AED"><circle cx="230" cy="229" r="4"/></g><g fill="#cfc8e6"><circle cx="259" cy="229" r="4"/><circle cx="288" cy="229" r="4"/></g>
      <g filter="url(#s)"><rect x="86" y="62" width="104" height="184" rx="20" fill="#1d1b2e"/></g>
      <rect x="92" y="69" width="92" height="170" rx="14" fill="#fff"/>
      <rect x="100" y="82" width="46" height="7" rx="3.5" fill="#2e2a4a"/>
      <rect x="100" y="98" width="76" height="62" rx="10" fill="#ede9fe"/><circle cx="138" cy="122" r="14" fill="#7C3AED" opacity=".85"/><path d="M132 122l4.5 4.5 8-9" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="112" y="146" width="52" height="5" rx="2.5" fill="#a99ad6"/>
      <rect x="100" y="170" width="76" height="9" rx="4.5" fill="#e6e0fb"/><rect x="100" y="186" width="58" height="9" rx="4.5" fill="#e6e0fb"/>
      <rect x="100" y="208" width="76" height="22" rx="11" fill="#7C3AED"/><rect x="122" y="216" width="32" height="6" rx="3" fill="#fff"/>`, '#ece6fb', '#f5f8ef'),
  },
  {
    key: 'sysadmin',
    title: 'Tizim administratori xizmatlari',
    tag: 'Texnik xizmat',
    color: '#0E7490',
    icon: ICON('<rect x="3" y="3.5" width="18" height="7" rx="1.8"/><rect x="3" y="13.5" width="18" height="7" rx="1.8"/><path d="M7 7h.01M7 17h.01M11 7h6M11 17h6"/>'),
    text: 'Ofis kompyuterlari, tarmoq va serverlar uzluksiz ishlashi uchun texnik xizmat.',
    items: ['Server, zaxira nusxa va antivirus', 'Wi-Fi, IP-telefoniya, kamera va Face ID', 'Oylik abonent texnik xizmati'],
    art: art('sysadmin', `
      <g filter="url(#s)"><rect x="60" y="40" width="112" height="196" rx="12" fill="#1f2d36"/></g>
      ${[58, 104, 150, 196].map((y) => `<rect x="72" y="${y}" width="88" height="34" rx="6" fill="#2c3f4b"/>
      <circle cx="86" cy="${y + 17}" r="4" fill="#4ade80"/><circle cx="99" cy="${y + 17}" r="4" fill="${y === 150 ? '#facc15' : '#38bdf8'}"/>
      <rect x="112" y="${y + 11}" width="38" height="4" rx="2" fill="#577384"/><rect x="112" y="${y + 19}" width="28" height="4" rx="2" fill="#577384"/>`).join('')}
      <g fill="none" stroke="#0E7490" stroke-width="2.5" stroke-dasharray="2 6" stroke-linecap="round">
      <path d="M172 92 C 210 92, 214 70, 246 70"/><path d="M172 140 H 246"/><path d="M172 188 C 210 188, 214 208, 246 208"/></g>
      <g filter="url(#s)"><rect x="246" y="46" width="98" height="52" rx="10" fill="#fff"/><rect x="246" y="114" width="98" height="52" rx="10" fill="#fff"/><rect x="246" y="182" width="98" height="52" rx="10" fill="#fff"/></g>
      <rect x="258" y="56" width="40" height="26" rx="4" fill="#cdeaf2"/><rect x="254" y="84" width="48" height="5" rx="2.5" fill="#9fb8c2"/>
      <rect x="258" y="126" width="36" height="20" rx="4" fill="#cdeaf2"/><rect x="262" y="146" width="28" height="10" rx="2" fill="#9fb8c2"/>
      <path d="M262 196 h28 v14 a14 14 0 0 1 -28 0 z" fill="#cdeaf2"/><circle cx="276" cy="200" r="5" fill="#0E7490"/>
      <g fill="#c3d5dc"><rect x="306" y="60" width="28" height="5" rx="2.5"/><rect x="306" y="128" width="26" height="5" rx="2.5"/><rect x="306" y="196" width="28" height="5" rx="2.5"/></g>
      <g fill="#e2edf0"><rect x="306" y="70" width="20" height="4" rx="2"/><rect x="306" y="138" width="22" height="4" rx="2"/><rect x="306" y="206" width="18" height="4" rx="2"/></g>
      <g filter="url(#s)"><path d="M352 18 l22 8 v16 c0 14 -10 22 -22 27 c-12 -5 -22 -13 -22 -27 v-16 z" fill="#0E7490"/></g>
      <path d="M343 42 l6 6 12 -12" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`, '#d6eef3', '#f5f8ef'),
  },
  {
    key: 'instagram',
    title: 'Instagram avtomatlashtirish',
    tag: 'Marketing',
    color: '#E1306C',
    icon: ICON('<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.3 6.7h.01"/>'),
    text: '“+” yozganlarga avtomatik javob, kommentlar boshqaruvi va sotuv analitikasi.',
    items: ['“+” yozganlarga avtomatik Direct xabar', 'Kommentlarni boshqarish va avto-javob', 'Menyu, kalit so‘zlar va tayyor javoblar', 'Obunachi, qamrov va sotuv analitikasi'],
    art: art('instagram', `
      <defs><linearGradient id="ig" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#f9a43a"/><stop offset=".5" stop-color="#E1306C"/><stop offset="1" stop-color="#8a3ab9"/></linearGradient></defs>
      <g filter="url(#s)"><rect x="40" y="24" width="190" height="222" rx="16" fill="#fff"/></g>
      <circle cx="62" cy="46" r="11" fill="url(#ig)"/><rect x="80" y="40" width="64" height="6" rx="3" fill="#3b3b44"/><rect x="80" y="50" width="38" height="5" rx="2.5" fill="#b9b9c3"/>
      <rect x="40" y="66" width="190" height="92" fill="url(#ig)"/>
      <path d="M118 128 l14 -26 14 26 z M140 128 l10 -16 10 16 z" fill="#fff" opacity=".85"/><circle cx="114" cy="96" r="7" fill="#fff" opacity=".85"/>
      ${[170, 196, 222].map((y, i) => `<circle cx="58" cy="${y + 6}" r="7" fill="${['#fcd3e1', '#e3d4f6', '#ffe1c2'][i]}"/>
      <rect x="72" y="${y + 1}" width="${[44, 52, 38][i]}" height="5" rx="2.5" fill="#3b3b44"/>
      <rect x="${[122, 130, 116][i]}" y="${y - 2}" width="18" height="15" rx="5" fill="#E1306C"/><path d="M${[131, 139, 125][i]} ${y + 1}v9M${[126.5, 134.5, 120.5][i]} ${y + 5.5}h9" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`).join('')}
      <g filter="url(#s)"><rect x="214" y="132" width="156" height="64" rx="16" fill="#fff"/></g>
      <rect x="226" y="144" width="22" height="22" rx="7" fill="url(#ig)"/><path d="M231 156l12-5-4 11-2-4z" fill="#fff"/>
      <rect x="256" y="146" width="96" height="6" rx="3" fill="#3b3b44"/><rect x="256" y="158" width="72" height="5" rx="2.5" fill="#b9b9c3"/>
      <rect x="226" y="174" width="92" height="12" rx="6" fill="#fde7ef"/><path d="M324 180l4 4 8-8" fill="none" stroke="#16a34a" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
      <g filter="url(#s)"><rect x="262" y="34" width="108" height="84" rx="14" fill="#fff"/></g>
      <rect x="274" y="46" width="48" height="6" rx="3" fill="#3b3b44"/>
      <g fill="#E1306C">${[[278, 30], [294, 44], [310, 24], [326, 52], [342, 38]].map(([x, h]) => `<rect x="${x}" y="${106 - h}" width="10" height="${h}" rx="3" opacity="${0.45 + h / 100}"/>`).join('')}</g>`, '#fbe3ec', '#f5f8ef'),
  },
];

/** The last card: anything else we can build. */
export const CUSTOM_SERVICE = {
  key: 'custom',
  title: 'Maxsus loyiha',
  text: 'Kerakli xizmat ro‘yxatda yo‘qmi? Vazifangizni yozing: tahlil qilamiz, muddat va narxini aytamiz.',
};

// Everything a request can be about: a service, a custom project or a tariff
const REQUESTABLE = [...SERVICES, CUSTOM_SERVICE, ...PLAN_REQUESTS];
export const SERVICE_KEYS = REQUESTABLE.map((s) => s.key);
export const serviceTitle = (key) => REQUESTABLE.find((s) => s.key === key)?.title;
