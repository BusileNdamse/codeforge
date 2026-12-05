import englishCopy from '../i18n/english/CodePanel.json';
import { display, message } from '../i18n/messages';
import { BlockIcon } from '../blocks/BlockIcon';
import { memo, useLayoutEffect, useRef, useState } from 'react';
import type { Span } from '@codeforge/lang';
export interface Note {
  span: Span;
  text: string;
}
export const CodePanel = memo(function CodePanel({
  source,
  change,
  playing,
  readOnly = false,
  span,
  notes,
}: {
  source: string;
  change: (source: string) => void;
  playing: boolean;
  readOnly?: boolean;
  span: Span | undefined;
  notes: readonly Note[];
}) {
  const [focused, setFocused] = useState(false);
  const scroll = useRef<HTMLDivElement>(null);
  const lineNumber = notes[0]?.span.line ?? span?.line;
  useLayoutEffect(() => {
    const area = scroll.current;
    const target = area?.querySelector<HTMLElement>(
      '[data-line="' + lineNumber + '"]',
    );
    if (!area || !target) return;
    const row = target.getBoundingClientRect(),
      box = area.getBoundingClientRect();
    if (row.bottom > box.bottom) area.scrollTop += row.bottom - box.bottom;
    else if (row.top < box.top) area.scrollTop += row.top - box.top;
  }, [lineNumber]);
  const editing = focused && !playing && !readOnly;
  const lines = source.split('\n');
  if (lines[lines.length - 1] === '') lines.pop();
  // EOF diagnostics can point at the line immediately after the last character.
  const count = Math.max(lines.length, ...notes.map((n) => n.span.line));
  return (
    <section className="work-card code-card" aria-labelledby="code-title">
      <div className="card-head">
        <h2 id="code-title">
          <span aria-hidden="true">
            <BlockIcon name="grid" />
          </span>{' '}
          {readOnly
            ? message(englishCopy.python)
            : message(englishCopy.forgeScript)}
        </h2>
        <span className="meta">
          {lines.length}{' '}
          {lines.length === 1
            ? message(englishCopy.line)
            : message(englishCopy.lines)}
        </span>
      </div>
      <div className="code-scroll" ref={scroll}>
        <div
          className={'editor ' + (editing ? 'editing' : '')}
          style={{
            minWidth:
              lines.reduce((longest, l) => Math.max(longest, l.length), 12) +
              6 +
              'ch',
          }}
        >
          <div className="listing">
            {Array.from({ length: count }, (_, i) => {
              const line = i + 1,
                text = lines[i] ?? '',
                local = notes.filter((n) => n.span.line === line);
              const mark =
                local[0]?.span ?? (span?.line === line ? span : undefined);
              const start = mark ? mark.column - 1 : 0,
                end = mark ? mark.endColumn - 1 : 0;
              return (
                <div
                  key={line}
                  data-line={line}
                  data-current={!!mark}
                  className={
                    local.length ? 'error-line' : mark ? 'active-line' : ''
                  }
                >
                  <div className="source-row">
                    <span className="gutter" aria-hidden="true">
                      {mark && <BlockIcon name="executing" />}
                      {line}
                    </span>
                    <code>
                      {mark ? (
                        <>
                          {text.slice(0, start)}
                          <u>{text.slice(start, end) || ' '}</u>
                          {text.slice(end)}
                        </>
                      ) : (
                        text || ' '
                      )}
                    </code>
                  </div>
                  {!editing &&
                    local.map((n, j) => (
                      <p className="inline-note" key={j}>
                        {display(n.text)}
                      </p>
                    ))}
                </div>
              );
            })}
          </div>
          <textarea
            aria-label={
              readOnly
                ? message(englishCopy.generatedPython)
                : message(englishCopy.forgeScriptCode)
            }
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            wrap="off"
            value={source}
            readOnly={playing || readOnly}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            onChange={(e) => change(e.target.value)}
          />
        </div>
      </div>
    </section>
  );
});
