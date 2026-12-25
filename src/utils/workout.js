// src/utils/workout.js — haftalık hedef (DSÖ): 150 dakika tempolu hareket, 2 gün güçlenme

import { addDays, startOfWeek } from './date';

export const GOAL_MINUTES = 150;
export const GOAL_STRENGTH_DAYS = 2;

export function weekSummary(workouts, today) {
  const start = startOfWeek(today);
  const end = addDays(start, 6);
  const week = workouts.filter((w) => w.date >= start && w.date <= end);
  return {
    minutes: week.filter((w) => w.kind === 'cardio').reduce((sum, w) => sum + w.minutes, 0),
    strengthDays: new Set(week.filter((w) => w.kind === 'strength').map((w) => w.date)).size,
  };
}
