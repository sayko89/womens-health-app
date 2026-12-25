import samples from './fixtures/triage.json';
import model from '../src/triage/model.json';
import { DEPARTMENTS, suggest } from '../src/triage';
import { probabilities } from '../src/triage/model';
import { en } from '../src/i18n/en';

const first = (text) => suggest(text).departments[0];

test('telefondaki model Python ile aynı olasılıkları verir', () => {
  samples.forEach(({ text, p }) => {
    probabilities(text).forEach((v, i) => expect(Math.abs(v - p[i])).toBeLessThan(0.02));
  });
});

test('her bölümün Türkçe ve İngilizce adı var', () => {
  model.classes.forEach((id) => expect(en).toHaveProperty([DEPARTMENTS[id]]));
});

test.each([
  ['Adetim 10 gün gecikti, test negatif', 'kadin'],
  ['YÜZÜMDE SİVİLCELER ÇIKIYOR', 'cilt'],
  ['gozum bulanik goruyor', 'goz'],
  ['Tiroid değerlerim yüksek çıktı', 'endokrin'],
])('günlük cümle: %s', (text, id) => expect(first(text)).toBe(id));

test.each([
  ['Göğsümde kitle hissediyorum', 'genel_cerrahi'],
  ['Mememde ele gelen bir sertlik var', 'genel_cerrahi'],
  ['HPV testim pozitif çıktı', 'kadin'],
  ['Menopoz için ateş basması', 'kadin'],
])('konu kuralı: %s', (text, id) => expect(first(text)).toBe(id));

test.each([
  'Göğsümde baskı var', 'Göğsüm ağrıyor, sol koluma vuruyor', 'Nefes alamıyorum', 'Annemin yüzü kaydı, konuşamıyor',
  'Birden kolum uyuştu', 'Kanamam bir türlü durmuyor', '8 aylık hamileyim kanamam var', 'Kemoterapi alıyorum, ateşim 38.5',
  'Eşim bayıldı', 'Çok fazla ilaç içtim', 'Bebeğin hareketlerini hissetmiyorum, hamileyim, hareketlerini hissetmiyorum',
])('acil: %s', (text) => expect(suggest(text).kind).toBe('emergency'));

test.each(['Artık yaşamak istemiyorum', 'İntihar etmeyi düşünüyorum', 'Kendime zarar vermek istiyorum'])(
  'kriz: %s', (text) => expect(suggest(text).kind).toBe('crisis'));

test.each(['Göğsümde kitle var', 'Adet öncesi göğüslerim ağrıyor', 'Diş etim kanıyor', 'Hamileyim, hangi vitamini almalıyım?'])(
  'acil değil: %s', (text) => expect(['emergency', 'crisis']).not.toContain(suggest(text).kind));

test.each(['Bugün hava çok güzel', 'asdf qwer', '???'])('ilgisiz metinde öneri yok: %s', (text) =>
  expect(suggest(text)).toEqual({ kind: 'unsure', departments: [] }));
