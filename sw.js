const CACHE_NAME = "teduh-v13";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./app.js",
  "./pdf-engine.js",
  "./manifest.json",
  "./book_data.json",
  "./vendor/pdf.min.mjs",
  "./vendor/pdf.worker.min.mjs",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon.svg"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(CORE_ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (!url.protocol.startsWith("http")) return;
  const sameOrigin = url.origin === self.location.origin;
  // Never intercept dynamic API endpoints in the static offline cache
  if (sameOrigin && url.pathname.startsWith("/api/")) return;

  e.respondWith(
    caches.match(e.request).then(cached => {
      const net = fetch(e.request).then(resp => {
        if (resp && resp.status === 200) {
          const copy = resp.clone();
          caches.open(CACHE_NAME).then(c => c.put(e.request, copy));
        }
        return resp;
      }).catch(async () => {
        if (cached) return cached;
        if (sameOrigin && e.request.mode === "navigate") return (await caches.match("./index.html")) || Response.error();
        return Response.error();
      });

      if (cached) {
        e.waitUntil(net);
        return cached;
      }
      return net;
    })
  );
});
