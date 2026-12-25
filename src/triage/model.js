// src/triage/model.js — TF-IDF + lojistik regresyon, tamamen cihazda çalışır

import model from './model.json';
import { words } from './text';

const stop = new Set(model.stop);
const index = new Map(model.vocab.split(' ').map((w, i) => [w, i]));
const bytes = atob(model.weights);

function weight(cls, feature) {
  const b = bytes.charCodeAt(cls * index.size + feature);
  return (b > 127 ? b - 256 : b) * model.scale;
}

function features(text) {
  const stems = words(text).filter((w) => w.length > 1).map((w) => w.slice(0, 5)).filter((s) => !stop.has(s));
  return [...stems, ...stems.slice(1).map((s, i) => `${stems[i]}_${s}`)];
}

export function probabilities(text) {
  const counts = new Map();
  features(text).forEach((f) => {
    const i = index.get(f);
    if (i !== undefined) counts.set(i, (counts.get(i) ?? 0) + 1);
  });
  const x = [...counts].map(([i, n]) => [i, (1 + Math.log(n)) * model.idf[i]]);
  const norm = Math.hypot(...x.map(([, v]) => v)) || 1;
  const scores = model.classes.map((_, c) =>
    x.reduce((sum, [i, v]) => sum + (v / norm) * weight(c, i), model.intercept[c]));
  const max = Math.max(...scores);
  const exp = scores.map((s) => Math.exp(s - max));
  const total = exp.reduce((a, b) => a + b, 0);
  return exp.map((e) => e / total);
}

// Model kararsızsa boş liste döner.
export function predict(text) {
  const ranked = probabilities(text)
    .map((p, i) => ({ id: model.classes[i], p }))
    .sort((a, b) => b.p - a.p);
  if (ranked[0].p < model.threshold) return [];
  return ranked.slice(0, 3).filter((r, i) => i === 0 || r.p >= model.secondary).map((r) => r.id);
}
