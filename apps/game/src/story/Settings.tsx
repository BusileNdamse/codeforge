import { useVoice } from '../audio/Speaker';
import { available, languageNames } from '../i18n/messages';
import { languages, textSizes } from '../save/settings';
import { serviceWorkers } from '../offline-update';
import { buildLabel } from '../lib/build';
import { useSyncExternalStore } from 'react';
import { testSound, diagnostics, subscribeAudio } from '../audio/audio';
import type { Settings as Preferences } from '../save/settings';
export function Settings({
  value,
  change,
  replay,
  back,
}: {
  value: Preferences;
  change: (s: Partial<Preferences>) => void;
  replay: () => void;
  back: () => void;
}) {
  const voice = useVoice(value.locale);
  const state = useSyncExternalStore(subscribeAudio, diagnostics);
  return (
    <main className="island-settings">
      <section>
        <h1>Settings</h1>
        {voice ? <label><input type="checkbox" checked={value.readAloud} onChange={e => change({readAloud:e.target.checked})}/>Read aloud</label> :
        <p>No installed reading voice is available for this language.</p>}
        <label>Language<select value={value.locale} onChange={e => {
          const locale = languages.find(l => l === e.target.value && available(l));
          if(locale) change({locale});
        }}>{languages.filter(available).map(l => <option key={l} value={l}>{languageNames[l]}</option>)}</select></label>
        <label>Text size<select value={value.textSize} onChange={e => {
          const textSize = textSizes.find(s => s === e.target.value);
          if(textSize) change({textSize});
        }}>{textSizes.map((s,i) => <option key={s} value={s}>{['Normal','Large','Extra large'][i]}</option>)}</select></label>
        <label><input type="checkbox" checked={value.easyRead} onChange={e => change({easyRead:e.target.checked})}/>Easy-read</label>
        <details>
          <summary>Device check</summary>
          <p>App {buildLabel()}</p>
          <p>{navigator.userAgent}</p>
          <p>
            {screen.width} × {screen.height} · pixel ratio {devicePixelRatio}
          </p>
          <p>
            Offline worker:{' '}
            {serviceWorkers()?.controller ? 'Active' : 'Inactive'}
          </p>
          <p>Audio: {state}</p>
        </details>
        <button
          aria-pressed={value.muted}
          onClick={() => change({ muted: !value.muted })}
        >
          {value.muted ? 'Unmute' : 'Mute'}
        </button>
        {(['effects', 'voice', 'music'] as const).map((k) => (
          <label key={k}>
            {k === 'voice'
              ? 'Bolt’s voice'
              : k === 'music'
                ? 'Music'
                : 'Sound effects'}
            <input
              type="range"
              min="0"
              max="1"
              step=".05"
              value={value[k]}
              onChange={(e) => change({ [k]: Number(e.target.value) })}
            />
          </label>
        ))}
        <details>
          <summary>Sound diagnostics</summary>
          <p>AudioContext: {state}</p>
          <button disabled={value.muted} onClick={testSound}>
            Play test sound
          </button>
          {value.muted && <small>Unmute to test sound.</small>}
        </details>
        <p>No sound? Check your phone's volume and silent mode.</p>
        <button onClick={replay}>Replay opening</button>
        <button onClick={back}>Back to map</button>
      </section>
    </main>
  );
}
