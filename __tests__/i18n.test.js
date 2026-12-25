import fs from 'fs';
import path from 'path';
import { en } from '../src/i18n/en';
import { translate } from '../src/i18n/translate';
import { articlesEn } from '../src/data/articles.en';
import { categories, educationArticles, expertQuestions, symptomOptions, timerHistory } from '../src/data/mockData';
import { formatDate, formatMonth } from '../src/utils/date';

const files = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((f) => {
  const p = path.join(dir, f.name);
  return f.isDirectory() ? files(p) : [p];
});
const unescape = (s) => s.replace(/\\n/g, '\n').replace(/\\'/g, "'");
const placeholders = (s) => [...new Set(s.match(/\{\w+\}/g) ?? [])].sort();

test('koddaki her t(...) metninin İngilizcesi var', () => {
  const src = files(path.join(__dirname, '../src')).filter((f) => !f.includes('i18n'));
  const keys = src.flatMap((f) =>
    [...fs.readFileSync(f, 'utf8').matchAll(/\bt\((?:'((?:\\.|[^'\\])*)'|"([^"]*)")/g)].map((m) => unescape(m[1] ?? m[2])));
  expect(keys.length).toBeGreaterThan(80);
  expect(keys.filter((k) => !(k in en))).toEqual([]);
});

test('listelerdeki ve örnek kayıtlardaki metinlerin İngilizcesi var', () => {
  const home = fs.readFileSync(path.join(__dirname, '../src/screens/HomeScreen.js'), 'utf8');
  const lists = [...home.matchAll(/\b(?:title|subtitle|text): '([^']+)'/g)].map((m) => m[1]);
  const all = [
    ...lists, ...categories, ...symptomOptions, ...timerHistory.map((x) => x.label),
    ...expertQuestions.flatMap((q) => [q.question, q.answer, q.expertTitle].filter(Boolean)),
  ];
  expect(all.filter((k) => !(k in en))).toEqual([]);
});

test('çevirilerde aynı değişkenler kullanılır', () => {
  const broken = Object.entries(en).filter(([tr, value]) =>
    [value].flat().some((v) => placeholders(v).join() !== placeholders(tr).join()));
  expect(broken).toEqual([]);
});

test('her makalenin aynı bölümlerle İngilizcesi var', () => {
  educationArticles.forEach((a) => {
    expect(articlesEn[a.id].content).toHaveLength(a.content.length);
  });
});

test('dil, tekil/çoğul ve bilinmeyen metin', () => {
  expect(translate('tr', '{n} gün gecikti', { n: 2 })).toBe('2 gün gecikti');
  expect(translate('en', '{n} gün gecikti', { n: 1 })).toBe('1 day late');
  expect(translate('en', '{n} gün gecikti', { n: 2 })).toBe('2 days late');
  expect(translate('en', 'Kullanıcının kendi sorusu')).toBe('Kullanıcının kendi sorusu');
});

test('İngilizce tarih', () => {
  expect(formatDate('2026-08-05', 'en')).toBe('5 August 2026');
  expect(formatMonth(2026, 11, 'en')).toBe('December 2026');
});
