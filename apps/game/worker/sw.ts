declare const self: ServiceWorkerGlobalScope;
const prefix = 'codeforge:' + self.registration.scope + ':';
const current = prefix + '__BUILD_HASH__';
const files = '__BUILD_FILES__'.split('|');
self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(current).then((cache) => cache.addAll(files)));
});
self.addEventListener('message', (event) => {
  if (event.data === 'activate-at-level-select')
    event.waitUntil(self.skipWaiting());
});
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys()) {
        if (name.startsWith(prefix) && name !== current)
          await caches.delete(name);
      }
      await self.clients.claim();
    })(),
  );
});
self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (
    request.method !== 'GET' ||
    !request.url.startsWith(self.registration.scope)
  )
    return;
  event.respondWith(
    (async () => {
      if (request.mode === 'navigate') {
        try {
          const response = await fetch(request, { cache: 'no-store' });
          if (response.status < 500) return response;
        } catch {
          // Network unavailable. Use the HTML paired with this worker's assets.
        }
        const cache = await caches.open(current);
        return (
          (await cache.match('index.html', { ignoreVary: true })) ??
          Response.error()
        );
      }
      try {
        const cache = await caches.open(current);
        const cached = await cache.match(request, { ignoreVary: true });
        if (cached) return cached;
      } catch {
        // Storage can be disabled while a previously installed worker is active.
      }
      return fetch(request);
    })(),
  );
});
export {};
