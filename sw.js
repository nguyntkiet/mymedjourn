const CACHE_NAME = "mymedjourn-pwa-1.3.291226-r4";
const ASSETS = [
  "./",
  "./index.html",
  "./styles.css?v=1.3.291226.1",
  "./styles-tab9.css?v=1.3.291226.1",
  "./data.js",
  "./bsnt-data.js?v=1.3.291226.1",
  "./cxk-pretest-data.js?v=1.3.291226.1",
  "./nt-pretest-data.js?v=1.3.291226.1",
  "./assets/cxk-bone-remodeling.webp",
  "./app.js?v=1.3.291226.1",
  "./gist-sync.js?v=1.3.291226.1",
  "./supabase-sync.js?v=1.3.291226.1",
  "./tab5-calendar.js?v=1.3.291226.1",
  "./tab-study.js?v=1.3.291226.1",
  "./tab9-data.js?v=1.3.291226.1",
  "./tab9-assets.js?v=1.3.291226.1",
  "./tab9-storage.js?v=1.3.291226.1",
  "./tab9-stats.js?v=1.3.291226.1",
  "./tab9-player.js?v=1.3.291226.1",
  "./tab9-examprep.js?v=1.3.291226.1",
  "./atmosphere.js?v=1.3.291226.1",
  "./bg-yds-night.webp?v=1.3.291226.1",
  "./icon.svg",
  "./apple-touch-icon.png",
  "./icon-512.png",
  "./manifest.webmanifest"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const reqUrl = new URL(event.request.url);
  if (reqUrl.origin !== self.location.origin) return;

  const isHtmlNav =
    event.request.mode === "navigate" ||
    reqUrl.pathname.endsWith("/") ||
    reqUrl.pathname.endsWith("/index.html");

  if (isHtmlNav) {
    event.respondWith(
      fetch(event.request, { cache: "no-store" })
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return res;
        })
        .catch(() => caches.match(event.request).then((cached) => cached || caches.match("./index.html")))
    );
    return;
  }

  // Versioned JS/CSS/data & static media: Cache-First for instant startup
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((res) => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return res;
      });
    }).catch(() => caches.match("./index.html"))
  );
});
