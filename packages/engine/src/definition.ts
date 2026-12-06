import { z } from 'zod';

const coord = z.int('Use a whole-number coordinate.');
const position = { x: coord, y: coord };
const robotSchema = z
  .strictObject({ ...position, facing: z.enum(['N', 'E', 'S', 'W']) })
  .readonly();
const goalSchema = z
  .discriminatedUnion('type', [
    z.strictObject({ type: z.literal('reach'), ...position }),
    z.strictObject({ type: z.literal('collect_all_batteries') }),
    z.strictObject({ type: z.literal('deliver_all_crates') }),
    z.strictObject({
      type: z.literal('wave'),
      x: coord.optional(),
      y: coord.optional(),
    }),
  ])
  .readonly();

export const worldSchema = z
  .strictObject({
    schemaVersion: z.literal(1, { error: 'Use schemaVersion 1.' }),
    map: z
      .array(
        z
          .string()
          .min(1, 'A row needs at least one tile.')
          .max(16, 'A row can contain at most 16 tiles.')
          .regex(/^[.#oPbc]*$/u, 'Use only . # o P b c in a map row.'),
      )
      .min(1, 'A map needs at least one row.')
      .max(16, 'A map can contain at most 16 rows.')
      .readonly(),
    heights: z
      .array(z.array(z.int().min(0).max(8)).readonly())
      .readonly()
      .optional(),
    robot: robotSchema,
    goals: z
      .array(goalSchema)
      .min(1, 'Give the world at least one goal.')
      .readonly(),
    maxActions: z
      .int('Use a whole-number action limit.')
      .min(0, 'The action limit cannot be negative.')
      .max(1000, 'The action limit cannot exceed 1000.')
      .default(200),
  })
  .superRefine(({ map, robot, goals, heights }, ctx) => {
    const issue = (path: (string | number)[], message: string) =>
      ctx.addIssue({ code: 'custom', path, message });
    if (
      heights &&
      (heights.length !== map.length ||
        heights.some((row, i) => row.length !== map[i]?.length))
    )
      issue(['heights'], 'Use one height per map tile.');
    map.forEach((row, i) => {
      if (row.length !== map[0]?.length)
        issue(['map', i], 'All rows must have the same width.');
    });
    const locate = (x: number, y: number, path: (string | number)[]) => {
      if (y < 0 || y >= map.length) {
        issue([...path, 'y'], 'The y coordinate is outside the map.');
        return;
      }
      const tile = map[y]?.[x];
      if (tile === undefined)
        issue([...path, 'x'], 'The x coordinate is outside the map.');
      return tile;
    };
    const start = locate(robot.x, robot.y, ['robot']);
    if (start !== undefined && start !== '.' && start !== 'P')
      issue(['robot'], 'Start Bolt on empty floor or a delivery pad.');
    const cells = map.join('');
    const seen = new Set<string>();
    goals.forEach((goal, i) => {
      const path = ['goals', i];
      // Zod has normalized the key order, so reordered input fields compare equally.
      const key = JSON.stringify(goal);
      if (seen.has(key)) issue(path, 'Remove the duplicate goal.');
      seen.add(key);
      switch (goal.type) {
        case 'reach':
        case 'wave': {
          if ((goal.x === undefined) !== (goal.y === undefined)) {
            issue(
              [...path, goal.x === undefined ? 'x' : 'y'],
              'Supply both x and y for a positioned wave.',
            );
            break;
          }
          if (goal.x !== undefined && goal.y !== undefined) {
            const tile = locate(goal.x, goal.y, path);
            if (tile === '#' || tile === 'o')
              issue(path, 'Place the goal on floor or a delivery pad.');
          }
          break;
        }
        case 'collect_all_batteries':
          if (!cells.includes('b') && goals.length === 1)
            issue(path, 'Add a battery for the collection goal.');
          break;
        case 'deliver_all_crates': {
          const crates = cells.split('c').length - 1;
          if (crates === 0) issue(path, 'Add a crate for the delivery goal.');
          if (cells.split('P').length - 1 < crates)
            issue(path, 'Provide at least one delivery pad per crate.');
          break;
        }
      }
    });
  })
  .readonly();

export type WorldDefinition = z.output<typeof worldSchema>;
export type Goal = WorldDefinition['goals'][number];
export type Robot = WorldDefinition['robot'];
export type Facing = Robot['facing'];
export type Position = Pick<Robot, 'x' | 'y'>;
export interface ValidationIssue {
  readonly path: readonly PropertyKey[];
  readonly message: string;
}
export function parseWorld(json: unknown): WorldDefinition | ValidationIssue[] {
  try {
    const value: unknown = typeof json === 'string' ? JSON.parse(json) : json;
    const result = worldSchema.safeParse(value);
    if (result.success) return result.data;
    return result.error.issues.map(({ path, message }) => ({ path, message }));
  } catch {
    return [{ path: [], message: 'Supply a readable JSON world definition.' }];
  }
}
