// src/i18n/index.js

import { useCallback } from 'react';
import { useAppState } from '../state/AppState';
import { formatDate } from '../utils/date';
import { translate } from './translate';

export const LANGUAGES = [
  { code: 'tr', label: 'Türkçe' },
  { code: 'en', label: 'English' },
];

export function useI18n() {
  const { state } = useAppState();
  const lang = state.settings.lang ?? 'tr';
  const t = useCallback((text, params) => translate(lang, text, params), [lang]);
  const date = useCallback((iso) => formatDate(iso, lang), [lang]);
  return { lang, t, date };
}
