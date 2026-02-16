import { useState, useEffect, useRef, useCallback } from 'react';

interface UseSessionTimerOptions {
  /** Duration in seconds (default: 600 = 10 minutes) */
  duration?: number;
  /** Callback when timer reaches zero */
  onComplete?: () => void;
}

interface UseSessionTimerReturn {
  /** Remaining time in seconds */
  remaining: number;
  /** Whether the timer is actively counting down */
  isRunning: boolean;
  /** Formatted time string (MM:SS) */
  display: string;
  /** Start the timer */
  start: () => void;
  /** Pause the timer */
  pause: () => void;
  /** Reset to initial duration */
  reset: () => void;
  /** Elapsed time in minutes (fractional) */
  elapsedMinutes: number;
}

export function useSessionTimer({
  duration = 600,
  onComplete,
}: UseSessionTimerOptions = {}): UseSessionTimerReturn {
  const [remaining, setRemaining] = useState(duration);
  const [isRunning, setIsRunning] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const onCompleteRef = useRef(onComplete);

  // Keep the callback ref fresh
  onCompleteRef.current = onComplete;

  const clearTimer = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const start = useCallback(() => {
    setIsRunning(true);
  }, []);

  const pause = useCallback(() => {
    setIsRunning(false);
    clearTimer();
  }, [clearTimer]);

  const reset = useCallback(() => {
    setIsRunning(false);
    clearTimer();
    setRemaining(duration);
  }, [duration, clearTimer]);

  useEffect(() => {
    if (!isRunning) {
      clearTimer();
      return;
    }

    intervalRef.current = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          clearTimer();
          setIsRunning(false);
          // Call onComplete on next tick so state is settled
          setTimeout(() => onCompleteRef.current?.(), 0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return clearTimer;
  }, [isRunning, clearTimer]);

  // Cleanup on unmount
  useEffect(() => {
    return clearTimer;
  }, [clearTimer]);

  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;
  const display = `${minutes}:${seconds.toString().padStart(2, '0')}`;
  const elapsedMinutes = Math.round(((duration - remaining) / 60) * 10) / 10;

  return {
    remaining,
    isRunning,
    display,
    start,
    pause,
    reset,
    elapsedMinutes,
  };
}
