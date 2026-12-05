import { useVoiceReport } from '../audio/useVoiceReport';
import englishCopy from '../i18n/english/Device.json';
import { display, message } from '../i18n/messages';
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
  const [persistent, storage] = useState(englishCopy.checking),
    [heard, hear] = useState(englishCopy.untested),
    [played, play] = useState(false),
    [timing, measure] = useState(englishCopy.notMeasured),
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
          storage(
            value === undefined
              ? englishCopy.unavailable
              : value
                ? englishCopy.yes
                : englishCopy.no,
          );
      } catch {
        if (live) storage(englishCopy.unavailable);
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
      measure(englishCopy.canvasUnavailable);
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
    measure(englishCopy.measuringFor5Seconds);
    let start = 0,
      last = 0,
      frames = 0,
      worst = 0,
      draw = 0;
    function frame(now: number) {
      if (document.hidden) {
        measure(englishCopy.interruptedTryAgainWithThisPageVisible);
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
        message(
          englishCopy.averageFrameValueMsWorstFrameValue2MsAverageDrawValue3M,
          {
            value: ((now - start) / frames).toFixed(2),
            value2: worst.toFixed(2),
            value3: (draw / (frames + 1)).toFixed(2),
          },
        ),
      );
    }
    raf.current = requestAnimationFrame(frame);
  }
  const voices = useVoiceReport();
  const report = [
    [englishCopy.app, buildLabel()],
    [englishCopy.browserAndOS, navigator.userAgent],
    [
      englishCopy.screen,
      message(englishCopy.widthHeightPixelRatioDevicePixelRatio, {
        width: screen.width,
        height: screen.height,
        devicePixelRatio: devicePixelRatio,
      }),
    ],
    [englishCopy.audioContext, audio],
    [englishCopy.heardSound, heard],
    [englishCopy.speechVoices, voices],
    [englishCopy.smoothness, timing],
    [englishCopy.persistentStorage, persistent],
    [
      englishCopy.indexedDB,
      saves.db ? englishCopy.working : englishCopy.unavailable,
    ],
    [
      englishCopy.offlineWorker,
      serviceWorkers()?.controller ? englishCopy.active : englishCopy.inactive,
    ],
  ]
    .map(
      ([k, v]) =>
        message(k!) +
        ': ' +
        (k === englishCopy.browserAndOS || k === englishCopy.speechVoices
          ? v
          : message(v!)),
    )
    .join('\n');
  async function copyReport() {
    try {
      await navigator.clipboard.writeText(report);
      copied(englishCopy.reportCopied);
    } catch {
      reportBox.current?.focus();
      reportBox.current?.select();
      copied(englishCopy.reportSelectedUseYourDevicesCopyCommand);
    }
  }
  return (
    <main className="playtest">
      <article>
        <h1>{message(englishCopy.deviceCheck)}</h1>
        <p>{message(englishCopy.testThisPhoneBeforeTheSession)}</p>
        <button
          onClick={() => {
            testSound();
            play(true);
          }}
        >
          {message(englishCopy.playTestSound)}
        </button>
        {played && (
          <div>
            {message(englishCopy.didYouHearIt)}{' '}
            {[englishCopy.yes, englishCopy.no].map((s) => (
              <button
                key={s}
                aria-pressed={heard === s}
                onClick={() => hear(s)}
              >
                {display(s)}
              </button>
            ))}
          </div>
        )}
        <p>
          <button disabled={timing.startsWith('Measuring')} onClick={benchmark}>
            {message(englishCopy.runSmoothnessTest)}
          </button>
        </p>
        <canvas
          ref={canvas}
          width="320"
          height="180"
          hidden={timing === 'Not measured'}
          aria-label={message(englishCopy.sampleGeneratorRoom)}
        />
        <label>
          {message(englishCopy.deviceReport)}
          <textarea rows={11} readOnly ref={reportBox} value={report} />
        </label>
        <button onClick={() => void copyReport()}>
          {message(englishCopy.copyReport)}
        </button>
        <p role="status">{display(copy)}</p>
        <button onClick={back}>{message(englishCopy.back)}</button>
      </article>
    </main>
  );
}
