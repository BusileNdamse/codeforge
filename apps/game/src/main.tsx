import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@codeforge/ui/tokens.css';
import './style.css';
import { App } from './App';
import { consumeUpdateReturn } from './offline-update';
const resumeLevels = consumeUpdateReturn();
const root = document.getElementById('root');
if (!root) throw new Error('Missing game mount point.');
createRoot(root).render(
  <StrictMode>
    <App resumeLevels={resumeLevels} />
  </StrictMode>,
);
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  void navigator.serviceWorker.register('./sw.js').catch((error: unknown) => {
    console.warn('CodeForge offline setup failed.', error);
  });
}
