import {
  applyAction,
  createWorld,
  parseWorld,
  type Action,
  type WorldDefinition,
  type WorldState,
} from '../src';

export function freeze<T>(value: T): T {
  if (value !== null && typeof value === 'object') {
    for (const child of Object.values(value as Record<string, unknown>))
      freeze(child);
    Object.freeze(value);
  }
  return value;
}
export function definition(input: unknown): WorldDefinition {
  const parsed = parseWorld(freeze(input));
  if (Array.isArray(parsed)) throw new Error(JSON.stringify(parsed));
  return freeze(parsed);
}
export const base = {
  schemaVersion: 1,
  map: ['...'],
  robot: { x: 0, y: 0, facing: 'E' },
  goals: [{ type: 'wave' }],
};
export function start(overrides: Partial<WorldDefinition> = {}): WorldState {
  return freeze(createWorld(definition({ ...base, ...overrides })));
}
export function step(state: WorldState, action: Action) {
  return freeze(applyAction(freeze(state), action));
}
