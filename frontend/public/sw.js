/* =========================================================
   NUTRIMAP PROGRESSIVE WEB APP (PWA) SERVICE WORKER
   Enables offline field data collection for ASHA Workers
========================================================= */

const CACHE_NAME = "nutrimap-v1.0.0";
const OFFLINE_URLS = [
  "/",
  "/index.html",
  "/manifest.json",
  "/child-registration",
  "/growth-monitoring",
  "/risk-prediction",
  "/risk-map"
];

// Install Event - Cache Core Assets
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log("[PWA Service Worker] Pre-caching offline assets");
      return cache.addAll(OFFLINE_URLS);
    })
  );
  self.skipWaiting();
});

// Activate Event - Clean Up Old Caches
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) {
            console.log("[PWA Service Worker] Deleting old cache:", cache);
            return caches.delete(cache);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Fetch Event - Network First with Offline Cache Fallback
self.addEventListener("fetch", (event) => {
  // Only handle GET requests for offline caching
  if (event.request.method !== "GET") return;

  event.respondWith(
    fetch(event.request)
      .then((networkResponse) => {
        // Clone and update cache if successful
        if (networkResponse && networkResponse.status === 200) {
          const responseClone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseClone);
          });
        }
        return networkResponse;
      })
      .catch(() => {
        // Network failed (offline), attempt serving from cache
        console.log("[PWA Service Worker] Serving offline cached response for:", event.request.url);
        return caches.match(event.request).then((cachedResponse) => {
          return cachedResponse || caches.match("/index.html");
        });
      })
  );
});
