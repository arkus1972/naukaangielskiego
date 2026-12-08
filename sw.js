// Działanie offline. Po zmianie plików zwiększ numer wersji.
const V = "slowo-v4", FILES = ["./", "index.html", "words.js", "manifest.json", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("slowo-") && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  // najpierw sieć (świeża wersja), a bez internetu kopia z pamięci
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok || r.type === "opaque") { const k = r.clone(); e.waitUntil(caches.open(V).then(c => c.put(e.request, k))); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: e.request.mode === "navigate" }).then(r => r || Response.error())));
});
