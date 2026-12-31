import type { Currency, SearchQuery } from '../types';
import { DEFAULT_SEARCH } from '../data/hotels';

const THAI_MONTHS_SHORT = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
const THAI_WEEKDAYS = ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'];

export function parseISODate(value: string) {
  const [y, m, d] = value.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function toISODate(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDays(iso: string, amount: number) {
  const date = parseISODate(iso);
  date.setDate(date.getDate() + amount);
  return toISODate(date);
}

export function getNights(checkin: string, checkout: string) {
  const diff = parseISODate(checkout).getTime() - parseISODate(checkin).getTime();
  return Math.max(1, Math.round(diff / 86400000));
}

export function formatNumber(value: number) {
  return new Intl.NumberFormat('en-US').format(Math.round(value));
}

export function formatPrice(thb: number, currency: Currency) {
  if (currency === 'USD') {
    return `USD ${formatNumber(thb / 36.5)}`;
  }
  return `THB ${formatNumber(thb)}`;
}

export function formatAmount(thb: number, currency: Currency) {
  return currency === 'USD' ? formatNumber(thb / 36.5) : formatNumber(thb);
}

export function formatThaiDate(iso: string, withWeekday = false) {
  if (!iso) return '';
  const date = parseISODate(iso);
  const day = date.getDate();
  const month = THAI_MONTHS_SHORT[date.getMonth()];
  const year = date.getFullYear();
  const base = `${day} ${month} ${year}`;
  return withWeekday ? `${THAI_WEEKDAYS[date.getDay()]} ${base}` : base;
}

export function formatThaiDateShort(iso: string) {
  const date = parseISODate(iso);
  const year = String(date.getFullYear()).slice(-2);
  return `${date.getDate()} ${THAI_MONTHS_SHORT[date.getMonth()]} ${year}`;
}

export function formatThaiDateParts(iso: string) {
  const date = parseISODate(iso);
  return {
    day: String(date.getDate()),
    month: THAI_MONTHS_SHORT[date.getMonth()],
    year: String(date.getFullYear()).slice(-2),
  };
}

export function formatStayRange(checkin: string, checkout: string, withWeekday = false) {
  return `${formatThaiDate(checkin, withWeekday)} - ${formatThaiDate(checkout, withWeekday)}`;
}

export function formatGuests(adults: number, children: number, rooms: number) {
  const parts = [`ผู้ใหญ่ ${adults} คน`];
  if (children > 0) parts.push(`เด็ก ${children} คน`);
  parts.push(`${rooms} ห้อง`);
  return parts.join(', ');
}

export function formatGuestsShort(adults: number, children: number, rooms: number) {
  return `${rooms} ห้อง, ผู้ใหญ่ ${adults} คน${children > 0 ? `, เด็ก ${children} คน` : ''}`;
}

export function formatBookedAt(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${date.getDate()} ${THAI_MONTHS_SHORT[date.getMonth()]} ${date.getFullYear()} / ${hh}:${mm}`;
}

export function buildSearchParams(query: Partial<SearchQuery>) {
  const merged: SearchQuery = { ...DEFAULT_SEARCH, ...query };
  const params = new URLSearchParams();
  if (merged.destination) params.set('destination', merged.destination);
  params.set('checkin', merged.checkin);
  params.set('checkout', merged.checkout);
  params.set('adults', String(merged.adults));
  params.set('children', String(merged.children));
  params.set('rooms', String(merged.rooms));
  return params;
}

export function parseSearchParams(params: URLSearchParams): SearchQuery {
  const num = (key: string, fallback: number) => {
    const parsed = Number(params.get(key));
    return Number.isFinite(parsed) && parsed >= 0 ? Math.round(parsed) : fallback;
  };
  const checkin = params.get('checkin') || DEFAULT_SEARCH.checkin;
  let checkout = params.get('checkout') || DEFAULT_SEARCH.checkout;
  if (parseISODate(checkout) <= parseISODate(checkin)) {
    checkout = addDays(checkin, 1);
  }
  return {
    destination: params.get('destination')?.trim() || '',
    checkin,
    checkout,
    adults: Math.max(1, num('adults', DEFAULT_SEARCH.adults)),
    children: num('children', DEFAULT_SEARCH.children),
    rooms: Math.max(1, num('rooms', DEFAULT_SEARCH.rooms)),
  };
}

export function buildHotelUrl(slug: string, query?: Partial<SearchQuery>) {
  const params = buildSearchParams(query ?? {});
  return `/hotel/${slug}?${params.toString()}`;
}

export function pluralNights(nights: number) {
  return `${nights} คืน`;
}
