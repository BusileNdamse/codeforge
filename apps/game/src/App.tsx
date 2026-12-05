import { BlockIcon } from './blocks/BlockIcon';
import { lazy, Suspense, useLayoutEffect, useRef, useState } from 'react';
import { BoltPortrait } from './world/BoltPortrait';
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
          <BoltPortrait mood="sleepy" />
        </div>
        <div className="intro">
          <h1 ref={heading} tabIndex={-1}>
            CodeForge
          </h1>
          <p>
            Climb into the sleeping Forge Lab. A little robot is waiting for
            you.
          </p>
          <Button onClick={() => show('region')}>
            Play{' '}
            <span aria-hidden="true">
              <BlockIcon name="forward" />
            </span>
          </Button>
        </div>
      </main>
      <footer>Your progress stays on this device.</footer>
    </div>
  );
}
