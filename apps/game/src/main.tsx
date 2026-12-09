import englishCopy from './i18n/english/main.json';
import { SoundChip } from './audio/SoundChip';
import { bindAudio } from './audio/audio';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@codeforge/ui/tokens.css';
import './style.css';
import { App } from './App';
import { consumeUpdateReturn, serviceWorkers } from './offline-update';
const unbind = bindAudio();
const visibility = () =>
  document.documentElement.toggleAttribute('data-page-hidden', document.hidden);
visibility();
document.addEventListener('visibilitychange', visibility);
if (import.meta.hot)
  import.meta.hot.dispose(() => {
    unbind();
    document.removeEventListener('visibilitychange', visibility);
  });
const resumeLevels = consumeUpdateReturn();
const root = document.getElementById('root');
if (!root) throw new Error(englishCopy.missingGameMountPoint);
createRoot(root).render(
  <StrictMode>
    <SoundChip />
    <App resumeLevels={resumeLevels} />
  </StrictMode>,
);
if (import.meta.env.PROD) {
  void serviceWorkers()
    ?.register('./sw.js')
    .catch((error: unknown) => {
      console.warn(englishCopy.codeForgeOfflineSetupFailed, error);
    });
}
