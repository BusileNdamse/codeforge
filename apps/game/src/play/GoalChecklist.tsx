import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { checkGoals, type WorldState } from '@codeforge/engine';
import { BlockIcon } from '../blocks/BlockIcon';
import { sound } from '../audio/audio';
import { message } from '../i18n/messages';
import copy from '../i18n/english/Goals.json';
import { goalCopy, missingGoal } from './goals';

export function Goals({
  world,
  failed,
  audible,
}: {
  world: WorldState;
  failed: boolean;
  audible: boolean;
}) {
  const goals = useMemo(() => checkGoals(world.definition, world), [world]);
  const previous = useRef(goals);
  useEffect(() => {
    if (audible)
      goals.forEach(({ met }, i) => {
        if (met && !previous.current[i]?.met) sound('star');
      });
    previous.current = goals;
  }, [audible, goals]);
  return (
    <ul
      className="goal-list"
      data-multiple={goals.length > 1}
      aria-label={message(copy.goals)}
    >
      {goals.map(({ goal, met }, i) => (
        <li key={i} data-met={met} data-missing={failed && !met}>
          <BlockIcon name={met ? 'check' : goalCopy(goal).icon} />
          <span className="sr-only">
            {message(met ? copy.met : copy.todo)}.{' '}
          </span>
          {message(goalCopy(goal).label)}
        </li>
      ))}
    </ul>
  );
}

export function MissingGoal({ world }: { world: WorldState }) {
  const line = missingGoal(world);
  const ref = useRef<HTMLParagraphElement>(null);
  useLayoutEffect(() => {
    const rect = ref.current?.getBoundingClientRect();
    if (rect && (rect.top < 0 || rect.bottom > innerHeight))
      ref.current?.scrollIntoView({ block: 'nearest' });
  }, [line, world]);
  return line ? (
    <p ref={ref} className="missing-goal" role="status">
      {message(line)}
    </p>
  ) : null;
}
