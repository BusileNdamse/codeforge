import { readFileSync } from 'node:fs';
import { URL } from 'node:url';
import { worldSchema, type Goal } from '@codeforge/engine';
import { COMMANDS, prepare, type PrepareOptions } from '../src';
export const options: PrepareOptions = {
  unlockedCommands: COMMANDS.map((c) => c.name),
  features: ['if', 'while', 'for', 'variables', 'arithmetic', 'boolean', 'def'],
};
export function program(source: string) {
  const result = prepare(source, options);
  if (!result.ok) throw new Error(JSON.stringify(result.errors));
  return result;
}
export function fixture(name: string) {
  return worldSchema.parse(
    JSON.parse(
      readFileSync(
        new URL(
          '../../engine/test/fixtures/' + name + '.json',
          import.meta.url,
        ),
        'utf8',
      ),
    ),
  );
}
export function world(
  row = '..',
  goals: readonly Goal[] = [{ type: 'wave' }],
  maxActions = 200,
) {
  return worldSchema.parse({
    schemaVersion: 1,
    map: [row],
    robot: { x: 0, y: 0, facing: 'E' },
    goals,
    maxActions,
  });
}
export const batteryProgram = `while path_clear():
    move()
    if on_battery():
        pick_up()
turn_right()
move()
pick_up()`;
