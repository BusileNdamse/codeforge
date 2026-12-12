import playCopy from '../i18n/english/Play.json';
import { Picture, type Icon } from '../menu/Picture';
import { BlockIcon } from '../blocks/BlockIcon';
import labels from '../i18n/english/Screens.json';
import { Smoothness } from '../playtest/Smoothness';
import { BoardViewSetting, TextSizeSetting } from '../play/BoardViewSetting';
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
import { languages } from '../save/settings';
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
  factoryUnlocked,
  value,
  change,
  replay,
  children,
  back,
  destination,
}: {
  children?: import('react').ReactNode;
  value: Preferences;
  canyonUnlocked: boolean;
  groveUnlocked?: boolean;
  factoryUnlocked?: boolean;
  change: (s: Partial<Preferences>) => void;
  replay: () => void;
  back: () => void;
  destination?: string;
}) {
  const voice = useVoice(presentation().locale);
  const voiceReport = useVoiceReport();
  const selectedLanguage = available(
    value.locale,
    canyonUnlocked,
    groveUnlocked,
    factoryUnlocked,
  )
    ? value.locale
    : 'en';
  const state = useSyncExternalStore(subscribeAudio, diagnostics);
  return (
    <main className="island-settings">
      <section>
        <header className="settings-heading">
          {' '}
          <button data-destination="map" onClick={back}>
            <Picture
              icon="back"
              label={destination ?? message(englishCopy.backToMap)}
            />
          </button>
          <h1>{message(englishCopy.settings)}</h1>
        </header>
        <div className="pref-tiles">
          <SettingSwitch
            label={message(englishCopy.sound)}
            icon="sound"
            on={!value.muted}
            toggle={() => change({ muted: !value.muted })}
          />
          <SettingSwitch
            label={message(englishCopy.readAloud)}
            icon="aloud"
            on={!!voice && value.readAloud}
            disabled={!voice}
            toggle={() => change({ readAloud: !value.readAloud })}
          />
          <SettingSwitch
            icon="text"
            label={message(englishCopy.easyRead)}
            on={value.easyRead}
            toggle={() => change({ easyRead: !value.easyRead })}
          />

          <SettingSwitch
            short={message(labels.python)}
            label={message(playCopy.python)}
            icon="code"
            on={value.codeVisible}
            toggle={() => change({ codeVisible: !value.codeVisible })}
          />
          <TextSizeSetting
            value={value.textSize}
            change={(textSize) => change({ textSize })}
          />
          <BoardViewSetting
            value={value.boardView}
            change={(boardView) => change({ boardView })}
          />
        </div>
        <div className="picture-actions settings-grid">
          <button onClick={replay}>
            <Picture icon="reset" label={message(labels.story)} />
          </button>
          {children}

          <details>
            <summary>
              <Picture icon="globe" label={message(englishCopy.language)} />
            </summary>
            <div
              className="language-choices"
              role="group"
              aria-label={message(englishCopy.language)}
            >
              {languages
                .filter((locale) =>
                  available(
                    locale,
                    canyonUnlocked,
                    groveUnlocked,
                    factoryUnlocked,
                  ),
                )
                .map((locale) => (
                  <button
                    key={locale}
                    aria-pressed={locale === selectedLanguage}
                    onClick={() => change({ locale })}
                  >
                    <BlockIcon
                      name={locale === selectedLanguage ? 'check' : 'globe'}
                    />
                    {languageNames[locale]}
                  </button>
                ))}
            </div>
          </details>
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
              <Picture icon="sound" label={message(labels.soundTest)} />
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
