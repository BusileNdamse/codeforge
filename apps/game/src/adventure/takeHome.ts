import englishCopy from '../i18n/english/TakeHome.json';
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
    INSTALL: message(englishCopy.install),
    TERMINAL: message(englishCopy.terminal, {
      command:
        'python3 ' +
        (boss.region === 'loop-canyon' ? 'bolt_canyon.py' : 'bolt_lab.py') +
        ' --text',
    }),
    PROGRAM_LABEL: message(englishCopy.yourProgram),
    COMMENT: message(englishCopy.intro),
    ROOM: JSON.stringify(map),
    START: JSON.stringify([robot.x, robot.y, robot.facing]),
    TARGET: JSON.stringify([target.x, target.y]),
    MESSAGES: JSON.stringify(
      Object.fromEntries(
        Object.entries(en).map(([k, v]) => [k, message(v.text)]),
      ),
    ),
    TITLE:
      boss.boss && boss.region === 'loop-canyon'
        ? englishCopy.station
        : englishCopy.generator,
    WIN: boss.region === 'loop-canyon' ? englishCopy.train : englishCopy.power,
    LIMIT: String(maxActions),
    PROGRAM: source.trimEnd(),
  };
  return (
    '# CodeForge ' +
    buildLabel() +
    '\n' +
    template.replace(
      /__(COMMENT|INSTALL|TERMINAL|PROGRAM_LABEL|ROOM|START|TARGET|MESSAGES|LIMIT|TITLE|WIN|PROGRAM)__/g,
      (_, key: string) =>
        key === 'WIN' || key === 'TITLE'
          ? JSON.stringify(message(values[key]!))
          : ['COMMENT', 'INSTALL', 'TERMINAL', 'PROGRAM_LABEL'].includes(key)
            ? values[key]!.replace(/\r?\n/g, '\n# ')
            : values[key]!,
    )
  );
}
