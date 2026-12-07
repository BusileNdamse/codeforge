import region from '../i18n/english/Region.json';
import { createContext, useContext, useEffect, useRef, useState } from 'react';
import {
  defaults,
  type BoardPreference,
  type Settings,
} from '../save/settings';
import { message } from '../i18n/messages';
import labels from '../i18n/english/Screens.json';
import copy from '../i18n/english/Play.json';
import { BoardViewSetting, TextSizeSetting } from './BoardViewSetting';
import settingsCopy from '../i18n/english/Settings.json';
import { SettingSwitch } from '../story/Settings';
import { BlockIcon } from '../blocks/BlockIcon';
import type { LevelDefinition } from '@codeforge/content';

export const PlayPreferences = createContext<{
  value: Settings;
  change: (patch: Partial<Settings>) => void | Promise<void>;
} | null>(null);
export function useBoardPreference() {
  const prefs = useContext(PlayPreferences),
    [local, setLocal] = useState<BoardPreference>('auto');
  return {
    boardView: prefs?.value.boardView ?? local,
    changeBoard: (boardView: BoardPreference) =>
      prefs ? void prefs.change({ boardView }) : setLocal(boardView),
  };
}
export function PlayHeader({
  boardView,
  changeBoard,
  title,
  mission,
  back,
  hint,
  hints,
  python,
  onPython,
  muted,
  onMute,
}: {
  boardView: BoardPreference;
  changeBoard: (view: BoardPreference) => void;
  title: string;
  mission: LevelDefinition;
  back: () => void;
  hint: () => void;
  hints: number;
  python?: boolean | undefined;
  onPython?: (() => void) | undefined;
  muted?: boolean | undefined;
  onMute?: (() => void) | undefined;
}) {
  const prefs = useContext(PlayPreferences);
  const [local, setLocal] = useState(defaults);
  const value = prefs?.value ?? local;
  const change =
    prefs?.change ??
    ((patch: Partial<Settings>) => setLocal((v) => ({ ...v, ...patch })));
  const name = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const heading = name.current!;
    const words = heading.querySelector<HTMLElement>('.mission-long-title')!;
    const fit = () => {
      heading.dataset.short = String(words.offsetWidth > heading.clientWidth);
    };
    fit();
    const observer =
      typeof ResizeObserver === 'function'
        ? new ResizeObserver(fit)
        : undefined;
    observer?.observe(heading);
    observer?.observe(words);
    window.addEventListener('resize', fit);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', fit);
    };
  }, [title]);
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null),
    gear = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const el = dialog.current,
      opener = gear.current;
    if (el && !el.open) {
      if (typeof el.showModal === 'function') el.showModal();
      else el.setAttribute('open', '');
    }
    return () => {
      if (el?.open && typeof el.close === 'function') el.close();
      opener?.focus();
    };
  }, [open]);
  return (
    <header className="mission-bar play-header">
      <button
        onClick={back}
        data-icon-action="back"
        aria-label={message(
          mission.kind === 'easier' ? copy.mission : region.map,
        )}
      >
        <BlockIcon name="back" />
        {message(mission.kind === 'easier' ? copy.mission : region.map)}
      </button>
      <h1
        ref={name}
        aria-label={message(title)}
        className="mission-name"
        tabIndex={-1}
      >
        {mission.kind && <small>{message(copy.practice)}</small>}
        <span className="mission-long-title">{message(title)}</span>
        <span className="mission-short-title" aria-hidden="true">
          {mission.order}
        </span>
      </h1>
      <button
        aria-label={message(copy.hintAt, { count: hints })}
        title={message(copy.hintsUsed, { count: hints })}
        onClick={hint}
      >
        <BlockIcon name="bulb" />
        <span>
          {hints
            ? message(copy.hintAt, { count: hints })
            : message(labels.hint)}
        </span>
      </button>
      <button
        ref={gear}
        aria-label={message(copy.settings)}
        onClick={() => setOpen(true)}
      >
        <BlockIcon name="gear" />
        <span>{message(copy.settings)}</span>
      </button>
      {open && (
        <dialog
          className="play-sheet"
          ref={dialog}
          aria-label={message(copy.settings)}
          onCancel={() => setOpen(false)}
        >
          <div className="sheet-head">
            <h2>{message(copy.settings)}</h2>
            <button onClick={() => setOpen(false)}>{message(copy.done)}</button>
          </div>
          <SettingSwitch
            icon="sound"
            label={message(settingsCopy.sound)}
            on={!(muted ?? value.muted)}
            toggle={onMute ?? (() => void change({ muted: !value.muted }))}
          />
          <SettingSwitch
            icon="aloud"
            label={message(settingsCopy.readAloud)}
            on={value.readAloud}
            toggle={() => void change({ readAloud: !value.readAloud })}
          />
          {onPython && (
            <SettingSwitch
              icon="code"
              label={message(copy.python)}
              on={!!python}
              toggle={() => {
                onPython();
                setOpen(false);
              }}
            />
          )}
          <BoardViewSetting value={boardView} change={changeBoard} />
          <TextSizeSetting
            value={value.textSize}
            change={(textSize) => void change({ textSize })}
          />
          <SettingSwitch
            icon="text"
            label={message(settingsCopy.easyRead)}
            on={value.easyRead}
            toggle={() => void change({ easyRead: !value.easyRead })}
          />
        </dialog>
      )}
    </header>
  );
}
