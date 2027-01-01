import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

type Options = {
  onDone: () => void;
  /** Called when the clock starts, pauses, resumes or loses time, so other phones can follow. */
  onChange: (left: number, paused: boolean) => void;
};

/**
 * The clue-giver's clock. Counts against the wall clock, so a slow frame never buys extra time.
 * Pauses itself when the app leaves the foreground (phone call, lock button).
 */
export function useCountdown(seconds: number, options: Options) {
  const [left, setLeft] = useState(seconds * 1000);
  const [paused, setPaused] = useState(false);
  const leftRef = useRef(left);
  const endsAt = useRef(0);
  const latest = useRef(options);

  useEffect(() => {
    latest.current = options;
  }, [options]);

  const update = useCallback((ms: number) => {
    leftRef.current = Math.max(0, ms);
    setLeft(leftRef.current);
  }, []);

  useEffect(() => {
    latest.current.onChange(leftRef.current, paused);
    if (paused) return;
    endsAt.current = Date.now() + leftRef.current;
    const id = setInterval(() => {
      update(endsAt.current - Date.now());
      if (leftRef.current === 0) {
        clearInterval(id);
        latest.current.onDone();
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
      latest.current.onChange(leftRef.current, false);
    },
    [update],
  );

  return { left, paused, setPaused, penalize };
}
