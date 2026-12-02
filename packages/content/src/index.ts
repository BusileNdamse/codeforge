import { z } from 'zod';
export const levelIdSchema = z
  .string()
  .regex(
    /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/u,
    'Use a lowercase level ID with single hyphens between words.',
  );
export function parseLevelId(input: unknown): string {
  return levelIdSchema.parse(input);
}
