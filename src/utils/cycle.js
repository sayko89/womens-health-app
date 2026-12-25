// src/utils/cycle.js — işaretlenen adet günlerinden döngü özeti çıkarır

import { addDays, diffDays } from './date';

export const DEFAULT_CYCLE = 28;

// Araya giren tek boş gün (işaretlemeyi unutmak gibi) aynı adet sayılır.
export function groupPeriods(days) {
  const periods = [];
  [...new Set(days)].sort().forEach((day) => {
    const last = periods[periods.length - 1];
    if (last && diffDays(last.end, day) <= 2) last.end = day;
    else periods.push({ start: day, end: day });
  });
  return periods.map((p) => ({ ...p, length: diffDays(p.start, p.end) + 1 }));
}

export function summarizeCycle(days, today) {
  const periods = groupPeriods(days.filter((d) => d <= today));
  if (!periods.length) return { periods, cycles: [], average: null, next: null };

  // 15 günden kısa ya da 90 günden uzun aralık büyük ihtimalle eksik kayıttır.
  const cycles = periods
    .slice(1)
    .map((p, i) => ({ start: periods[i].start, length: diffDays(periods[i].start, p.start) }))
    .filter((c) => c.length >= 15 && c.length <= 90)
    .slice(-6);

  const average = cycles.length
    ? Math.round(cycles.reduce((sum, c) => sum + c.length, 0) / cycles.length)
    : null;
  const lastStart = periods[periods.length - 1].start;
  const next = addDays(lastStart, average ?? DEFAULT_CYCLE);

  return {
    periods,
    cycles,
    average,
    lastStart,
    cycleDay: diffDays(lastStart, today) + 1,
    next,
    daysLeft: diffDays(today, next), // eksi ise gecikme
    outOfRange: average !== null && (average < 21 || average > 35),
  };
}
