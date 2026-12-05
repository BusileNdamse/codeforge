import { Speaker } from '../audio/Speaker';
import { BlockIcon } from '../blocks/BlockIcon';
import { useEffect, useRef, useState } from 'react';
import { openingLines, prompts, type Look } from '@codeforge/content';
import { BoltPortrait } from '../world/BoltPortrait';
import { sound, speak, soundtrack } from '../audio/audio';
import { Scenery } from './Scenery';
const captions = [
  'Long ago, the Forge Lab went dark.',
  'Every machine fell asleep. Except one.',
  'Tap Bolt to wake him up!',
];
function Caption({ line }: { line: string }) {
  const [length, setLength] = useState(() =>
    matchMedia('(prefers-reduced-motion: reduce)').matches ? line.length : 0,
  );
  useEffect(() => {
    if (length >= line.length) return;
    const t = setTimeout(() => setLength((n) => n + 2), 34);
    return () => clearTimeout(t);
  }, [length, line]);
  return (
    <h1>
      <span className="sr-only">{line}</span>
      <span aria-hidden="true">{line.slice(0, length)}</span>
    </h1>
  );
}
export default function Opening({
  done,
  look,
}: {
  done: () => void;
  look: Look;
}) {
  const [scene, setScene] = useState(0),
    [awake, wake] = useState(false),
    [line, say] = useState(0);
  const next = useRef<HTMLButtonElement>(null);
  function advance() {
    if (scene < 2) setScene(scene + 1);
    else if (scene === 2 && !awake) {
      wake(true);
      soundtrack('opening', true);
      sound('boot');
      speak(prompts.yawn, 'sleepy');
    } else if (scene === 3 && line < openingLines.length - 1) say(line + 1);
    else if (scene === 3) done();
  }
  useEffect(() => {
    next.current?.focus({ preventScroll: true });
  }, [scene]);
  useEffect(() => {
    if (scene === 3) speak(openingLines[line]!, 'curious');
    const delay =
      scene === 0
        ? 10800
        : scene === 1
          ? 10200
          : scene === 2 && awake
            ? 1500
            : scene === 3 && line < openingLines.length - 1
              ? 4800
              : 0;
    if (!delay) return;
    const t = setTimeout(() => {
      if (scene < 3) setScene((s) => s + 1);
      else say((n) => n + 1);
    }, delay);
    return () => clearTimeout(t);
  }, [scene, awake, line]);
  const text =
    scene === 3
      ? openingLines[line]!
      : scene === 2 && awake
        ? prompts.yawn
        : captions[scene]!;
  return (
    <main className="opening" data-scene={scene + 1}>
      <div className="cinema">
        <Scenery outside={scene === 0} />
        {scene < 2 && (
          <button
            tabIndex={-1}
            className="scene-tap"
            aria-label="Advance scene"
            onClick={advance}
          />
        )}
        <div className="scene-head">
          <span>
            FORGE LAB{' '}
            <b>
              <BlockIcon name="spark" />
            </b>{' '}
            {
              [
                '100 years ago',
                'Inventor’s arrival',
                'A small spark',
                'First contact',
              ][scene]
            }
          </span>
          <button onClick={done}>Skip</button>
        </div>
        {scene === 2 ? (
          <button
            ref={next}
            className={'wake-target ' + (awake ? 'booting' : '')}
            disabled={awake}
            onClick={advance}
            aria-label="Tap Bolt to wake him up!"
          >
            <BoltPortrait look={look} mood={awake ? 'surprised' : 'sleepy'} />
          </button>
        ) : scene > 0 ? (
          <div className={'scene-bolt scene-bolt-' + scene}>
            <BoltPortrait
              look={look}
              mood={scene === 1 ? 'sleepy' : 'curious'}
            />
          </div>
        ) : null}
        <div className="narration">
          <div role="status" aria-atomic="true">
            <Speaker text={text} /><Caption key={text} line={text} />
          </div>
          {scene !== 2 && (
            <button ref={next} className="story-go" onClick={advance}>
              {scene === 3 && line === openingLines.length - 1
                ? 'Yes!'
                : 'Continue'}{' '}
              <span aria-hidden="true">
                <BlockIcon name="forward" />
              </span>
            </button>
          )}
        </div>
      </div>
    </main>
  );
}
