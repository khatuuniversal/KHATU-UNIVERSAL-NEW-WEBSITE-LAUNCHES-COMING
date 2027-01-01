/* KHATU UNIVERSAL — Software Hub Service Worker (standalone app caching) */
const KU_SW_CACHE = "ku-software-apps-v3";
const PRECACHE = [
  "/software",
  "/static/css/software-hub.css?v=5",
  "/core/softwareHub.js?v=10",
  "/core/flagshipAppsMax.js?v=1",
  "/core/kuCounters.js?v=3",
  "/core/videoStudioEngine.js?v=2",
  "/static/img/ku-asset-00e30b8d66.jpg",
  "/static/img/sw-icons/ai-video-studio-lite-192.png",
  "/static/img/sw-icons/script-storyboard-generator-192.png",
  "/static/img/sw-icons/legacy-pc-booster-192.png",
  "/static/img/sw-icons/document-pdf-master-192.png",
  "/static/img/sw-icons/audio-voice-studio-192.png",
  "/static/img/sw-icons/code-assistant-192.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(KU_SW_CACHE).then((cache) =>
      Promise.allSettled(PRECACHE.map((u) => cache.add(u)))
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k.startsWith("ku-software-apps-") && k !== KU_SW_CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Navigation requests (e.g. /software/<slug>): network first with offline cache fallback
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(KU_SW_CACHE).then((c) => c.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(req).then((hit) => hit || caches.match("/software")))
    );
    return;
  }

  // Static app assets inside /software, /core, /static: stale-while-revalidate
  if (/^\/(software|core|static)\//.test(url.pathname)) {
    event.respondWith(
      caches.match(req).then((cached) => {
        const net = fetch(req).then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(KU_SW_CACHE).then((c) => c.put(req, copy)).catch(() => {});
          }
          return res;
        }).catch(() => cached);
        return cached || net;
      })
    );
  }
});
