import grove from '../i18n/english/Grove.json';
import { sensorIcons } from './conditions';
import { COMMANDS } from '@codeforge/runner';
import englishCopy from '../i18n/english/PlanBlock.json';
import { display, message, presentation } from '../i18n/messages';
import type { ActionName } from '@codeforge/blocks';
import { MadeBadge } from './Workbench';
import { BlockIcon } from './BlockIcon';

// Authored and compiled editor plans contain action calls and literal repeat headers.
export function PlanBlock({ line }: { line: string }) {
  const count = /range\((\d+)\)/.exec(line)?.[1];
  const name = count ? 'repeat' : (line.trim().replace('()', '') as ActionName);
  const identifier = /^(?:def )?([A-Za-z][A-Za-z0-9_]*)\(\):?$/.exec(
    line.trim(),
  )?.[1];
  const made = identifier && !COMMANDS.some((c) => c.name === identifier);
  const sensor = COMMANDS.filter((c) => c.kind === 'query').find((c) =>
    line.includes(c.name + '()'),
  );
  const control = line.trimStart().startsWith('while ')
    ? grove.while
    : grove.if;
  const branch = line.trim() === 'else:';
  return (
    <span
      className={'block-node ' + (count ? 'repeat' : 'command')}
      style={{ display: 'block', marginLeft: line.search(/\S/) * 3 }}
    >
      <span
        className="block-row"
        data-turn={name.startsWith('turn_') ? name : undefined}
      >
        {made ? (
          <MadeBadge name={identifier} />
        ) : (
          <BlockIcon
            name={sensor ? sensorIcons[sensor.name] : branch ? 'eye' : name}
          />
        )}{' '}
        {sensor
          ? [
              message(control),
              ...(line.includes('not ') ? [message(grove.not)] : []),
              message(grove[sensor.name]),
            ].join(' ')
          : branch
            ? message(grove.else)
            : count
              ? message(englishCopy.repeatCount, { count: count })
              : display(name.replace(/_/g, ' '))}
        {presentation().locale !== 'en' && (
          <code className="command-caption">{line.trim()}</code>
        )}
      </span>
    </span>
  );
}
