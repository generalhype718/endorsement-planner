/* Cache only Navigator's own versioned shell, not sibling tools or FAA pages. */
const PREFIX = "cfi-navigator-";
const CACHE = PREFIX + "v7";
const SCOPE = new URL(self.registration.scope);
const FILES = ["./", "./index.html", "./scenario-triage.js", "./manifest.webmanifest",
  "./icon-192.png", "./icon-512.png", "./icon-maskable-512.png", "./apple-touch-icon.png"];
const SHELL = new Set(FILES.map(path => new URL(path,SCOPE).pathname));
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => key.startsWith(PREFIX) && key !== CACHE)
    .map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", event => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== SCOPE.origin || !SHELL.has(url.pathname)) return;
  const canonical = url.origin + url.pathname;
  event.respondWith((async () => {
    try {
      const response = await fetch(req);
      if (response.ok && response.type === "basic") {
        try {
          const cache = await caches.open(CACHE);
          await cache.put(canonical, response.clone());
        } catch (_) { /* a storage failure must not replace an online response */ }
      }
      return response;
    } catch (_) {
      const cache = await caches.open(CACHE);
      return (await cache.match(canonical)) ||
        (req.mode === "navigate" && await cache.match("./index.html")) ||
        Response.error();
    }
  })());
});
