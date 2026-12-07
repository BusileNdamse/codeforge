import { Picture } from '../menu/Picture';
import labels from '../i18n/english/Screens.json';
import { Smoothness } from './Smoothness';
import { useVoiceReport } from '../audio/useVoiceReport';
import englishCopy from '../i18n/english/Device.json';
import { display, message } from '../i18n/messages';
import { serviceWorkers } from '../offline-update';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { diagnostics, subscribeAudio, testSound } from '../audio/audio';
import { buildLabel } from '../lib/build';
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
  const reportBox = useRef<HTMLTextAreaElement>(null);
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
    };
  }, []);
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
        <Smoothness onResult={measure} />
        <label>
          {message(englishCopy.deviceReport)}
          <textarea rows={11} readOnly ref={reportBox} value={report} />
        </label>
        <button onClick={() => void copyReport()}>
          {message(englishCopy.copyReport)}
        </button>
        <p role="status">{display(copy)}</p>
        <button onClick={back}>
          <Picture icon="back" label={message(labels.grown)} />
        </button>
      </article>
    </main>
  );
}
