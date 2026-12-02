import type { Language } from '../types/i18n';

export function localeFor(lang: Language): string {
  return lang === 'fr' ? 'fr-FR' : 'en-GB';
}

/** Tunisian dinar: whole amounts show no decimals, others show millimes (3 decimals). */
export function formatPrice(amount: number, lang: Language): string {
  const decimals = Number.isInteger(amount) ? 0 : 3;
  const value = new Intl.NumberFormat(localeFor(lang), {
    minimumFractionDigits: decimals,
    maximumFractionDigits: 3
  }).format(amount);
  return lang === 'fr' ? `${value} DT` : `${value} TND`;
}

export function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseISODate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function formatLongDate(iso: string, lang: Language): string {
  return new Intl.DateTimeFormat(localeFor(lang), {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(parseISODate(iso));
}

export function formatShortDate(iso: string, lang: Language): string {
  return new Intl.DateTimeFormat(localeFor(lang), { day: 'numeric', month: 'short', year: 'numeric' }).format(
    parseISODate(iso)
  );
}