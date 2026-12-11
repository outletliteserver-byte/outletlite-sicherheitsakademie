/* OutletLite Sicherheitsakademie PWA service worker - offline-first, iOS Safari compatible */
const CACHE_VERSION = 'olsa-v1-20261211';
const CACHE_STATIC = `${CACHE_VERSION}-static`;
const CACHE_DYNAMIC = `${CACHE_VERSION}-dynamic`;
const CACHE_IMAGES = `${CACHE_VERSION}-images`;

const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-180.png',
  './apple-touch-icon.png',
];

// Install - cache core assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_STATIC)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

// Activate - clean old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((k) => ![CACHE_STATIC, CACHE_DYNAMIC, CACHE_IMAGES].includes(k))
          .map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

// Fetch - network-first for HTML, cache-first for assets
self.addEventListener('fetch', (event) => {
  const req = event.request;
  
  // Skip non-GET requests
  if (req.method !== 'GET') return;
  
  const url = new URL(req.url);
  
  // Skip cross-origin requests
  if (url.origin !== self.location.origin) return;
  
  // Navigation requests - network first, fallback to cache
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_DYNAMIC).then((cache) => cache.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(req).then((cached) => cached || caches.match('./index.html')))
    );
    return;
  }
  
  // Static assets - cache first
  if (url.pathname.match(/\.(js|css|png|jpg|jpeg|gif|webp|svg|ico|woff|woff2|ttf|eot|json)$/)) {
    event.respondWith(
      caches.match(req)
        .then((cached) => {
          if (cached) return cached;
          return fetch(req)
            .then((res) => {
              if (res && res.ok) {
                const copy = res.clone();
                const cacheName = url.pathname.match(/\.(png|jpg|jpeg|gif|webp|svg|ico)$/) ? CACHE_IMAGES : CACHE_STATIC;
                caches.open(cacheName).then((cache) => cache.put(req, copy)).catch(() => {});
              }
              return res;
            });
        })
        .catch(() => {
          // Fallback for images
          if (url.pathname.match(/\.(png|jpg|jpeg|gif|webp|svg|ico)$/)) {
            return caches.match('./icons/icon-192.png');
          }
        })
    );
    return;
  }
  
  // API/JSON content - network first, cache fallback
  if (url.pathname.match(/\.(json)$/)) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_DYNAMIC).then((cache) => cache.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(req))
    );
    return;
  }
  
  // Default - network first
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_DYNAMIC).then((cache) => cache.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req))
  );
});

// Background sync for future use
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-progress') {
    event.waitUntil(syncProgress());
  }
});

async function syncProgress() {
  // Future: sync progress when online
  console.log('[SW] Background sync triggered');
}