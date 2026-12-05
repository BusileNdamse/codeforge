const returnToLevels = 'codeforge:resume-level-selection';

export function serviceWorkers(): ServiceWorkerContainer | undefined {
  try {
    if (window.isSecureContext) return navigator.serviceWorker;
  } catch (error) {
    // A privacy policy can block the getter even on a secure origin.
    console.warn('CodeForge offline setup unavailable.', error);
  }
  return undefined;
}

export function consumeUpdateReturn(): boolean {
  if (history.state !== returnToLevels) return false;
  history.replaceState(null, '');
  return true;
}

// Subscribe only while the level selector is open. Other tabs keep their current game.
export function watchForUpdate(offer: (apply: () => void) => void): () => void {
  const workers = import.meta.env.PROD ? serviceWorkers() : undefined;
  if (!workers?.controller) return () => {};
  let active = true,
    registration: ServiceWorkerRegistration | undefined,
    worker: ServiceWorker | null = null;
  const reload = () => {
    history.replaceState(returnToLevels, '');
    location.reload();
  };
  const check = () => {
    if (active && registration?.waiting)
      offer(() => {
        workers.addEventListener('controllerchange', reload, { once: true });
        registration?.waiting?.postMessage('activate-at-level-select');
      });
  };
  function installing() {
    worker?.removeEventListener('statechange', check);
    worker = registration?.installing ?? null;
    worker?.addEventListener('statechange', check);
    check();
  }
  void workers
    .getRegistration()
    .then((r) => {
      if (!active) return;
      registration = r;
      r?.addEventListener('updatefound', installing);
      installing();
    })
    .catch((e) => console.warn('CodeForge update unavailable.', e));
  return () => {
    active = false;
    registration?.removeEventListener('updatefound', installing);
    worker?.removeEventListener('statechange', check);
    workers.removeEventListener('controllerchange', reload);
  };
}
