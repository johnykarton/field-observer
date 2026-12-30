const CACHE = 'field-observer-v3';
const PAGE = '/field-observer/';

self.addEventListener('install', function(e) {
  e.waitUntil(caches.open(CACHE).then(function(c) { return c.add(PAGE); }));
  self.skipWaiting();
});

self.addEventListener('activate', function(e) {
  e.waitUntil(caches.keys().then(function(keys) {
    return Promise.all(keys.filter(function(k) { return k.startsWith('field-observer-') && k !== CACHE; }).map(function(k) { return caches.delete(k); }));
  }));
  self.clients.claim();
});

// Only the page itself: newest version from the network, saved copy without signal.
self.addEventListener('fetch', function(e) {
  if (e.request.mode !== 'navigate') return;
  e.respondWith(fetch(e.request).then(function(response) {
    if (response.ok) {
      const copy = response.clone();
      e.waitUntil(caches.open(CACHE).then(function(c) { return c.put(PAGE, copy); }));
    }
    return response;
  }).catch(function() {
    return caches.match(PAGE).then(function(cached) { return cached || Response.error(); });
  }));
});
