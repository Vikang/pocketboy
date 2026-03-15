import { useEffect, useRef, useCallback } from 'react';

export function useGameLoop(
  callback: (dt: number) => void,
  isRunning: boolean,
  fps: number = 10
) {
  const callbackRef = useRef(callback);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  callbackRef.current = callback;

  const stop = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!isRunning) {
      stop();
      return;
    }

    const interval = 1000 / fps;
    intervalRef.current = setInterval(() => {
      callbackRef.current(interval);
    }, interval);

    return stop;
  }, [isRunning, fps, stop]);

  return { stop };
}
