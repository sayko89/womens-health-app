// src/triage/index.js — önce acil kuralları, sonra konu kuralları, en son model

import { predict } from './model';
import { departmentRule, isCrisis, isEmergency } from './rules';
import { words } from './text';

export const DEPARTMENTS = {
  beyin_cerrahi: 'Beyin ve Sinir Cerrahisi',
  cilt: 'Cildiye (Dermatoloji)',
  cocuk: 'Çocuk Sağlığı ve Hastalıkları',
  cocuk_ruh: 'Çocuk ve Ergen Psikiyatrisi',
  dahiliye: 'İç Hastalıkları (Dahiliye)',
  dis: 'Diş Hekimliği',
  diyet: 'Beslenme ve Diyet',
  endokrin: 'Endokrinoloji',
  enfeksiyon: 'Enfeksiyon Hastalıkları',
  ftr: 'Fizik Tedavi ve Rehabilitasyon',
  genel_cerrahi: 'Genel Cerrahi',
  gogus: 'Göğüs Hastalıkları',
  goz: 'Göz Hastalıkları',
  kadin: 'Kadın Hastalıkları ve Doğum',
  kalp: 'Kardiyoloji',
  kbb: 'Kulak Burun Boğaz',
  noroloji: 'Nöroloji',
  onkoloji: 'Onkoloji',
  ortopedi: 'Ortopedi ve Travmatoloji',
  plastik: 'Plastik Cerrahi',
  ruh: 'Ruh Sağlığı (Psikiyatri)',
  uroloji: 'Üroloji',
};

// { kind: 'crisis' | 'emergency' | 'unsure' | 'departments', departments: [id] }
export function suggest(text) {
  const plain = words(text).join(' ');
  if (isCrisis(plain)) return { kind: 'crisis', departments: [] };
  if (isEmergency(plain)) return { kind: 'emergency', departments: [] };
  const departments = departmentRule(plain) ?? predict(text);
  return { kind: departments.length ? 'departments' : 'unsure', departments };
}
