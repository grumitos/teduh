const CACHE_NAME = "teduh-v35";
const FONT_CACHE = "teduh-fonts-v1";
const CORE_ASSETS = [
  "./",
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

const APP_SHELL_RE = /^\/(?:styles\.css|app\.js|pdf-engine\.js|manifest\.json|book_data\.json)$/;

// Strip redirected flag so Chrome never rejects a SW navigation response with ERR_FAILED
const cleanResponse = resp => (resp && resp.redirected
  ? new Response(resp.body, { status: resp.status, statusText: resp.statusText, headers: resp.headers })
  : resp);

self.addEventListener("install", e => {
  e.waitUntil(
    caches.open(CACHE_NAME)
      .then(c => Promise.all(CORE_ASSETS.map(a => fetch(a, { cache: "no-cache" }).then(r => r.ok ? c.put(a, cleanResponse(r)) : null))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE_NAME && k !== FONT_CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (!url.protocol.startsWith("http")) return;
  const sameOrigin = url.origin === self.location.origin;
  if (sameOrigin && url.pathname.startsWith("/api/")) return;

  // Always serve navigations (including legacy installed PWA /index.html) from non-redirecting "./"
  if (sameOrigin && e.request.mode === "navigate") {
    e.respondWith(
      fetch("./", { cache: "no-cache" }).then(resp => {
        const clean = cleanResponse(resp);
        if (clean && clean.status === 200) {
          const copy = clean.clone();
          caches.open(CACHE_NAME).then(c => c.put("./", copy));
        }
        return clean;
      }).catch(async () => cleanResponse(await caches.match("./")) || Response.error())
    );
    return;
  }

  // Network-First for app shell JS/CSS/JSON so phones always receive updates immediately when online
  if (sameOrigin && APP_SHELL_RE.test(url.pathname)) {
    e.respondWith(
      fetch(e.request, { cache: "no-cache" }).then(resp => {
        const clean = cleanResponse(resp);
        if (clean && clean.status === 200) {
          const copy = clean.clone();
          caches.open(CACHE_NAME).then(c => c.put(e.request, copy));
        }
        return clean;
      }).catch(async () => (await caches.match(e.request)) || Response.error())
    );
    return;
  }

  // Persistent Cache-First for Google Fonts so app updates never wipe fonts or trigger FOUT
  const isFont = url.origin === "https://fonts.googleapis.com" || url.origin === "https://fonts.gstatic.com";
  const targetCache = isFont ? FONT_CACHE : CACHE_NAME;

  // Cache-First with background revalidation for heavy static assets (PDF.js vendor, icons, fonts)
  e.respondWith(
    caches.match(e.request).then(cached => {
      const net = fetch(e.request).then(resp => {
        if (resp && resp.status === 200) {
          const copy = resp.clone();
          caches.open(targetCache).then(c => c.put(e.request, copy));
        }
        return resp;
      }).catch(() => cached || Response.error());

      if (cached) {
        if (!isFont) e.waitUntil(net);
        return cached;
      }
      return net;
    })
  );
});
