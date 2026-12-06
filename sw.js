// GPS Street Map - offline helper.
// Keeps the pages (tablet "/" and laptop "/laptop"), manifest, icons and the map
// library, so the app opens with no signal. Map squares are stored by the tablet page.
const CACHE = "gpsmap-page-v2";
const FILES = ["./", "./laptop", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png"];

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
  if (req.method !== "GET") return;
  // map library (used by the laptop page): keep a copy
  if (url.hostname === "unpkg.com") {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
      if (r.ok || r.type === "opaque") { const c = r.clone(); caches.open(CACHE).then(x => x.put(req, c)); }
      return r;
    })));
    return;
  }
  if (url.origin !== self.location.origin) return;     // map squares etc. go straight out
  const key = url.origin + url.pathname.replace(/\.html$/, "");
  if (req.mode === "navigate") {
    // newest page when online, saved copy of that page when offline
    e.respondWith(fetch(req).then(r => {
      if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(key, c)); }
      return r;
    }).catch(async () => (await caches.match(key)) || caches.match("./")));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req)));
});
