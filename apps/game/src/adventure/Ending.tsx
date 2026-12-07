import { useNarratedAdvance } from '../audio/useNarratedAdvance';
import englishCopy from '../i18n/english/Ending.json';
import { display, message } from '../i18n/messages';
import { Speaker } from '../audio/Speaker';
import { lazy, useEffect, useState } from 'react';
import { endingLines, type Look } from '@codeforge/content';
import { Building } from './Building';
import { Island } from '../menu/Island';
import { BoltPortrait } from '../world/BoltPortrait';
import { sound, speak } from '../audio/audio';
import { Scenery } from '../story/Scenery';
import type { Progress } from '../region/progress';
import type { IndexedDbProgressStore } from '../save/saves';
const Lesson = lazy(() => import('./SnackLesson')),
  Skills = lazy(() => import('./Skills'));
export default function Ending({
  done,
  progress,
  look,
  store,
}: {
  done: () => void;
  progress: Progress;
  look: Look;
  store: IndexedDbProgressStore;
}) {
  const [scene, set] = useState(0);
  const proceed = useNarratedAdvance(scene);
  useEffect(() => {
    if (scene === 2 || scene === 5) return;
    if (scene === 0) sound('generator');
    if (scene === 3) sound('boot');
    speak(
      endingLines[scene]!.slice(1)
        .map((l) => message(l))
        .join(' '),
      scene === 1 ? 'surprised' : 'proud',
    );
    const id = setTimeout(
      () => proceed(() => set(scene + 1)),
      [3200, 4800, 0, 3400, 4300][scene],
    );
    return () => clearTimeout(id);
  }, [scene, proceed]);
  const skip = (
    <button className="skip-ending" onClick={() => proceed(done, true)}>
      {message(englishCopy.skipEnding)}
    </button>
  );
  if (scene === 2)
    return (
      <div data-ending={scene}>
        {skip}
        <Lesson
          look={look}
          save={(lesson) => store.evidence({ lesson })}
          done={() => set(3)}
          skip={() => set(3)}
        />
      </div>
    );
  if (scene === 5)
    return (
      <div data-ending={scene}>
        {skip}
        <Skills data={store.data} done={done} ending />
      </div>
    );
  const lines = endingLines[scene]!;
  return (
    <main className="opening ending payoff-ending" data-ending={scene}>
      <div className="cinema">
        <Scenery outside={scene === 0} />
        {skip}
        <div className="ending-panorama" key={scene}>
          {scene === 0 ? (
            <Building mini progress={progress} />
          ) : scene === 4 ? (
            <div className="canyon-window">
              <Island canyon />
            </div>
          ) : (
            <div
              className={
                scene === 1 ? 'bolt-stage first-spark' : 'bolt-stage fitting'
              }
            >
              <BoltPortrait
                look={{ ...look, gyro: scene === 3 }}
                celebrate
                spark={scene === 1}
              />
              {scene === 3 && (
                <svg
                  className="gyro-fit"
                  aria-hidden="true"
                  viewBox="0 0 64 64"
                >
                  <g fill="none" strokeWidth="5">
                    <ellipse
                      cx="32"
                      cy="32"
                      rx="28"
                      ry="12"
                      stroke="#ffd573"
                      transform="rotate(42 32 32)"
                    />
                    <ellipse
                      cx="32"
                      cy="32"
                      rx="28"
                      ry="12"
                      stroke="#a6ffea"
                      transform="rotate(-42 32 32)"
                    />
                  </g>
                  <circle cx="32" cy="32" r="7" fill="#fff3b3" />
                </svg>
              )}
            </div>
          )}
        </div>
        <div className="ending-caption">
          <Speaker />
          <h1>{display(lines[0])}</h1>
          {lines.slice(1).map((l) => (
            <p key={l}>{display(l)}</p>
          ))}
          <button onClick={() => proceed(() => set(scene + 1))}>
            {scene === 4
              ? message(englishCopy.continue)
              : message(englishCopy.nextMoment)}
          </button>
        </div>
      </div>
    </main>
  );
}
