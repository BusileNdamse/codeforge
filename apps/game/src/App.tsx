import { lazy, Suspense, useLayoutEffect, useRef, useState } from 'react';
import { ENGINE_VERSION } from '@codeforge/engine';
import { Button } from '@codeforge/ui';
import { memoryProgress } from './region/progress';
const Region = lazy(() => import('./region/Region'));
const Workshop = import.meta.env.DEV
  ? lazy(() => import('./workshop/Workshop'))
  : null;
export function App({ resumeLevels }: { resumeLevels: boolean }) {
  const [screen, show] = useState<'title' | 'region' | 'practice'>(
    resumeLevels ? 'region' : 'title',
  );
  const [store] = useState(memoryProgress),
    heading = useRef<HTMLHeadingElement>(null),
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
        {screen === 'practice' && Workshop ? (
          <Workshop onBack={() => show('region')} />
        ) : (
          <Region
            store={store}
            onBack={() => show('title')}
            {...(Workshop ? { onWorkshop: () => show('practice') } : {})}
          />
        )}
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
            alt="Bolt, a little mint-green robot waving hello"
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
