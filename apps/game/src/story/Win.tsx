import common from '../i18n/english/Common.json';
import englishCopy from '../i18n/english/Win.json';
import { display, message } from '../i18n/messages';
import { Speaker } from '../audio/Speaker';
import { BlockIcon } from '../blocks/BlockIcon';
import { useEffect, useRef, useState } from 'react';
import {
  lessons,
  type Rewards,
  type LevelDefinition,
} from '@codeforge/content';
import { RewardSummary } from '../region/RewardSummary';
import { sound, speak } from '../audio/audio';
export interface Award {
  stars: number;
  efficient: boolean;
  independent: boolean;
  paid: Rewards;
}
export function Win({
  award,
  invite,
  level,
  next,
  retry,
  map,
}: {
  award: Award;
  invite?: React.ReactNode;
  level: LevelDefinition;
  next: () => void;
  retry: () => void;
  map: () => void;
}) {
  const last = useRef<HTMLButtonElement>(null);
  const first = useRef<HTMLButtonElement>(null),
    confetti = useRef<HTMLCanvasElement>(null);
  const [quiet] = useState(
    () => matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const [card, showCard] = useState(quiet);
  useEffect(() => {
    if (card) first.current?.focus();
  }, [card]);
  const line = level.story ?? lessons[level.order - 1]!;
  useEffect(() => {
    sound('success');
    speak(line.win.map((l) => message(l)).join(' '), 'proud');
    const timers = Array.from({ length: award.stars }, (_, i) =>
      setTimeout(() => sound('star', 1 + i * 0.19), 240 + i * 180),
    );
    if (!quiet) timers.push(setTimeout(() => showCard(true), 750));
    if (award.paid.credits)
      for (let i = 0; i < 4; i++)
        timers.push(
          setTimeout(() => sound('credit'), (quiet ? 100 : 850) + i * 95),
        );
    const c = confetti.current?.getContext('2d');
    let raf = 0;
    if (c && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const start = performance.now();
      function draw(now: number) {
        const t = (now - start) / 1300;
        c!.clearRect(0, 0, 480, 320);
        for (let i = 0; i < 36; i++) {
          c!.fillStyle = ['#ffd172', '#7de3ce', '#e99bc3'][i % 3]!;
          const x = 240 + Math.cos(i * 2.4) * t * (110 + (i % 9) * 32),
            y = 180 - Math.abs(Math.sin(i + 0.3)) * t * 560 + 360 * t * t;
          c!.fillRect(x, y, 5, 9);
        }
        if (t < 1) raf = requestAnimationFrame(draw);
      }
      raf = requestAnimationFrame(draw);
    }
    return () => {
      timers.forEach(clearTimeout);
      cancelAnimationFrame(raf);
    };
  }, [award, line, quiet]);
  return (
    <div className="win-shade">
      {!quiet && (
        <canvas
          className="confetti"
          width="480"
          height="320"
          ref={confetti}
          aria-hidden="true"
        />
      )}
      {!card && (
        <div className="flying-stars" aria-hidden="true">
          {Array.from({ length: award.stars }, (_, i) => (
            <span key={i} style={{ animationDelay: i * 0.15 + 's' }}>
              <BlockIcon name="star" />
            </span>
          ))}
        </div>
      )}
      {card && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="win-title"
          className="success-overlay"
        >
          <p className="system-on">
            <BlockIcon name="spark" />
            {message(englishCopy.valueOnline, { value: display(line.system) })}
          </p>
          <h2 id="win-title">{message(englishCopy.missionComplete)}</h2>
          <div
            className="award-stars"
            role="img"
            aria-label={message(englishCopy.starsOf3Stars, {
              stars: award.stars,
            })}
          >
            {[1, 2, 3].map((i) => (
              <span key={i} style={{ animationDelay: i * 0.16 + 's' }}>
                <BlockIcon name={i <= award.stars ? 'star' : 'outlineStar'} />
              </span>
            ))}
          </div>
          <div role="status">
            <Speaker />
            {line.win.map((l) => (
              <p key={l}>{display(l)}</p>
            ))}
          </div>
          <ul className="reasons">
            {[
              [true, englishCopy.solved],
              [
                award.efficient,
                message(englishCopy.withinStarTargetValue, {
                  starTarget: level.starTarget,
                  value:
                    level.ui.mode === 'instant'
                      ? level.starTarget === 1
                        ? message(common.tap)
                        : message(common.taps)
                      : 'blocks',
                }),
              ],
              [award.independent, englishCopy.noHints],
            ].map(([ok, label]) => (
              <li key={String(label)}>
                <span aria-hidden="true">
                  <BlockIcon name={ok ? 'star' : 'outlineStar'} />{' '}
                </span>
                <span className="sr-only">
                  {ok
                    ? message(englishCopy.earned)
                    : message(englishCopy.notEarned)}{' '}
                  —{' '}
                </span>
                {label}
              </li>
            ))}
          </ul>
          <RewardSummary paid={award.paid} />
          <button
            ref={first}
            onKeyDown={(e) => {
              if (e.key === 'Tab' && e.shiftKey) {
                e.preventDefault();
                last.current?.focus();
              }
            }}
            className="go"
            onClick={next}
          >
            {level.id === 'can-boss'
              ? message(englishCopy.rideTheLoopLine)
              : level.boss
                ? message(englishCopy.powerUpTheLab)
                : message(englishCopy.next)}
          </button>
          {invite}
          <div>
            <button onClick={retry}>
              {message(englishCopy.tryForMoreStars)}
            </button>{' '}
            <button
              ref={last}
              onKeyDown={(e) => {
                if (e.key === 'Tab' && !e.shiftKey) {
                  e.preventDefault();
                  first.current?.focus();
                }
              }}
              onClick={map}
            >
              {message(englishCopy.map)}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
