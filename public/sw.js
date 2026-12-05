// Isrealight Tech Hub service worker.
// - Makes the app installable and quick to open again (static files are cached).
// - Shows a friendly offline page when there is no connection.
// - Never caches API calls or other websites, so private student data is never stored by the worker.
const VERSION = 'v1';
const STATIC = `ith-static-${VERSION}`;
const PAGES = `ith-pages-${VERSION}`;
const PRECACHE = ['/offline.html', '/logo.png', '/icons/icon-192.png'];
const MAX_STATIC = 200;
const MAX_PAGES = 30;

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(STATIC).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== STATIC && k !== PAGES).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

async function trim(cacheName, max) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - max; i++) await cache.delete(keys[i]); // oldest first
}

const isStaticAsset = (url) =>
  url.pathname.startsWith('/_next/static/') || url.pathname.startsWith('/icons/') || /\.(png|jpe?g|svg|webp|ico|woff2?)$/.test(url.pathname);

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;     // the API and other sites are never touched
  if (url.pathname.startsWith('/api/')) return;

  if (req.mode === 'navigate') {
    // Pages: always try the network first so students get the latest version, fall back to a saved copy, then the offline page.
    event.respondWith((async () => {
      try {
        const res = await fetch(req);
        if (res.ok && res.type === 'basic' && !res.redirected) {
          const copy = res.clone();
          event.waitUntil(caches.open(PAGES).then((c) => c.put(url.pathname, copy)).then(() => trim(PAGES, MAX_PAGES)));
        }
        return res;
      } catch {
        return (await caches.match(url.pathname, { cacheName: PAGES })) || (await caches.match('/offline.html'));
      }
    })());
    return;
  }

  if (isStaticAsset(url)) {
    // Files that never change for a given address: serve the saved copy instantly.
    event.respondWith((async () => {
      const cached = await caches.match(req);
      if (cached) return cached;
      const res = await fetch(req);
      if (res.ok) {
        const copy = res.clone();
        event.waitUntil(caches.open(STATIC).then((c) => c.put(req, copy)).then(() => trim(STATIC, MAX_STATIC)));
      }
      return res;
    })());
  }
});
