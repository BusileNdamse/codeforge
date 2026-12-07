import { useCallback, useEffect, useRef } from 'react';
import { afterReading, stopReading } from './narration';
/** A timer and a tap can both request the same transition while the voice is speaking. */
export function useNarratedAdvance(scene: unknown) {
  const unsubscribe = useRef<() => void>(undefined);
  useEffect(
    () => () => {
      unsubscribe.current?.();
      unsubscribe.current = undefined;
    },
    [scene],
  );
  return useCallback((action: () => void, skip = false) => {
    unsubscribe.current?.();
    if (skip) stopReading();
    unsubscribe.current = afterReading(action);
  }, []);
}
