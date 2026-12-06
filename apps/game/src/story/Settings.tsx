import { Smoothness } from '../playtest/Smoothness';
import { BoardViewSetting } from '../play/BoardViewSetting';
import deviceCopy from '../i18n/english/Device.json';
import { useVoiceReport } from '../audio/useVoiceReport';
import englishCopy from '../i18n/english/Settings.json';
import { useVoice } from '../audio/Speaker';
import {
  available,
  languageNames,
  display,
  message,
  presentation,
} from '../i18n/messages';
import { languages, textSizes } from '../save/settings';
import { serviceWorkers } from '../offline-update';
import { buildLabel } from '../lib/build';
import { useSyncExternalStore } from 'react';
import { testSound, diagnostics, subscribeAudio } from '../audio/audio';
import type { Settings as Preferences } from '../save/settings';
export function SettingSwitch({
  label,
  on,
  toggle,
}: {
  label: string;
  on: boolean;
  toggle: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-label={label}
      aria-checked={on}
      className="setting-switch"
      onClick={toggle}
    >
      <span>{label}</span>
      <span className="switch-track" aria-hidden="true" />
      <span aria-hidden="true">
        {message(on ? englishCopy.on : englishCopy.off)}
      </span>
    </button>
  );
}
export function Settings({
  canyonUnlocked,
  groveUnlocked,
  value,
  change,
  replay,
  children,
  back,
}: {
  children?: import('react').ReactNode;
  value: Preferences;
  canyonUnlocked: boolean;
  groveUnlocked?: boolean;
  change: (s: Partial<Preferences>) => void;
  replay: () => void;
  back: () => void;
}) {
  const voice = useVoice(presentation().locale);
  const voiceReport = useVoiceReport();
  const state = useSyncExternalStore(subscribeAudio, diagnostics);
  return (
    <main className="island-settings">
      <section>
        <h1>{message(englishCopy.settings)}</h1>
        {voice ? (
          <SettingSwitch
            label={message(englishCopy.readAloud)}
            on={value.readAloud}
            toggle={() => change({ readAloud: !value.readAloud })}
          />
        ) : (
          <p>
            {message(
              englishCopy.noInstalledReadingVoiceIsAvailableForThisLanguage,
            )}
          </p>
        )}
        <label>
          {message(englishCopy.language)}
          <select
            value={
              available(value.locale, canyonUnlocked, groveUnlocked)
                ? value.locale
                : 'en'
            }
            onChange={(e) => {
              const locale = languages.find(
                (l) =>
                  l === e.target.value &&
                  available(l, canyonUnlocked, groveUnlocked),
              );
              if (locale) change({ locale });
            }}
          >
            {languages
              .filter((l) => available(l, canyonUnlocked, groveUnlocked))
              .map((l) => (
                <option key={l} value={l}>
                  {languageNames[l]}
                </option>
              ))}
          </select>
        </label>
        <label>
          {message(englishCopy.textSize)}
          <select
            value={value.textSize}
            onChange={(e) => {
              const textSize = textSizes.find((s) => s === e.target.value);
              if (textSize) change({ textSize });
            }}
          >
            {textSizes.map((s, i) => (
              <option key={s} value={s}>
                {display(
                  [
                    englishCopy.normal,
                    englishCopy.large,
                    englishCopy.extraLarge,
                  ][i],
                )}
              </option>
            ))}
          </select>
        </label>
        <SettingSwitch
          label={message(englishCopy.easyRead)}
          on={value.easyRead}
          toggle={() => change({ easyRead: !value.easyRead })}
        />
        <BoardViewSetting
          value={value.boardView}
          change={(boardView) => change({ boardView })}
        />
        <details>
          <summary>{message(englishCopy.deviceCheck)}</summary>
          <Smoothness />
          <p>{message(englishCopy.appValue, { value: buildLabel() })}</p>
          <p>{navigator.userAgent}</p>
          <strong>{message(deviceCopy.speechVoices)}</strong>
          <p className="voice-list">{voiceReport}</p>
          <p>
            {message(englishCopy.widthHeightPixelRatioDevicePixelRatio, {
              width: screen.width,
              height: screen.height,
              devicePixelRatio: devicePixelRatio,
            })}
          </p>
          <p>
            {message(englishCopy.offlineWorker)}{' '}
            {serviceWorkers()?.controller
              ? message(englishCopy.active)
              : message(englishCopy.inactive)}
          </p>
          <p>{message(englishCopy.audioState, { state: display(state) })}</p>
        </details>
        <SettingSwitch
          label={message(englishCopy.sound)}
          on={!value.muted}
          toggle={() => change({ muted: !value.muted })}
        />
        {(['effects', 'voice', 'music'] as const).map((k) => (
          <label key={k}>
            {k === 'voice'
              ? message(englishCopy.robotSVoice)
              : k === 'music'
                ? message(englishCopy.music)
                : message(englishCopy.soundEffects)}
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
          <summary>{message(englishCopy.soundDiagnostics)}</summary>
          <p>
            {message(englishCopy.audioContextState, { state: display(state) })}
          </p>
          <button disabled={value.muted} onClick={testSound}>
            {message(englishCopy.playTestSound)}
          </button>
          {value.muted && (
            <small>{message(englishCopy.unmuteToTestSound)}</small>
          )}
        </details>
        <p>{message(englishCopy.noSoundCheckYourPhonesVolumeAndSilentMode)}</p>
        {children}
        <button onClick={replay}>{message(englishCopy.replayOpening)}</button>
        <button onClick={back}>{message(englishCopy.backToMap)}</button>
      </section>
    </main>
  );
}
