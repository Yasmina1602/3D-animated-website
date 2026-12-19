/* Tariffs shown in the "Narxlar" section.
 * Prices are in so'm per month; a yearly payment takes YEARLY_DISCOUNT off.
 * Shared with the server (via js/config/services.js): a request for a tariff is stored as an order.
 */

export const YEARLY_DISCOUNT = 0.2;

export const PLANS = [
  {
    key: 'start',
    title: 'Start',
    tagline: 'Kichik jamoa va bitta filial uchun',
    price: 490_000,
    features: ['1 ta tizim (masalan, inventarizatsiya)', '10 tagacha foydalanuvchi', 'O‘rnatish va sozlash', 'Telegram orqali yordam'],
    look: 'silver',
  },
  {
    key: 'biznes',
    title: 'Biznes',
    tagline: 'O‘sib borayotgan korxonalar uchun',
    price: 1_290_000,
    features: ['3 tagacha tizim', '50 tagacha foydalanuvchi', 'Telegram bot va hisobotlar', 'Xodimlarni o‘qitish'],
    look: 'green',
  },
  {
    key: 'korporativ',
    title: 'Korporativ',
    tagline: 'Yirik tashkilot va filiallar tarmog‘i uchun',
    price: 2_900_000,
    features: ['Barcha tizimlar, cheklovsiz foydalanuvchi', 'O‘z serveringizga o‘rnatish', 'Moslashtirish va integratsiya', '24/7 yordam va shaxsiy menejer'],
    look: 'dark',
  },
];

export const PERIODS = { monthly: 'oylik', yearly: 'yillik' };

/** Monthly price for the period, rounded to a thousand. */
export const planPrice = (plan, period) =>
  period === 'yearly' ? Math.round((plan.price * (1 - YEARLY_DISCOUNT)) / 1000) * 1000 : plan.price;

/** Request keys the server accepts, e.g. "tarif-start-yearly". */
export const PLAN_REQUESTS = PLANS.flatMap((plan) =>
  Object.entries(PERIODS).map(([period, word]) => ({
    key: `tarif-${plan.key}-${period}`,
    title: `«${plan.title}» tarifi (${word} to‘lov)`,
  })),
);
