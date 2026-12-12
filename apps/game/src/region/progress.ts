import type { PlaytestRegion } from '../save/database';

export type Progress = Readonly<Partial<Record<string, number>>>;
// Only access checks use the shortcut. Counts, rewards and certificates read earned stars.
export function passedForAccess(
  progress: Progress,
  region: PlaytestRegion | undefined,
  id: string,
) {
  return (
    !!progress[id] ||
    (!!region && id.startsWith('lab-')) ||
    ((region === 'sensor-grove' || region === 'automation-factory') &&
      id.startsWith('can-')) ||
    (region === 'automation-factory' && id.startsWith('grove-'))
  );
}
export interface ProgressStore {
  get(this: void): Progress;
  setResult(id: string, stars: number): void | Promise<void>;
  subscribe(this: void, listener: () => void): () => void;
}
export function memoryProgress() {
  let best: Progress = Object.freeze({});
  const listeners = new Set<() => void>();
  return {
    get: () => best,
    setResult(id, stars) {
      if (!Number.isInteger(stars) || stars < 1 || stars > 3)
        throw RangeError('A solved level earns one to three stars.');
      if (stars <= (best[id] ?? 0)) return;
      best = Object.freeze({ ...best, [id]: stars });
      listeners.forEach((listener) => listener());
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  } satisfies ProgressStore;
}
