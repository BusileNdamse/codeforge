import { en } from './messages/en';
import { z } from 'zod';
import { worldSchema } from '@codeforge/engine';
import { levelIdSchema } from './id';
export const conceptTagSchema = z.enum([
  'function.define',
  'function.param',
  'seq',
  'turn',
  'collect',
  'carry',
  'avoid',
  'condition.branch',
  'loop.while',
  'debug.find',
  'debug.fix',
  'loop.repeat',
  'loop.nested',
  'loop.pattern',
]);
export type ConceptTag = z.infer<typeof conceptTagSchema>;
const key = z.string().min(1);
export const roomSchema = z.strictObject({
  theme: z.enum([
    'sandstone',
    'mesa',
    'amethyst',
    'lamplight',
    'power bay',
    'observatory',
    'gallery',
    'lift shaft',
    'ventilation',
    'waterworks',
    'glasshouse',
    'radio loft',
    'ravine',
    'gantry',
    'workshop',
    'core chamber',
  ]),
  machine: z.enum([
    'track',
    'signal',
    'turbine',
    'cable',
    'gate',
    'water',
    'points',
    'crystal',
    'platform',
    'freight',
    'beacon',
    'dynamo',
    'clock',
    'lamp',
    'charger',
    'tower',
    'hallway',
    'lift',
    'fan',
    'pump',
    'greenhouse',
    'radio',
    'bridge',
    'crane',
    'doors',
    'generator',
  ]),
  props: z
    .array(
      z.enum([
        'aerials',
        'cables',
        'ducts',
        'girders',
        'grilles',
        'hazards',
        'lamps',
        'meter',
        'pipes',
        'planters',
        'rails',
        'tank',
        'windows',
        'workbench',
      ]),
    )
    .min(1),
  mount: z.tuple([z.int().nonnegative(), z.int().nonnegative()]),
  socket: z.tuple([z.int().nonnegative(), z.int().nonnegative()]),
});
export type Room = z.infer<typeof roomSchema>;
export const levelSchema = z
  .strictObject({
    id: levelIdSchema,
    kind: z.enum(['review', 'easier']).optional(),
    easierVariant: levelIdSchema.optional(),
    region: levelIdSchema,
    order: z.int().positive(),
    boss: z.boolean(),
    titleKey: key,
    missionKey: key,
    room: roomSchema,
    messages: z.record(z.string(), key).optional(),
    story: z
      .strictObject({
        system: key,
        intro: z.array(key).min(1),
        win: z.array(key).min(1),
        failure: key,
      })
      .optional(),
    ui: z.strictObject({
      mode: z.enum(['instant', 'plan']),
      controls: z.array(
        z.enum([
          'go',
          'clear',
          'undo',
          'step',
          'speed',
          'timeline',
          'reset',
          'predict',
        ]),
      ),
    }),
    concepts: z.array(conceptTagSchema).min(1),
    world: worldSchema.optional(),
    variants: z.array(worldSchema).min(1).max(4).optional(),
    conditionBlocks: z
      .array(z.enum(['if', 'ifElse', 'not', 'while']))
      .optional(),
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
    notebook: z
      .object({
        numbers: z.array(z.int().min(1).max(9)).optional(),
        names: z.array(z.string()).min(1),
        uses: z.int().positive(),
        chunk: z
          .array(z.enum(['move', 'turn_left', 'turn_right', 'pick_up', 'wave']))
          .min(1),
        secondChunk: z
          .array(z.enum(['move', 'pick_up', 'drop']))
          .min(1)
          .optional(),
        exactChunk: z.boolean().optional(),
        insideRepeat: z.boolean().optional(),
        separated: z.boolean().optional(),
      })
      .optional(),
    pattern: z
      .object({
        blocks: z
          .array(
            z.enum([
              'move',
              'turn_left',
              'turn_right',
              'pick_up',
              'drop',
              'wave',
              'repeat',
              'eye',
            ]),
          )
          .min(1),
        count: z.int().positive(),
      })
      .optional(),
    features: z.array(
      z.enum([
        'for',
        'while',
        'if',
        'def',
        'variables',
        'arithmetic',
        'boolean',
      ]),
    ),
    bugKind: z
      .enum([
        'wrong',
        'missing',
        'extra',
        'count',
        'placement',
        'sensor',
        'negation',
        'branches',
        'whileStop',
      ])
      .optional(),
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
  })
  .transform((level, ctx) => {
    const first = level.variants?.[0] ?? level.world;
    if (!first) {
      ctx.addIssue({
        code: 'custom',
        path: ['world'],
        message: 'Supply a world or an ordered list of world variants.',
      });
      return z.NEVER;
    }
    return { ...level, world: first };
  });
export type LevelDefinition = z.output<typeof levelSchema>;

export function levelText(level: LevelDefinition, key: string) {
  return level.messages?.[key] ?? en[key];
}
