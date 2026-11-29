const CACHE = "flight-deck-msfs-v54";
const FILES = [
  "./",
  "./index.html",
  "./style.css",
  "./script.js",
  "./modules/flight-utils.js",
  "./modules/storage.js",
  "./modules/flight-systems.js",
  "./data/piston-template.json",
  "./data/emergency-framework.json",
  "./data/v-speeds.json",
  "./data/airports.json",
  "./i18n.js",
  "./hangar-checklists.js",
  "./progress-migration.js",
  "./sw.js",
  "./manifest.webmanifest",
  "./icon.svg"
];

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(FILES);
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(request);
      if (response && response.ok) {
        await cache.put(request, response.clone());
      }
      return response;
    } catch (error) {
      const cached = await cache.match(request);
      if (cached) return cached;
      if (request.mode === "navigate") {
        const fallback = await cache.match("./index.html");
        if (fallback) return fallback;
      }
      throw error;
    }
  })());
});
