import { afterEach, expect, it, vi } from 'vitest';
import { newId } from '../src/lib/id';

const version4 =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
afterEach(() => vi.unstubAllGlobals());

it.each(['native', 'fallback'])(
  'generates 10,000 distinct version 4 IDs with the %s path',
  (path) => {
    const native = crypto.randomUUID.bind(crypto);
    const random = vi.fn(crypto.getRandomValues.bind(crypto));
    const api = { randomUUID: vi.fn(native), getRandomValues: random };
    if (path === 'fallback') Reflect.deleteProperty(api, 'randomUUID');
    vi.stubGlobal('crypto', api);
    const ids = new Set(Array.from({ length: 10000 }, newId));
    expect(ids.size).toBe(10000);
    expect([...ids].every((id) => version4.test(id))).toBe(true);
    if (path === 'native') expect(api.randomUUID).toHaveBeenCalledTimes(10000);
    else expect(random).toHaveBeenCalledTimes(10000);
  },
);
