import englishCopy from './i18n/english/App.json';
import { message } from './i18n/messages';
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
      document.title = englishCopy.codeForge;
      if (visited.current) heading.current?.focus();
    } else visited.current = true;
  }, [screen]);
  if (screen !== 'title')
    return (
      <Suspense fallback={<main>{message(englishCopy.openingTheLab)}</main>}>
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
            {message(englishCopy.codeForge)}
          </h1>
          <p>
            {message(
              englishCopy.climbIntoTheSleepingForgeLabALittleRobotIsWaitingForYou,
            )}
          </p>
          <Button onClick={() => show('region')}>
            {message(englishCopy.play)}{' '}
            <span aria-hidden="true">
              <BlockIcon name="forward" />
            </span>
          </Button>
        </div>
      </main>
      <footer>{message(englishCopy.yourProgressStaysOnThisDevice)}</footer>
    </div>
  );
}
