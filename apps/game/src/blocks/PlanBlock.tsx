import type { ActionName } from '@codeforge/blocks';
import { BlockIcon } from './BlockIcon';

// Authored and compiled editor plans contain action calls and literal repeat headers.
export function PlanBlock({ line }: { line: string }) {
  const count = /range\((\d+)\)/.exec(line)?.[1];
  const name = count ? 'repeat' : (line.trim().replace('()', '') as ActionName);
  return (
    <span
      className={'block-node ' + (count ? 'repeat' : 'command')}
      style={{ display: 'block', marginLeft: line.search(/\S/) * 3 }}
    >
      <span
        className="block-row"
        data-turn={name.startsWith('turn_') ? name : undefined}
      >
        <BlockIcon name={name} />{' '}
        {count ? 'repeat ' + count : name.replace(/_/g, ' ')}
      </span>
    </span>
  );
}
