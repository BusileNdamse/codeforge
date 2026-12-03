import { lazy, Suspense, useLayoutEffect, useRef, useState } from 'react';
import { ENGINE_VERSION } from '@codeforge/engine';
import { Button } from '@codeforge/ui';
const LocalGame = lazy(() => import('./save/LocalGame'));
export function App({ resumeLevels }: { resumeLevels: boolean }) {
  const [screen, show] = useState<'title' | 'region'>(
    resumeLevels ? 'region' : 'title',
  );
  const heading = useRef<HTMLHeadingElement>(null),
    visited = useRef(false);
  useLayoutEffect(() => {
    if (screen === 'title') {
      document.title = 'CodeForge';
      if (visited.current) heading.current?.focus();
    } else visited.current = true;
  }, [screen]);
  if (screen !== 'title')
    return (
      <Suspense fallback={<main>Opening the lab…</main>}>
        <LocalGame onBack={() => show('title')} />
      </Suspense>
    );
  return (
    <div className="shell">
      <main className="panel">
        <div className="portrait">
          <img
            src="./bolt-192.png"
            width="192"
            height="192"
            alt="Bolt waving hello"
          />
        </div>
        <div className="intro">
          <h1 ref={heading} tabIndex={-1}>
            CodeForge
          </h1>
          <p>Teach Bolt new tricks, one line of code at a time.</p>
          <Button onClick={() => show('region')}>
            Play <span aria-hidden="true">→</span>
          </Button>
        </div>
      </main>
      <footer>Engine {ENGINE_VERSION}</footer>
    </div>
  );
}
