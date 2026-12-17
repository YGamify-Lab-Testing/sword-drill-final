/* Opt-in public app shell and accessed public corpus files. No private data is cached. */
const CACHE = "sword-drill-sharp-shell-v2";
const allowed = (url) =>
  url.origin === self.location.origin &&
  !url.search &&
  (url.pathname === "/" || /\/static\/.*\.(js|css)$/.test(url.pathname) || /\/sharp-corpus\/(?:[A-Za-z0-9-]+\.(?:xml|csv|md)|lxx\/[a-z0-9-]+\.json|cntr\/[A-Z0-9]+\.txt)$/.test(url.pathname));
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) =>
  event.waitUntil(self.clients.claim()),
);
self.addEventListener("message", (event) => {
  if (event.data?.type !== "CACHE_SHARP_SHELL") return;
  event.waitUntil(
    (async () => {
      try {
        const urls = event.data.assets
          .map((u) => new URL(u, self.location.origin))
          .filter(allowed)
          .map((u) => u.href);
        if (!urls.length) throw Error("No eligible public shell assets found.");
        const cache = await caches.open(CACHE);
        for (const url of urls) {
          const response = await fetch(url, { cache: "reload" });
          if (!response.ok) throw Error("An app asset could not be cached.");
          await cache.put(url, response);
        }
        event.ports[0]?.postMessage({ ok: true });
      } catch (error) {
        event.ports[0]?.postMessage({ ok: false, error: error.message });
      }
    })(),
  );
});
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (!allowed(url)) return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      try {
        const response = await fetch(event.request);
        if (response.ok) await cache.put(event.request, response.clone());
        return response;
      } catch (error) {
        const saved = await cache.match(event.request);
        if (saved) return saved;
        throw error;
      }
    })(),
  );
});
