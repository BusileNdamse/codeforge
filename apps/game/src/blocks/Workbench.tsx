import './notebook.css';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { BlockIcon } from './BlockIcon';
import { message } from '../i18n/messages';
import copy from '../i18n/english/Factory.json';
import play from '../i18n/english/Play.json';
const badges = [
  ['star', '#ffe37b'],
  ['bolt', '#8acdea'],
  ['gear', '#ffbd98'],
  ['eye', '#9ae1c2'],
] as const;
export function MadeBadge({ name }: { name: string }) {
  const hash = Array.from(name).reduce(
    (n, c) => (n * 31 + c.charCodeAt(0)) >>> 0,
    0,
  );
  const [icon, color] = badges[hash % badges.length]!;
  return (
    <span
      className="made-badge"
      aria-hidden="true"
      style={{ backgroundColor: color }}
    >
      <BlockIcon name={icon} />
    </span>
  );
}
export function BlockNaming({
  suggestions,
  addName,
  close,
}: {
  suggestions: readonly string[];
  addName: (s: string) => string | undefined | void;
  close: () => void;
}) {
  const [name, setName] = useState(''),
    [error, setError] = useState('');
  const dialog = useRef<HTMLDialogElement>(null);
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
        <h2 id="new-block-title">{message(copy.make)}</h2>
        <label>
          {message(copy.name)}
          <input
            value={name}
            autoComplete="off"
            spellCheck={false}
            onChange={(e) => {
              setName(e.target.value);
              setError('');
            }}
          />
        </label>
        <div className="name-choices">
          {suggestions.map((n) => (
            <button
              type="button"
              key={n}
              aria-pressed={name === n}
              onClick={() => {
                setName(n);
                setError('');
              }}
            >
              <MadeBadge name={n} />
              {n}
            </button>
          ))}
        </div>
        {error && <p role="alert">{error}</p>}
        <button type="submit">
          <BlockIcon name="check" />
          {message(copy.make)}
        </button>
        <button type="button" onClick={close}>
          {message(play.close)}
        </button>
      </form>
    </dialog>,
    document.body,
  );
}
