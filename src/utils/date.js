// src/utils/date.js
// Tarihler 'YYYY-MM-DD' olarak, kullanıcının yerel gününe göre tutulur.
// toISOString() UTC verdiği için Türkiye'de 00:00-03:00 arasında bir önceki günü yazıyordu.

const MONTHS_TR = [
  'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
  'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık',
];
const MONTHS_EN = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const monthName = (index, lang) => (lang === 'en' ? MONTHS_EN : MONTHS_TR)[index];

const pad = (n) => String(n).padStart(2, '0');

export const toISO = (y, monthIndex, d) => `${y}-${pad(monthIndex + 1)}-${pad(d)}`;

export function todayISO(now = new Date()) {
  return toISO(now.getFullYear(), now.getMonth(), now.getDate());
}

// Gün hesapları yaz saatinden etkilenmesin diye UTC üzerinden yapılır.
const toDayNumber = (iso) => {
  const [y, m, d] = iso.split('-').map(Number);
  return Math.round(Date.UTC(y, m - 1, d) / 86400000);
};

export const diffDays = (from, to) => toDayNumber(to) - toDayNumber(from);

export function addDays(iso, n) {
  return new Date((toDayNumber(iso) + n) * 86400000).toISOString().slice(0, 10);
}

export const formatMonth = (year, monthIndex, lang) => `${monthName(monthIndex, lang)} ${year}`;

export function formatDayMonth(iso, lang) {
  const [, m, d] = iso.split('-').map(Number);
  return `${d} ${monthName(m - 1, lang)}`;
}

export const formatDate = (iso, lang) => `${formatDayMonth(iso, lang)} ${iso.slice(0, 4)}`;

export function startOfWeek(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return addDays(iso, -((new Date(y, m - 1, d).getDay() + 6) % 7)); // pazartesi
}

// Pazartesi ile başlayan ay ızgarası; ayın dışında kalan hücreler null.
export function monthGrid(year, monthIndex) {
  const lead = (new Date(year, monthIndex, 1).getDay() + 6) % 7;
  const count = new Date(year, monthIndex + 1, 0).getDate();
  const cells = Array(lead).fill(null);
  for (let d = 1; d <= count; d++) cells.push(toISO(year, monthIndex, d));
  while (cells.length % 7) cells.push(null);
  return cells;
}
