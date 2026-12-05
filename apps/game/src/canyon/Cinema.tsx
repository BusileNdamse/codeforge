import { BlockIcon } from '../blocks/BlockIcon';
import { useEffect, useState } from 'react';
import { Island } from '../adventure/Building';
import { Railway } from './Railway';
import { loopCanyon } from '@codeforge/content/loop-canyon';
import { sound, speak } from '../audio/audio';
import { BoltPortrait } from '../world/BoltPortrait';
import type { Look } from '@codeforge/content';
const journey = [
  ['The lab dock', 'Our airship is ready!'],
  ['Above the clouds', 'A railway that goes round and round?'],
  ['Loop Canyon', 'My Gyro Spinner is tingling!'],
];
const ending = [
  ['The Loop Line', 'The rails are lighting up!'],
  ['All aboard!', 'Round and round we go!'],
  ['Sensor Grove · Coming later', 'I wonder what I could SEE with that...'],
];
export default function Cinema({
  arrival = false,
  done,
  look,
}: {
  arrival?: boolean;
  done: () => void;
  look: Look;
}) {
  const [scene, set] = useState(0);
  const [rails, light] = useState(0);
  useEffect(() => {
    if (arrival || scene !== 0) return;
    const timers = loopCanyon.map((_, i) =>
      setTimeout(() => light(i + 1), i * 240),
    );
    return () => timers.forEach(clearTimeout);
  }, [arrival, scene]);
  const [title, line] = (arrival ? journey : ending)[scene]!;
  useEffect(() => {
    speak(line!, 'curious');
    if (!arrival && scene === 1) sound('clock');
    const t = setTimeout(
      () => {
        if (scene === 2) done();
        else set(scene + 1);
      },
      arrival ? 6500 : 4800,
    );
    return () => clearTimeout(t);
  }, [arrival, scene, line, done]);
  return (
    <main
      className="canyon-cinema"
      data-cinema={arrival ? 'journey' : 'ending'}
      data-scene={scene}
    >
      <Island canyon={!arrival || scene === 2} />
      {arrival && scene === 0 && (
        <svg className="dock" viewBox="0 0 200 75" aria-hidden="true">
          <path d="M0 15h42v22h24v14h94v5H0z" fill="#4e5159" />
          <path d="M4 22h10v8H4zm20 0h10v8H24z" fill="#ffdf89" />
          <path d="M89 55v17m47-17v17" stroke="#704d44" strokeWidth="5" />
        </svg>
      )}
      {arrival && scene === 2 && (
        <svg className="distant-track" viewBox="0 0 150 50" aria-hidden="true">
          <ellipse
            cx="75"
            cy="23"
            rx="68"
            ry="18"
            fill="none"
            stroke="#ffe6b0"
            strokeWidth="5"
            strokeDasharray="36 12"
          />
        </svg>
      )}
      <button className="cinema-skip" onClick={done}>
        {arrival ? 'Skip journey' : 'Skip ending'}
      </button>
      {arrival ? (
        <svg
          className={'airship scene-' + scene}
          viewBox="0 0 180 120"
          aria-hidden="true"
        >
          <ellipse
            cx="85"
            cy="34"
            rx="74"
            ry="29"
            fill="#dca35c"
            stroke="#493646"
            strokeWidth="4"
          />
          <path
            d="M18 33q66-31 134 0M18 37q67 26 134 0M48 58l12 31m57-30-14 29"
            fill="none"
            stroke="#76464b"
            strokeWidth="3"
          />
          <path d="M47 86h73l-15 17H62z" fill="#60404a" />
          <g className={scene === 0 ? 'boarding' : undefined}>
            <circle cx="69" cy="70" r="7" fill="#925b45" />
            <path d="M59 86v-8q9-8 18 0v8" fill="#ffc960" />
            <rect x="83" y="69" width="18" height="16" rx="5" fill="#69ceb4" />
            <path d="M86 75h4m4 0h4" stroke="#24494b" />
          </g>
        </svg>
      ) : scene < 2 ? (
        <div className="cinema-track">
          <Railway
            progress={Object.fromEntries(
              loopCanyon
                .slice(0, scene === 0 ? rails : 13)
                .map((l) => [l.id, 3]),
            )}
            train={scene === 1}
            ride
          />
        </div>
      ) : (
        <div className="sensor-glint" aria-hidden="true">
          <BlockIcon name="eye" />
        </div>
      )}
      <article>
        <BoltPortrait look={look} mood="curious" />
        <div>
          <h1>{title}</h1>
          <p>{line}</p>
          <button onClick={() => (scene === 2 ? done() : set(scene + 1))}>
            {scene === 2 ? 'Continue' : 'Next moment'}
          </button>
        </div>
      </article>
    </main>
  );
}
