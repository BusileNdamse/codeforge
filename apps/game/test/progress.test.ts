import { expect, it, vi } from 'vitest';
import { memoryProgress } from '../src/region/progress';
it('keeps the best complete attempt in this session and notifies on improvements', () => {
  const store = memoryProgress(),
    notify = vi.fn(),
    unsubscribe = store.subscribe(notify);
  const fresh = store.get();
  store.setResult('lab-01', 2);
  const best = store.get();
  store.setResult('lab-01', 1);
  expect(store.get()).toBe(best);
  expect(fresh).toEqual({});
  expect(notify).toHaveBeenCalledTimes(1);
  unsubscribe();
  store.setResult('lab-01', 3);
  expect(notify).toHaveBeenCalledTimes(1);
  expect(store.get()['lab-01']).toBe(3);
  expect(memoryProgress().get()).toEqual({});
});
