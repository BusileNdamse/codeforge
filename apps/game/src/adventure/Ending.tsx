import { useEffect, useState } from 'react';
import { endingLines, type Look } from '@codeforge/content';
import { Building, Island } from './Building';
import { Circuits } from './Brain';
import { BoltPortrait } from '../world/BoltPortrait';
import { speak } from '../audio/audio';
import type { Progress } from '../region/progress';
export default function Ending({
  done,
  progress,
  look,
}: {
  done: () => void;
  progress: Progress;
  look: Look;
}) {
  const [scene, set] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => {
      if (scene < 4) set(scene + 1);
      else done();
    }, [2700, 4400, 2200, 2700, 3000][scene]);
    return () => clearTimeout(t);
  }, [scene, done]);
  useEffect(() => {
    speak(
      endingLines[scene]!.slice(1).join(' '),
      scene === 1 ? 'surprised' : 'proud',
    );
  }, [scene]);
  const lines = endingLines[scene]!;
  return (
    <main className="adventure-page ending" data-ending={scene}>
      <article>
        <div className="ending-art" key={scene}>
          {scene === 0 ? (
            <Building mini progress={progress} />
          ) : scene === 2 ? (
            <Circuits power={13} learned spark />
          ) : scene === 4 ? (
            <div className="canyon-window">
              <Island canyon />
            </div>
          ) : (
            <div className={scene === 1 ? 'first-spark' : ''}>
              <BoltPortrait
                spark={scene === 1}
                celebrate
                look={look}
                mood={scene === 1 ? 'surprised' : 'proud'}
              />
            </div>
          )}
        </div>
        <h1>{lines[0]}</h1>
        {lines.slice(1).map((l) => (
          <p key={l}>{l}</p>
        ))}
        <button onClick={() => (scene === 4 ? done() : set(scene + 1))}>
          {scene === 4 ? 'Continue' : 'Next moment'}
        </button>{' '}
        <button onClick={done}>Skip ending</button>
      </article>
    </main>
  );
}
