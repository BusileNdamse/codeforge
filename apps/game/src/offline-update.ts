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
export function activateWaitingUpdate(): () => void {
  let active = true;
  const reload = () => {
    history.replaceState(returnToLevels, '');
    location.reload();
  };
  const workers = import.meta.env.PROD ? serviceWorkers() : undefined;
  if (workers?.controller) {
    void workers
      .getRegistration()
      .then((registration) => {
        if (!active || !registration?.waiting) return;
        workers.addEventListener('controllerchange', reload, { once: true });
        registration.waiting.postMessage('activate-at-level-select');
      })
      .catch((error: unknown) =>
        console.warn('CodeForge update unavailable.', error),
      );
    return () => {
      active = false;
      workers.removeEventListener('controllerchange', reload);
    };
  }
  return () => {};
}
