const CACHE = 'iid-v3';
const SHELL = ['./', 'index.html'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  const { request } = e;
  // Skip cross-origin requests (Oracle LLM APIs)
  if (!request.url.startsWith(self.location.origin)) return;
  // Skip non-GET
  if (request.method !== 'GET') return;

  e.respondWith(
    caches.match(request).then(cached => {
      const networkFetch = fetch(request).then(response => {
        if (response && response.status === 200 && response.type === 'basic') {
          const responseToCache = response.clone();
          caches.open(CACHE).then(c => c.put(request, responseToCache));
        }
        return response;
      });
      // Return cached immediately, update in background
      return cached ?? networkFetch;
    })
  );
});
