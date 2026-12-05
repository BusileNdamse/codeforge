export function clamp01(value: number): number {
  if (Number.isNaN(value))
    throw new RangeError('Expected a numeric mastery score.');
  return Math.max(0, Math.min(1, value));
}

export * from './snacks';

export * from './mastery';
export * from './reviews';
