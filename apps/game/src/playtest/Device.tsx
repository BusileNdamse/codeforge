import { serviceWorkers } from '../offline-update';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { awakeningLab } from '@codeforge/content';
import { createWorld } from '@codeforge/engine';
import { diagnostics, subscribeAudio, testSound } from '../audio/audio';
import { buildLabel } from '../lib/build';
import { drawTerrain, drawWorld, layoutWorld } from '../world/drawWorld';
import { interpolate } from '../play/interpolate';
import type { Saves } from '../save/saves';
import './playtest.css';
export default function Device({
  saves,
  back,
}: {
  saves: Saves;
  back: () => void;
}) {
  const audio = useSyncExternalStore(subscribeAudio, diagnostics);
  const [persistent, storage] = useState('Checking'),
    [heard, hear] = useState('Untested'),
    [played, play] = useState(false),
    [timing, measure] = useState('Not measured'),
    [copy, copied] = useState('');
  const canvas = useRef<HTMLCanvasElement>(null),
    raf = useRef(0),
    reportBox = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    let live = true;
    async function checkStorage() {
      try {
        const value = await navigator.storage?.persisted?.();
        if (live)
          storage(value === undefined ? 'Unavailable' : value ? 'Yes' : 'No');
      } catch {
        if (live) storage('Unavailable');
      }
    }
    void checkStorage();
    return () => {
      live = false;
      cancelAnimationFrame(raf.current);
    };
  }, []);
  function benchmark() {
    const surface = canvas.current!,
      c = surface.getContext('2d'),
      terrain = document.createElement('canvas');
    terrain.width = surface.width;
    terrain.height = surface.height;
    const layer = terrain.getContext('2d');
    if (!c || !layer) {
      measure('Canvas unavailable');
      return;
    }
    const level = awakeningLab[12]!,
      world = createWorld(level.world),
      layout = layoutWorld(
        surface.width,
        surface.height,
        world.tiles[0]!.length,
        world.tiles.length,
        1,
      ),
      colors = {
        ink: '#203e40',
        teal: '#408279',
        paper: '#ffdfad',
        muted: '#888473',
        accent: '#dfa655',
        focus: '#368f87',
      };
    drawTerrain(layer, layout, world, colors, level.room);
    measure('Measuring for 5 seconds…');
    let start = 0,
      last = 0,
      frames = 0,
      worst = 0,
      draw = 0;
    function frame(now: number) {
      if (document.hidden) {
        measure('Interrupted. Try again with this page visible.');
        return;
      }
      if (!start) {
        start = now;
        last = now;
      } else {
        frames++;
        worst = Math.max(worst, now - last);
      }
      last = now;
      const t = performance.now();
      drawWorld(
        c!,
        layout,
        {
          state: world,
          ...interpolate(world, world, 1),
          room: level.room,
          trail: [],
          index: 0,
          progress: 0,
          motion: false,
          colors,
          light: 1,
          idlePhase: now / 1000,
        },
        terrain,
      );
      draw += performance.now() - t;
      if (now - start < 5000) {
        raf.current = requestAnimationFrame(frame);
        return;
      }
      measure(
        `Average frame ${((now - start) / frames).toFixed(2)} ms · worst frame ${worst.toFixed(2)} ms · average draw ${(draw / (frames + 1)).toFixed(2)} ms`,
      );
    }
    raf.current = requestAnimationFrame(frame);
  }
  const report = [
    ['App', buildLabel()],
    ['Browser and OS', navigator.userAgent],
    [
      'Screen',
      screen.width +
        ' × ' +
        screen.height +
        ' · pixel ratio ' +
        devicePixelRatio,
    ],
    ['AudioContext', audio],
    ['Heard sound', heard],
    ['Smoothness', timing],
    ['Persistent storage', persistent],
    ['IndexedDB', saves.db ? 'Working' : 'Unavailable'],
    ['Offline worker', serviceWorkers()?.controller ? 'Active' : 'Inactive'],
  ]
    .map(([k, v]) => k + ': ' + v)
    .join('\n');
  async function copyReport() {
    try {
      await navigator.clipboard.writeText(report);
      copied('Report copied.');
    } catch {
      reportBox.current?.focus();
      reportBox.current?.select();
      copied('Report selected. Use your device’s Copy command.');
    }
  }
  return (
    <main className="playtest">
      <article>
        <h1>Device check</h1>
        <p>Test this phone before the session.</p>
        <button
          onClick={() => {
            testSound();
            play(true);
          }}
        >
          Play test sound
        </button>
        {played && (
          <div>
            Did you hear it?{' '}
            {['Yes', 'No'].map((s) => (
              <button
                key={s}
                aria-pressed={heard === s}
                onClick={() => hear(s)}
              >
                {s}
              </button>
            ))}
          </div>
        )}
        <p>
          <button disabled={timing.startsWith('Measuring')} onClick={benchmark}>
            Run smoothness test
          </button>
        </p>
        <canvas
          ref={canvas}
          width="320"
          height="180"
          hidden={timing === 'Not measured'}
          aria-label="Sample generator room"
        />
        <label>
          Device report
          <textarea rows={11} readOnly ref={reportBox} value={report} />
        </label>
        <button onClick={() => void copyReport()}>Copy report</button>
        <p role="status">{copy}</p>
        <button onClick={back}>Back</button>
      </article>
    </main>
  );
}
