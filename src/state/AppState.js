// src/state/AppState.js — tüm kullanıcı verisi tek yerde, cihazda (AsyncStorage) saklanır

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { sampleUploads, timerHistory } from '../data/mockData';

const KEY = 'womens-health-app:v1';

export const initialState = {
  uploads: sampleUploads,
  timers: timerHistory,
  periodDays: [], // ['2026-12-01', ...]
  symptoms: {}, // { '2026-12-01': ['Kramp'] }
  readArticles: [],
  workouts: [], // { id, date, kind, minutes, program? }
  settings: { reminders: true, lang: 'tr' },
};

export const emptyState = { ...initialState, uploads: [], timers: [] };

// Yalnızca bilinen alanlar alınır; kaldırılan bölümlerin eski kayıtları düşer.
export const restore = (saved) =>
  Object.fromEntries(Object.entries(initialState).map(([key, value]) => [key, saved[key] ?? value]));

const AppStateContext = createContext(null);

export function AppStateProvider({ children }) {
  const [state, setState] = useState(initialState);
  const [ready, setReady] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => raw && setState(restore(JSON.parse(raw))))
      .catch((e) => console.warn('Kayıt okunamadı:', e.message))
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(KEY, JSON.stringify(state))
      .then(() => setSaveFailed(false))
      .catch(() => setSaveFailed(true));
  }, [state, ready]);

  // update('uploads', (list) => [...])
  const update = useCallback(
    (key, fn) => setState((prev) => ({ ...prev, [key]: fn(prev[key]) })),
    [],
  );
  const clearAll = useCallback(
    () => setState((prev) => ({ ...emptyState, settings: prev.settings })), // dil ve bildirim ayarları kalır
    [],
  );

  const value = useMemo(
    () => ({ state, update, clearAll, ready, saveFailed }),
    [state, update, clearAll, ready, saveFailed],
  );
  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export const useAppState = () => useContext(AppStateContext);
