import { awakeningLab } from '@codeforge/content';
import { en } from '@codeforge/runner';
import template from './bolt_lab.py.txt?raw';
export function takeHome(source: string) {
  const boss = awakeningLab.find((level) => level.boss)!;
  const { map, robot, goals, maxActions } = boss.world;
  const target = goals.find((g) => g.type === 'reach')!;
  const values: Record<string, string> = {
    ROOM: JSON.stringify(map),
    START: JSON.stringify([robot.x, robot.y, robot.facing]),
    TARGET: JSON.stringify([target.x, target.y]),
    MESSAGES: JSON.stringify(
      Object.fromEntries(Object.entries(en).map(([k, v]) => [k, v.text])),
    ),
    LIMIT: String(maxActions),
    PROGRAM: source.trimEnd(),
  };
  return template.replace(
    /__(ROOM|START|TARGET|MESSAGES|LIMIT|PROGRAM)__/g,
    (_, key: string) => values[key]!,
  );
}
