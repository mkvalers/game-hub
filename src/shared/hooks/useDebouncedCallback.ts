import { useEffect, useMemo, useRef } from "react";

export interface DebouncedFunction<A extends unknown[]> {
  (...args: A): void;
  cancel: () => void;
}

/**
 * Returns a stable function that calls `callback` once `delayMs` has passed
 * without another call. Always invokes the latest `callback`.
 */
export default function useDebouncedCallback<A extends unknown[]>(
  callback: (...args: A) => void,
  delayMs: number,
): DebouncedFunction<A> {
  const callbackRef = useRef(callback);
  const timerRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  return useMemo(() => {
    const debounced = (...args: A) => {
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => callbackRef.current(...args), delayMs);
    };
    debounced.cancel = () => clearTimeout(timerRef.current);
    return debounced;
  }, [delayMs]);
}
