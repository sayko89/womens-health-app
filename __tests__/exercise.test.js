import { programs, programSeconds } from '../src/data/exercises';
import { weekSummary } from '../src/utils/workout';
import { startOfWeek } from '../src/utils/date';
import { initialState, restore } from '../src/state/AppState';

jest.mock('@react-native-async-storage/async-storage', () => ({ getItem: jest.fn(), setItem: jest.fn() }));

const w = (date, kind, minutes) => ({ id: date + kind, date, kind, minutes });

test('hafta pazartesi başlar', () => {
  expect(startOfWeek('2026-12-25')).toBe('2026-12-21');
  expect(startOfWeek('2026-12-21')).toBe('2026-12-21');
  expect(startOfWeek('2027-01-03')).toBe('2026-12-28');
});

test('yalnızca bu haftanın tempolu dakikaları ve ayrı güçlenme günleri sayılır', () => {
  const list = [
    w('2026-12-20', 'cardio', 60), w('2026-12-21', 'cardio', 10), w('2026-12-25', 'cardio', 30),
    w('2026-12-22', 'strength', 8), w('2026-12-22', 'strength', 8), w('2026-12-24', 'strength', 8), w('2026-12-24', 'gentle', 5),
  ];
  expect(weekSummary(list, '2026-12-25')).toEqual({ minutes: 40, strengthDays: 2 });
});

test('her program iki dilde ve makul uzunlukta', () => {
  programs.forEach((p) => {
    [p.title, p.note, ...p.steps.flatMap((s) => [s.name, s.how])].forEach((pair) => {
      expect(pair).toHaveLength(2);
      pair.forEach((text) => expect(text.length).toBeGreaterThan(2));
    });
    expect(programSeconds(p)).toBeGreaterThanOrEqual(90);
    expect(programSeconds(p)).toBeLessThanOrEqual(15 * 60);
  });
});

test('eski kayıt açılır, kaldırılan sorular düşer', () => {
  const state = restore({ periodDays: ['2026-12-01'], questions: [{ id: 'q1' }], settings: { lang: 'en' } });
  expect(state).toEqual({ ...initialState, periodDays: ['2026-12-01'], settings: { lang: 'en' } });
});
