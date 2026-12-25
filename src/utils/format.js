// src/utils/format.js

export function formatTime(seconds) {
  const pad = (n) => String(n).padStart(2, '0');
  const h = Math.floor(seconds / 3600);
  const rest = `${pad(Math.floor((seconds % 3600) / 60))}:${pad(seconds % 60)}`;
  return h ? `${h}:${rest}` : rest;
}

export function formatSize(bytes) {
  if (!bytes) return 'Boyut bilinmiyor';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export const fileType = (name = '', mimeType = '') =>
  mimeType === 'application/pdf' || /\.pdf$/i.test(name) ? 'pdf' : 'image';

// Bitiş anına göre kalan saniye. Uygulama arka planda beklese de doğru kalır.
export const secondsLeft = (endAt, now = Date.now()) =>
  Math.max(0, Math.ceil((endAt - now) / 1000));
