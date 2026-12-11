import { en } from '@codeforge/runner';
import { message } from '../i18n/messages';
import copy from '../i18n/english/Grove.json';
import home from '../i18n/english/TakeHome.json';
import template from './bolt_grove.py.txt?raw';
import type { LevelDefinition } from '@codeforge/content';
export function pythonKit(
  levels: readonly LevelDefinition[],
  worlds: Record<string, readonly LevelDefinition['world'][]>,
  sources: readonly string[],
  title: string,
  intro: string,
  filename: string,
) {
  const programs = levels
    .map(
      (l, i) =>
        'def ' +
        l.id.replace('-', '_') +
        '():\n' +
        sources[i]!.trimEnd()
          .split('\n')
          .map((line) => '    ' + line)
          .join('\n'),
    )
    .join('\n\n');
  const plans =
    '{' +
    levels
      .map((l) => JSON.stringify(l.id) + ': ' + l.id.replace('-', '_'))
      .join(', ') +
    '}';
  const labels = {
    ...Object.fromEntries(
      Object.entries(en).map(([key, item]) => [key, message(item.text)]),
    ),
    world: message(copy.world),
    success: message(copy.complete),
    incomplete: message(copy.incomplete),
    too_many_steps: message(copy.loop),
  };
  return template
    .replace('__TITLE__', () => message(title))
    .replace('__INSTALL__', () => message(home.install))
    .replace('__TERMINAL__', () =>
      message(home.terminal, { command: 'python3 ' + filename + ' --text' }),
    )
    .replace('__INTRO__', () => message(intro))
    .replace('__LABELS__', () => JSON.stringify(labels))
    .replace('__PROGRAMS__', () => programs)
    .replace('__WORLDS__', () => JSON.stringify(worlds))
    .replace('__PLANS__', () => plans);
}
