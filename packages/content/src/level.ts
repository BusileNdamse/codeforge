import { z } from 'zod';
import { worldSchema } from '@codeforge/engine';
import { levelIdSchema } from './id';
export const conceptTagSchema = z.enum([
  'seq',
  'turn',
  'collect',
  'carry',
  'avoid',
  'debug.find',
  'debug.fix',
  'loop.repeat',
  'loop.nested',
  'loop.pattern',
]);
export type ConceptTag = z.infer<typeof conceptTagSchema>;
const key = z.string().min(1);
export const levelSchema = z.strictObject({
  id: levelIdSchema,
  region: levelIdSchema,
  order: z.int().positive(),
  boss: z.boolean(),
  titleKey: key,
  missionKey: key,
  ui: z.strictObject({
    mode: z.enum(['instant', 'plan']),
    controls: z.array(
      z.enum(['go', 'clear', 'undo', 'step', 'speed', 'timeline', 'reset']),
    ),
  }),
  concepts: z.array(conceptTagSchema).min(1),
  world: worldSchema,
  commands: z
    .array(
      z.enum([
        'move',
        'turn_left',
        'turn_right',
        'pick_up',
        'drop',
        'wave',
        'path_clear',
        'on_battery',
        'on_crate',
        'carrying_crate',
        'at_goal',
      ]),
    )
    .min(1),
  features: z.array(
    z.enum(['for', 'while', 'if', 'def', 'variables', 'arithmetic', 'boolean']),
  ),
  starterSource: z.string().optional(),
  blockLimit: z.int().positive(),
  starTarget: z.int().positive(),
  hints: z.tuple([
    z.strictObject({ type: z.literal('nudge'), textKey: key }),
    z.strictObject({ type: z.literal('show_failure') }),
    z.strictObject({
      type: z.literal('example'),
      textKey: key,
      source: z.string().min(1),
    }),
    z.strictObject({
      type: z.literal('partial'),
      lines: z.int().nonnegative(),
    }),
  ]),
  referenceSolution: z.string().min(1),
});
export type LevelDefinition = z.output<typeof levelSchema>;
