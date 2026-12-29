// Offline shell for the standalone THAY FLOW page.
const CACHE = 'thay-flow-pwa-v2'
const INDEX = new URL('./index.html', self.location.href).href
const ASSETS = ['./index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png']

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting()))
})
self.addEventListener('activate', event => {
  event.waitUntil(Promise.all([
    caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('thay-flow-pwa-') && key !== CACHE).map(key => caches.delete(key)))),
    self.clients.claim()
  ]))
})
self.addEventListener('fetch', event => {
  const request = event.request
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).then(async response => {
      const url = new URL(request.url)
      const index = new URL(INDEX)
      const isHome = url.pathname === index.pathname || url.pathname === new URL('./', self.location.href).pathname
      if (response.ok && isHome) {
        const cache = await caches.open(CACHE)
        await cache.put(INDEX, response.clone())
      }
      return response
    }).catch(async () => (await caches.match(INDEX)) || Response.error()))
    return
  }
  event.respondWith(caches.match(request).then(cached => cached || fetch(request)))
})
