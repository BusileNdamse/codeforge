import playCopy from '../i18n/english/Play.json';
import { Picture, type Icon } from '../menu/Picture';
import { BlockIcon } from '../blocks/BlockIcon';
import labels from '../i18n/english/Screens.json';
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
  icon,
  short,
  disabled = false,
}: {
  label: string;
  on: boolean;
  toggle: () => void;
  icon?: Icon;
  short?: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      disabled={disabled}
      aria-label={label}
      aria-checked={on}
      className="setting-switch"
      onClick={toggle}
    >
      {icon && <BlockIcon name={icon} />}
      <span>{short ?? label}</span>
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
        <div className="pref-tiles">
          <SettingSwitch
            label={message(englishCopy.sound)}
            icon="sound"
            on={!value.muted}
            toggle={() => change({ muted: !value.muted })}
          />
          <SettingSwitch
            label={message(englishCopy.readAloud)}
            short={message(labels.read)}
            icon="wave"
            on={!!voice && value.readAloud}
            disabled={!voice}
            toggle={() => change({ readAloud: !value.readAloud })}
          />
          <label>
            <BlockIcon name="text" />
            {message(labels.size)}
            <select
              aria-label={message(englishCopy.textSize)}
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
            icon="notes"
            label={message(englishCopy.easyRead)}
            on={value.easyRead}
            toggle={() => change({ easyRead: !value.easyRead })}
          />
          <BoardViewSetting
            compact
            value={value.boardView}
            change={(boardView) => change({ boardView })}
          />
          <SettingSwitch
            short={message(labels.python)}
            label={message(playCopy.python)}
            icon="notes"
            on={value.codeVisible}
            toggle={() => change({ codeVisible: !value.codeVisible })}
          />
        </div>
        <div className="picture-actions">
          <button data-destination="map" onClick={back}>
            <Picture icon="back" label={message(englishCopy.backToMap)} />
          </button>
          <button onClick={replay}>
            <Picture icon="reset" label={message(englishCopy.replayOpening)} />
          </button>
          {children}
        </div>
        <div className="utility-prefs">
          <label>
            <Picture icon="globe" label={message(englishCopy.language)} />
            <select
              aria-label={message(englishCopy.language)}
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
          <details>
            <summary>
              <Picture icon="speed" label={message(englishCopy.deviceCheck)} />
            </summary>
            {!voice && (
              <p>
                {message(
                  englishCopy.noInstalledReadingVoiceIsAvailableForThisLanguage,
                )}
              </p>
            )}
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
          <details>
            <summary>
              <Picture
                icon="sound"
                label={message(englishCopy.soundDiagnostics)}
              />
            </summary>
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

            <p>
              {message(englishCopy.audioContextState, {
                state: display(state),
              })}
            </p>
            <button disabled={value.muted} onClick={testSound}>
              {message(englishCopy.playTestSound)}
            </button>
            {value.muted && (
              <small>{message(englishCopy.unmuteToTestSound)}</small>
            )}
            <p>
              {message(englishCopy.noSoundCheckYourPhonesVolumeAndSilentMode)}
            </p>
          </details>
        </div>
      </section>
    </main>
  );
}
