const CACHE = 'field-observer-v4';
const PAGE = '/field-observer/';
const TIMEOUT = 20000;

// Download the page past the browser cache and accept only the real, complete app:
// without paid data an operator may answer with its own page.
async function download() {
  const abort = new AbortController();
  const timer = setTimeout(function() { abort.abort(); }, TIMEOUT);
  try {
    const response = await fetch(PAGE, { cache: 'no-store', signal: abort.signal });
    const html = await response.text();
    const version = (html.match(/APP_VERSION='([^']+)'/) || [])[1];
    if (!response.ok || !version || !/<\/html>\s*$/.test(html)) throw new Error('not the app');
    return { html: html, version: version };
  } finally { clearTimeout(timer); }
}

async function store(page) {
  const cache = await caches.open(CACHE);
  await cache.put(PAGE, new Response(page.html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }));
}

async function saved() { return (await caches.open(CACHE)).match(PAGE); }

self.addEventListener('install', function(e) {
  self.skipWaiting();
  e.waitUntil(download().then(store));
});

self.addEventListener('activate', function(e) {
  e.waitUntil(caches.keys().then(function(keys) {
    return Promise.all(keys.filter(function(k) { return k.startsWith('field-observer-') && k !== CACHE; }).map(function(k) { return caches.delete(k); }));
  }).then(function() { return self.clients.claim(); }));
});

// The saved copy always opens first, so a dead or hanging connection cannot block the start.
self.addEventListener('fetch', function(e) {
  const path = new URL(e.request.url).pathname;
  if (e.request.mode !== 'navigate' || (path !== PAGE && path !== PAGE + 'index.html')) return;
  e.respondWith(saved().then(function(page) { return page || fetch(e.request); }));
});

// The page asks for a check; a new version is saved for the next start and announced.
self.addEventListener('message', function(e) {
  if (e.data !== 'check' || !e.ports[0]) return;
  const port = e.ports[0];
  e.waitUntil(download().then(function(page) {
    return store(page).then(function() { port.postMessage({ online: true, version: page.version }); });
  }).catch(function() {
    return saved().then(function(page) { port.postMessage({ online: false, saved: !!page }); });
  }));
});
