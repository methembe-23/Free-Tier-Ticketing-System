const CACHE_NAME = 'unshaken-v16';
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json?v=3',
  '/APP_ICON.png?v=4',
  '/favicon.svg',
  '/3.jpeg',
  '/_LEO1641.jpeg',
  '/U30-3.png',
  '/U30-4.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await cache.addAll(STATIC_ASSETS).catch(() => {});
      try {
        const response = await fetch('/');
        const html = await response.text();
        const matches = html.match(/(src|href)="(\/assets\/[^"]+)"/g);
        if (matches) {
          const assetsToCache = matches.map(m => m.match(/"([^"]+)"/)[1]);
          await cache.addAll(assetsToCache).catch(() => {});
        }
      } catch (e) {
        console.error("Failed to parse assets from index.html", e);
      }
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.filter((name) => name !== CACHE_NAME).map((name) => caches.delete(name))
      );
    })
  );
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);

  // Exclude API calls from caching
  if (url.pathname.startsWith('/api/')) return;

  // Stale-While-Revalidate strategy for static assets
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      const fetchPromise = fetch(event.request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const resClone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, resClone));
          }
          return networkResponse;
        })
        .catch(() => cachedResponse);

      // Return cached response instantly if available, otherwise wait for network fetch
      return cachedResponse || fetchPromise;
    })
  );
});

