import './notebook.css';
import { useEffect, useRef, useState } from 'react';
import { createPortal, flushSync } from 'react-dom';
import type { ActionName } from '@codeforge/blocks';
import { BlockIcon } from './BlockIcon';
import { BoltPortrait } from '../world/BoltPortrait';
import { message } from '../i18n/messages';
import copy from '../i18n/english/Factory.json';
import play from '../i18n/english/Play.json';

export function coverColor(name: string) {
  const covers = ['#ffe37b', '#8acdea', '#ffbd98', '#9ae1c2'] as const;
  const hash = Array.from(name).reduce(
    (n, c) => (n * 31 + c.charCodeAt(0)) >>> 0,
    0,
  );
  return covers[hash % covers.length]!;
}

export function MadeBadge({ name }: { name: string }) {
  return (
    <span
      className="made-badge"
      aria-hidden="true"
      style={{ backgroundColor: coverColor(name) }}
    >
      <BlockIcon name="notebook" />
    </span>
  );
}

export function BlockNaming({
  title = copy.nameMove,
  suggestions,
  takenNames,
  moves,
  addName,
  close,
}: {
  title?: string;
  suggestions: readonly string[];
  takenNames: readonly string[];
  moves: readonly ActionName[];
  addName: (s: string) => string | undefined | void;
  close: () => void;
}) {
  const [name, setName] = useState(
    () => suggestions.find((n) => !takenNames.includes(n)) ?? '',
  );
  const [custom, setCustom] = useState(false);
  const [error, setError] = useState('');
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const el = dialog.current!;
    if (el.showModal) el.showModal();
    else el.setAttribute('open', '');
    return () => el.close?.();
  }, []);
  return createPortal(
    <dialog
      ref={dialog}
      className="factory-naming"
      aria-labelledby="new-block-title"
      onCancel={close}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setError(addName(name) ?? '');
        }}
      >
        <div className="name-hero" aria-hidden="true">
          <BoltPortrait still mood="proud" />
          <span className="held-notebook">
            <MadeBadge name={name} />
          </span>
        </div>
        <h2 id="new-block-title">{message(title)}</h2>
        <div className="name-choices">
          {suggestions.map((n) => (
            <button
              type="button"
              key={n}
              disabled={takenNames.includes(n)}
              aria-pressed={!custom && n === name}
              onClick={() => {
                setCustom(false);
                setName(n);
                setError('');
              }}
            >
              <MadeBadge name={n} />
              <b>{n}</b>
              <span className="move-sketch" aria-hidden="true">
                {moves.map((action, i) => (
                  <BlockIcon key={i} name={action} />
                ))}
              </span>
            </button>
          ))}
        </div>
        {custom ? (
          <input
            ref={input}
            aria-label={message(copy.name)}
            value={name}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            aria-invalid={!!error}
            aria-describedby={error ? 'name-error' : undefined}
            onChange={(e) => {
              setName(e.target.value);
              setError('');
            }}
          />
        ) : (
          <button
            className="own-name"
            type="button"
            onClick={() => {
              flushSync(() => {
                setCustom(true);
                setName('');
                setError('');
              });
              input.current?.focus();
            }}
          >
            <BlockIcon name="pencil" />
            {message(copy.ownName)}
          </button>
        )}
        {error && (
          <p id="name-error" role="alert">
            {error}
          </p>
        )}
        <button className="make-it" type="submit" disabled={!name}>
          <BlockIcon name="check" />
          {message(copy.makeIt)}
        </button>
        <button type="button" className="name-close" onClick={close}>
          {message(play.close)}
        </button>
      </form>
    </dialog>,
    document.body,
  );
}
