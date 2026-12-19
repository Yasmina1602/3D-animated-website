/* Input checks. Each parser returns { value } or { error } with a message for the user. */

import { PRODUCT_ICONS } from '../js/config/product-icons.js';
import { SERVICE_KEYS } from '../js/config/services.js';

export const STATUSES = ['new', 'in_progress', 'done', 'cancelled'];

const text = (value) => (typeof value === 'string' ? value.trim() : '');

export function parseOrder(body) {
  const name = text(body?.name);
  const phone = text(body?.phone);
  const comment = text(body?.comment);
  const digits = phone.replace(/\D/g, '').length;

  if (name.length < 2 || name.length > 80) return { error: 'Ismingizni yozing.' };
  if (!/^\+?[\d\s()-]+$/.test(phone) || digits < 9 || digits > 15) {
    return { error: 'Telefon raqamini to‘liq yozing, masalan: +998 90 123 45 67.' };
  }
  if (comment.length > 1000) return { error: 'Izoh 1000 belgidan oshmasin.' };
  // A request is for a product (its id) or for one of the IT services (its key)
  if (body.service !== undefined) {
    if (!SERVICE_KEYS.includes(body.service)) return { error: 'Bu xizmat topilmadi. Sahifani yangilang.' };
    return { value: { name, phone, comment, service: body.service } };
  }
  if (!Number.isInteger(body.productId)) return { error: 'Mahsulot tanlanmagan.' };
  return { value: { name, phone, comment, productId: body.productId } };
}

export function parseProduct(body) {
  const name = text(body?.name);
  const category = text(body?.category);
  const description = text(body?.description);
  const price = text(body?.price);
  const image = text(body?.image);
  const features = Array.isArray(body?.features) ? body.features.map(text).filter(Boolean) : [];
  const position = Number(body?.position);
  const shortName = text(body?.shortName);
  const tagline = text(body?.tagline);
  const icon = text(body?.icon);

  if (!name || name.length > 80) return { error: 'Mahsulot nomini yozing (80 belgigacha).' };
  if (!category || category.length > 40) return { error: 'Turkumni yozing (40 belgigacha).' };
  if (!description || description.length > 600) return { error: 'Tavsifni yozing (600 belgigacha).' };
  if (price.length > 60) return { error: 'Narx 60 belgidan oshmasin.' };
  if (features.length > 8 || features.some((f) => f.length > 100)) {
    return { error: 'Imkoniyatlar 8 tagacha, har biri 100 belgigacha bo‘lsin.' };
  }
  if (!/^\/(uploads|assets\/images\/products)\/[\w-]+\.(webp|png|jpg)$/.test(image)) return { error: 'Rasm yuklang.' };
  if (shortName.length > 24) return { error: 'Qisqa nom 24 belgidan oshmasin.' };
  if (tagline.length > 60) return { error: 'Kartochkadagi izoh 60 belgidan oshmasin.' };
  if (icon && !Object.hasOwn(PRODUCT_ICONS, icon)) return { error: 'Ikonkani ro‘yxatdan tanlang.' };
  if (!Number.isInteger(position) || position < 0 || position > 9999) {
    return { error: 'Tartib raqami 0 dan 9999 gacha butun son bo‘lsin.' };
  }
  return {
    value: {
      name, category, description, price, image, position, shortName, tagline, icon,
      features: JSON.stringify(features),
      active: body.active === false ? 0 : 1,
    },
  };
}

export const CONTACT_KEYS = ['telegram', 'instagram', 'phone'];

/**
 * Contact links from the admin panel. Each one may be empty (then the site hides it).
 * Telegram and Instagram accept "@name" or a full link and are stored as the bare username.
 */
export function parseContact(body) {
  const username = (value, host) => text(value)
    .replace(new RegExp(`^(https?://)?(www\\.)?${host}/`, 'i'), '')
    .replace(/^@/, '')
    .replace(/[/?#].*$/, '');
  const telegram = username(body?.telegram, '(t\\.me|telegram\\.me)');
  const instagram = username(body?.instagram, 'instagram\\.com');
  const phone = text(body?.phone);
  const digits = phone.replace(/\D/g, '').length;

  if (telegram && !/^[A-Za-z][A-Za-z0-9_]{4,31}$/.test(telegram)) {
    return { error: 'Telegram nomi 5–32 ta lotin harfi, raqam yoki “_” dan iborat bo‘lsin, masalan: @eragate_uz.' };
  }
  if (instagram && !/^[A-Za-z0-9._]{1,30}$/.test(instagram)) {
    return { error: 'Instagram nomi 30 ta belgigacha: lotin harfi, raqam, “.” yoki “_”.' };
  }
  if (phone && (!/^\+?[\d\s()-]+$/.test(phone) || digits < 9 || digits > 15)) {
    return { error: 'Telefon raqamini to‘liq yozing, masalan: +998 90 123 45 67.' };
  }
  return { value: { telegram, instagram, phone } };
}

/** File extension from the file's first bytes, or null if it is not an allowed image. */
export function imageType(buffer) {
  if (buffer.subarray(0, 4).toString('latin1') === 'RIFF' && buffer.subarray(8, 12).toString('latin1') === 'WEBP') return 'webp';
  if (buffer.subarray(0, 8).toString('hex') === '89504e470d0a1a0a') return 'png';
  if (buffer.subarray(0, 3).toString('hex') === 'ffd8ff') return 'jpg';
  return null;
}
