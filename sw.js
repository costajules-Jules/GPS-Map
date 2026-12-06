// GPS Street Map - offline helper.
// Keeps the page, manifest and icons so the app opens with no signal.
// (Map squares and the map program are stored by the page itself.)
const CACHE = "gpsmap-page-v1";
const FILES = ["./", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin) return; // tiles etc. go straight out
  if (req.mode === "navigate") {
    // newest page when online, saved page when offline
    e.respondWith(fetch(req).then(r => {
      if (r.ok) caches.open(CACHE).then(c => c.put("./", r.clone()));
      return r;
    }).catch(() => caches.match("./")));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req)));
});
