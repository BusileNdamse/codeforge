import { Picture } from '../menu/Picture';
import englishCopy from '../i18n/english/Skills.json';
import { display, message } from '../i18n/messages';
import { download } from '../lib/download';
import { useState } from 'react';
import type { PlayerData } from '../save/saves';
import { actionError } from '../lib/actionError';
import grove from '../i18n/english/Grove.json';
export function TakeHomeButtons({
  data,
  withGrove = false,
}: {
  data: PlayerData;
  withGrove?: boolean;
}) {
  const e = data.profile.skills;
  const [error, fail] = useState('');
  return (
    <>
      {e?.bossSource && (
        <button
          onClick={() =>
            void import('./takeHome')
              .then(({ takeHome }) =>
                download(
                  new Blob([takeHome(e.bossSource!)], {
                    type: 'text/x-python',
                  }),
                  'bolt_lab.py',
                ),
              )
              .catch((e) => fail(actionError(e)))
          }
        >
          <Picture icon="down" label={message(englishCopy.takeYourCodeHome)} />
        </button>
      )}
      {e?.canyonSource && (
        <button
          onClick={() =>
            void Promise.all([
              import('./takeHome'),
              import('@codeforge/content/loop-canyon'),
            ])
              .then(([{ takeHome }, { loopCanyon }]) =>
                download(
                  new Blob(
                    [
                      takeHome(
                        e.canyonSource!,
                        loopCanyon.find((level) => level.boss),
                      ),
                    ],
                    {
                      type: 'text/x-python',
                    },
                  ),
                  'bolt_canyon.py',
                ),
              )
              .catch((err) => fail(actionError(err)))
          }
        >
          <Picture
            icon="down"
            label={message(englishCopy.takeHomeBoltCanyonPy)}
          />
        </button>
      )}
      {withGrove && (
        <button
          onClick={() =>
            void import('../grove/takeHome')
              .then(({ groveKit }) =>
                download(
                  new Blob([groveKit()], { type: 'text/plain' }),
                  'bolt_grove.py',
                ),
              )
              .catch((err) => fail(actionError(err)))
          }
        >
          <Picture icon="down" label={message(grove.kit)} />
        </button>
      )}
      {error && <p role="alert">{display(error)}</p>}
    </>
  );
}
