// src/utils/date.js
// Tarihler 'YYYY-MM-DD' olarak, kullanıcının yerel gününe göre tutulur.
// toISOString() UTC verdiği için Türkiye'de 00:00-03:00 arasında bir önceki günü yazıyordu.

export const MONTHS = [
  'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
  'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık',
];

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

export function formatDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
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
