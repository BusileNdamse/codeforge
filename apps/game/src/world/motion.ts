export const motionQuery = () => matchMedia('(prefers-reduced-motion: reduce)');
export function listen(query: MediaQueryList, callback: () => void) {
  if (typeof query.addEventListener === 'function') {
    query.addEventListener('change', callback);
    return () => query.removeEventListener('change', callback);
  }
  query.addListener(callback);
  return () => query.removeListener(callback);
}
export function subscribeMotion(callback: () => void) {
  return listen(motionQuery(), callback);
}
