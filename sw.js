/* Arcade Rave service worker.
   Always tries the network first, so every visit gets the latest files.
   The saved copy is only used when the phone or computer is offline.
   Nothing here needs a version bump when the site changes. */
const CACHE = 'arcade-rave-live';

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  if (new URL(req.url).origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const fresh = await fetch(req, { cache: 'no-cache' });
      if (fresh.ok && fresh.type === 'basic') cache.put(req, fresh.clone());
      return fresh;
    } catch (err) {
      const saved = await cache.match(req);
      if (saved) return saved;
      throw err;
    }
  })());
});
