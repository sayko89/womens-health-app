// src/i18n/translate.js
// Ekran metinleri kodda Türkçe durur; İngilizcesi en.js'te aynı metinle aranır.
// Karşılığı olmayan metin (kullanıcının yazdığı soru gibi) olduğu gibi döner.

import { en } from './en';

export function translate(lang, text, params) {
  let out = lang === 'en' && Object.hasOwn(en, text) ? en[text] : text;
  if (Array.isArray(out)) out = params?.n === 1 ? out[0] : out[1]; // [tekil, çoğul]
  if (!params) return out;
  return out.replace(/\{(\w+)\}/g, (match, key) => (key in params ? String(params[key]) : match));
}
