const returnToLevels = 'codeforge:resume-level-selection';

export function consumeUpdateReturn(): boolean {
  if (history.state !== returnToLevels) return false;
  history.replaceState(null, '');
  return true;
}

// Subscribe only while the level selector is open. Other tabs keep their current game.
export function activateWaitingUpdate(): () => void {
  const stop = new AbortController();
  if (
    import.meta.env.PROD &&
    'serviceWorker' in navigator &&
    navigator.serviceWorker.controller
  ) {
    const workers = navigator.serviceWorker;
    void workers
      .getRegistration()
      .then((registration) => {
        if (stop.signal.aborted || !registration?.waiting) return;
        workers.addEventListener(
          'controllerchange',
          () => {
            history.replaceState(returnToLevels, '');
            location.reload();
          },
          { once: true, signal: stop.signal },
        );
        registration.waiting.postMessage('activate-at-level-select');
      })
      .catch((error: unknown) =>
        console.warn('CodeForge update unavailable.', error),
      );
  }
  return () => stop.abort();
}
