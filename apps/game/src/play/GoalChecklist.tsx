import actionCopy from '../i18n/english/Screens.json';
import play from '../i18n/english/Play.json';
import grove from '../i18n/english/Grove.json';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { checkGoals, createWorld, type WorldState } from '@codeforge/engine';
import { BlockIcon } from '../blocks/BlockIcon';
import { sound } from '../audio/audio';
import { message } from '../i18n/messages';
import winText from '../i18n/english/Win.json';
import copy from '../i18n/english/Goals.json';
import { arrivalTask, goalCopy, missingGoal } from './goals';

export function Goals({
  world,
  failed,
  audible,
  point,
}: {
  world: WorldState;
  failed: boolean;
  audible: boolean;
  point?: (goal: import('@codeforge/engine').Goal) => void;
}) {
  const goals = useMemo(() => checkGoals(world.definition, world), [world]);
  const initiallyMet = useMemo(
    () =>
      new Set(
        checkGoals(world.definition, createWorld(world.definition))
          .filter((entry) => entry.met)
          .map((entry) => entry.goal),
      ),
    [world.definition],
  );
  const previous = useRef(goals);
  const [explained, explain] = useState<number>();
  useEffect(() => {
    if (audible)
      goals.forEach(({ met }, i) => {
        if (met && !previous.current[i]?.met) sound('star');
      });
    previous.current = goals;
  }, [audible, goals]);
  const shared = arrivalTask(world.definition);
  const arrival = goals.find((entry) => entry.goal.type === 'reach');
  const chips = shared
    ? goals
        .filter((entry) => entry.goal.type !== 'reach')
        .map((entry) =>
          entry.goal === shared
            ? { ...entry, met: entry.met && !!arrival?.met }
            : entry,
        )
    : goals;
  return (
    <ul
      className="goal-list"
      data-multiple={goals.length > 1}
      aria-label={message(copy.goals)}
    >
      {chips.map(({ goal, met }, i) => {
        const battery = goal.type === 'collect_all_batteries';
        const words = message(
          battery ? actionCopy.batteries : goalCopy(goal).label,
        );
        const tickOnly =
          met &&
          initiallyMet.has(goal) &&
          (goal !== shared || (!!arrival && initiallyMet.has(arrival.goal)));
        if (tickOnly)
          return (
            <li key={i} data-goal={goal.type} data-met={met}>
              <span
                className="goal-tick"
                role="img"
                aria-label={message(copy.met) + '. ' + words}
                title={words}
              >
                <BlockIcon name="check" />
              </span>
            </li>
          );
        const count = battery
          ? world.batteriesCollected +
            ' / ' +
            (world.batteriesCollected +
              world.items.filter((item) => item.kind === 'battery').length)
          : met
            ? '1/1'
            : '0/1';
        return (
          <li
            key={i}
            data-goal={goal.type}
            data-met={met}
            data-missing={failed && !met}
          >
            <button
              type="button"
              onClick={() => {
                point?.(goal);
                explain(explained === i ? undefined : i);
              }}
              aria-label={
                message(met ? copy.met : copy.todo) + '. ' + words + ' ' + count
              }
              title={words}
            >
              <BlockIcon name={met ? 'check' : goalCopy(goal).icon} />
              <span className="goal-word" data-explained={explained === i}>
                {words}
              </span>{' '}
              <span className={battery ? undefined : 'goal-count'}>
                {count}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export function MissingGoal({
  world,
  worldNumber,
  reason,
}: {
  world: WorldState;
  worldNumber?: number | undefined;
  reason?: string | undefined;
}) {
  const line = reason ?? missingGoal(world);
  const ref = useRef<HTMLParagraphElement>(null);
  useLayoutEffect(() => {
    const rect = ref.current?.getBoundingClientRect();
    if (rect && (rect.top < 8 || rect.bottom > innerHeight - 8))
      ref.current?.scrollIntoView({ block: 'center' });
  }, [line, world]);
  return line ? (
    <p ref={ref} className="missing-goal" role="status">
      {message(play.again, {
        goal: worldNumber
          ? message(grove.worldReason, {
              number: worldNumber,
              reason: message(line),
            })
          : message(line),
      })}
    </p>
  ) : null;
}

export function CompletedSaveRetry({ next }: { next: () => void }) {
  const button = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => button.current?.focus({ preventScroll: true }), []);
  return (
    <section
      className="completion-strip"
      aria-label={message(winText.missionComplete)}
    >
      <div>
        <strong>{message(winText.missionComplete)}</strong>
        <p>{message(copy.saveAgain)}</p>
      </div>
      <button ref={button} onClick={next}>
        {message(winText.next)}
      </button>
    </section>
  );
}
