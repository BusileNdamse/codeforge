import type { Saves } from './saves';
import { newId } from '../lib/id';
export function trackSession(
  saves: Saves,
  profileId: string,
  onError: (error: unknown) => void,
) {
  let since = Date.now(),
    lastInput = since,
    savedEnd = since,
    id = newId(),
    start = since,
    activeMs = 0,
    visible = !document.hidden;
  function checkpoint(now = Date.now()) {
    const until = Math.min(now, lastInput + 120000);
    if (visible && until > since) {
      // Split at local midnight so each day's total is exact.
      while (since < until) {
        const midnight = new Date(since);
        midnight.setHours(24, 0, 0, 0);
        const end = Math.min(until, midnight.getTime());
        activeMs += end - since;
        since = end;
        void saves
          .record({ id, profileId, start, end, activeMs })
          .catch(onError);
        if (end === midnight.getTime()) {
          id = newId();
          start = end;
          activeMs = 0;
        }
      }
      savedEnd = until;
    }
    since = now;
  }
  const activity = () => {
    const now = Date.now();
    if (now - lastInput > 120000) {
      checkpoint(now);
      id = newId();
      start = now;
      activeMs = 0;
    }
    lastInput = now;
  };
  const visibility = () => {
    checkpoint();
    visible = !document.hidden;
    if (visible) {
      lastInput = since;
      start = since;
      id = newId();
      activeMs = 0;
    }
  };
  const flush = () => checkpoint();
  const timer = window.setInterval(flush, 5000);
  document.addEventListener('visibilitychange', visibility);
  for (const event of ['pointerdown', 'keydown', 'touchstart', 'wheel'])
    document.addEventListener(event, activity, { passive: true });
  window.addEventListener('pagehide', flush);
  return () => {
    if (Date.now() > savedEnd) checkpoint();
    clearInterval(timer);
    document.removeEventListener('visibilitychange', visibility);
    window.removeEventListener('pagehide', flush);
    for (const event of ['pointerdown', 'keydown', 'touchstart', 'wheel'])
      document.removeEventListener(event, activity);
  };
}
