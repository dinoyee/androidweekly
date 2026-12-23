// Vite replaces these markers with a version and the built site's relative URLs.
const prefix = 'weekly-shell:' + self.registration.scope + ':';
const version = prefix + 'c865c11d54671b96';
const files = ["assets/droid-Dq1ZpBDm.webp","assets/index--dV8nE5h.css","assets/index-DEF4ACpJ.js","assets/space-grotesk-latin-wght-normal-BhU9QXUp.woff2","favicon-96.png","favicon.ico","icon-180.png","icon-192.png","icon-512.png","index.html","manifest.webmanifest"];
const urls = new Set(files.map(file => new URL(file, self.registration.scope).href));
const index = new URL('index.html', self.registration.scope).href;

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(version);
    await cache.addAll([...urls].map(url => new Request(url, {cache: 'reload'})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith(prefix) && name !== version) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});

async function navigate(request) {
  try {
    const response = await fetch(request);
    if (response.ok) return response;
  } catch {
    // Use the complete HTML/JS/CSS set from the last successful installation.
  }
  const cache = await caches.open(version);
  return await cache.match(index) || Response.error();
}

self.addEventListener('fetch', event => {
  const {request} = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  url.search = '';
  url.hash = '';
  if (request.mode === 'navigate' && (url.href === self.registration.scope || url.href === index)) {
    event.respondWith(navigate(request));
  } else if (urls.has(request.url)) {
    // Module requests can include Origin even when the install-time GET did not.
    event.respondWith(caches.open(version).then(async cache =>
      await cache.match(request, {ignoreVary: true}) || fetch(request)));
  }
  // The app manages JSON itself so even the first visit can be saved before activation.
});
