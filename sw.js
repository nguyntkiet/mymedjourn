const CACHE_NAME = "mymedjourn-pwa-1.7.271226-r1";
const ASSETS = [
  "./",
  "./index.html",
  "./styles.css?v=1.7.271226.1",
  "./styles-tab9.css?v=1.7.271226.1",
  "./data.js",
  "./bsnt-data.js?v=1.7.271226.1",
  "./cxk-pretest-data.js?v=1.7.271226.1",
  "./nt-pretest-data.js?v=1.7.271226.1",
  "./assets/cxk-bone-remodeling.jpg",
  "./app.js?v=1.7.271226.1",
  "./gist-sync.js?v=1.7.271226.1",
  "./tab5-calendar.js?v=1.7.271226.1",
  "./tab9-examprep.js?v=1.7.271226.1",
  "./atmosphere.js?v=1.7.271226.1",
  "./bg-yds-night.jpg?v=1.7.271226.1",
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

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  if (new URL(event.request.url).origin !== self.location.origin) return;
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
});
