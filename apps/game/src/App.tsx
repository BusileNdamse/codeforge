import englishCopy from './i18n/english/App.json';
import { message } from './i18n/messages';
import { BlockIcon } from './blocks/BlockIcon';
import { lazy, Suspense, useLayoutEffect, useRef, useState } from 'react';
import { BoltPortrait } from './world/BoltPortrait';
import { Island } from './menu/Island';
import { AirshipScene, Picture } from './menu/Picture';
import { applyPresentation, available, languageNames } from './i18n/messages';
import { defaults, languages, type Language } from './save/settings';
import copy from './i18n/english/Screens.json';
import './menu/screens.css';
const LocalGame = lazy(() => import('./save/LocalGame'));
export function App({ resumeLevels }: { resumeLevels: boolean }) {
  const [screen, show] = useState<'title' | 'region'>(
    resumeLevels ? 'region' : 'title',
  );
  const [resumeMap, returnToMap] = useState(resumeLevels);
  const [gate, openGate] = useState(false);
  const [language, chooseLanguage] = useState<Language | null>(null);
  const [choosing, showLanguages] = useState(false);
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
        <LocalGame
          manage={gate}
          resumeMap={resumeMap}
          initialLanguage={language}
          onBack={() => {
            returnToMap(false);
            openGate(false);
            show('title');
          }}
        />
      </Suspense>
    );
  return (
    <>
      <main className="launch-scene">
        <Island />

        <h1 className="forge-logo" ref={heading} tabIndex={-1}>
          {message(englishCopy.codeForge)}
        </h1>
        <div className="launch-island">
          <AirshipScene />
          <BoltPortrait waving mood="happy" />
        </div>
        <button className="launch-play" onClick={() => show('region')}>
          <BlockIcon name="executing" />
          {message(englishCopy.play)}
        </button>
        <nav className="launch-tools">
          <button
            className="round"
            aria-expanded={choosing}
            onClick={() => showLanguages(!choosing)}
          >
            <Picture icon="globe" label={message(copy.language)} />
          </button>
          <button
            className="round"
            onClick={() => {
              openGate(true);
              show('region');
            }}
          >
            <Picture icon="lock" label={message(copy.grown)} />
          </button>
        </nav>
        {choosing && (
          <div className="language-sheet">
            {languages
              .filter((l) => available(l))
              .map((l) => (
                <button
                  key={l}
                  aria-pressed={(language ?? defaults.locale) === l}
                  onClick={() => {
                    void applyPresentation({ ...defaults, locale: l }).then(
                      () => {
                        chooseLanguage(l);
                        showLanguages(false);
                      },
                    );
                  }}
                >
                  {languageNames[l]}
                </button>
              ))}
          </div>
        )}
      </main>{' '}
      <footer className="sr-only">
        {message(englishCopy.yourProgressStaysOnThisDevice)}
      </footer>
    </>
  );
}
