import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ENGINE_VERSION } from '@codeforge/engine';
import { Button } from '@codeforge/ui';
import { activateWaitingUpdate } from './offline-update';
export function App({ resumeLevels }: { resumeLevels: boolean }) {
  const [screen, setScreen] = useState<'title' | 'levels'>(
    resumeLevels ? 'levels' : 'title',
  );
  const heading = useRef<HTMLHeadingElement>(null);
  const previous = useRef(screen);
  const title = screen === 'title';
  useEffect(() => {
    if (screen === 'levels') return activateWaitingUpdate();
  }, [screen]);
  useLayoutEffect(() => {
    if (previous.current !== screen) {
      heading.current?.focus();
      previous.current = screen;
    }
    document.title = title ? 'CodeForge' : 'Choose a level · CodeForge';
  }, [screen, title]);
  return (
    <div className="shell">
      <main className="panel">
        <div className="portrait">
          <img
            src="./bolt-192.png"
            width="192"
            height="192"
            alt="Bolt, a little mint-green robot waving hello"
          />
        </div>
        <div className="intro">
          <h1 ref={heading} tabIndex={-1}>
            {title ? 'CodeForge' : 'Choose a level'}
          </h1>
          <p>
            {title
              ? 'Teach Bolt new tricks, one line of code at a time.'
              : 'Bolt’s first levels are coming soon.'}
          </p>
          <Button onClick={() => setScreen(title ? 'levels' : 'title')}>
            {title ? 'Play' : 'Back'}
            <span aria-hidden="true">{title ? '→' : '←'}</span>
          </Button>
        </div>
      </main>
      <footer>Engine {ENGINE_VERSION}</footer>
    </div>
  );
}
