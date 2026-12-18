/* Icons for catalogue cards. The key is stored with the product (admin panel, "Ikonka").
 * Shared by the site, the admin panel and the server's input check.
 */

export const PRODUCT_ICONS = {
  laptop: { label: 'Texnika', color: '#0f7a4a', svg: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M2 20h20M9 8h2v2H9zM13 8h2v2h-2zM9 12h6"/>' },
  calculator: { label: 'Buxgalteriya', color: '#0b6e74', svg: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01M16 18h.01"/>' },
  users: { label: 'Mijozlar', color: '#c26a0a', svg: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>' },
  face: { label: 'Face ID', color: '#4f46e5', svg: '<path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01"/>' },
  chart: { label: 'Grafik', color: '#0e7490', svg: '<path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/>' },
  id: { label: 'Xodim kartasi', color: '#7c3aed', svg: '<rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="8" cy="12" r="2"/><path d="M14 10h4M14 14h4"/>' },
  document: { label: 'Hujjat', color: '#15803d', svg: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M9 15l2 2 4-4"/>' },
  medical: { label: 'Tibbiyot', color: '#e11d48', svg: '<path d="M5 3H4a1 1 0 0 0-1 1v5a5 5 0 0 0 10 0V4a1 1 0 0 0-1-1h-1"/><path d="M8 14v1a6 6 0 0 0 12 0v-3"/><circle cx="20" cy="10" r="2"/>' },
  box: { label: 'Ombor', color: '#b45309', svg: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>' },
  wallet: { label: 'Moliya', color: '#166534', svg: '<path d="M20 7H5a2 2 0 0 1 0-4h13v4"/><path d="M3 5v14a2 2 0 0 0 2 2h15V7"/><path d="M16 14h.01"/>' },
  phone: { label: 'Mobil', color: '#9333ea', svg: '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/>' },
  kanban: { label: 'Vazifalar', color: '#2563eb', svg: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M8 7v7M12 7v4M16 7v9"/>' },
  app: { label: 'Umumiy', color: '#08482d', svg: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>' },
};

export const DEFAULT_ICON = 'app';

/** <svg> markup for an icon key; unknown keys get the default icon. */
export function iconSvg(key) {
  const icon = PRODUCT_ICONS[key] ?? PRODUCT_ICONS[DEFAULT_ICON];
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icon.svg}</svg>`;
}

export const iconColor = (key) => (PRODUCT_ICONS[key] ?? PRODUCT_ICONS[DEFAULT_ICON]).color;
