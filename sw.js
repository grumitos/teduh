const CACHE_NAME = "teduh-v14";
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

const APP_SHELL_RE = /^\/(?:|index\.html|styles\.css|app\.js|pdf-engine\.js|manifest\.json|book_data\.json)$/;

self.addEventListener("install", e => {
  e.waitUntil(
    caches.open(CACHE_NAME)
      .then(c => Promise.all(CORE_ASSETS.map(a => fetch(a, { cache: "no-cache" }).then(r => r.ok ? c.put(a, r) : null))))
      .then(() => self.skipWaiting())
  );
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
  if (sameOrigin && url.pathname.startsWith("/api/")) return;

  // Network-First for app shell & navigations so phones always receive updates immediately when online
  if (sameOrigin && (e.request.mode === "navigate" || APP_SHELL_RE.test(url.pathname))) {
    e.respondWith(
      fetch(e.request, { cache: "no-cache" }).then(resp => {
        if (resp && resp.status === 200) {
          const copy = resp.clone();
          caches.open(CACHE_NAME).then(c => c.put(e.request, copy));
        }
        return resp;
      }).catch(async () => (await caches.match(e.request)) || (e.request.mode === "navigate" ? await caches.match("./index.html") : null) || Response.error())
    );
    return;
  }

  // Cache-First with background revalidation for heavy static assets (PDF.js vendor, icons, fonts)
  e.respondWith(
    caches.match(e.request).then(cached => {
      const net = fetch(e.request).then(resp => {
        if (resp && resp.status === 200) {
          const copy = resp.clone();
          caches.open(CACHE_NAME).then(c => c.put(e.request, copy));
        }
        return resp;
      }).catch(() => cached || Response.error());

      if (cached) {
        e.waitUntil(net);
        return cached;
      }
      return net;
    })
  );
});
