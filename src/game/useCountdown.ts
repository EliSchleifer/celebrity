import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

/**
 * Counts down against the wall clock, so a slow frame never buys extra time.
 * Pauses itself when the app leaves the foreground (phone call, lock button).
 */
export function useCountdown(seconds: number, onDone: () => void) {
  const [left, setLeft] = useState(seconds * 1000);
  const [paused, setPaused] = useState(false);
  const leftRef = useRef(left);
  const endsAt = useRef(0);
  const done = useRef(onDone);

  useEffect(() => {
    done.current = onDone;
  }, [onDone]);

  const update = useCallback((ms: number) => {
    leftRef.current = Math.max(0, ms);
    setLeft(leftRef.current);
  }, []);

  useEffect(() => {
    if (paused) return;
    endsAt.current = Date.now() + leftRef.current;
    const id = setInterval(() => {
      update(endsAt.current - Date.now());
      if (leftRef.current === 0) {
        clearInterval(id);
        done.current();
      }
    }, 50);
    return () => clearInterval(id);
  }, [paused, update]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state !== 'active') setPaused(true);
    });
    return () => sub.remove();
  }, []);

  const penalize = useCallback(
    (secs: number) => {
      endsAt.current -= secs * 1000;
      update(endsAt.current - Date.now());
    },
    [update],
  );

  return { left, paused, setPaused, penalize };
}
