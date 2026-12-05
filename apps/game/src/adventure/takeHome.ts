import { message } from '../i18n/messages';
import { buildLabel } from '../lib/build';
import { awakeningLab } from '@codeforge/content';
import { en } from '@codeforge/runner';
import template from './bolt_lab.py.txt?raw';
export function takeHome(
  source: string,
  boss = awakeningLab.find((level) => level.boss)!,
) {
  const { map, robot, goals, maxActions } = boss.world;
  const target = goals.find((g) => g.type === 'reach')!;
  const values: Record<string, string> = {
    COMMENT: message("{robot}’s adventure belongs to you. Try changing the last lines to make a new plan."),
    ROOM: JSON.stringify(map),
    START: JSON.stringify([robot.x, robot.y, robot.facing]),
    TARGET: JSON.stringify([target.x, target.y]),
    MESSAGES: JSON.stringify(
      Object.fromEntries(Object.entries(en).map(([k, v]) => [k, v.text])),
    ),
    TITLE:
      boss.boss && boss.region === 'loop-canyon'
        ? 'Loop Canyon station'
        : "Bolt's generator room",
    FILE: boss.region === 'loop-canyon' ? 'bolt_canyon.py' : 'bolt_lab.py',
    WIN:
      boss.region === 'loop-canyon'
        ? 'The Loop Line is running. All aboard!'
        : 'Bolt reached the generator! Power restored.',
    LIMIT: String(maxActions),
    PROGRAM: source.trimEnd(),
  };
  return (
    '# CodeForge ' +
    buildLabel() +
    '\n' +
    template.replace(
      /__(COMMENT|ROOM|START|TARGET|MESSAGES|LIMIT|TITLE|WIN|FILE|PROGRAM)__/g,
      (_, key: string) => key === 'WIN' || key === 'TITLE' ? JSON.stringify(message(values[key]!)) : values[key]!,
    )
  );
}
