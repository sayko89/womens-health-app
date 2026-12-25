import { addDays, diffDays, formatDate, monthGrid, todayISO } from '../src/utils/date';
import { groupPeriods, summarizeCycle } from '../src/utils/cycle';
import { fileType, formatSize, formatTime, secondsLeft } from '../src/utils/format';

const span = (start, n) => Array.from({ length: n }, (_, i) => addDays(start, i));

describe('tarih', () => {
  test('gece yarısından sonra yerel gün yazılır', () => {
    expect(todayISO(new Date(2026, 11, 25, 0, 30))).toBe('2026-12-25');
  });
  test('ay, yıl ve artık yıl geçişleri', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
    expect(diffDays('2026-03-01', '2026-04-01')).toBe(31);
  });
  test('Türkçe tarih', () => expect(formatDate('2026-08-05')).toBe('5 Ağustos 2026'));
  test('takvim pazartesi başlar', () => {
    const grid = monthGrid(2026, 11); // 1 Aralık 2026 salı
    expect(grid.slice(0, 2)).toEqual([null, '2026-12-01']);
    expect(grid.length % 7).toBe(0);
    expect(grid.filter(Boolean)).toHaveLength(31);
  });
});

describe('döngü', () => {
  test('kayıt yoksa tahmin yok', () => {
    expect(summarizeCycle([], '2026-12-25')).toMatchObject({ average: null, next: null });
  });
  test('tek boş gün aynı adet sayılır', () => {
    expect(groupPeriods(['2026-12-01', '2026-12-02', '2026-12-04'])).toEqual([
      { start: '2026-12-01', end: '2026-12-04', length: 4 },
    ]);
  });
  test('tek adet kaydında 28 gün varsayılır', () => {
    const s = summarizeCycle(span('2026-12-10', 5), '2026-12-25');
    expect(s).toMatchObject({ average: null, next: '2027-01-07', cycleDay: 16, daysLeft: 13 });
  });
  test('ortalama önceki döngülerden hesaplanır', () => {
    const days = [...span('2026-10-01', 5), ...span('2026-10-31', 5), ...span('2026-11-28', 4)];
    const s = summarizeCycle(days, '2026-12-25');
    expect(s.cycles.map((c) => c.length)).toEqual([30, 28]);
    expect(s).toMatchObject({ average: 29, next: '2026-12-27', daysLeft: 2, outOfRange: false });
  });
  test('gecikme eksi gün olarak döner', () => {
    expect(summarizeCycle(['2026-11-20'], '2026-12-25').daysLeft).toBe(-7);
  });
  test('21-35 gün dışındaki ortalama işaretlenir', () => {
    expect(summarizeCycle(['2026-10-01', '2026-11-12'], '2026-11-20').outOfRange).toBe(true);
  });
  test('unutulan ay ortalamayı bozmaz', () => {
    expect(summarizeCycle(['2026-01-01', '2026-06-01', '2026-06-29'], '2026-07-01').average).toBe(28);
  });
});

describe('biçim', () => {
  test('süre', () => {
    expect(formatTime(0)).toBe('00:00');
    expect(formatTime(480)).toBe('08:00');
    expect(formatTime(5400)).toBe('1:30:00');
  });
  test('dosya boyutu ve türü', () => {
    expect(formatSize(1258291)).toBe('1.2 MB');
    expect(formatSize(20480)).toBe('20 KB');
    expect(formatSize(undefined)).toBe('Boyut bilinmiyor');
    expect(fileType('Tahlil.PDF')).toBe('pdf');
    expect(fileType('sonuc.jpg', 'image/jpeg')).toBe('image');
  });
  test('kalan süre arka planda geçen zamanı da sayar', () => {
    expect(secondsLeft(60000, 0)).toBe(60);
    expect(secondsLeft(60000, 45500)).toBe(15);
    expect(secondsLeft(60000, 90000)).toBe(0);
  });
});
