import factory from '../i18n/english/Factory.json';
import { useNarratedAdvance } from '../audio/useNarratedAdvance';
import { SkipReading } from '../audio/Speaker';
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import type { LevelDefinition, Look, Rewards } from '@codeforge/content';
import type { WorldState } from '@codeforge/engine';
import { WinRoom } from './WinRoom';
import { BlockIcon } from '../blocks/BlockIcon';
import { message } from '../i18n/messages';
import play from '../i18n/english/Play.json';
import win from '../i18n/english/Win.json';
import canyon from '../i18n/english/Railway.json';
import grove from '../i18n/english/Grove.json';
import practice from '../i18n/english/Practice.json';
import python from '../i18n/english/PythonPlan.json';
import goals from '../i18n/english/Goals.json';
import common from '../i18n/english/Common.json';
import { RewardSummary } from '../region/RewardSummary';
import { chirp, sound, speak } from '../audio/audio';
import { motionQuery, subscribeMotion } from '../world/motion';
import type { RoomVisit } from '../world/RoomContext';
import './celebration.css';

export interface Award {
  world?: WorldState;
  source?: string;
  stars: number;
  efficient: boolean;
  independent: boolean;
  paid: Rewards;
}
const titles = {
  'awakening-lab': win.winTitles,
  'loop-canyon': canyon.winTitles,
  'sensor-grove': grove.winTitles,
  'automation-factory': factory.winTitles,
};
const starPath = 'M48 4 61 30 90 34 69 55 74 84 48 70 22 84 27 55 6 34 35 30Z';
function PrizeStar({ earned }: { earned: boolean }) {
  return (
    <svg viewBox="0 0 96 96" aria-hidden="true" className="prize-star">
      <path
        d={starPath}
        transform="translate(0 4)"
        fill={earned ? '#b96917' : '#173449'}
        stroke={earned ? '#b96917' : '#173449'}
        strokeWidth="5"
        strokeLinejoin="round"
      />
      <path
        d={starPath}
        fill={earned ? '#ffcc42' : '#18374a'}
        stroke={earned ? '#fff1a5' : '#c0d4dc'}
        strokeWidth="4"
        strokeLinejoin="round"
      />
      {earned && (
        <g>
          <path
            d="M48 9v40L37 33zM12 36l36 13-18 5zM48 49l23 30-23-13z"
            fill="#fff093"
          />
          <path d="M48 49l36-13-17 17zM48 49 25 79l6-23z" fill="#f4a32b" />
        </g>
      )}
    </svg>
  );
}

function PrizeChips({
  paid,
  quiet,
  review,
}: {
  paid: Rewards;
  quiet: boolean;
  review: boolean;
}) {
  const credits = useRef<HTMLSpanElement>(null),
    crystals = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const start = performance.now();
    let raf = 0;
    function draw(now: number) {
      const t = quiet ? 1 : Math.min(1, Math.max(0, (now - start) / 650));
      for (const [el, amount, key] of [
        [credits.current, paid.credits, win.creditsChip],
        [crystals.current, paid.crystals, win.crystalsChip],
      ] as const) {
        const count = Math.round(amount * t);
        const single = key === win.creditsChip ? win.oneCredit : win.oneCrystal;
        const text = message(count === 1 ? single : key, { count });
        if (el && el.textContent !== text) el.textContent = text;
      }
      if (t < 1) raf = requestAnimationFrame(draw);
    }
    draw(start);
    return () => cancelAnimationFrame(raf);
  }, [paid, quiet]);
  return (
    <div className="prize-chips">
      <span>
        <i className="coin-icon" aria-hidden="true" />
        <span ref={credits}>
          {message(paid.credits === 1 ? win.oneCredit : win.creditsChip, {
            count: paid.credits,
          })}
        </span>
      </span>
      {!review && (
        <span>
          <i className="gem-icon" aria-hidden="true" />
          <span ref={crystals}>
            {message(paid.crystals === 1 ? win.oneCrystal : win.crystalsChip, {
              count: paid.crystals,
            })}
          </span>
        </span>
      )}
    </div>
  );
}

function Details({
  mapLabel,
  children,
  close,
  map,
}: {
  mapLabel: string;
  children: ReactNode;
  close: () => void;
  map: () => void;
}) {
  const sheet = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const el = sheet.current!;
    if (typeof el.showModal === 'function') el.showModal();
    else el.setAttribute('open', '');
    el.querySelector('button')?.focus();
    return () => {
      if (el.open && el.close) el.close();
    };
  }, []);
  return (
    <dialog
      ref={sheet}
      className="win-details"
      aria-labelledby="details-title"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          close();
        }
        if (e.key !== 'Tab') return;
        const buttons = sheet.current!.querySelectorAll<HTMLButtonElement>(
          'button:not([disabled])',
        );
        const start = buttons[0],
          end = buttons[buttons.length - 1];
        if (e.shiftKey && document.activeElement === start) {
          e.preventDefault();
          end?.focus();
        } else if (!e.shiftKey && document.activeElement === end) {
          e.preventDefault();
          start?.focus();
        }
      }}
    >
      <header>
        <h2 id="details-title">{message(win.details)}</h2>
        <button onClick={close}>{message(play.done)}</button>
      </header>
      <div className="win-details-body">
        {children}
        <button onClick={map}>{mapLabel}</button>
      </div>
    </dialog>
  );
}

export function Win({
  award,
  look,
  painter,
  invite,
  level,
  next,
  nextLabel,
  retry,
  map,
}: {
  award: Award;
  look?: Look | undefined;
  painter?: RoomVisit['painter'];
  invite?: ReactNode;
  level: LevelDefinition;
  next: () => void;
  nextLabel?: string | undefined;
  retry: () => void;
  map: () => void;
}) {
  const proceed = useNarratedAdvance(level.id);
  const mapButton = useRef<HTMLButtonElement>(null);
  const first = useRef<HTMLButtonElement>(null),
    detailsButton = useRef<HTMLButtonElement>(null);
  const [details, showDetails] = useState(false),
    [selected, select] = useState<number>();
  const [highFive, highFived] = useState(false);
  const quiet = useSyncExternalStore(
    subscribeMotion,
    () => motionQuery().matches,
  );
  const unscored = !!level.kind;
  const mapLabel = message(
    level.kind === 'easier' ? practice.returnToFullMission : win.map,
  );
  const title = unscored
    ? level.kind === 'review'
      ? practice.maintenanceComplete
      : win.practiceTitle
    : (titles[level.region as keyof typeof titles]?.[level.order - 1] ??
      win.missionComplete);
  const upgrade = level.boss && !unscored && !!award.paid.clearCredits;
  const upgradeLines: Record<string, string> = {
    'lab-boss': play.core,
    'can-boss': canyon.springs,
    'grove-boss': grove.lensGlow,
    'factory-boss': factory.arm,
  };
  const cheer = upgrade
    ? (upgradeLines[level.id] ?? win.boltLine)
    : level.kind === 'easier' && !nextLabel
      ? practice.niceNowTryTheFullMission
      : win.boltLine;
  const line = highFive ? play.fiveDone : cheer;
  const unit =
    level.ui.mode === 'instant'
      ? message(level.starTarget === 1 ? common.tap : common.taps)
      : message(win.blocks);
  const reasons = [
    message(win.solved),
    message(win.withinStarTargetValue, {
      starTarget: level.starTarget,
      value: unit,
    }),
    message(win.noHints),
  ];
  const earned = [true, award.efficient, award.independent];
  useLayoutEffect(() => {
    first.current?.focus({ preventScroll: true });
  }, []);
  useEffect(() => {
    sound('success');
    speak(cheer, 'proud');
    if (unscored) return;
    const still = motionQuery().matches;
    const timers = [true, award.efficient, award.independent].map((met, i) =>
      setTimeout(
        () => sound(met ? 'star' : 'tap', 1 + i * 0.19),
        still ? i * 75 : 220 + i * 240,
      ),
    );
    if (award.paid.credits)
      timers.push(setTimeout(() => sound('credit'), still ? 270 : 980));
    return () => timers.forEach(clearTimeout);
  }, [award, cheer, unscored]);
  return (
    <div className="win-shade celebration" data-region={level.region}>
      <div
        className="success-overlay"
        role="dialog"
        aria-modal="true"
        aria-labelledby="win-title"
        data-boss={!!level.boss}
        inert={details}
        aria-hidden={details || undefined}
      >
        {' '}
        <div className="party-sky" aria-hidden="true">
          <div className="win-rays" />
          <div className="win-sparks" aria-hidden="true">
            {Array.from({ length: 14 }, (_, i) => (
              <i
                key={i}
                style={{
                  left: ((i * 41 + 7) % 97) + '%',
                  top: ((i * 29 + 9) % 91) + '%',
                  animationDelay: i * -0.23 + 's',
                }}
              />
            ))}
          </div>
        </div>
        <div className="party-layout">
          <h1 id="win-title">{message(title)}</h1>
          <div className="party-actions">
            <button
              className="go"
              ref={first}
              onKeyDown={(e) => {
                if (e.key === 'Tab' && e.shiftKey) {
                  e.preventDefault();
                  mapButton.current?.focus();
                }
              }}
              onClick={() => proceed(next)}
            >
              {message(nextLabel ?? win.next)} <BlockIcon name="forward" />
            </button>
            <div>
              <button onClick={() => proceed(retry)}>
                {message(play.playAgain)}
              </button>
              <button ref={detailsButton} onClick={() => showDetails(true)}>
                {message(win.details)}
              </button>
            </div>
          </div>
          {!unscored && (
            <div
              className="prize-stars"
              role="group"
              aria-label={message(win.starsOf3Stars, { stars: award.stars })}
            >
              {reasons.map((reason, i) => (
                <button
                  key={i}
                  aria-label={
                    message(earned[i] ? win.earned : win.notEarned) +
                    ' — ' +
                    reason
                  }
                  aria-pressed={selected === i}
                  onClick={() => select(selected === i ? undefined : i)}
                >
                  <PrizeStar earned={!!earned[i]} />
                  <span className="star-caption">
                    {i === 1 ? level.starTarget + ' ' + unit : reason}
                  </span>
                </button>
              ))}
            </div>
          )}
          <div className="party-bolt">
            {award.world && (
              <WinRoom
                level={level}
                stars={award.stars}
                world={award.world}
                look={look}
                painter={painter}
              />
            )}
            {award.world && (
              <button
                className="high-five"
                disabled={highFive}
                onClick={() => {
                  highFived(true);
                  chirp('excited');
                }}
              >
                <span>
                  <BlockIcon name="wave" /> {message(play.five)}
                </span>
              </button>
            )}
            <p className="bolt-cheer" role="status">
              {selected === undefined ? message(line) : reasons[selected]}
            </p>
          </div>
          {level.kind !== 'easier' && (
            <PrizeChips
              paid={award.paid}
              quiet={quiet}
              review={level.kind === 'review'}
            />
          )}
        </div>
        <div className="party-toolbar">
          <SkipReading />
          <button
            ref={mapButton}
            onKeyDown={(e) => {
              if (e.key === 'Tab' && !e.shiftKey) {
                e.preventDefault();
                first.current?.focus();
              }
            }}
            className="party-map"
            data-icon-action="back"
            aria-label={mapLabel}
            onClick={() => proceed(map)}
          >
            <BlockIcon name="back" />
            <span>{mapLabel}</span>
          </button>
        </div>
      </div>
      {details && (
        <Details
          mapLabel={mapLabel}
          close={() => {
            showDetails(false);
            requestAnimationFrame(() => detailsButton.current?.focus());
          }}
          map={map}
        >
          {!unscored && (
            <>
              <ul className="reasons">
                {reasons.map((label, i) => (
                  <li key={label}>
                    <BlockIcon name={earned[i] ? 'star' : 'outlineStar'} />
                    <span>
                      {message(earned[i] ? win.earned : win.notEarned)} —{' '}
                      {label}
                    </span>
                  </li>
                ))}
              </ul>
              {!award.efficient && (
                <p>{message(goals.earn, { count: level.starTarget })}</p>
              )}
            </>
          )}
          {level.kind !== 'easier' && <RewardSummary paid={award.paid} />}
          {invite}
          {award.source && (
            <section>
              <h3>{message(python.yourPlanInPython)}</h3>
              <pre>
                <code>{award.source}</code>
              </pre>
            </section>
          )}
        </Details>
      )}
    </div>
  );
}
