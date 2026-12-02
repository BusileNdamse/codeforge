declare const self: ServiceWorkerGlobalScope;
const prefix = 'codeforge:' + self.registration.scope + ':';
const current = prefix + '__BUILD_HASH__';
const files = '__BUILD_FILES__'.split('|');
self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(current).then((cache) => cache.addAll(files)));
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
      const cache = await caches.open(current);
      const cached = await cache.match(
        request.mode === 'navigate' ? 'index.html' : request,
        // The precache contains only same-origin, static build files.
        { ignoreVary: true },
      );
      return cached ?? fetch(request);
    })(),
  );
});
export {};
