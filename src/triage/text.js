// src/triage/text.js — ml/train_departments.py içindeki words() ile aynı olmalı

const FROM = 'çğıöşüâîûÇĞİÖŞÜIÂÎÛ';
const TO = 'cgiosuaiucgiosuiaiu';
const FOLD = Object.fromEntries([...FROM].map((c, i) => [c, TO[i]]));

export function words(text) {
  const folded = [...text.normalize('NFC')].map((c) => FOLD[c] ?? c).join('').toLowerCase();
  return folded.match(/[a-z]+/g) ?? [];
}
