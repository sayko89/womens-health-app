// src/hooks/useCountdown.js
// Saniye saymak yerine bitiş anını tutar; telefon kilitlenince süre kaymaz.

import { useCallback, useEffect, useRef, useState } from 'react';
import { secondsLeft } from '../utils/format';

export default function useCountdown(onComplete) {
  const [timer, setTimer] = useState(null); // { label, total, left, endAt | null }
  const done = useRef(onComplete);
  useEffect(() => { done.current = onComplete; });

  const endAt = timer?.endAt ?? null;
  const { label, total } = timer ?? {};

  useEffect(() => {
    if (!endAt) return undefined;
    const tick = () => {
      const left = secondsLeft(endAt);
      if (left > 0) {
        setTimer((t) => t && { ...t, left });
        return;
      }
      clearInterval(id);
      setTimer(null);
      done.current({ label, total });
    };
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, [endAt, label, total]);

  const start = useCallback((name, seconds) => {
    setTimer({ label: name, total: seconds, left: seconds, endAt: Date.now() + seconds * 1000 });
  }, []);
  const pause = useCallback(() => {
    setTimer((t) => t && { ...t, left: t.endAt ? secondsLeft(t.endAt) : t.left, endAt: null });
  }, []);
  const resume = useCallback(() => {
    setTimer((t) => t && { ...t, endAt: Date.now() + t.left * 1000 });
  }, []);
  const reset = useCallback(() => {
    setTimer((t) => t && { ...t, left: t.total, endAt: null });
  }, []);
  const stop = useCallback(() => setTimer(null), []);

  return { timer, running: !!endAt, start, pause, resume, reset, stop };
}
